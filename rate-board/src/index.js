// Rate Board: exchange rates now and on any past day, and conversions of an amount
import { TERMS } from "./terms.js";
import { makeWorker } from "./kit.js";
import { readRate, readConvert } from "./core.js";
import { MINER_YAML } from "./yaml.js";
export { Budget } from "./budget.js"; // the daily limit on model calls
export default makeWorker({
  terms: TERMS,
  version: "1.0.0", title: "Rate Board", color: "#1f5f8b", yaml: MINER_YAML,
  lead: "What is one currency worth in another, now or on a past day, and is the rate I was offered a fair one?",
  routes: {
    "/v1/rate": { label: "Exchange rate", read: readRate, system: "You answer questions about exchange rates. A rate of A to B is how many B one A buys." },
    "/v1/convert": { label: "Convert an amount", read: readConvert, system: "You answer questions about converting money. Copy the figures of the record exactly." },
  },
  examples: [["/v1/rate", "What is the current USD/SEK mid-market exchange rate?"], ["/v1/convert", "How much is 100 US dollars in GBP right now?"], ["/v1/rate", "USD/SEK on 3 March 2024?"], ["/v1/rate", "Is the euro above 5 dollars?"]],
});
