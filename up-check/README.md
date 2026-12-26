# Up Check

Sends three live requests to a site or an API from Cloudflare's edge and reports the HTTP status, the median
response time and how many of the three were answered. For an API it reads the body: whether it is valid JSON,
its top-level fields, and whether the fields, the status code or the time limit named in the question hold.
Uptime percentages and downtime allowances are worked out from the question's own figures.

A Telegraph miner for `API_HEALTH_CHECK_GENERAL`, `SERVER_UPTIME_MONITOR_GENERAL`, running as a Cloudflare Worker.

Live: https://telegraph-m20-up.swiftbotlab.workers.dev (a page where you can type a question). Miner file: https://telegraph-m20-up.swiftbotlab.workers.dev/miner.yaml

## Endpoints

| Route | Answers |
| --- | --- |
| `GET /v1/api?query=...` | Status, response time, content type and JSON validity of an API endpoint, and whether named fields are present. |
| `GET /v1/site?query=...` | Whether a site is reachable now, with status and response time; uptime and downtime worked out from figures given in the question. |

`query` is the full question in plain words. For example:

```
curl -G https://telegraph-m20-up.swiftbotlab.workers.dev/v1/api --data-urlencode 'query=Does https://jsonplaceholder.typicode.com/todos/1 return 200 and valid JSON with userId and title?'
```

Every reply has `answer`, `confidence` and `status` (`ok`, `not_found`, `bad_input` or `error`), and `details.record` holds what was read.
When a source does not answer, the reply says so and gives no figure.

## Sources

- Live requests from Cloudflare's network, made when the question is asked.
- RIPE Atlas, for a public measurement that the question names by its number.

## Limits

- It is a check at one moment from one network, not a history.
- Private addresses and unusual ports are refused.
- Only GET requests are sent, without credentials, to one address per site in a question.
- A day has limits: 200 checks for one caller, 30 of them on the same site, 300 for one site from everybody, 10,000 in all. A check over a limit is refused and the reply says so.
- A site that blocks automated clients can answer 403 although it works in a browser. The reply says so.

## When a language model is used

Never for an answer read from a source: code writes that sentence. (The description registered in the miner file still says that a model may
complete an answer from what was read. This service does not use one for that; the registered text cannot be changed on its own.) A model (`gpt-oss-120b` on Cloudflare Workers AI) is asked only when a question brings its own
facts and names nothing to look up. Then `details.method` and `details.model` say so.

## What is logged

Each question and the first 300 characters of the answer are written to the Worker's log, so please send nothing confidential.

## Run and test

```
node tools/record.mjs         # records the live source replies the offline tests replay, into test/fixtures.json
npm test                      # offline; includes a changed record that must change the answer
npx wrangler@4 dev            # local Worker on :8915
```

`test/fixtures.json` is not included, because it holds the sources' own replies. Without it the tests that replay them are skipped, and each says why.

## License

MIT
