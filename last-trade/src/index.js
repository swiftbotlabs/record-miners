// Last Trade: the latest price of a share listed in the United States or Australia
import { TERMS } from "./terms.js";
import { makeWorker } from "./kit.js";
import { readShare } from "./core.js";
import { MINER_YAML } from "./yaml.js";
export { Budget } from "./budget.js"; // the daily limit on model calls
export default makeWorker({
  terms: TERMS,
  version: "1.0.0", title: "Last Trade", color: "#214d38", yaml: MINER_YAML,
  lead: "What did the share last trade at, on which day, and is the price I was told right?",
  routes: {
    "/v1/share": { label: "Price of a share", read: readShare, system: "You answer questions about the last traded price of shares. Copy the prices of the record exactly. Give no investment advice." },
  },
  examples: [["/v1/share", "What is the current share price of BHP on the ASX in Australian dollars?"], ["/v1/share", "What is the current share price of BHP on the ASX in Australian dollars?"], ["/v1/share", "Compare MSFT and AMZN"]],
});
