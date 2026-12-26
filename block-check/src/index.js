// Block Check: is this link, domain or IP address on a public threat list?
import { TERMS } from "./terms.js";
import { makeWorker } from "./kit.js";
import { readUrl, readIndicator } from "./core.js";
import { MINER_YAML } from "./yaml.js";
export { Budget } from "./budget.js"; // the daily limit on model calls
export default makeWorker({
  terms: TERMS,
  version: "1.0.0", title: "Block Check", color: "#7d1f2f", yaml: MINER_YAML,
  lead: "Is the link safe to open, and which public lists report the address behind it? Nothing is opened: only lists are read.",
  routes: {
    "/v1/url": { label: "Check a link", read: readUrl, system: "You answer questions about whether a link is safe. A link on no list is not proven safe. A borrowed brand name on a foreign domain, or a host after an @ sign, is a strong sign of phishing." },
    "/v1/indicator": { label: "Check an address or domain", read: readIndicator, system: "You answer questions about threat-list entries for addresses and domains. Name the list behind each finding. A Tor exit relay is flagged by feeds because abuse passes through it." },
  },
  examples: [["/v1/url", "Is the URL http://malware.wicar.org/data/eicar.com safe to visit, with no phishing or malware?"], ["/v1/indicator", "Is 185.220.101.4 reported as malicious in public threat-intelligence feeds?"], ["/v1/url", "Is the URL http://malware.wicar.org/data/eicar.com safe to visit, with no phishing or malware?"], ["/v1/url", "is https://google.com@evil.example/login safe"]],
});
