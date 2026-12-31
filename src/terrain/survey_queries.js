/* Broad-phase gridding only. Retain the original geometry tests and triangle order. */
const surveyOverlap=(a,b)=>a[0]<=b[2]&&b[0]<=a[2]&&a[1]<=b[3]&&b[1]<=a[3];
const surveyBounds=q=>{
 let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
 for(let i=0;i<q.length;i++){const p=q[i],x=p[0],z=p[1];l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,z);b=Math.max(b,z);}
 return [l,t,r,b];
};
/* Exact intersection of a point list's bounding box with a query box.
 * Only immutable canonical boot road and outer parcel rings are remembered.
 * No global caching of temporary/mutable polygons. Release at first playable
 * frame along with the other survey initialization caches. */
let surveyBootBounds783=new WeakMap();
const surveyBoundsStats783=globalThis.rivasBounds783={calls:0,cached:0,compared:0,remembered:0,released:false};
function surveyRemember783(q,b){if(!surveyBoundsStats783.released&&!surveyBootBounds783.has(q)){surveyBootBounds783.set(q,b);surveyBoundsStats783.remembered++;}return b;}
function surveyIntersects783(B,q){
 if(globalThis.__RIVAS_BOUNDS_BASELINE783__===true)return surveyOverlap(B,surveyBounds(q));
 let result=false;
 const cached=surveyBootBounds783.get(q);
 surveyBoundsStats783.calls++;
 if(cached){surveyBoundsStats783.cached++;result=surveyOverlap(B,cached);}
 else if(!q.length)result=surveyOverlap(B,surveyBounds(q));
 else{
  // No temporary AABB array. Equivalent directional witnesses, including
  // signed zero and infinities; malformed/non-numeric input uses old path.
  let a=false,b=false,c=false,d=false,valid=true;
  for(let i=0;i<q.length;i++){const p=q[i],x=p[0],z=p[1];if(typeof x!=='number'||typeof z!=='number'||x!==x||z!==z){valid=false;break;}if(x>=B[0])a=true;if(x<=B[2])b=true;if(z>=B[1])c=true;if(z<=B[3])d=true;}
  result=valid?a&&b&&c&&d:surveyOverlap(B,surveyBounds(q));
 }
 if(globalThis.__RIVAS_BOUNDS_COMPARE783__===true){surveyBoundsStats783.compared++;if(result!==surveyOverlap(B,surveyBounds(q)))throw Error('Survey bounds 783 mismatch');}
 return result;
}
const canonicalBoundsStats793=globalThis.rivasCanonicalBounds793={calls:0,hits:0,compared:0};
function canonicalBounds793(q){
 const cached=surveyBootBounds783.get(q);canonicalBoundsStats793.calls++;
 if(!cached)return surveyBounds(q);canonicalBoundsStats793.hits++;
 if(globalThis.__RIVAS_CANONICAL_COMPARE793__===true){const old=surveyBounds(q);canonicalBoundsStats793.compared++;if(!old.every((x,i)=>Object.is(x,cached[i])))throw Error('Canonical parcel bounds mismatch');}
 return cached;
}
function releaseSurveyBounds783(){surveyBootBounds783=new WeakMap();surveyBoundsStats783.released=true;}

function surveyGrid(cell){
 const bins=new Map(),empty=Object.freeze([]),num=x=>Math.floor(x/cell),id=(x,z)=>x+':'+z;
 // Exact injective numeric key in the playable world's cell range.
 // Keep the original string API for diagnostic/external callers and
 // fall back to the original string key outside the bounded range.
 const key=(x,z)=>x>=-1048576&&x<1048576&&z>=-524288&&z<524288?x*1048576+z:id(x,z);
 function eachCell(b,cb){
  for(let x=num(b[0]);x<=num(b[2]);x++)for(let z=num(b[1]);z<=num(b[3]);z++)cb(x,z);
 }
 function each(b,cb){eachCell(b,(x,z)=>cb(id(x,z)));}
 function addRect(l,t,r,b,item){const x0=num(l),x1=num(r),z0=num(t),z1=num(b);for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const k=key(x,z),row=bins.get(k);if(row)row.push(item);else bins.set(k,[item]);}}
 function add(b,item){addRect(b[0],b[1],b[2],b[3],item);}
 const atCell=(x,z)=>bins.get(key(x,z))||empty;
 function byKey(k){if(typeof k!=='string')return bins.get(k)||empty;const at=k.indexOf(':');return atCell(Number(k.slice(0,at)),Number(k.slice(at+1)));}
 return {add,addRect,each,eachCell,atCell,at:(x,z)=>atCell(num(x),num(z)),byKey,clear:()=>bins.clear()};
}
/* Reuse the immutable source road registry. The app already appended every
 * expansion road to D.r. Repeating the same object references in boolean
 * surface masks cannot change the result, but doubles many local queries. */
const surveyRoadSource378=(()=>{
 if(!mobileStream||globalThis.__RIVAS_QA===true||globalThis.__RIVAS_SURVEY_BASELINE378__===true)return {enabled:false};
 const all=new Set(D.r);if(!EXPANSION.r.every(r=>all.has(r)))return {enabled:false};
 const grid=surveyGrid(160),bounds=D.r.map(([q])=>surveyRemember783(q,surveyBounds(q)));bounds.forEach((b,i)=>grid.add(b,i));
 return {enabled:true,grid,bounds,queries:0,compared:0,returned:0,source:D.r.length,duplicate:EXPANSION.r.length};
})();
const surveyMergedWays378=()=>surveyRoadSource378.enabled?D.r:[...D.r,...EXPANSION.r];
function surveyRoadsNear378(bounds,east=false){
 if(!surveyRoadSource378.enabled||surveyRoadSource378.released)return east?[...D.r,...EXPANSION.r]:D.r;
 const source=surveyRoadSource378,found=new Set();
 source.grid.eachCell(bounds,(x,z)=>{for(const i of source.grid.atCell(x,z))if(surveyOverlap(bounds,source.bounds[i]))found.add(i);});
 const ids=[...found].sort((a,b)=>a-b),result=ids.map(i=>D.r[i]);source.queries++;source.returned+=result.length;
 if(globalThis.__RIVAS_SURVEY_COMPARE378__===true){const expected=D.r.filter(([q])=>surveyOverlap(bounds,surveyBounds(q)));if(result.length!==expected.length||result.some((x,i)=>x!==expected[i]))throw Error('Survey source broadphase mismatch');source.compared++;}
 return result;
}
function releaseSurveyRoads378(){const s=surveyRoadSource378;if(s.enabled&&!s.released){s.grid.clear();s.bounds.length=0;s.released=true;}}
function surveyFootprints(polygons){
 const lookup=surveyGrid(12);
 for(const q of polygons){const b=surveyBounds(q);lookup.add(b,[b,q]);}
 return (x,z)=>{for(const [b,q] of lookup.at(x,z)){if(x>=b[0]&&x<=b[2]&&z>=b[1]&&z<=b[3]&&fundInside(x,z,q))return true;}return false;};
}
const wayMaskStats771=globalThis.rivasWayMask771={builds:0,segments:0,buildMs:0,legacyBuildMs:0,compared:0,legacyCalls:0,suizaEdges:0,suizaCompared:0,suizaScalarMs:0,suizaLegacyMs:0};
function surveyWayMaskLegacy771(ways,maxExtra=0,useSquaredRoot=false){
 const lookup=surveyGrid(12);
 for(const [q,margin] of ways)for(let i=1;i<q.length;i++){
  const [x,z]=q[i-1],[X,Z]=q[i],u=X-x,v=Z-z,d=u*u+v*v||1,r=margin+maxExtra;
  const b=[Math.min(x,X)-r,Math.min(z,Z)-r,Math.max(x,X)+r,Math.max(z,Z)+r];
  lookup.add(b,[x,z,u,v,d,margin,b]);
 }
 return (x,z,extra=0)=>{
  const rows=lookup.at(x,z);
  for(let i=0;i<rows.length;i++){
   const row=rows[i],B=row[6];
   if(x<B[0]||x>B[2]||z<B[1]||z>B[3])continue;
   const a=row[0],b=row[1],u=row[2],v=row[3],d=row[4],r=row[5],f=clampN(((x-a)*u+(z-b)*v)/d,0,1);
   const dx=x-a-u*f,dz=z-b-v*f,limit=r+extra;
   if(useSquaredRoot){if(Math.sqrt(dx**2+dz**2)<limit)return true;continue;}
   if(limit<=0)continue;
   const dist2=dx*dx+dz*dz,limit2=limit*limit;
   // Avoid an expensive hypot far from the decision boundary. Near it, or
   // for non-finite arithmetic, use exactly the previous comparison.
   const tolerance=32*Number.EPSILON*Math.max(1,dist2,limit2);
   if(Number.isFinite(dist2)&&Number.isFinite(limit2)){
    if(dist2<limit2-tolerance)return true;
    if(dist2>limit2+tolerance)continue;
   }
   if(Math.hypot(dx,dz)<limit)return true;
  }
  return false;
 };
}
/* Exact on-demand 12 m road-mask cells for sparse, world-wide exterior details.
 * Coarse way bounds never exclude a segment the original fine grid would include.
 * Keep per-cell segment order and all original distance arithmetic. */
const wayMaskLazyStats807=globalThis.rivasWayMaskLazy807=[];
function surveyWayMaskLazy807(ways,maxExtra=0,useSquaredRoot=false,label=''){
 if(!mobileStream||globalThis.__RIVAS_QA===true||globalThis.__RIVAS_WAYMASK_BASELINE771__===true||globalThis.__RIVAS_WAYMASK_LAZY_BASELINE807__===true)return surveyWayMask(ways,maxExtra,useSquaredRoot);
 const start=performance.now(),coarse=surveyGrid(96),fine=new Map(),stat={label,ways:ways.length,segments:0,coarseRefs:0,buildMs:0,fillMs:0,queries:0,cellsBuilt:0,rowsBuilt:0,coarseCandidates:0,segmentChecks:0,compared:0,peak:0};
 for(const [q,margin]of ways){
  if(q.length<2)continue;
  if(!Number.isFinite(margin)||!Number.isFinite(maxExtra)||margin+maxExtra<0||q.some(p=>!Number.isFinite(p[0])||!Number.isFinite(p[1])))return surveyWayMask(ways,maxExtra,useSquaredRoot);
  const [l,t,R,b]=canonicalBounds793(q),r=margin+maxExtra;
  const a=l-r,c=t-r,d=R+r,e=b+r;
  coarse.addRect(a,c,d,e,{q,margin,r});stat.segments+=q.length-1;
  stat.coarseRefs+=(Math.floor(d/96)-Math.floor(a/96)+1)*(Math.floor(e/96)-Math.floor(c/96)+1);
 }
 stat.buildMs=performance.now()-start;wayMaskLazyStats807.push(stat);
 function rowsAt(x,z){
  const cx=Math.floor(x/12),cz=Math.floor(z/12),key=cx+':'+cz;
  if(fine.has(key))return fine.get(key);
  const t0=performance.now(),rows=[];const candidates=coarse.at(x,z);stat.coarseCandidates+=candidates.length;
  for(const {q,margin,r}of candidates)for(let i=1;i<q.length;i++){
   const [a,b]=q[i-1],[X,Z]=q[i],u=X-a,v=Z-b,d=u*u+v*v||1,l=Math.min(a,X)-r,t=Math.min(b,Z)-r,R=Math.max(a,X)+r,B=Math.max(b,Z)+r;stat.segmentChecks++;
   if(cx<Math.floor(l/12)||cx>Math.floor(R/12)||cz<Math.floor(t/12)||cz>Math.floor(B/12))continue;
   rows.push([a,b,u,v,d,margin,l,t,R,B]);
  }
  if(fine.size>=2048)fine.delete(fine.keys().next().value);
  fine.set(key,rows);stat.cellsBuilt++;stat.rowsBuilt+=rows.length;stat.peak=Math.max(stat.peak,fine.size);stat.fillMs+=performance.now()-t0;return rows;
 }
 function query(x,z,extra=0){
  stat.queries++;const rows=rowsAt(x,z);
  for(let i=0;i<rows.length;i++){
   const row=rows[i];
   if(x<row[6]||x>row[8]||z<row[7]||z>row[9])continue;
   const a=row[0],b=row[1],u=row[2],v=row[3],d=row[4],r=row[5],f=clampN(((x-a)*u+(z-b)*v)/d,0,1);
   const dx=x-a-u*f,dz=z-b-v*f,limit=r+extra;
   if(useSquaredRoot){if(Math.sqrt(dx**2+dz**2)<limit)return true;continue;}
   if(limit<=0)continue;
   const dist2=dx*dx+dz*dz,limit2=limit*limit;
   const tolerance=32*Number.EPSILON*Math.max(1,dist2,limit2);
   if(Number.isFinite(dist2)&&Number.isFinite(limit2)){
    if(dist2<limit2-tolerance)return true;
    if(dist2>limit2+tolerance)continue;
   }
   if(Math.hypot(dx,dz)<limit)return true;
  }
  return false;
 }
 if(globalThis.__RIVAS_WAYMASK_LAZY_COMPARE807__===true){const baseline=surveyWayMask(ways,maxExtra,useSquaredRoot);return(x,z,extra=0)=>{const a=query(x,z,extra),b=baseline(x,z,extra);stat.compared++;if(a!==b)throw Error('Lazy way mask differs: '+label+' '+x+','+z+' '+extra);return a;};}
 return query;
}
function surveyWayMask(ways,maxExtra=0,useSquaredRoot=false){
 if(globalThis.__RIVAS_WAYMASK_BASELINE771__===true){const t=performance.now(),q=surveyWayMaskLegacy771(ways,maxExtra,useSquaredRoot);wayMaskStats771.legacyBuildMs+=performance.now()-t;wayMaskStats771.legacyCalls++;return q;}
 const t0=performance.now(),lookup=surveyGrid(12);let segments=0;
 for(const [q,margin] of ways)for(let i=1;i<q.length;i++){
  const [x,z]=q[i-1],[X,Z]=q[i],u=X-x,v=Z-z,d=u*u+v*v||1,r=margin+maxExtra;
  const l=Math.min(x,X)-r,t=Math.min(z,Z)-r,R=Math.max(x,X)+r,b=Math.max(z,Z)+r;
  lookup.addRect(l,t,R,b,[x,z,u,v,d,margin,l,t,R,b]);segments++;
 }
 wayMaskStats771.builds++;wayMaskStats771.segments+=segments;wayMaskStats771.buildMs+=performance.now()-t0;
 const query=(x,z,extra=0)=>{
  const rows=lookup.at(x,z);
  for(let i=0;i<rows.length;i++){
   const row=rows[i];
   if(x<row[6]||x>row[8]||z<row[7]||z>row[9])continue;
   const a=row[0],b=row[1],u=row[2],v=row[3],d=row[4],r=row[5],f=clampN(((x-a)*u+(z-b)*v)/d,0,1);
   const dx=x-a-u*f,dz=z-b-v*f,limit=r+extra;
   if(useSquaredRoot){if(Math.sqrt(dx**2+dz**2)<limit)return true;continue;}
   if(limit<=0)continue;
   const dist2=dx*dx+dz*dz,limit2=limit*limit;
   const tolerance=32*Number.EPSILON*Math.max(1,dist2,limit2);
   if(Number.isFinite(dist2)&&Number.isFinite(limit2)){
    if(dist2<limit2-tolerance)return true;
    if(dist2>limit2+tolerance)continue;
   }
   if(Math.hypot(dx,dz)<limit)return true;
  }
  return false;
 };
 if(globalThis.__RIVAS_WAYMASK_COMPARE771__===true){const t=performance.now(),old=surveyWayMaskLegacy771(ways,maxExtra,useSquaredRoot);wayMaskStats771.legacyBuildMs+=performance.now()-t;return(x,z,extra=0)=>{const a=query(x,z,extra),b=old(x,z,extra);wayMaskStats771.compared++;if(a!==b)throw Error('Survey way mask scalar mismatch');return a;};}
 return query;
}
/* Exact candidate selection for repeated local terrain surveys. The original
 * block bounds and triangle order remain authoritative; weak keys track only
 * the geometry currently in use, including streamed tile replacements. */
let terrainBlockIndexes809=new WeakMap();
function releaseTerrainBlockIndexes809(){terrainBlockIndexes809=new WeakMap();}
const terrainBlockStats809=globalThis.rivasTerrainBlocks809={queries:0,indexed:0,builds:0,coarseRefs:0,oldChecks:0,newChecks:0,compared:0,buildMs:0,lookupMs:0};
function terrainBlockCandidates809(g,blocks,bounds){
 const stat=terrainBlockStats809;stat.queries++;stat.oldChecks+=blocks.length;
 const all=()=>{stat.newChecks+=blocks.length;return blocks;};
 if(!mobileStream||globalThis.__RIVAS_QA===true||globalThis.__RIVAS_TERRAINBLOCK_BASELINE809__===true||blocks.length<64||bounds.length<4||!bounds.every(Number.isFinite)||bounds[0]>bounds[2]||bounds[1]>bounds[3])return all();
 const x0=Math.floor(bounds[0]/64),z0=Math.floor(bounds[1]/64),x1=Math.floor(bounds[2]/64),z1=Math.floor(bounds[3]/64),cells=(x1-x0+1)*(z1-z0+1);
 if(!Number.isSafeInteger(cells)||cells>blocks.length/2)return all();
 let state=terrainBlockIndexes809.get(g);if(!state||state.blocks!==blocks){state={blocks,queries:0,grid:null};terrainBlockIndexes809.set(g,state);}state.queries++;
 if(!state.grid){if(state.queries<2)return all();const t=performance.now(),grid=surveyGrid(64);for(let i=0;i<blocks.length;i++){const b=blocks[i];grid.add(b,i);stat.coarseRefs+=(Math.floor(b[2]/64)-Math.floor(b[0]/64)+1)*(Math.floor(b[3]/64)-Math.floor(b[1]/64)+1);}state.grid=grid;stat.builds++;stat.buildMs+=performance.now()-t;}
 const t=performance.now();let ids;
 if(x0===x1&&z0===z1)ids=state.grid.atCell(x0,z0);else{const found=new Set();state.grid.eachCell(bounds,(x,z)=>{for(const i of state.grid.atCell(x,z))found.add(i);});ids=[...found].sort((a,b)=>a-b);}
 const rows=ids.map(i=>blocks[i]);stat.indexed++;stat.newChecks+=rows.length;stat.lookupMs+=performance.now()-t;
 if(globalThis.__RIVAS_TERRAINBLOCK_COMPARE809__===true){const expected=blocks.filter(b=>surveyOverlap(bounds,b)),actual=rows.filter(b=>surveyOverlap(bounds,b));stat.compared++;if(actual.length!==expected.length||actual.some((b,i)=>b!==expected[i]))throw Error('Terrain block index mismatch');}
 return rows;
}
const surveyedTerrainBlocks=new WeakMap();
function surveyTerrain(bounds){
 const data=[];
 for(const m of scene.children){
  if(!m.name.endsWith(' TERRAIN'))continue;
  const g=m.geometry,v=g.attributes.position,j=g.index,total=j?.count??v.count;
  if(!g.boundingBox)g.computeBoundingBox();
  const {min,max}=g.boundingBox;
  if(!surveyOverlap(bounds,[min.x,min.z,max.x,max.z]))continue;
  let blocks=surveyedTerrainBlocks.get(g);
  if(!blocks){
   blocks=[];
   // Packs of 64 contiguous triangles preserve source locality and ordering.
   for(let i=0;i<total;i+=192){
    const end=Math.min(i+192,total);
    let L=Infinity,R=-Infinity,T=Infinity,B=-Infinity;
    for(let n=i;n<end;n++){
     const ix=j?j.getX(n):n,x=v.getX(ix),z=v.getZ(ix);
     L=Math.min(L,x);R=Math.max(R,x);T=Math.min(T,z);B=Math.max(B,z);
    }
    blocks.push([L,T,R,B,i,end]);
   }
   surveyedTerrainBlocks.set(g,blocks);
  }
  for(const block of terrainBlockCandidates809(g,blocks,bounds)){
   if(!surveyOverlap(bounds,block))continue;
   for(let i=block[4];i<block[5];i+=3){
    const a=j?j.getX(i):i,b=j?j.getX(i+1):i+1,c=j?j.getX(i+2):i+2;
    const ax=v.getX(a),bx=v.getX(b),cx=v.getX(c),az=v.getZ(a),bz=v.getZ(b),cz=v.getZ(c);
    const B=[Math.min(ax,bx,cx),Math.min(az,bz,cz),Math.max(ax,bx,cx),Math.max(az,bz,cz)];
    if(!surveyOverlap(bounds,B))continue;
    const D=(bx-ax)*(cz-az)-(bz-az)*(cx-ax);
    if(Math.abs(D)<=1e-8)continue;
    data.push({B,D,q:[[ax,az,v.getY(a)],[bx,bz,v.getY(b)],[cx,cz,v.getY(c)]]});
   }
  }
 }
 const grid=surveyGrid(16);
 data.forEach((v,i)=>grid.add(v.B,i));
 return {data, query(b){
  // A single cell is already in original triangle-index order and
  // contains each triangle at most once. No temporary Set/sort needed.
  const x=Math.floor(b[0]/16),z=Math.floor(b[1]/16);
  if(x===Math.floor(b[2]/16)&&z===Math.floor(b[3]/16)){
   const out=[];
   for(const i of grid.atCell(x,z)){const v=data[i];if(surveyOverlap(b,v.B))out.push(v);}
   return out;
  }
  const found=new Set();
  grid.eachCell(b,(x,z)=>{for(const i of grid.atCell(x,z))if(surveyOverlap(b,data[i].B))found.add(i);});
  return [...found].sort((a,b)=>a-b).map(i=>data[i]);
 }};
}
