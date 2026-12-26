# Country Figures

Published economic figures of a country or region. Yearly World Bank series since 1960, by name or by series
code: unemployment, inflation, GDP, GDP per person, growth, population, government debt, current account,
trade, exports, imports, industry, investment, remittances, savings, labour force participation and more.
Yearly and monthly Eurostat inflation, unemployment and growth for Europe. Monthly US inflation, unemployment,
payrolls and wages from the Bureau of Labor Statistics. Policy rates of the Fed, the ECB and the Bank of
England, now or in a past year. Gives the prior year, the change in percentage points or percent, peak and
trough years and the gap between countries, and says when no figure is published for the year asked.

A Telegraph miner for `MACRO_ECONOMIC_INDICATOR_GENERAL`, running as a Cloudflare Worker.

Live: https://telegraph-m23-macro.swiftbotlab.workers.dev (a page where you can type a question). Miner file: https://telegraph-m23-macro.swiftbotlab.workers.dev/miner-v2.yaml

## Endpoints

| Route | Answers |
| --- | --- |
| `GET /v1/figure?query=...` | A published figure for one or more countries and years, the latest release with the year before it, a change, a peak or trough, a comparison, and whether a stated figure holds. |

`query` is the full question in plain words. For example:

```
curl -G https://telegraph-m23-macro.swiftbotlab.workers.dev/v1/figure --data-urlencode 'query=What was the unemployment rate in Germany in 2022?'
```

Every reply has `answer`, `confidence` and `status` (`ok`, `not_found`, `bad_input` or `error`), and `details.record` holds what was read.
When a source does not answer, the reply says so and gives no figure.

## Sources

- World Bank indicators (CC BY 4.0), yearly; they are copied into the Worker once a day.
- US Bureau of Labor Statistics, monthly, copied once a day. Eurostat, monthly, quarterly and yearly, read when asked.
- Federal Reserve Bank of New York, European Central Bank and Bank of England, for policy rates.

## Limits

- Monthly figures are read for the United States and the European Union only; US months go back three years.
- World Bank years end where the last release ends, and are revised later.
- A yearly US inflation figure that the World Bank does not hold yet is worked out from the monthly index, and the reply says so.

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
npx wrangler@4 dev            # local Worker on :8918
```

`test/fixtures.json` is not included, because it holds the sources' own replies. Without it the tests that replay them are skipped, and each says why.

## License

MIT
