# IP Place

Country, region, city and coordinates of an IPv4 or IPv6 address from two independent location sources, with
the network that announces it from routing data. When the sources disagree the reply says so and gives both.
Private, reserved and documentation addresses are named as such, public resolvers that are announced from many
cities are not pinned to one, and a host name is resolved first.

A Telegraph miner for `IP_GEOLOCATION_GENERAL`, running as a Cloudflare Worker.

Live: https://telegraph-m22-ip.swiftbotlab.workers.dev (a page where you can type a question). Miner file: https://telegraph-m22-ip.swiftbotlab.workers.dev/miner.yaml

## Endpoints

| Route | Answers |
| --- | --- |
| `GET /v1/ip?query=...` | Location and network of one to four IP addresses or of a host name. |

`query` is the full question in plain words. For example:

```
curl -G https://telegraph-m22-ip.swiftbotlab.workers.dev/v1/ip --data-urlencode 'query=Where is the IP address 193.0.6.139 located?'
```

Every reply has `answer`, `confidence` and `status` (`ok`, `not_found`, `bad_input` or `error`), and `details.record` holds what was read.
When a source does not answer, the reply says so and gives no figure.

## Sources

- MaxMind GeoLite, through RIPEstat, or through geojs.io when RIPEstat does not answer.
- ipwho.is, or freeipapi.com when ipwho.is does not answer, for a second opinion.
- RIPEstat routing data, for the network and its holder.

## Limits

- City level is an estimate. The reply says when the sources name different cities.
- The address of a VPN, a proxy or a mobile network shows the operator, not the user.
- Abuse history is not read.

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
npx wrangler@4 dev            # local Worker on :8917
```

`test/fixtures.json` is not included, because it holds the sources' own replies. Without it the tests that replay them are skipped, and each says why.

## License

MIT
