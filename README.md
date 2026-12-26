# Record Miners

Eight small services that answer a plain question from a public record. Each one is a miner on the Telegraph test network and runs as a Cloudflare
Worker of its own, with its own sources.

| Service | Question it answers | Live, with a page to try it |
| --- | --- | --- |
| [coin-tape](coin-tape/) | what a crypto coin trades at in US dollars, now or on a past day | https://telegraph-m17-coin.swiftbotlab.workers.dev |
| [rate-board](rate-board/) | exchange rates now and on any past day, and conversions of an amount | https://telegraph-m16-rates.swiftbotlab.workers.dev |
| [last-trade](last-trade/) | the latest price of a share listed in the United States or Australia | https://telegraph-m18-shares.swiftbotlab.workers.dev |
| [block-check](block-check/) | is this link, domain or IP address on a public threat list? | https://telegraph-m19-threat.swiftbotlab.workers.dev |
| [up-check](up-check/) | is a site or an API up now, how fast, and does it answer as it should? | https://telegraph-m20-up.swiftbotlab.workers.dev |
| [ip-place](ip-place/) | where an IP address is, whose network it is on, and how sure that is | https://telegraph-m22-ip.swiftbotlab.workers.dev |
| [country-figures](country-figures/) | unemployment, inflation, GDP and other published figures of any country | https://telegraph-m23-macro.swiftbotlab.workers.dev |
| [ground-stop](ground-stop/) | is an airport disrupted right now, why, and by how much? | https://telegraph-m24-airport.swiftbotlab.workers.dev |

## What they share

- Code reads the source and copies the figures. A model never supplies a figure from memory.
- When a source does not answer, the reply says so and gives no figure.
- Every reply holds `answer`, `status`, `confidence` and `details.record`, the record behind the sentence.
- An answer read from a source is written by code. A language model is asked only when a question brings its own facts; `details.model` then names it.
- Questions and the start of each answer are logged, so send nothing confidential.

Each folder holds its own copy of `kit.js` (request handling, wording) and `budget.js` (a daily limit on model calls), so that it can be deployed by itself. The
copies are nearly the same: `up-check` adds its limits on requests to other sites.

## Run

```
npm test                              # all eight, offline
cd rate-board && npx wrangler@4 dev   # one of them, locally
```

Each folder has its own README with sources and limits. Figures in `country-figures/src/data.js` are World Bank indicators (CC BY 4.0) and US Bureau of Labor
Statistics series. The names in `coin-tape/src/list.js` are CoinPaprika's.

## License

MIT
