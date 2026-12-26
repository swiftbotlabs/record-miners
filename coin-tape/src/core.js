// Prices of crypto coins in US dollars: the middle of several exchanges' last trades, or an aggregator for smaller coins.
import { getJson } from "./kit.js";
import { COINLIST, DAY } from "./list.js";
import { num, sig, and, median, day, holds, whenIn, NOT_NOW, absent, claimIn } from "./say.js";
// a claim is judged only when the question asks for a verdict, in dollars
const stated = (t, at) => (!/[€£¥₹]|\b(?:euros?|EUR|pounds?|GBP|yen|JPY|rupees?|INR)\b/i.test(t) ? claimIn(t, at) : null);
const COINS = { BTC: "bitcoins?|btc", ETH: "ethereum|ether|eth", SOL: "solana|sol", BNB: "bnb|binance coin", XRP: "xrp|ripple", ADA: "cardano|ada", DOGE: "dogecoin|doge", TRX: "tron|trx", AVAX: "avalanche|avax", DOT: "polkadot|dot", LINK: "chainlink|link", LTC: "litecoin|ltc", BCH: "bitcoin cash|bch", XLM: "stellar(?: lumens)?|xlm|lumens", UNI: "uniswap|uni", ATOM: "cosmos|atom", XMR: "monero|xmr", ETC: "ethereum classic|etc", SHIB: "shiba inu|shib", PEPE: "pepe", TON: "toncoin|ton", SUI: "sui", NEAR: "near(?: protocol)?", APT: "aptos|apt", ARB: "arbitrum|arb", OP: "optimism", AAVE: "aave", MKR: "maker(?:dao)?|mkr", FIL: "filecoin|fil", ICP: "internet computer|icp", HBAR: "hedera|hbar", ALGO: "algorand|algo", USDT: "tether|usdt", USDC: "usd coin|usdc", DAI: "dai", TAO: "bittensor|tao", KAS: "kaspa|kas", INJ: "injective|inj", RENDER: "render|rndr", ZEC: "zcash|zec", XTZ: "tezos|xtz", LDO: "lido(?: dao)?|ldo", CRV: "curve(?: dao)?|crv", HYPE: "hyperliquid|hype", ENA: "ethena|ena", ONDO: "ondo", WIF: "dogwifhat|wif", BONK: "bonk", POL: "polygon|matic|pol" };
const FULL = { BTC: "Bitcoin", ETH: "Ethereum", SOL: "Solana", BNB: "BNB", XRP: "XRP", ADA: "Cardano", DOGE: "Dogecoin", LTC: "Litecoin" };
const PLAIN = /^(link|sol|dot|uni|near|op|etc|render|maker|atom|ada|hype|ton|pol|pepe|sui|fil|apt|tron|stellar|curve|ondo|ena|tao|tether|dai|wif)$/; // everyday words: these count only as a coin when written like one, or beside a coin word
const LIST = COINLIST.split("\n").map((l) => l.split("\t")), NAME = new Map(), SYM = new Map(); // largest first
LIST.forEach(([sy, n, id], i) => { const e = { symbol: sy, name: n, id, rank: i + 1 }; if (!NAME.has(n.toLowerCase())) NAME.set(n.toLowerCase(), e); if (!SYM.has(sy.toLowerCase())) SYM.set(sy.toLowerCase(), e); });
const ODD = [...NAME.values()].filter((e) => /[^\p{L}\p{N} .'’$-]/u.test(e.name) || e.name.split(" ").length > 5).sort((a, b) => b.name.length - a.name.length); // names with brackets, "&" or many words
export const known = (name) => NAME.get(name.toLowerCase()) || SYM.get(name.toLowerCase()) || null;
// words that turn a big coin's name into the name of another coin ("bitcoin gold", "Ethereum PoW")
const FORK = /^(?:gold|silver|platinum|diamond|private|max|pow|fair|sv|cash|classic|vault|candy|god|atom|hd|interest|plus|pro|lite|mini|inu|2|ii|3|x|ai|green|zero|one|rhodium|confidential|standard|cz|bam|post-quantum|token|dao|name|bep2|bridged|wrapped|staked)$/i;
// coins a question names, in order: whole names from the list of 2,500 first ("Bitcoin SV" before "Bitcoin"), then symbols and short names
export function coinsIn(t) {
  const hit = [], free = (at, len) => !hit.some((h) => at < h.at + h.len && h.at < at + len), coinish = /\b(coin|crypto|token|price|worth|trading|usd|dollars?|cost)\b/i.test(t), W = [...t.matchAll(/[\p{L}\p{N}][\p{L}\p{N}.'’$-]*/gu)].map((m) => ({ w: m[0].replace(/(?:['’]s|[.'’-])$/, ""), at: m.index }));
  const low = t.toLowerCase(); for (const e of ODD) { const i = low.indexOf(e.name.toLowerCase()); if (i >= 0 && !/[\p{L}\p{N}]/u.test(t[i - 1] || " ") && !/[\p{L}\p{N}]/u.test(t[i + e.name.length] || " ") && free(i, e.name.length)) hit.push({ s: e.symbol, e, at: i, len: e.name.length }); }
  for (let n = 5; n > 1; n--) for (let i = 0; i + n <= W.length; i++) { const a = W[i], b = W[i + n - 1], raw = t.slice(a.at, b.at + b.w.length), e = NAME.get(raw.toLowerCase()); if (e && /\p{Lu}/u.test(raw) + coinish && free(a.at, raw.length)) hit.push({ s: e.symbol, e, at: a.at, len: raw.length }); }
  for (const [s, re] of Object.entries(COINS)) for (const m of t.matchAll(new RegExp(`(?<![\\w.])\\$?(${re})(?![\\w]|\\.\\w)`, "gi"))) {
    if (!free(m.index, m[0].length) || (PLAIN.test(m[1].toLowerCase()) && m[1] === m[1].toLowerCase() && !(coinish && t.length < 60))) continue;
    const next = t.slice(m.index + m[0].length).match(/^[ -]([A-Za-z0-9-]+)\b/)?.[1], before = t.slice(0, m.index).match(/\b(wrapped|staked|bridged|baby|mini|liquid staked)[ -]$/i)?.[1]; if (before) { const e = NAME.get(`${before} ${m[1]}`.toLowerCase()), at = m.index - before.length - 1; if (e && free(at, before.length)) hit.push({ s: e.symbol, e, at, len: m[0].length + before.length + 1 }); else hit.push({ unknown: `${before} ${m[1]}`, at: m.index, len: m[0].length }); continue; } const pairName = next && NAME.get(`${m[1]} ${next}`.toLowerCase()); if (pairName) { hit.push({ s: pairName.symbol, e: pairName, at: m.index, len: m[0].length + next.length + 1 }); continue; } if (next && /^(?:fair|max)$/i.test(next) && /^[ -]\w+ (?:value|price|supply)\b/i.test(t.slice(m.index + m[0].length))) { hit.push({ s, at: m.index, len: m[0].length }); continue; } if (next && FORK.test(next) && !(/^(?:token|one|x|pro|2|3|plus)$/i.test(next) && !/^[A-Z]/.test(next))) { hit.push({ unknown: `${m[1]} ${next}`, at: m.index, len: m[0].length + next.length + 1 }); continue; } // "Bitcoin Diamond" is not Bitcoin
    hit.push({ s, at: m.index, len: m[0].length }); }
  const seen = new Set(); return hit.sort((a, b) => a.at - b.at).filter((x) => { const k = x.unknown || x.s; return seen.has(k) ? false : seen.add(k); });
}
const KR = { BTC: "XBTUSD", DOGE: "XDGUSD" };
export async function price(f, s) {
  const src = {}; await Promise.allSettled([
    getJson(f, `https://api.coinbase.com/v2/exchange-rates?currency=${s}`, {}, 6000).then((d) => { const v = Number(d.data?.rates?.USD); if (v > 0) src.Coinbase = v; }),
    getJson(f, `https://api.kraken.com/0/public/Ticker?pair=${KR[s] || s + "USD"}`, {}, 6000).then((d) => { const v = Number(Object.values(d.result || {})[0]?.c?.[0]); if (v > 0) src.Kraken = v; }),
    getJson(f, `https://www.bitstamp.net/api/v2/ticker/${s.toLowerCase()}usd/`, {}, 6000).then((d) => { const v = Number(d.last); if (v > 0) src.Bitstamp = v; }),
  ]);
  const all = Object.values(src); if (all.length) { const m = median(all), near = Object.fromEntries(Object.entries(src).filter(([, v]) => Math.abs(v / m - 1) < 0.05)); if (Object.keys(near).length * 2 <= all.length) throw new Error("the exchanges disagree by more than 5%"); return { symbol: s, price: median(Object.values(near)), sources: near }; }
  return null;
}
// the same from CoinGecko, for when CoinPaprika does not answer
async function gecko(f, name) { const d = await getJson(f, `https://api.coingecko.com/api/v3/search?query=${encodeURIComponent(name)}`, { keep: 3600 }, 6000), n = name.toLowerCase(), c = (d.coins || []).filter((x) => x.symbol.toLowerCase() === n || x.name.toLowerCase() === n)[0]; if (!c) return null; const v = Number((await getJson(f, `https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(c.id)}&vs_currencies=usd`, {}, 6000))[c.id]?.usd); return v > 0 ? { symbol: c.symbol.toUpperCase(), name: c.name, price: v, sources: { CoinGecko: v }, rank: c.market_cap_rank } : null; }
// a smaller coin, by name or symbol: the exchanges when they list it, else an aggregator
async function byName(f, name) {
  const c = typeof name === "string" ? known(name) : name; if (!c) return null; if (c.rank <= 400 && SYM.get(c.symbol.toLowerCase()) === c) { const p = await price(f, c.symbol); if (p) return { ...p, name: c.name }; }
  try { const x = await getJson(f, `https://api.coinpaprika.com/v1/tickers/${c.id}`, {}, 6000), v = Number(x.quotes?.USD?.price); if (v > 0) return { symbol: c.symbol, name: c.name, price: v, sources: { CoinPaprika: v } }; } catch { /* the next one is asked */ }
  return gecko(f, name);
}
const nameOf = (t) => (t.match(/\$([A-Za-z][A-Za-z0-9]{1,9})\b/) || t.match(/\b(?:[Pp]rice of|worth of|[Vv]alue of|[Qq]uote for|[Pp]rice for|much is(?: one| 1| a)?|is)\s+(?:the |one |1 )?([A-Z][\w-]*(?: [A-Z][\w-]*){0,2})/) || t.match(/^\W*([A-Z][A-Za-z0-9]{1,9})\s+(?:price|now|today|in usd|usd)\b/i) || t.match(/\b([A-Z][A-Z0-9]{2,8})\b(?!\s*dollars?)/) || [])[1]?.replace(/\s+(?:in|right|now|today|coin|token).*$/i, "");
const usd = (v) => `$${v >= 1 ? num(v) : sig(v)}`;
export async function readPrice(f, q, t) {
  const H = q.symbol ? [{ s: String(q.symbol).toUpperCase().replace(/[^A-Z0-9]/g, "") }] : coinsIn(t), T = t.replace(/\bUSD?\b/g, " "), W = whenIn(t), lost = H.filter((x) => x.unknown).map((x) => x.unknown), none = (n) => ({ status: "not_found", final: true, answer: `No coin called "${n}" is among the 2,500 largest coins (list of ${day(DAY)}), so no price is given.` });
  let at = H.filter((x) => x.len).map((x) => [x.at, x.len]);
  if (W.odd) return NOT_NOW(W, "Ask for the price now, or on one past day such as 1 July 2025."); if (lost.length) return none(lost[0]);
  let cs = H.map((x) => x.e || x.s); if (!cs.length) { const n = nameOf(T); if (!n || /^(USD|What|How|Is|The|US)$/i.test(n)) return { status: "bad_input", answer: "No coin was named, so there is no price to give." }; const e = known(n); if (!e) return none(n); cs = [e]; at = [[t.indexOf(n), n.length]]; }
  const sym = (c) => (typeof c === "string" ? c : c.symbol), exch = (c) => typeof c === "string" || SYM.get(c.symbol.toLowerCase()) === c; cs = cs.slice(0, 5); const name0 = typeof cs[0] === "string" ? FULL[cs[0]] || cs[0] : cs[0].name;
  if (W.day) {
    if (!exch(cs[0])) return { status: "not_found", final: true, answer: `Past prices are read from Coinbase, and ${name0} shares its symbol with a larger coin, so none is given.` }; const s = sym(cs[0]);
    const a = await getJson(f, `https://api.coinbase.com/v2/prices/${s}-USD/spot?date=${W.day}`, { keep: 86400 }, 7000).catch((e) => (absent(e) ? null : { down: true })), b = Number(a?.data?.amount) ? null : await getJson(f, `https://api.exchange.coinbase.com/products/${s}-USD/candles?granularity=86400&start=${W.day}T00:00:00Z&end=${W.day}T00:00:00Z`, { keep: 86400 }, 7000).catch((e) => (absent(e) ? null : { down: true })), v = Number(a?.data?.amount) || Number(b?.[0]?.[4]);
    if (!v) return a?.down || b?.down ? { status: "error", answer: `Not answered: Coinbase did not reply just now, so no ${s} price is given for ${day(W.day)}.` } : { status: "not_found", final: true, answer: `Coinbase has no ${s} price for ${day(W.day)}.` };
    const c = stated(t, at), fit = c && c.value / v < 30 && v / c.value < 30; return { status: "ok", source: "Coinbase daily price", fields: { price_usd: v, symbol: s }, record: { symbol: s, day: W.day, price_usd: v }, answer: `${fit ? (holds(v, c) ? "Yes. " : "No. ") : ""}${name0} was ${usd(v)} on ${day(W.day)}, by Coinbase's daily price.${cs.length > 1 ? " One coin at a time for a past day." : ""}` };
  }
  let down = 0; const ps = await Promise.all(cs.map((c) => (exch(c) ? price(f, sym(c)) : Promise.resolve(null)).then((p) => (p ? { ...p, name: typeof c === "string" ? FULL[c] : c.name } : byName(f, typeof c === "string" ? c : c))).catch((e) => { down = e.message; return null; }))), ok = ps.filter(Boolean), miss = cs.filter((c, i) => !ps[i]).map(sym);
  if (!ok.length) return { status: "error", answer: `Not answered: ${/disagree/.test(down) ? `${down}, so no price is given for ${and(cs.map(sym))}` : `no exchange or price list gave a price for ${and(cs.map(sym))} just now`}.` };
  const p = ok[0], c = cs.length === 1 && !/\b(?:was|were)\b/i.test(t) ? stated(t, at) : null, fit = c && c.value / p.price < 1000 && p.price / c.value < 1000, n = Object.keys(p.sources).length, one = Object.keys(p.sources)[0], alias = COINS[p.symbol] || p.symbol, qty = cs.length === 1 ? Number((t.match(new RegExp(`(?<![\\d.])(\\d[\\d,]*(?:\\.\\d+)?)\\s+(?:${alias})\\b`, "i")) || [])[1]?.replace(/,/g, "")) : 0, called = p.name && p.name !== p.symbol ? `${p.name} (${p.symbol})` : p.symbol;
  return { status: "ok", source: "last trades on Coinbase, Kraken and Bitstamp; an aggregator for smaller coins", fields: { price_usd: Number(p.price.toPrecision(9)), symbol: p.symbol }, record: { prices: ok, not_read: miss, checked: c || undefined },
    answer: (ok.length > 1 ? `${and(ok.map((x) => `${x.name || x.symbol} ${usd(x.price)}`))} now.` : `${fit ? (holds(p.price, c) ? "Yes. " : "No. ") : ""}${called} trades at ${usd(p.price)} now${n > 1 ? `, the middle of ${n} exchanges` : /Coin(?:Paprika|Gecko)/.test(one) ? `, by ${one}'s average` : `, by the last trade on ${one}`}.${qty && qty !== 1 && !fit ? ` ${num(qty, 8, 0)} ${p.symbol} is worth $${num(qty * p.price)}.` : ""}`) + (miss.length ? ` No price for ${and(miss)} was read just now.` : "") };
}
