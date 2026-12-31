/* Reference-derived representative garden foliage. Actual existing ground
   mesh anchoring, no changes to plot boundaries, collision, routing,
   private access, species or individual tree registration. */
const buildJardines227=(data,priorItems=[],newLayer=false,layerName="v250",tileSize=240,verifiedPlotLimit=Infinity)=>{
 if(mobileLite)return {items:[],meshes:[],deferred:true};
 const input=Object.entries(data).flatMap(([zone,rows])=>rows.map(([x,z,r,kind])=>({zone,x,z,r,kind})));
 const bounds=surveyBounds(input.map(t=>[t.x,t.z]));
 const ways=surveyRoadsNear378(bounds,true).filter(r=>surveyIntersects783(bounds,r[0]));
 const road=surveyWayMask(ways.filter(r=>/^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service|living_street|cycleway|.*_link)$/.test(r[2])).map(([q,w])=>[q,w*.5+.28]),1);
 const paths=surveyWayMask(ways.filter(r=>/^(footway|pedestrian|path|steps|track|cycleway)$/.test(r[2])).map(([q,w])=>[q,w*.5+.18]),.5);
 const old=[...D.t,...EXPANSION.t,...coreTrees.positions,...almendrosTrees.out.map(t=>[t.x,t.z]),
  ...expansionBuildings.courtyardTrees.map(t=>t.p),
  ...[covibarEntorno,covibarNorthStreet,covibarComplexGround,partijaGround,clarinGround,santaMartaGround,choperaCourtGround,...westGreen].flatMap(a=>a.trees.map(t=>[t.x,t.z])),
  ...mappedFurniture209.accepted.tree.map(r=>[r.x,r.z]),...olivarPartija.trees.map(t=>[t.x,t.z]),
  ...gardenEdges105.placed,...pareadosStreetEdges.green.placed];
 const occ=surveyGrid(8),occupy=(x,z,r,prior=false)=>occ.add([x-(newLayer?6.6:3.5),z-(newLayer?6.6:3.5),x+(newLayer?6.6:3.5),z+(newLayer?6.6:3.5)],{x,z,r,prior});
 for(const [x,z]of old)if(x>=bounds[0]-5&&x<=bounds[2]+5&&z>=bounds[1]-5&&z<=bounds[3]+5)occupy(x,z,1.1,true);
 const safe=(x,z)=>clear(x,z,true)&&!road(x,z)&&!paths(x,z)&&!curbGrid.surfaceBlocked(x,z)&&!outsideCut(x,z)&&urbanPlots.mask(x,z);
 // Parcel divisions can run through adjacent outdoor ground pieces.
 // Protect the actual mapped boundary centre, not just polygon margins.
 const edgeGuard=surveyWayMask(readUrbanPlots289().edges.filter(([t,x,z,u,v])=>surveyOverlap(bounds,[Math.min(x,u),Math.min(z,v),Math.max(x,u),Math.max(z,v)])).map(([t,x,z,u,v])=>[[[x,z],[u,v]],.20]),.2);
 const cells=new Map(),cell=8,base=4096,key=(x,z)=>x*base+z;
 // Preserve the original garden layer verbatim. New plants use the old
 // accepted roots as an additional clearance mask, never replace them.
 for(const t of priorItems)if(t.x>=bounds[0]-7&&t.x<=bounds[2]+7&&t.z>=bounds[1]-7&&t.z<=bounds[3]+7)occupy(t.x,t.z,t.r,true);
 const plotGrid=newLayer?surveyGrid(8):null;
 // Established garden batches keep the previously verified parcel envelope. New
 // gardens can use expanded plots; do not activate earlier rejected source plants
 // or change their deterministic instance matrices on a parcel-only update.
 if(plotGrid)for(const r of readUrbanPlots289().plots.slice(0,verifiedPlotLimit))if(surveyIntersects783(bounds,r[0]))plotGrid.add(canonicalBounds793(r[0]),r);
 const withinPlot=(x,z)=>plotGrid.at(x,z).some(r=>fundInside(x,z,r[0])&&!r.slice(1).some(q=>fundInside(x,z,q)));
 const newSafe=(x,z)=>safe(x,z)&&!edgeGuard(x,z)&&withinPlot(x,z);
 const candidates=[],rejected={unsafe:0,duplicate:0,ground:0,edge:0};
 for(const t of input){
  const r=t.r,k=t.kind,d=r*.68;
  if(edgeGuard(t.x,t.z)){rejected.edge++;continue;}
  if(newLayer&&![[0,0],...Array.from({length:12},(_,i)=>[Math.cos(i*Math.PI/6)*r*1.04,Math.sin(i*Math.PI/6)*r*1.04])].every(([u,v])=>newSafe(t.x+u,t.z+v))){rejected.unsafe++;continue;}
  if(![[0,0],[d,0],[-d,0],[0,d],[0,-d]].every(([u,v])=>safe(t.x+u,t.z+v))){rejected.unsafe++;continue;}
  if(occ.at(t.x,t.z).some(p=>Math.hypot(p.x-t.x,p.z-t.z)<(newLayer?Math.max(1.65,r+p.r-.12):p.prior?Math.max(1.8,r+.55):Math.max(1.15,(r+p.r)*.72)))){rejected.duplicate++;continue;}
  const index=key(Math.floor(t.x/cell),Math.floor(t.z/cell));
  if(!cells.has(index))cells.set(index,[]);
  t.y=-Infinity;cells.get(index).push(t);candidates.push(t);occupy(t.x,t.z,r);
 }
 // Intersect candidate points with actual emitted float32 ground triangles.
 // Sparse query bins avoid allocating a full-world mesh spatial index.
 let scanned=0,probes=0;
 const X=(ax,az,bx,bz,cx,cz)=>(bx-ax)*(cz-az)-(bz-az)*(cx-ax);
 for(const m of urbanPlots.meshes.ground){
  const g=m.geometry,b=g.boundingBox,p=g.attributes.position.array;
  if(!surveyOverlap(bounds,[b.min.x,b.min.z,b.max.x,b.max.z]))continue;
  let relevant=false;
  for(let x=Math.floor(b.min.x/cell);x<=Math.floor(b.max.x/cell)&&!relevant;x++)
   for(let z=Math.floor(b.min.z/cell);z<=Math.floor(b.max.z/cell);z++)if(cells.has(key(x,z))){relevant=true;break;}
  if(!relevant)continue;
  const index=g.index?.array;for(let i=0,N=index?index.length*3:p.length;i<N;i+=9){
   const a=index?index[i/3]*3:i,b=index?index[i/3+1]*3:i+3,c=index?index[i/3+2]*3:i+6;
   const ax=p[a],ay=p[a+1],az=p[a+2],bx=p[b],by=p[b+1],bz=p[b+2],cx=p[c],cy=p[c+1],cz=p[c+2];
   const l=Math.min(ax,bx,cx),r=Math.max(ax,bx,cx),t=Math.min(az,bz,cz),d=Math.max(az,bz,cz);scanned++;
   let A=null;
   for(let u=Math.floor(l/cell);u<=Math.floor(r/cell);u++)for(let v=Math.floor(t/cell);v<=Math.floor(d/cell);v++){
    const items=cells.get(key(u,v));if(!items)continue;
    for(const k of items){const x=k.x,z=k.z;if(x<l||x>r||z<t||z>d)continue;probes++;
     if(A===null)A=X(ax,az,bx,bz,cx,cz);if(Math.abs(A)<1e-10)continue;
     const s=X(ax,az,x,z,cx,cz)/A,w=X(ax,az,bx,bz,x,z)/A;
     if(s>=-1e-7&&w>=-1e-7&&s+w<=1.0000001)k.y=Math.max(k.y,ay+(by-ay)*s+(cy-ay)*w);
    }
   }
  }
 }
 const items=[],tiles=new Map();
 for(const t of candidates){
  if(!Number.isFinite(t.y)||Math.abs(t.y-heightAt(t.x,t.z))>1.3){rejected.ground++;continue;}
  t.index=items.length+(newLayer?priorItems.length:0);
  t.h=t.kind===0?.62+.69*t.r:t.kind===2?2.45+2.2*t.r:2.05+1.52*t.r;
  items.push(t);const k=Math.floor(t.x/tileSize)+':'+Math.floor(t.z/tileSize);
  if(!tiles.has(k))tiles.set(k,[]);tiles.get(k).push(t);
 }
 // Reuse three geometries across spatial tiles. Small ornamental shrubs
 // do not cast shadows; desktop trees do, mobile foliage receives them.
 const trunkGeo=new T.CylinderGeometry(.68,1,1,7),treeGeo=new T.IcosahedronGeometry(1,1),shrubGeo=new T.IcosahedronGeometry(1,0);
 const barkMat=new T.MeshStandardMaterial({color:0x796951,roughness:.98}),foliage=new T.MeshStandardMaterial({roughness:.98});
 const obj=new T.Object3D(),meshes=[],pal=[0x47663d,0x557649,0x627d50,0x3f5b38,0x6a8456,0x536d44],up=[0x3c5637,0x4c6542,0x536e45];
 function put(m,i,x,y,z,sx,sy,sz,a,c){obj.position.set(x,y,z);obj.rotation.set(0,a,0);obj.scale.set(sx,sy,sz);obj.updateMatrix();m.setMatrixAt(i,obj.matrix);if(c!=null)m.setColorAt(i,new T.Color(c));}
 for(const [k,list]of tiles){
  const trees=list.filter(t=>t.kind!==0),shrubs=list.filter(t=>t.kind===0);
  const bark=new T.InstancedMesh(trunkGeo,barkMat,trees.length),leaves=new T.InstancedMesh(treeGeo,foliage,trees.length*3),low=new T.InstancedMesh(shrubGeo,foliage,shrubs.length*2);
  trees.forEach(({x,y,z,r,h,kind,index},i)=>{
   const a=index*2.39996323,stem=h*.70+.06,w=.11+r*.043,c=kind===2?up:pal;
   put(bark,i,x,y+stem*.5-.06,z,w,stem,w,a);
   if(kind===2){
    put(leaves,i*3,x,y+h*.63,z,r*.62,h*.35,r*.61,a,c[index%c.length]);
    put(leaves,i*3+1,x+r*.23*Math.sin(a),y+h*.50,z+r*.23*Math.cos(a),r*.57,h*.25,r*.54,a+.6,c[(index+1)%c.length]);
    put(leaves,i*3+2,x-r*.20*Math.sin(a),y+h*.76,z-r*.20*Math.cos(a),r*.50,h*.22,r*.48,a+1.7,c[(index+2)%c.length]);
   }else{
    put(leaves,i*3,x,y+h*.73,z,r*.69,h*.32,r*.67,a,c[index%c.length]);
    for(let j=1;j<=2;j++){const az=a+(j-1)*Math.PI;put(leaves,i*3+j,x+Math.sin(az)*r*.31,y+h*.66,z+Math.cos(az)*r*.31,r*.65,h*.25,r*.64,az,c[(index+j)%c.length]);}
   }
  });
  shrubs.forEach(({x,y,z,r,h,index},i)=>{
   const a=index*2.39996323;
   put(low,i*2,x,y+h*.50-.025,z,r*.91,h*.50,r*.86,a,pal[index%pal.length]);
   put(low,i*2+1,x+r*.23*Math.sin(a),y+h*.61,z+r*.23*Math.cos(a),r*.67,h*.48,r*.62,a+.4,pal[(index+1)%pal.length]);
  });
  for(const [m,name,cast]of [[bark,'troncos',!touch],[leaves,'copas',!touch],[low,'arbustos',false]]){
   if(!m.count)continue;m.name=(newLayer?'Jardines residenciales '+layerName+' · ':'Jardines residenciales · ')+name+' · '+k;m.castShadow=cast;m.receiveShadow=true;m.computeBoundingSphere();scene.add(m);
  }
  meshes.push({k,trees,shrubs,bark,leaves,low});
 }
 return {items,meshes,rejected,bounds,safe,road,paths,scanned,probes,expected:input.length};
};
const jardines227=buildJardines227(jardines227Data);
const jardines250=buildJardines227(jardines250Data,jardines227.items,true,"v250",240,9290);
const jardines251=buildJardines227(jardines251Data,[...jardines227.items,...jardines250.items],true,"v251",360,9290);
const jardines253=buildJardines227(jardines253Data,[...jardines227.items,...jardines250.items,...jardines251.items],true,"v253",360,9290);

const jardines267=buildJardines227(jardines267Data,[...jardines227.items,...jardines250.items,...jardines251.items,...jardines253.items],true,"v267",360,10177);
