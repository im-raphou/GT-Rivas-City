/* PI-01 phase 1. Four OSM footprints. Facade rhythm and separate rooftop
   volumes are original approximations of the Pablo Iglesias housing type.
   See the COAM project and the reference-backed Venus/Apolo peer models.
   No adjacent block is marked photo-verified or assigned a guessed frontage. */
const pabloPilotMass=(()=>{
 const defs={
  '669085032':{front:0,colors:[0xc08773,0xa96d5b,0xc0ad95],sections:[[.068,.235],[.338,.512],[.585,.798],[.835,.946]],n:8},
  '669292047':{front:5,colors:[0xbc8274,0xa66b60,0xb6a18b],sections:[[.061,.208],[.279,.445],[.510,.666],[.737,.944]],n:9},
  '669292050':{front:5,colors:[0xb47362,0x985442,0xb9a18b],sections:[[.073,.261],[.298,.469],[.569,.746],[.786,.943]],n:9},
  '669292064':{front:3,colors:[0xb88572,0xa86655,0xbda891],sections:[[.045,.233],[.303,.482],[.571,.726],[.783,.944]],n:8},
 };
 const triGroups=new Map(), reports=[];
 const cross=(q)=>Math.sign(q.reduce((m,p,i)=>{const a=q[(i+1)%q.length];return m+p[0]*a[1]-p[1]*a[0];},0))||1;
 function emit(col,a,b,c){
  if(!triGroups.has(col))triGroups.set(col,[]);
  triGroups.get(col).push(...a,...b,...c);
 }
 function flat(q,y,col) {
  const pos=i=>[q[i][0],y,q[i][1]];
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]))emit(col,pos(a),pos(b),pos(c));
 }
 function makeEdge(a,b,normal){
  const L=projected(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
  return {a,b,L,dx,dz,nx:dz*normal,nz:-dx*normal};
 }
 function skins(q,bottom,top,col){
  const s=cross(q);
  for(let i=0;i<q.length;i++){
   const a=q[i],b=q[(i+1)%q.length],v=makeEdge(a,b,s);
   if(v.L<.014)continue;
   const la=typeof bottom==='function'?bottom(a):bottom,lb=typeof bottom==='function'?bottom(b):bottom;
   const A=[a[0],la,a[1]],B=[b[0],lb,b[1]],C=[b[0],top,b[1]],D=[a[0],top,a[1]];
   emit(col,A,B,C);emit(col,A,C,D);
  }
 }
 for(const [id,p] of Object.entries(defs)){
  const rec=D.b.find(b=>b[3]===id);if(!rec)continue;
  const [q]=rec, box=datumOf(q), base=box.cy, e=makeEdge(q[p.front],q[(p.front+1)%q.length],cross(q));
  const [wall,dark,roof]=p.colors, pale=0xcab79f,window=0x516871;
  const upper=base+7.86, levels=D.coreFacade?.[id]?.[0]||rec[5], total=Math.min(base+11.68,base+levels*2.85+.22);
  skins(q,a=>Math.min(base-.52,heightAt(...a)-.42),upper,wall);flat(q,upper,roof);
  const piece=(a,b,h0,h1,n,col,d=.09)=>{
   if(b-a>.018&&h1-h0>.018)edgeBox(col,e,(a+b)/2,base+(h0+h1)/2,n,b-a,h1-h0,d);
  };
  const last=e.L;
  for(const [y,n] of [[.35,.04],[2.52,.38],[5.06,.40],[7.76,.18]])piece(.05,last-.05,y-.06,y+.06,n,pale,.28);
  // Plaza-facing housing rhythm in this pass is family-level rather than a window survey.
  for(let j=0;j<p.n;j++){
   const x=(j+.50)*last/p.n,w=j%3===0?1.27:.92;
   piece(x-w/2-.039,x+w/2+.039,3.55,4.81,.062,dark,.076);
   piece(x-w/2+.04,x+w/2-.04,3.61,4.75,.113,j%3===1?0x9b9483:window,.051);
   piece(x-w/2-.075,x+w/2+.075,3.50,3.59,.138,pale,.108);
   piece(x-.023,x+.024,3.61,4.75,.158,pale,.047);
  }
  for(let j=0;j<4;j++){
   const a=.18+j*(last-.36)/4,b=.18+(j+1)*(last-.36)/4;
   if(j===0)piece(a-.05,a+.05,5.08,7.77,.16,pale,.20);
   piece(b-.06,b+.06,5.08,7.77,.16,pale,.20);
   piece(a+.063,b-.063,5.17,7.68,.089,dark,.073);
   for(const y of [5.26,5.51,5.78,6.01])piece(a+.05,b-.05,y,y+.027,.37,pale,.044);
   for(const f of [.19,.49,.79])piece(a+(b-a)*f-.015,a+(b-a)*f+.015,5.14,6.05,.37,pale,.044);
  }
  const modules=[];
  for(const [i,[lo,hi]] of p.sections.entries()){
   const A=last*lo,B=last*hi;
   let r=null;
   for(const inset of [1.01,1.63,2.38]){
    const rect=[localPt(e,A,-inset),localPt(e,B,-inset),localPt(e,B,-inset-4.1),localPt(e,A,-inset-4.1)];
    const all=rect.every((a,k)=>Array.from({length:7},(_,i)=>i/6).every(t=>{
     const b=rect[(k+1)%4],q0=[mixR(a[0],b[0],t),mixR(a[1],b[1],t)];
     return fundInside(q0[0],q0[1],q);
    }));
    if(all){r=rect;break;}
   }
   if(!r)continue;
   const top=total-(i%3===1?.44:.04);
   skins(r,upper-.028,top,wall);flat(r,top,roof);
   const v=makeEdge(r[0],r[1],cross(r));
   for(const u of [.31,.72]){
    const px=u*v.L;edgeBox(window,v,px,top-1.10,.062,Math.min(.86,v.L*.26),1.04,.061);
    edgeBox(pale,v,px,top-1.66,.102,Math.min(.99,v.L*.29),.088,.14);
   }
   modules.push({points:r,top});
  }
  blocks.push({q,l:box.l,r:box.r,t:box.t,b:box.b,kind:'pi01-'+id});
  reports.push({id,q,levels,modules,view:e,evidence:'initial typology; no individual window survey'});
 }
 for(const [col,vals] of triGroups){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vals,3));g.computeVertexNormals();
  const o=new T.Mesh(g,new T.MeshStandardMaterial({color:col,side:T.DoubleSide,roughness:.92}));
  o.name='Pablo Iglesias · volúmenes base';o.receiveShadow=true;o.castShadow=true;scene.add(o);
 }
 return reports;
})();
