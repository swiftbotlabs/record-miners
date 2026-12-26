# Rate Board

Mid-market exchange rates from two live market feeds, checked against the European Central Bank's daily
reference rate, for about 160 currencies. Converts an amount into one or several currencies, gives the
reference rate of a past day since 1999, says whether a stated rate is right, and works out how far a bank's
or card's offer is from the market.

A Telegraph miner for `FX_NOW_EUR`, `FX_NOW_CAD`, `FX_NOW_SEK`, `CURRENCY_EXCHANGE_CONVERT`, running as a Cloudflare Worker.

Live: https://telegraph-m16-rates.swiftbotlab.workers.dev (a page where you can type a question). Miner file: https://telegraph-m16-rates.swiftbotlab.workers.dev/miner.yaml

## Endpoints

| Route | Answers |
| --- | --- |
| `GET /v1/rate?query=...` | The mid-market rate between two currencies now, or the ECB reference rate on a past day, and whether a stated rate holds. |
| `GET /v1/convert?query=...` | An amount in one currency converted into one or more others, now or on a past day; or how far an offered deal is from the mid-market rate. |

`query` is the full question in plain words. For example:

```
curl -G https://telegraph-m16-rates.swiftbotlab.workers.dev/v1/rate --data-urlencode 'query=What is the current USD/SEK mid-market exchange rate?'
```

Every reply has `answer`, `confidence` and `status` (`ok`, `not_found`, `bad_input` or `error`), and `details.record` holds what was read.
When a source does not answer, the reply says so and gives no figure.

## Sources

- Coinbase exchange rates and Kraken currency pairs (live).
- European Central Bank reference rates, through Frankfurter (each working day, back to 1999).
- ExchangeRate-API daily rates, when no other source has a currency.

## Limits

- Mid-market rates: a bank or card adds a margin.
- For currencies that neither live feed carries, the latest daily rate is used and the reply says so.
- Past days use the ECB list of about 30 currencies.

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
npx wrangler@4 dev            # local Worker on :8911
```

`test/fixtures.json` is not included, because it holds the sources' own replies. Without it the tests that replay them are skipped, and each says why.

## License

MIT
