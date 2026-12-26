# Last Trade

The last traded price of a share on the US exchanges in US dollars or on the ASX in Australian dollars, by
ticker or by company name, with the day of the trade and the change on the day. Compares several shares and
says whether a stated price holds. When a company is private or listed elsewhere, the reply says so and gives
no price.

A Telegraph miner for `STOCK_PRICE_US_EQUITY`, `STOCK_PRICE_ASX_EQUITY`, running as a Cloudflare Worker.

Live: https://telegraph-m18-shares.swiftbotlab.workers.dev (a page where you can type a question). Miner file: https://telegraph-m18-shares.swiftbotlab.workers.dev/miner.yaml

## Endpoints

| Route | Answers |
| --- | --- |
| `GET /v1/share?query=...` | The last trade of a US or ASX share by ticker or name, with its day and the change; several shares side by side. |

`query` is the full question in plain words. For example:

```
curl -G https://telegraph-m18-shares.swiftbotlab.workers.dev/v1/share --data-urlencode 'query=What is the current share price of BHP on the ASX in Australian dollars?'
```

Every reply has `answer`, `confidence` and `status` (`ok`, `not_found`, `bad_input` or `error`), and `details.record` holds what was read.
When a source does not answer, the reply says so and gives no figure.

## Sources

- ASX company pages, for Australian shares.
- CNBC quotes for US shares; Yahoo Finance when CNBC does not answer, and to find the ticker of a name.

## Limits

- Quotes can be delayed by up to 20 minutes, and outside trading hours the last trade is given with its day.
- United States and Australia only.
- No past prices.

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
npx wrangler@4 dev            # local Worker on :8913
```

`test/fixtures.json` is not included, because it holds the sources' own replies. Without it the tests that replay them are skipped, and each says why.

## License

MIT
