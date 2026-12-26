# Ground Stop

Ground stops, ground delay programs, arrival and departure delays, closures and de-icing at US airports as the
Federal Aviation Administration lists them at this minute, with the cause and the average delay, and the
weather observed at the airport. Tells a real closure from a restriction for small aircraft. For airports
abroad it gives the weather only and says that the FAA list does not reach there. It never guesses about a
single flight.

A Telegraph miner for `TRAVEL_DISRUPTION_GENERAL`, running as a Cloudflare Worker.

Live: https://telegraph-m24-airport.swiftbotlab.workers.dev (a page where you can type a question). Miner file: https://telegraph-m24-airport.swiftbotlab.workers.dev/miner.yaml

## Endpoints

| Route | Answers |
| --- | --- |
| `GET /v1/airport?query=...` | Disruption at one or more US airports now, or at any US airport, with cause and delay; the weather at airports abroad. |

`query` is the full question in plain words. For example:

```
curl -G https://telegraph-m24-airport.swiftbotlab.workers.dev/v1/airport --data-urlencode 'query=Is there an FAA ground stop at ATL?'
```

Every reply has `answer`, `confidence` and `status` (`ok`, `not_found`, `bad_input` or `error`), and `details.record` holds what was read.
When a source does not answer, the reply says so and gives no figure.

## Sources

- FAA National Airspace System status, read at the time of the question.
- Aviation Weather Center observations.

## Limits

- Airline records are not read, so the delay of one flight is not known.
- Trains, ferries and roads are not covered. A question about passenger rights or a connection is reasoned through by a language model from the facts it gives, and the reply says so.
- Disruption lists cover the United States only.
- Now only: no forecasts and no past days.

## When a language model is used

Never for an answer read from a source: code writes that sentence. (The description registered in the miner file still says that a model may
complete an answer from what was read. This service does not use one for that; the registered text cannot be changed on its own.) A model (`gpt-oss-120b` on Cloudflare Workers AI) is asked only when a question brings its own
facts and names nothing to look up. Such a reply opens with "On the facts given, nothing looked up", and `details.model` names the model.

## What is logged

Each question and the first 300 characters of the answer are written to the Worker's log, so please send nothing confidential.

## Run and test

```
node tools/record.mjs         # records the live source replies the offline tests replay, into test/fixtures.json
npm test                      # offline; includes a changed record that must change the answer
npx wrangler@4 dev            # local Worker on :8919
```

`test/fixtures.json` is not included, because it holds the sources' own replies. Without it the tests that replay them are skipped, and each says why.

## License

MIT
