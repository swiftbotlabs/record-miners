// IP Place: where an IP address is, whose network it is on, and how sure that is
import { TERMS } from "./terms.js";
import { makeWorker } from "./kit.js";
import { readPlace } from "./core.js";
import { MINER_YAML } from "./yaml.js";
export { Budget } from "./budget.js"; // the daily limit on model calls
export default makeWorker({
  terms: TERMS,
  version: "1.1.0", title: "IP Place", color: "#3a4d8f", yaml: MINER_YAML,
  lead: "Where is the address, whose network is it on, and do the sources agree?",
  routes: {
    "/v1/ip": { label: "Locate an address", read: readPlace, system: "You answer questions about where an IP address is. A location comes from databases and can be wrong at city level. A VPN, proxy or anycast address does not show where the user is." },
  },
  examples: [["/v1/ip", "Where is the IP address 193.0.6.139 located?"], ["/v1/ip", "Where is the IP address 8.8.8.8 located?"], ["/v1/ip", "Is 133.11.0.1 in Japan?"]],
});
