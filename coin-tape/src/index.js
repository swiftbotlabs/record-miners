// Coin Tape: what a crypto coin trades at in US dollars, now or on a past day
import { TERMS } from "./terms.js";
import { makeWorker } from "./kit.js";
import { readPrice } from "./core.js";
import { MINER_YAML } from "./yaml.js";
export { Budget } from "./budget.js"; // the daily limit on model calls
export default makeWorker({
  terms: TERMS,
  version: "1.0.0", title: "Coin Tape", color: "#8a4b00", yaml: MINER_YAML,
  lead: "What does the coin trade at, on which exchanges, and does the price I read somewhere hold?",
  routes: {
    "/v1/price": { label: "Price of a coin", read: readPrice, system: "You answer questions about the price of crypto coins in US dollars. Copy the prices of the record exactly. Give no investment advice." },
  },
  examples: [["/v1/price", "What is the current price of SOL in US dollars?"], ["/v1/price", "What was Bitcoin worth on 1 July 2025?"], ["/v1/price", "Is bitcoin above 5 million dollars?"]],
});
