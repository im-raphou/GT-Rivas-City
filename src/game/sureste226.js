/* Exterior public courts: visual nets/enclosures only, no route or collision
   changes and no access or individual gate location inferred. */
const publicParks398=greenBake363&&['GRN6','GRN7','GRN8','GRN9'].includes(globalThis.__RIVAS_GREEN_MANIFEST__.schema);
const suresteGround=publicParks398?greenStream363.group('suresteGround',sureste226Data,'Parque del Sureste · '):makeCovibarEntorno(sureste226Data,'Parque del Sureste · ','sureste226-',true,false,false,true);
const suresteCourtDetail=(()=>{
 if(publicParks398){const r=globalThis.__RIVAS_GREEN_MANIFEST__.records.find(r=>r.key==='suresteGround');return {...r.detail,netMesh:suresteGround.meshes.redes,fenceMesh:suresteGround.meshes['cerramientos visuales'],bandMesh:suresteGround.meshes['cinta redes']};}
 const nets=[],fences=[],bands=[],checks=[];
 const point=(p,h)=>[p[0],suresteGround.ground(...p)+h,p[1]];
 const valid=p=>Number.isFinite(suresteGround.ground(...p))&&suresteGround.safe(...p,'courtBlue');
 const between=(a,b,t)=>[mixR(a[0],b[0],t),mixR(a[1],b[1],t)];
 const line=(list,a,b,ha,hb)=>list.push(...point(a,ha),...point(b,hb));
 let netCount=0,enclosures=0;
 for(const {kind,q,net,sourceIndex} of sureste226Data.courts){
  const [a,b]=net,D=projected(a,b),N=Math.ceil(D/.38);
  if([a,b,between(a,b,.5)].every(valid)){
   for(let i=0;i<N;i++){
    const p=between(a,b,i/N),r=between(a,b,(i+1)/N);
    for(const h of [.16,.40,.65,.89])line(nets,p,r,h,h);
    line(nets,p,p,.06,.89);line(bands,p,r,.94,.94);
   }
   line(nets,b,b,.06,.89);netCount++;checks.push({kind:'net',sourceIndex,a,b});
  }
  if(kind==='padel'){
   // Mapped exterior court outline; enclosure is a simplified visual dark mesh.
   const c=q.reduce((r,p)=>[r[0]+p[0]/4,r[1]+p[1]/4],[0,0]),inner=q.map(p=>between(p,c,.018));
   if(inner.every(valid)){
    for(let i=0;i<4;i++){const a=inner[i],b=inner[(i+1)%4],N=Math.ceil(projected(a,b)/2.1);
     for(let j=0;j<N;j++){
      const p=between(a,b,j/N),r=between(a,b,(j+1)/N);
      line(fences,p,p,.10,3.10);
      for(const h of [.12,1.08,2.1,3.08])line(fences,p,r,h,h);
     }
    }
    enclosures++;checks.push({kind:'enclosure',sourceIndex,q:inner});
   }
  }
 }
 const mesh=(v,color,name)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeBoundingSphere();const m=new T.LineSegments(g,new T.LineBasicMaterial({color,transparent:true,opacity:.9}));m.name='Parque del Sureste · '+name;scene.add(m);return m;};
 return {netCount,enclosures,checks,netMesh:mesh(nets,0x354348,'redes'),fenceMesh:mesh(fences,0x3c5044,'cerramientos visuales'),bandMesh:mesh(bands,0xe6e1d3,'cinta redes')};
})();

if(globalThis.__RIVAS_QA!==true){delete suresteGround.ground;delete suresteGround.safe;}
