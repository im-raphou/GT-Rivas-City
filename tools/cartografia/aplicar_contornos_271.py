"""Replace only visually confirmed authoritative main exterior contours.
Preserve existing explicit roof palette; geometry and collision change tested."""
from pathlib import Path
import json,sys,collections
R,F=map(Path,sys.argv[1:]);records=json.load(open(F/'guarded271_cm.json'));lookup={r['id']:r for r in records}
def rd(f,v):
 p=R/f;s=p.read_text();i=s.index('const '+v+'=')+len('const '+v+'=');d,n=json.JSONDecoder().raw_decode(s[i:]);return p,s,i,d,n
def wr(p,s,i,d,n):p.write_text(s[:i]+json.dumps(d,separators=(',',':'),ensure_ascii=False)+s[i+n:])
pal=rd('src/places/tonos_cubiertas_221_data.js','roofPalette221Data')[3]
for source,file,var in [('sector','src/places/alturas_bordes_data.js','coreEdgeFit'),('expansion','src/places/alturas_este_norte_data.js','residentialEastData')]:
 p,s,i,d,n=rd(file,var)
 data=R/'data'/f'{source}.json';a=json.load(open(data));seen=set()
 for row in a['b']:
  id=row[3];r=lookup.get(id)
  if not r or r['source']!=source:continue
  assert row[0]==r['old'] and id not in d and id not in seen;seen.add(id)
  row[0]=r['q'];row[4]=r['profile']
  v={'group':r['frame'],'areaGroup':r['frame'],'edgeBatch':271,'edgeMethod':'authoritative-contour-replacement','profile':r['profile'],'tone':'original','parts':[[lv,rr[0] if source=='sector' else rr]for lv,rr in r['parts']]}
  if source=='sector':v['holes']={}
  if id in pal:v['preservePalette265']=True
  d[id]=v
 assert len(seen)==sum(r['source']==source for r in records)
 wr(p,s,i,d,n);data.write_text(json.dumps(a,separators=(',',':'),ensure_ascii=False))
p=R/'src/places/facades.js';s=p.read_text().replace('west?.edgeBatch===265)','west?.edgeBatch===265||west?.edgeBatch===271)');p.write_text(s)
(R/'inventario/CONTORNOS-DIRECTOS-v271.json').write_text(json.dumps({'records':records,'audit':{'sourceCandidates':56,'selected':len(records),'reclassified':sum(r['profile']!=r['oldProfile']for r in records),'palette':sum(r['id']in pal for r in records)}},separators=(',',':')))
q=R/'pruebas/regresion-contornos-v271.cjs';s=(R/'pruebas/regresion-volumenes-mixtos-v265.cjs').read_text()
s=s.replace('coreEdgeFit[id].edgeBatch!==265','coreEdgeFit[id].edgeBatch!==265&&coreEdgeFit[id].edgeBatch!==271').replace('residentialEastData[r.id].edgeBatch!==265','residentialEastData[r.id].edgeBatch!==265&&residentialEastData[r.id].edgeBatch!==271')
s=s.replace('window.qaMixed265=()=>{','window.qaMixed265=(batch=265)=>{').replace('if(data.edgeBatch!==265)continue','if(data.edgeBatch!==batch)continue')
i=s.index(' window.qaMixedShot265=')
s=s[:i]+'''
 window.qaCollider271=(records,base)=>{
  const items=records.map(r=>({id:r.id,old:JSON.stringify(r.old),now:JSON.stringify(r.q)}));
  const keys=new Set(items.map(r=>base?r.old:r.now));const matched={},other=[];
  for(const b of blocks){const q=JSON.stringify(b.q);if(keys.has(q)){matched[q]=(matched[q]||0)+1;}else other.push(b);}
  return {matched:items.map(r=>[r.id,matched[base?r.old:r.now]||0]),other:JSON.stringify(other),total:blocks.length};
 };
''' + s[i:]
# old hash will intentionally change. Assert all unrelated blocks exactly equal to baseline,
# and every targeted original/new collision appears exactly once.
s=s.replace("const raw=await p.evaluate(()=>qaBlocks216()),colliderHash=crypto.createHash('sha256').update(raw).digest('hex');", """const raw=await p.evaluate(()=>qaBlocks216()),colliderHash=crypto.createHash('sha256').update(raw).digest('hex');
  const spec=JSON.parse(fs.readFileSync('inventario/CONTORNOS-DIRECTOS-v271.json')),base=!!process.env.QA_BASELINE;
  const changed=await p.evaluate(([r,b])=>qaCollider271(r,b),[spec.records,base]);
  const normalized={matched:changed.matched,otherHash:crypto.createHash('sha256').update(changed.other).digest('hex'),total:changed.total};
  console.log(JSON.stringify({normalized,base,mobile:m,errors,network}));
  assert.ok(normalized.matched.every(x=>x[1]===1));assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  if(base)return;
  if(process.env.QA_COMPARE){const before=JSON.parse(fs.readFileSync(process.env.QA_COMPARE,'utf8').split('\\n').find(l=>l.startsWith('{'))).normalized;assert.deepEqual(normalized,before);}
  """)
s=s.replace("assert.equal(colliderHash,'c2229c0c24557b0988322924f977cf33f7a3985770c5dd496effcb7d4673a431');","const direct=await p.evaluate(()=>qaMixed265(271));console.log(JSON.stringify({direct,mobile:m}));assert.equal(direct.count,spec.records.length);assert.equal(direct.pieces,spec.records.reduce((n,r)=>n+r.parts.length,0));assert.equal(direct.palette,spec.audit.palette);assert.equal(direct.roofChecks,direct.roofHit);assert.equal(direct.wallChecks,direct.wallHit);assert.equal(direct.upperChecks,direct.upperHit);assert.equal(direct.road,0);assert.equal(direct.wrongCollider,0);assert.deepEqual(direct.bad,[]);")
q.write_text(s)
