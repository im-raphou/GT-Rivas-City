const coreTrees=(()=>{
 const cerroRemoved307=new Set(["265.5,-218.5","267.5,-183.5","253.5,-188.5","266.5,-141.5","270.5,-199.5","259.5,-139.5","279.5,-145.5","264.5,-171.5","247.5,-196.5","262.5,-164.5","243.5,-143.5","307.5,-159.5","318.5,-151.5","314.5,-160.5","249.5,-148.5"]);
 const mats=new Map(),tmp=new T.Object3D();
 const treeIndex=new Set(D.coreDetails.treeInfo.map(([q])=>q.join(',')));
 const random=k=>{const p=Math.sin(k*819.93+48.49)*43210.8;return p-Math.floor(p);};
 const geometries=[
  new T.IcosahedronGeometry(1,mobileLite?0:2),new T.IcosahedronGeometry(1,mobileLite?0:1),
  new T.CylinderGeometry(.062,.105,1,7),new T.ConeGeometry(1,2,9)
 ];
 function mesh(geo,color,x,y,z,sx,sy,sz,ry=0){
  const key=geo+':'+Math.floor(x/215)+':'+Math.floor(z/215);let row=mats.get(key);if(!row){row={geo,a:[]};mats.set(key,row);}
  row.a.push([x,y,z,sx,sy,sz,ry,color]);
 }
 function trunk(x,z,y,h,s,c){
  mesh(2,c,x,y+h*.51,z,s,h,s);
 }
 for(let i=0;i<D.coreDetails.treeInfo.length;i++){
  const [[x,z],leaf]=D.coreDetails.treeInfo[i],g=heightAt(x,z),r=random(x*2+z*.84);
  const cityTree=x>-52&&x<4&&z>-39&&z<3;
  const type=cityTree?'broad':leaf==='broadleaved'?'broad':r<.51?'broad':r<.77?'pine':r<.93?'column':'small';
  if(type==='broad'){
   const h=3.35+r*1.40,w=2.49+r*.57;trunk(x,z,g,h,1.56,0x71624a);
   // Preserve the mapped centre. Trunk flare and crown core are original
   // visual approximations, not a confirmed species or canopy survey.
   if(cityTree){
    mesh(2,0x665742,x,g+.115,z,2.52,.23,2.52);
    mesh(0,0x4c6440,x,g+h*.74,z,w*.54,.64,w*.51,r*6);
    mesh(1,0x42573a,x+w*.22,g+h*.75,z-w*.17,w*.38,.59,w*.30,r);
   }
   for(let j=0;j<7;j++){
    const a=2.4*j+r*4,D=w*(j===0?.12:.49),dx=Math.sin(a)*D,dz=Math.cos(a)*D;
    const c=[0x4c6a43,0x536e45,0x58764c,0x66844e,0x5c7951][(j+i)%5];
    mesh(j%3===0?0:1,c,x+dx,g+h*.84+.42+random(j+i*4)*1.13,z+dz,w*.70,w*(.48+r*.14),w*.61,a);
   }
  }else if(type==='pine'){
   const h=4.75+r*1.76,w=2.90+r*.47;trunk(x,z,g,h,1.7,0x68563e);
   for(let j=0;j<4;j++){const a=j*Math.PI*.5;mesh(0,j%2?0x536a3b:0x485f37,x+Math.sin(a)*w*.36,g+h*.96,z+Math.cos(a)*w*.38,w*.66,w*.32,w*.70,a);}
  }else if(type==='column'){
   const h=5.1+r*2.9,w=.81+r*.20;trunk(x,z,g,1.96,1.17,0x5e543c);
   mesh(0,0x37553c,x,g+h*.53,z,w,h*.48,w,.25);mesh(3,0x46654a,x,g+h*.74,z,w*.62,h*.23,w*.60,r);
  }else{
   const h=2.7,w=1.87;trunk(x,z,g,h,1.22,0x73684e);
   mesh(0,0x748251,x,g+2.85,z,w,w*.68,w*1.01,r);
  }
 }
 for(const [x,z,L,W] of D.coreDetails.beds){
  for(let i=0;i<8;i++){
   const off=(random(x*9+i)-.50)*L,side=(random(z*3+i)-.50)*W*.83;
   const X=x+Math.cos(.38)*off-Math.sin(.38)*side,Z=z+Math.sin(.38)*off+Math.cos(.38)*side;
   mesh(1, i%2?0x677748:0x737e52,X,heightAt(X,Z)+.20,Z,.54,.27,.54,i);
  }
 }

 const estimates=[...(D.coreSurvey?.treeCandidates||[]),...zarzuelaGround.trees,...choperaIsland.trees,...antaresExterior.trees,...encuentroPark.trees,...sanMarcos.trees,...enebroParking.trees,...lunaBoulevard.trees,...europaGround.trees,...miguelFairground.trees,...futuraEastCourt.trees.filter(t=>!D.t.some(p=>projected(p,t)<2.8)),...futuraRetailCourt.trees.filter(t=>!D.t.some(p=>projected(p,t)<2.8)),...charlieHebdoPark.trees,...gavilanesGround.trees,...higueraCorridor.trees,...alamosSportCourts.trees];
 // Distinct crown centres in the same IGN PNOA frame as the Monte Ciruelo
 // square. Only model vegetation outside visible paths/paving and roads.
 const monteCiruelo=(()=>{
  if(!cirueloParking)return {accepted:[],rejected:[],safe:()=>false};
  const {img,rings}=cirueloParking;
  const samples=[
   [495,136,3.8],[372,242,3.4],[459,231,3.0],[489,243,3.7],[536,231,4.0],
   [565,248,3.5],[588,274,4.1],[566,302,4.0],[531,280,3.4],[435,302,3.4],
   [381,392,2.1],[360,416,2.4],[338,445,2.9],[305,459,2.6],[267,480,3.1],
   [230,505,2.8],[193,530,2.8],[174,558,2.8],[289,582,3.6],[333,586,3.6],
   [632,492,3.6],[652,528,5.0],[650,587,4.6],[680,626,5.2],[712,663,4.8],
   [645,877,4.3],[617,921,4.8],[570,958,4.8],[521,993,4.5],
  ];
  const box=surveyBounds(samples.map(([u,v])=>img(u,v))),ways=[];
  const near=([x,z])=>x>=box[0]-10&&x<=box[2]+10&&z>=box[1]-10&&z<=box[3]+10;
  for(const [q,w] of D.r)for(let i=1;i<q.length;i++){
   const seg=q.slice(i-1,i+1);
   if(surveyIntersects783([box[0]-10,box[1]-10,box[2]+10,box[3]+10],seg))ways.push([seg,w*.5+.67]);
  }
  const axes=surveyWayMask(ways),existing=[...D.t,...EXPANSION.t,...estimates,...D.coreDetails.treeInfo.map(([q])=>q)].filter(near);
  const localBlocks=D.b.map(b=>b[0]).filter(q=>surveyIntersects783(box,q)),walls=surveyFootprints(localBlocks);
  const pavement=[...rings,...cirueloWalk.polys,...encuentroPark.surfaces.map(([,q])=>q)];
  const safe=(x,z)=>!axes(x,z)&&!walls(x,z)&&!localBlocks.some(q=>nearEdge(x,z,q))&&
   !curbGrid.surfaceBlocked(x,z)&&!outsideCut(x,z)&&!pavement.some(q=>fundInside(x,z,q))&&
   !existing.some(p=>projected(p,[x,z])<3);
  const accepted=[],rejected=[];
  for(const [u,v,r] of samples){
   const [x,z]=img(u,v);
   if(safe(x,z)&&!accepted.some(p=>projected(p,[x,z])<Math.max(3,r*.94)))accepted.push([x,z,r]);
   else rejected.push([u,v]);
  }
  return {accepted,rejected,safe,existing:existing.length};
 })();
 estimates.push(...monteCiruelo.accepted);
 for(let i=0;i<estimates.length;i++){
  const [x,z,r,lift=0]=estimates[i];if(cerroRemoved307.has(x+','+z))continue;const g=heightAt(x,z)+lift,j=random(x*.13+z*2.7),d=random(i*.39);
  const c=[0x4c643e,0x557446,0x668552,0x546746][i%4];
  if(j<.16){const h=r*2.2+1.25;trunk(x,z,g,h,.93,0x695a41);
   for(let k=0;k<4;k++){const a=k*Math.PI/2+d;mesh(1,c,x+Math.sin(a)*r*.45,g+h-.10+r*.08*(k%2),z+Math.cos(a)*r*.43,r*.63,r*.29,r*.82,a);}
  }else if(j<.24){const h=r*2.6+1.1;trunk(x,z,g,h*.44,.88,0x625338);
   mesh(1,c,x,g+h*.55,z,r*.43,h*.44,r*.45,d);
  }else{
   const h=r*1.65+1.35;trunk(x,z,g,h*.77,Math.min(1.48,r*.48),0x6a5a46);
   for(let k=0;k<4;k++){const a=k*2.40+d;mesh(1,k===3?0x668251:c,x+Math.sin(a)*r*.36,g+h*(.89+.10*Math.sin(k*2)),z+Math.cos(a)*r*.36,r*.69,r*.59,r*.75,a);}
  }
 }
 for(const {a,geo} of mats.values()){

  const m=new T.InstancedMesh(geometries[geo],mat(0xffffff),a.length);
  a.forEach(([x,y,z,sx,sy,sz,ry,color],i)=>{tmp.position.set(x,y,z);tmp.rotation.set(0,ry,0);tmp.scale.set(sx,sy,sz);tmp.updateMatrix();m.setMatrixAt(i,tmp.matrix);m.setColorAt(i,new T.Color(color));});
  m.castShadow=true;m.receiveShadow=true;scene.add(m);
 }
 return {cerroRemoved307,isCore:p=>treeIndex.has(p.join(',')),count:treeIndex.size,estimates:estimates.length,positions:[...D.coreDetails.treeInfo.map(([q])=>q),...estimates.map(t=>t.slice(0,2))],monteCiruelo,styles:['copa ancha','pino aparasolado','columnar','ornamental']};
})();
