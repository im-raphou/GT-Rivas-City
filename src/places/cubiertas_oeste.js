/* One four-plane roof across the two surveyed top-level halves.
   The common datum is the taller original eave, without changing body height
   or collision. Roof pitch is an estimate from the observed roof family. */
const westHipCache=new Map();
function oesteHipProfile(id,q,level){
 const source=westHipData[id];
 if(!source||level!==source[7])return null;
 const [family,,,,,,,levels,ids]=source;
 let meta=westHipCache.get(family);
 if(!meta){
  const origins=ids.map(i=>D.b.find(r=>r[3]===i)?.[0]);
  if(origins.some(p=>!p))throw new Error('Pareado de cubierta sin huella original');
  const heights=origins.map(p=>datumOf(p).cy+levels*2.78+.47);
  if(Math.max(...heights)-Math.min(...heights)>.65)throw new Error('Desnivel de pareado no validado');
  meta={eave:Math.max(...heights),delta:Math.max(...heights)-Math.min(...heights),ids};
  westHipCache.set(family,meta);
 }
 return {...pareadoRoofProfile(id,q,source,meta.eave),delta:meta.delta,capSamples:[]};
}
function westHipShared(roof,id,e){
 const other=roof.ids.find(i=>i!==id),parts=westCoreFit[other]?.parts||[];
 const at=(u,off)=>[e.a[0]+(e.b[0]-e.a[0])*u+e.nx*off,e.a[1]+(e.b[1]-e.a[1])*u+e.nz*off];
 return [.16,.84].every(u=>parts.some(([level,p])=>level===roof.levels&&inside(...at(u,.025),p)));
}
