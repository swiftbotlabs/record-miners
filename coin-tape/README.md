# Coin Tape

The US dollar price of a crypto coin as the middle of the last trades on up to three exchanges, with each
exchange's figure in the record and a figure far from the others left out. Smaller coins come from an
aggregator and the reply says so. Gives the price on a past day, values an amount of coins, compares coins,
and says whether a stated price holds.

A Telegraph miner for `CRYPTO_PRICE_USD`, running as a Cloudflare Worker.

Live: https://telegraph-m17-coin.swiftbotlab.workers.dev (a page where you can type a question). Miner file: https://telegraph-m17-coin.swiftbotlab.workers.dev/miner.yaml

## Endpoints

| Route | Answers |
| --- | --- |
| `GET /v1/price?query=...` | The price of a coin in US dollars now or on a past day, by name or symbol; the value of an amount; whether a stated price holds. |

`query` is the full question in plain words. For example:

```
curl -G https://telegraph-m17-coin.swiftbotlab.workers.dev/v1/price --data-urlencode 'query=What is the current price of SOL in US dollars?'
```

Every reply has `answer`, `confidence` and `status` (`ok`, `not_found`, `bad_input` or `error`), and `details.record` holds what was read.
When a source does not answer, the reply says so and gives no figure.

## Sources

- Last trades on Coinbase, Kraken and Bitstamp.
- CoinPaprika's average price, or CoinGecko's when it does not answer, for coins those exchanges do not list.
- Coinbase's daily price, for past days.

## Limits

- Exchanges differ by small amounts; the middle one is given.
- Two coins can share a symbol. The larger one is taken, and its full name is in the reply.
- Past prices cover the coins Coinbase lists.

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
npx wrangler@4 dev            # local Worker on :8912
```

`test/fixtures.json` is not included, because it holds the sources' own replies. Without it the tests that replay them are skipped, and each says why.

## License

MIT
