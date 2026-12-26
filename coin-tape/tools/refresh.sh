#!/bin/sh
# Daily refresh: read the list of coins again, run the tests, deploy only when it changed and the tests pass.
set -eu
cd "$(dirname "$0")/.."; B=src/list.prev; cp src/list.js "$B"; now() { date -u +%FT%TZ; }
python3 -I tools/build_list.py > .build.log 2>&1 || { echo "$(now) NOT BUILT, the list in use stays: $(tail -1 .build.log)"; cp "$B" src/list.js; exit 1; }
if cmp -s src/list.js "$B"; then echo "$(now) unchanged"; rm -f "$B"; exit 0; fi
node --test test/*.test.mjs >/dev/null 2>&1 || { echo "$(now) TESTS FAILED, not deployed"; mv "$B" src/list.js; exit 1; }
( set -a; . "${DEPLOY_ENV:?file with the deploy settings}"; set +a; WRANGLER_HIDE_BANNER=true npx --yes wrangler@4.177.0 deploy >/dev/null 2>&1 ) && { echo "$(now) deployed"; rm -f "$B"; } || { echo "$(now) DEPLOY FAILED"; mv "$B" src/list.js; exit 1; }
