#!/bin/sh
# Daily refresh: read the figures again, run the tests, deploy only when they changed and the tests pass.
set -eu
cd "$(dirname "$0")/.."; B=src/data.prev; cp src/data.js "$B"; now() { date -u +%FT%TZ; }
python3 -I tools/build_data.py > .build.log 2>&1 || { echo "$(now) NOT BUILT, the figures in use stay: $(tail -1 .build.log)"; cp "$B" src/data.js; exit 1; }
if cmp -s src/data.js "$B"; then echo "$(now) unchanged: $(cat .build.log)"; rm -f "$B"; exit 0; fi
[ -f test/fixtures.json ] || { echo "$(now) NO FIXTURES, the figure tests would be skipped: not deployed (node tools/record.mjs)"; mv "$B" src/data.js; exit 1; }
node --test test/*.test.mjs >/dev/null 2>&1 || { echo "$(now) TESTS FAILED, not deployed"; mv "$B" src/data.js; exit 1; }
( set -a; . "${DEPLOY_ENV:?file with the deploy settings}"; set +a; WRANGLER_HIDE_BANNER=true npx --yes wrangler@4.177.0 deploy >/dev/null 2>&1 ) && { echo "$(now) deployed: $(cat .build.log)"; rm -f "$B"; } || { echo "$(now) DEPLOY FAILED"; mv "$B" src/data.js; exit 1; }
