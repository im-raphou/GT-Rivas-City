"""Install reviewed, guarded representative hedge candidates in a new layer."""
from pathlib import Path
import json,sys
R,F=map(Path,sys.argv[1:]);d=json.load(open(F/'hedges-selected270.json'))
p=R/'src/game/setos270_data.js';assert not p.exists()
p.write_text('/* PNOA-derived narrow green strips on already mapped divisions. */\nconst hedges270Data='+json.dumps(d['records'],separators=(',',':'))+';\n')
(R/'src/game/setos270.js').write_text((F/'setos270.js').read_text())
p=R/'src/game/orden.txt';s=p.read_text();assert s.count('jardines227.js')==1;p.write_text(s.replace('jardines227.js','jardines227.js\nsetos270_data.js\nsetos270.js'))
(R/'inventario/SETOS-CANDIDATOS-v270.json').write_text(json.dumps(d,separators=(',',':')))
q=R/'pruebas/setos-v270.cjs';s=(R/'pruebas/jardines-v267.cjs').read_text()
s=s.replace('const base=[jardines227,jardines250,jardines251,jardines253][which]','const base=[jardines227,jardines250,jardines251,jardines253,jardines267][which]').replace('for(const which of [0,1,2,3])','for(const which of [0,1,2,3,4])')
i=s.index(' window.qaShot227=')
s=s[:i]+'''
 window.qaHedges270=()=>{
  const H=hedges270,ray=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0)),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),v=new T.Vector3(),hit=new T.Vector3(),m=new T.Matrix4(),bad=[];
  let roots=0,clearance=0,divisions=0,leaves=0,overlap=0,count=0;
  let maxRootError=0;
  const seg=(p,q)=>{const [a,b]=q,dx=b[0]-a[0],dz=b[1]-a[1],t=clampN(((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);};
  for(const {list,low,high}of H.meshes){
   if(!scene.children.includes(low)||!scene.children.includes(high)||low.count!==list.length||high.count!==list.length)bad.push('mesh missing');
   for(const [i,t]of list.entries()){
    count++;const ed=H.edges[t.sourceEdge],source=H.source.find(r=>r.sample===t.id);
    if(ed?.[0]&&source&&t.q.every(p=>seg(p,[[ed[1],ed[2]],[ed[3],ed[4]]])<.006))divisions++;else bad.push(['division',t.id]);
    if(t.samples.every(([x,z])=>H.safe(x,z)))clearance++;else bad.push(['clearance',t.id]);
    low.getMatrixAt(i,m);v.set(0,-.5,0).applyMatrix4(m);
    // Independent ray on actual terrain triangles around the mesh root.
    const S=surveyTerrain([t.x-.03,t.z-.03,t.x+.03,t.z+.03]);ray.origin.set(t.x,t.y+3,t.z);let floor=-Infinity;
    for(const tr of S.query([t.x,t.z,t.x,t.z])){const [p,q,r]=tr.q;a.set(p[0],p[2],p[1]);b.set(q[0],q[2],q[1]);c.set(r[0],r[2],r[1]);if(ray.intersectTriangle(a,b,c,false,hit))floor=Math.max(floor,hit.y);}
    const err=Math.abs(v.y-(floor-.09));maxRootError=Math.max(maxRootError,err);
    if(Number.isFinite(floor)&&Math.hypot(v.x-t.x,v.z-t.z)<.003&&err<.006)roots++;else bad.push(['root',t.id,err]);
    high.getMatrixAt(i,m);v.set(0,0,0).applyMatrix4(m);if(Math.abs(v.y-(t.y+t.height-.12))<.007&&Math.hypot(v.x-t.x,v.z-t.z)<.003)leaves++;else bad.push(['crown',t.id]);
    if(H.pieces.some(u=>u.id!==t.id&&t.samples.some(p=>seg(p,u.q)<t.width*.51))){overlap++;bad.push(['overlap',t.id]);}
   }
  }
  return {source:H.source.length,acceptedIds:new Set(H.pieces.map(t=>t.id)).size,pieces:count,candidates:H.candidates,rejected:H.rejected,length:H.length,roots,clearance,divisions,leaves,maxRootError,overlap,bad};
 };
''' + s[i:]
s=s.replace('const q=await p.evaluate(()=>qaJardines227());','const q=await p.evaluate(()=>qaJardines227());const hedge=await p.evaluate(()=>qaHedges270());console.log(JSON.stringify({hedge}));assert.equal(hedge.pieces,hedge.roots);assert.equal(hedge.pieces,hedge.clearance);assert.equal(hedge.pieces,hedge.divisions);assert.equal(hedge.pieces,hedge.leaves);assert.equal(hedge.overlap,0);assert.deepEqual(hedge.bad,[]);assert.ok(hedge.pieces>30);')
q.write_text(s)
