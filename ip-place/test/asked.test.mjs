// Kinds of question the network asked at the end of December 2026 and this Miner had answered badly.
import test from "node:test"; import assert from "node:assert/strict"; import worker from "../src/index.js"; console.log = () => {};
const ask = async (query, f) => { const real = globalThis.fetch; globalThis.fetch = f || (async () => { throw new Error("nothing should be read"); }); try { return await (await worker.fetch(new Request(`https://x/v1/ip?${new URLSearchParams({ query })}`), {})).json(); } finally { globalThis.fetch = real; } };
test("the loopback block", async () => { const d = await ask("What is the loopback address block in IPv4 and IPv6?"); assert.match(d.answer, /127\.0\.0\.0\/8/); assert.match(d.answer, /::1\/128/); });
test("why databases disagree about anycast addresses", async () => { const d = await ask("Why can IP geolocation databases report different cities for anycast IP addresses like 1.1.1.1?"); assert.match(d.answer, /announced from many cities/); });
