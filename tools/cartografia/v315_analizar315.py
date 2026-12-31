"""Analyze actual emitted occluders, without inferring a correction. For each
paint sample, compare top visible mesh height against actual asphalt surface;
link the exact triangle to instrumented sidewalk source where possible."""
from pathlib import Path
import json,collections,sys
f=Path(sys.argv[1]);r=json.load(open(f/'scan315.log'));assert not r['errors'] and not r['network'];q=r['q'];rows=q['rows'];report=[]
for probe in q['probes']:
 asphalt=next((x for x in probe['hits'] if x['name'] in ('DRIVABLE asphalt','DRIVABLE service')),None)
 if asphalt is None:report.append({'probe':[probe[k] for k in ('k','f','w')],'status':'no actual asphalt'});continue
 top=next((x for x in probe['hits'] if x['hitY']>asphalt['hitY']+.021),None)
 if top is None:continue
 candidates=[r for r in rows if r['key']==top['bin'] and top['face'] is not None and r['start']<=top['face']*3<r['start']+6]
 report.append({'probe':[probe[k] for k in ('k','f','w')],'status':'occluded','delta':round(top['hitY']-asphalt['hitY'],4),'carriageway':probe['carriageway'],'rise':probe['rise'],'hit':top,'sourceQuad':candidates[0] if len(candidates)==1 else None})
print('probes',len(q['probes']),'candidate quads',len(rows),'occluded',len(report),'exact sources',sum(bool(a.get('sourceQuad')) for a in report));print('origins',collections.Counter((str(a.get('sourceQuad',{}).get('source')) if a.get('sourceQuad') else 'unresolved') for a in report))
(f/'analisis315.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
