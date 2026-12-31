from pathlib import Path
import sys
R=Path(sys.argv[1]);s=(R/'pruebas/usos-v283.cjs').read_text();s=s.replace('283','286');s=s.replace("JSON.parse(fs.readFileSync('inventario/USOS-NORESIDENCIALES-v286.json')).map", "JSON.parse(fs.readFileSync('inventario/USOS-PARTES-v286.json')).records.map")
s=s.replace('roofVertices:v.roof.length/3,','roofVertices:v.roof.length/3,')
# Add actual min/max heights of emitted target roof materials.
a='result[r.id]={source:r.source,';assert s.count(a)==1
s=s.replace(a,"result[r.id]={roofMin:Math.min(...v.roof.filter((_,i)=>i%3===1)),roofMax:Math.max(...v.roof.filter((_,i)=>i%3===1)),source:r.source,")
a=' window.qaShotUses286=';assert s.count(a)==1
s=s.replace(a,''' window.qaSolar286=()=>{
  if(typeof solar286Audit==='undefined')return null;
  const data=solar286Audit,q=D.b.find(r=>r[3]==='960679385')[0],bounds=surveyBounds(q),roof=[];
  for(const m of scene.children.filter(m=>m.material===roofsMaterial)){
   const g=m.geometry,a=g.attributes.position,c=g.attributes.color;
   for(let i=0;i<a.count;i+=3){const p=[0,1,2].map(j=>new T.Vector3(a.getX(i+j),a.getY(i+j),a.getZ(i+j)));const x=(p[0].x+p[1].x+p[2].x)/3,z=(p[0].z+p[1].z+p[2].z)/3;
    if(x>=bounds[0]&&x<=bounds[2]&&z>=bounds[1]&&z<=bounds[3]&&inside(x,z,q))roof.push({p,color:[c.getX(i),c.getY(i),c.getZ(i)]});
   }
  }
  const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0)),hit=new T.Vector3(),bad=[];let checks=0,topHits=0,baseHits=0;
  for(const a of data){for(const p of a.q)if(!inside(...p,q))bad.push('outside');const M=a.q.reduce((v,p)=>[v[0]+p[0]/4,v[1]+p[1]/4],[0,0]);
   for(const p of [M,a.q[0].map((x,i)=>x*.75+M[i]*.25),a.q[2].map((x,i)=>x*.75+M[i]*.25)]){
    checks++;ray.origin.set(p[0],a.y+2,p[1]);let top=-Infinity,match=false,base=false;
    for(const t of roof)if(ray.intersectTriangle(...t.p,false,hit)){top=Math.max(top,hit.y);if(Math.abs(hit.y-a.y)<.004&&t.color.every((c,i)=>Math.abs(c-a.color[i])<.00002))match=true;if(Math.abs(hit.y-a.base)<.004)base=true;}
    if(match&&Math.abs(top-a.y)<.004)topHits++;else bad.push('top');if(base)baseHits++;else bad.push('support');
   }
  }
  return {modules:data.length,checks,topHits,baseHits,bad};
 };
 window.qaShotUses286=''')
s=s.replace('const q=await p.evaluate(()=>qaUses286());console.log(JSON.stringify({mobile,q,errors,network}));','const q=await p.evaluate(()=>qaUses286()),solar=await p.evaluate(()=>qaSolar286());console.log(JSON.stringify({mobile,q,solar,errors,network}));')
s=s.replace("['658257721','670610052','445796658']","['100391838','960679385','1514035533']")
a=s.index("  for(const k of ['geometry','unrelated','collider'])");b=s.index('\n }finally',a)
s=s[:a]+'''  for(const k of ['unrelated','collider'])assert.equal(q[k],old[k],k);
  assert.ok(solar&&solar.modules===131&&solar.checks===393&&solar.topHits===solar.checks&&solar.baseHits===solar.checks);assert.deepEqual(solar.bad,[]);
  const spec=JSON.parse(fs.readFileSync('inventario/USOS-PARTES-v286.json')).records;
  for(const [id,v]of Object.entries(q.result)){
   const a=old.result[id],r=spec.find(x=>x.id===id);
   assert.equal(v.source,a.source);assert.notEqual(v.wallColor,a.wallColor,id+' wall');
   if(r.preserveRoofPalette)assert.equal(v.roofColor,a.roofColor,id+' preserved palette');else assert.notEqual(v.roofColor,a.roofColor,id+' roof');
   if(id==='100391838'){assert.ok(Math.abs((v.roofMax-a.roofMax)-(9-r.oldHeight))<.002);assert.notEqual(v.wall,a.wall);}
   else if(id==='960679385'){assert.ok(Math.abs(v.roofMax-a.roofMax-.075)<.002);assert.equal(v.roofVertices,a.roofVertices+131*6);assert.equal(v.wall,a.wall);}
   else{assert.equal(v.wall,a.wall,id+' wall positions');assert.equal(v.roof,a.roof,id+' roof positions');assert.equal(v.roofVertices,a.roofVertices);}
   assert.ok(v.types[r.family]>0,id+' updated family');assert.ok(v.floors[1]>0,id+' one mapped level');
  }
''' +s[b:]
(R/'pruebas/usos-v286.cjs').write_text(s)
