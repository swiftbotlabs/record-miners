// Offline tests: every outside read is replayed from test/fixtures.json, recorded from the live sources by `node tools/record.mjs`. That file holds
// the sources' own replies, so it is not in this repository; without it those tests are skipped.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import worker from "../src/index.js";
import { numbersOk, flaw } from "../src/kit.js";
const at = (f) => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), "utf8")), { cases, changed, bundled } = at("./cases.json");
const FX = fs.existsSync(new URL("./fixtures.json", import.meta.url)) ? at("./fixtures.json") : null, now = FX?.["@now"];
const NOFX = !FX && "test/fixtures.json is not included (it holds the sources' own replies): record it with `node tools/record.mjs`";
if (now) { const R = Date, t = R.parse(now); globalThis.Date = class extends R { constructor(...a) { super(...(a.length ? a : [t])); } static now() { return t; } }; }
const key = (u, o) => (o?.body ? `${u} ${o.body}` : String(u));
const replay = (edit = (x) => x) => async (u, o) => { const x = FX[key(u, o)]; if (!x) throw new Error(`no fixture for ${u}`); return new Response(edit(x.body), { status: x.status }); };
console.log = () => {};
const OPEN = { idFromName: (x) => x, get: () => ({ fetch: async () => Response.json({ ok: true }) }) }; // a budget that never runs out
async function ask(route, query, { fetch: f = replay(), env = {} } = {}) { const real = globalThis.fetch; globalThis.fetch = f; try { return await (await worker.fetch(new Request(`https://x${route}?${new URLSearchParams({ query })}`), env)).json(); } finally { globalThis.fetch = real; } }
for (const c of cases) test(c.query.slice(0, 90), { skip: NOFX }, async () => { const d = await ask(c.route, c.query); assert.equal(d.status, c.status || "ok"); for (const m of c.must) assert.match(d.answer, new RegExp(m, "i")); });
// a changed source record must change the answer, so the tests above cannot pass by accident
for (const c of changed) test(`changed record: ${c.query.slice(0, 70)}`, { skip: NOFX }, async () => { const d = await ask(c.route, c.query, { fetch: replay((b) => b.replaceAll(c.from, c.to)) }); for (const m of c.must) assert.match(d.answer, new RegExp(m, "i")); });
test("when a source is down the answer says so and gives no figure", { skip: bundled && "no outside record is read, or an outage is itself the answer" }, async () => { const d = await ask(cases[0].route, cases[0].query, { fetch: async () => { throw new Error("down"); } }); assert.notEqual(d.status, "ok"); assert.ok(d.confidence <= 0.8); });
test("number guard", () => { assert.ok(numbersOk("about 1,234.6", "1234.56")); assert.ok(!numbersOk("1,300", "1234.56")); assert.ok(!numbersOk("0xabc0000000000000000000000000000000000000", "0xabd0000000000000000000000000000000000000")); });
test("a wording that contradicts the record or calls it incomplete is refused", () => { const r = { answer: "No. It moved 5 USDT.", record: { amount: "5" } }; assert.equal(flaw("No, it moved 5 USDT.", r, ""), null); assert.match(flaw("Yes, 5 USDT arrived.", r, ""), /contradicted/); assert.match(flaw("The provided record does not contain that transaction.", r, ""), /incomplete/); });
test("serves its miner file, health and page", async () => { for (const [p, m] of [["/miner.yaml", /^version:/], ["/health", /"ok":true/], ["/", /<h1>/]]) { const r = await worker.fetch(new Request(`https://x${p}`), {}); assert.equal(r.status, 200); assert.match(await r.text(), m); } });
test("miner file carries the shapes a registration needs, and every mapped field is declared", async () => { const y = await (await worker.fetch(new Request("https://x.dev/miner.yaml"), {}, {})).text(); for (const k of ["input_schema:", "output_schema:", "intent_mapping:"]) assert.equal(y.split("\n").filter((l) => l === k).length, 1, k); const out = y.split("\noutput_schema:\n")[1].split("\nintent_mapping:\n"); for (const m of out[1].split("semantics:")[0].matchAll(/^ {8}path: (\S+)$/gm)) assert.match(out[0], new RegExp(`^    ${m[1]}:$`, "m"), m[1]); });
test("an answer read from a source is never worded by a model", { skip: NOFX }, async () => { let calls = 0; const env = { BUDGET: OPEN, AI: { run: async () => { calls++; return { response: '{"keep": false, "answer": "Yes. The figure is 987654321."}' }; } } };
  for (const c of cases.filter((x) => !x.status)) { const plain = await ask(c.route, c.query), d = await ask(c.route, `${c.query} `, { env }); const same = (x) => x.replace(/\d+ ms/g, "ms"); assert.equal(same(d.answer), same(plain.answer)); assert.equal(d.details.model, undefined); } assert.equal(calls, 0); });
