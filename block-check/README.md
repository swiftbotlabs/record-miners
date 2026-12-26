# Block Check

Checks a link, a domain or an IPv4 address against public threat lists and a filtering resolver, without
opening it: Cloudflare's malware-blocking resolver, the OpenPhish feed, Feodo Tracker, blocklist.de, CINS
Army, Emerging Threats, Spamhaus DROP and the Tor exit list. Reads what the address itself shows, such as a
borrowed brand name, look-alike letters or a host hidden after an @ sign, and names every list that did not
answer.

A Telegraph miner for `URL_SCAN_VERDICT`, `THREAT_INTELLIGENCE_INDICATOR`, running as a Cloudflare Worker.

Live: https://telegraph-m19-threat.swiftbotlab.workers.dev (a page where you can type a question). Miner file: https://telegraph-m19-threat.swiftbotlab.workers.dev/miner.yaml

## Endpoints

| Route | Answers |
| --- | --- |
| `GET /v1/url?query=...` | Whether a link is safe to visit: phishing and malware lists, the filtering resolver, and warning signs in the address itself. |
| `GET /v1/indicator?query=...` | Whether an IPv4 address or a domain is reported as malicious, and by which list; Tor exits are named as such. |

`query` is the full question in plain words. For example:

```
curl -G https://telegraph-m19-threat.swiftbotlab.workers.dev/v1/url --data-urlencode 'query=Is the URL http://malware.wicar.org/data/eicar.com safe to visit, with no phishing or malware?'
```

Every reply has `answer`, `confidence` and `status` (`ok`, `not_found`, `bad_input` or `error`), and `details.record` holds what was read.
When a source does not answer, the reply says so and gives no figure.

## Sources

- Cloudflare's security resolver (1.1.1.2), which refuses names on its malware and phishing lists.
- OpenPhish community feed.
- Feodo Tracker, blocklist.de, CINS Army, Emerging Threats, Spamhaus DROP.
- Tor Project bulk exit list.

## Limits

- A link on no list is not proven safe: new phishing pages take hours to be reported.
- The page behind a link is never opened or judged.
- File hashes and IPv6 addresses are not looked up.

## When a language model is used

Never for an answer read from a source: code writes that sentence. (The description registered in the miner file still says that a model may
complete an answer from what was read. This service does not use one for that; the registered text cannot be changed on its own.) A model (`gpt-oss-120b` on Cloudflare Workers AI) is asked only when a question brings its own
facts and names nothing to look up. Not in this service: every reply is written by code.

## What is logged

Each question and the first 300 characters of the answer are written to the Worker's log, so please send nothing confidential.

## Run and test

```
node tools/record.mjs         # records the live source replies the offline tests replay, into test/fixtures.json
npm test                      # offline; includes a changed record that must change the answer
npx wrangler@4 dev            # local Worker on :8914
```

`test/fixtures.json` is not included, because it holds the sources' own replies. Without it the tests that replay them are skipped, and each says why.

## License

MIT
