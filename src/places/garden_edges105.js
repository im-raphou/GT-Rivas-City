/* Álamos/Azahar: PNOA IGN, EPSG:25830 bbox 454190,4467840,454575,4468290.
 * Approximate trimmed hedge/low shrub shapes at visible vegetation, not
 * botanical IDs or a survey of parcel boundaries. Ortho image not shipped.
 * Offline clipping against mapped ways (width + margin) and OSM footprints.
 * Visual only: no doors, hitboxes, property access or routing changes. */
function renderGardenEdges(data,site,clearance,validateExtent=false){
 const tileKey=(x,z)=>Math.floor(x/96)+':'+Math.floor(z/96),tiles=new Map();
 const tick=(x,z,s)=>{const a=Math.sin(x*63.1+z*28.7+s*1.711)*13479.321;return a-Math.floor(a);};
 function add(x,y,z,dx,dy,dz,rot,color,kind){
  const k=tileKey(x,z)+':'+kind;
  let t=tiles.get(k);
  if(!t){t={kind,points:[]};tiles.set(k,t);}
  t.points.push([x,y,z,dx,dy,dz,rot,color]);
 }
 let pieces=0,stems=0,hedgeLength=0,shrubs=0;
 const placed=[];
 for(const [id,a,b,width,h] of data.hedges){
  const [x,z]=a,[u,v]=b,dx=u-x,dz=v-z,L=Math.hypot(dx,dz);
  // One rounded clipped prism per ~3 m of hedge, with smaller top lobes.
  const n=Math.max(1,Math.ceil(L/3.05)),ang=-Math.atan2(dz,dx);
  for(let i=0;i<n;i++){
   const j=(i+.5)/n,X=x+dx*j,Z=z+dz*j;
   
   const Y=heightAt(X,Z), rnd=tick(X,Z,id),H=h*(.91+.14*rnd),W=width*(.93+.12*rnd);
   if(!Number.isFinite(Y)||!clearance(X,Z,Math.min(L/n,.6),W))continue;
   if(validateExtent&&[-.5,0,.5].some(f=>[-.52,0,.52].some(g=>!clearance(X+dx/n*f-dz/L*W*g,Z+dz/n*f+dx/L*W*g,.04,W))))continue;
   placed.push([X,Z,'hedge']);
   add(X,Y+H*.47,Z,L/n+.026,H,W,ang,[0x485f36,0x51683b,0x486739,0x546a3e][Math.floor(rnd*4)],0);
   if(n<4||i%2===0){
    add(X,Y+H*.90,Z,L/n*.84,H*.30,W*.86,ang,0x5d7144,1);
   }
   pieces++;hedgeLength+=L/n;
  }
 }
 for(const [x,z,r] of data.shrubs){
  if(!clearance(x,z,r,r))continue;
  if(validateExtent&&[[r,0],[-r,0],[0,r],[0,-r],[r*.67,r*.67]].some(([u,v])=>!clearance(x+u,z+v,.04,r)))continue;
  const y=heightAt(x,z),j=tick(x,z,41),h=r*(.66+j*.22);
  if(!Number.isFinite(y))continue;
  add(x,y+h*.64,z,r*1.87,h*1.48,r*1.53,j*7,0x617549,1);
  add(x+r*.34,y+h*.75,z+r*.16,r*1.16,h*1.56,r*1.09,j*7+.8,0x527045,1);
  shrubs++;stems+=2;placed.push([x,z,'shrub']);
 }
 const hedgeGeo=new T.BoxGeometry(1,1,1,1,2,2);
 const posAttr=hedgeGeo.attributes.position;
 // Chamfer the top rim so the hedge is visibly foliage, not a green wall.
 for(let i=0;i<posAttr.count;i++){
  const y=posAttr.getY(i),z=posAttr.getZ(i),x=posAttr.getX(i);
  if(y>.49){posAttr.setX(i,x*.93);posAttr.setZ(i,z*.78);}
 }
 posAttr.needsUpdate=true;hedgeGeo.computeVertexNormals();
 const geometries=[hedgeGeo,new T.IcosahedronGeometry(.5,0)];
 const material=new T.MeshStandardMaterial({color:0xffffff,roughness:.98});
 const o=new T.Object3D(),meshes=[];
 for(const {kind,points} of tiles.values()){
  const m=new T.InstancedMesh(geometries[kind],material,points.length);
  m.name=kind?site+' · arbustos y copas bajas':site+' · setos recortados';
  points.forEach(([x,y,z,dx,dy,dz,r,c],i)=>{
   o.position.set(x,y,z);o.rotation.set(0,r,0);o.scale.set(dx,dy,dz);o.updateMatrix();
   m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color(c));
  });
  m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;
  m.receiveShadow=true;m.castShadow=false;m.computeBoundingSphere();scene.add(m);meshes.push(m);
 }
 return {data,hedgeLength,pieces,shrubs,stems,meshes,clearance,placed};
}

const gardenEdges105=(()=>{
 const data=
{"hedges":[[0,[865.56,-678.319],[874.186,-683.379],0.65,1.35],[0,[874.186,-683.379],[881.485,-687.762],0.65,1.35],[1,[888.786,-691.812],[896.085,-696.196],0.72,1.55],[1,[896.085,-696.196],[903.053,-700.244],0.72,1.55],[2,[906.371,-702.267],[913.669,-706.651],0.78,1.62],[2,[913.669,-706.651],[918.977,-710.021],0.78,1.62],[3,[854.852,-632.864],[865.137,-638.935],1.03,1.7],[3,[865.137,-638.935],[870.852,-642.378],1.03,1.7],[4,[921.235,-613.919],[925.216,-616.28],0.66,1.24],[5,[937.802,-627.372],[942.114,-630.068],0.77,1.55],[5,[942.114,-630.068],[945.76,-632.761],0.77,1.55],[7,[834.402,-601.033],[839.376,-604.401],0.79,1.52],[7,[839.376,-604.401],[845.352,-607.442],0.79,1.52],[10,[984.386,-637.767],[986.041,-634.679],0.74,1.33]],"shrubs":[[815.195,-637.625,0.73],[872.502,-632.64,0.66],[914.676,-597.526,0.71],[932.528,-618.662,0.65],[899.833,-628.471,0.7],[939.016,-646.402,0.57],[923.345,-649.642,0.78],[945.532,-669.804,0.61],[954.08,-687.545,0.55],[906.213,-673.899,0.67],[890.834,-683.815,0.7],[878.203,-680.066,0.72],[903.775,-691.238,0.58],[948.566,-663.816,0.59],[828.807,-644.384,0.71],[864.415,-647.942,0.72],[975.626,-649.633,0.61]]} ;
 return renderGardenEdges(data,'Álamos–Azahar',(x,z)=>!curbGrid.carriageway(x,z)&&!curbGrid.rise(x,z)&&!outsideCut(x,z));
})();
