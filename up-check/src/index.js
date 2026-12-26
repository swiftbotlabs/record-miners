// Up Check: is a site or an API up now, how fast, and does it answer as it should?
import { TERMS } from "./terms.js";
import { makeWorker } from "./kit.js";
import { readApi, readSite } from "./core.js";
import { MINER_YAML } from "./yaml.js";
export { Budget } from "./budget.js"; // the daily limit on model calls
export default makeWorker({
  terms: TERMS,
  version: "1.0.0", title: "Up Check", color: "#255d5a", yaml: MINER_YAML,
  lead: "Is it up right now? Three live requests, the status, the time, and for an API whether the reply is what it should be.",
  routes: {
    "/v1/api": { label: "Check an API", read: readApi, system: "You answer questions about the health of an API endpoint. 2xx is healthy, 401 and 403 mean reachable but refused, 429 means limited, 5xx means failing. A 200 with a broken body is not healthy. If the question gives its own probe results, judge those." },
    "/v1/site": { label: "Check a site", read: readSite, system: "You answer questions about the availability of a site. Uptime is successful checks divided by all checks, or time up divided by total time. One check from one place does not prove an outage for everybody. If the question gives its own probe results, judge those and show the arithmetic." },
  },
  examples: [["/v1/api", "Does https://jsonplaceholder.typicode.com/todos/1 return 200 and valid JSON with userId and title?"], ["/v1/site", "Is example.com up right now?"], ["/v1/api", "Is http://localhost:8000/health up?"], ["/v1/site", "Is example.com up right now?"]],
});
