"""Writes src/list.js: symbol, name and CoinPaprika id of the 2,500 largest active coins, so that an unknown name can be told from a source that is down."""
import json, urllib.request, datetime, os
d = [x for x in json.load(urllib.request.urlopen(urllib.request.Request('https://api.coinpaprika.com/v1/coins', headers={'user-agent': 'record-reader/1.0'}), timeout=60)) if x['is_active'] and x['rank']]
d = sorted(d, key=lambda x: x['rank'])[:2500]; assert len(d) == 2500
open(os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/src/list.js', 'w').write('// The 2,500 largest coins by CoinPaprika rank, written by tools/build_list.py: symbol, name, id\nexport const DAY = "' + str(datetime.datetime.now(datetime.timezone.utc).date()) + '";\nexport const COINLIST = ' + json.dumps('\n'.join(f"{x['symbol']}\t{x['name']}\t{x['id']}" for x in d), ensure_ascii=False) + ';\n'); print(d[0]['name'], d[-1]['name'])
