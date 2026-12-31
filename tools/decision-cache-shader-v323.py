import json,sys,statistics
from pathlib import Path
D=Path(sys.argv[1]);report={};ok=True
for e in ['pc','mobile']:
 a=[json.loads(l)for l in (D/f'pilot323-{e}.log').read_text().splitlines()];assert len(a)==4 and [x['candidate']for x in a]==[False,True,True,False]
 for r in a:
  assert not r['errors']and not r['network'];assert all(r['q'][k]==a[0]['q'][k] for k in ['snapshots','collision','relief','contact']);assert [(x['drawCalls'],x['triangles'])for x in r['q']['programs']]==[(x['drawCalls'],x['triangles'])for x in a[0]['q']['programs']]
 before=[a[i]['q']for i in [0,3]];after=[a[i]['q']for i in [1,2]]
 med=lambda v,k:statistics.median(x[k]for x in v)
 rr={k:{'A':med(before,k),'B':med(after,k),'reduction':1-med(after,k)/med(before,k),'pairedWins':a[1]['q'][k]<a[0]['q'][k]and a[2]['q'][k]<a[3]['q'][k]} for k in ['compileMs','compiled']}
 rr['exactPixels']=True;rr['accept']=rr['compiled']['reduction']>=.20 and rr['compileMs']['reduction']>=.10 and rr['compileMs']['pairedWins'] and rr['compiled']['pairedWins'];ok&=rr['accept'];report[e]=rr
report['decision']='ACCEPT candidate only; require full compiled production regression before release' if ok else 'REJECT; retain original shader program keys; no GPU performance claim'
(D/'decision323.json').write_text(json.dumps(report,indent=2));print(json.dumps(report))
