/* Four visibly mapped football pitches. Representative line widths, goals and
   terrain draping; no openings, access rules, private interiors or collision edits. */
function makeFootballPitch277(data,index,tagPrefix="futbol277-"){
 if(greenBake363&&['GRN4','GRN5','GRN6','GRN7','GRN8','GRN9'].includes(globalThis.__RIVAS_GREEN_MANIFEST__.schema)){
  const key=tagPrefix+index,label=data.name+' · ',meta=globalThis.__RIVAS_GREEN_MANIFEST__.records.find(r=>r.key===key);
  if(!meta||meta.label!==label||JSON.stringify(meta.features.courtGreen)!==JSON.stringify([[data.turf]])||meta.marks.length!==85||meta.goals.length!==2)throw Error('Football source mismatch '+key);
  const info=greenStream363.group(key,{features:meta.features,axes:[],curbs:[],crowns:[]},label),frames=info.meshes['porterías'];
  if(!frames)throw Error('Football goals missing '+key);
  return {name:data.name,info,goals:meta.goals,frames,W:meta.W,H:meta.H,turf:data.turf,play:data.play,marks:meta.marks};
 }
 const {name,turf,play,size}=data,[a,b,c,d]=play,W=(projected(a,b)+projected(c,d))*.5,H=(projected(a,d)+projected(b,c))*.5;
 const map=(u,v)=>[0,1].map(k=>mixR(mixR(a[k],b[k],u/W),mixR(d[k],c[k],u/W),v/H));
 const marks=[];
 function line(a,b){
  const w=size===11?.06:.05,L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.01)return;
  const dx=(b[0]-a[0])/L*w,dy=(b[1]-a[1])/L*w;
  marks.push([[[a[0]-dy,a[1]+dx],[b[0]-dy,b[1]+dx],[b[0]+dy,b[1]-dx],[a[0]+dy,a[1]-dx]].map(p=>map(...p))]);
 }
 const chain=q=>{for(let i=1;i<q.length;i++)line(q[i-1],q[i]);};
 const arc=(u,v,r,from,to,n)=>chain(Array.from({length:n+1},(_,i)=>[u+r*Math.cos(mixR(from,to,i/n)),v+r*Math.sin(mixR(from,to,i/n))]));
 chain([[0,0],[W,0],[W,H],[0,H],[0,0]]);line([W/2,0],[W/2,H]);
 const radius=size===11?9.15:6;arc(W/2,H/2,radius,0,Math.PI*2,36);
 for(const end of [0,1]){
  const X=end*W,F=u=>X+(end?-u:u),pen=size===11?16.5:10,goalArea=size===11?5.5:4.2;
  for(const [depth,half] of [[pen,size===11?20.16:11],[goalArea,size===11?9.16:7]])chain([[X,H/2-half],[F(depth),H/2-half],[F(depth),H/2+half],[X,H/2+half]]);
  const spot=size===11?11:7,delta=pen-spot,ang=Math.acos(Math.min(1,delta/radius));
  arc(F(spot),H/2,radius,end?Math.PI-ang:-ang,end?Math.PI+ang:ang,16);
 }
 // Permanent white playing marks lie on the surveyed terrain under the turf.
 // Use the exact triangle drape and existing obstruction checks.
 const info=makeCovibarEntorno({features:{paving:[],plant:[],compact:[],forest:[],courtGreen:[[turf]],courtMark:marks},axes:[],curbs:[],crowns:[]},name+' · ',tagPrefix+index+'-',false,false,false,true);
 // Visible goal frames: normal regulation appearance only; no new collider.
 const bar=new T.BoxGeometry(1,1,1),mat=new T.MeshStandardMaterial({color:0xe9ebde,roughness:.72}),o=new T.Object3D(),matrices=[];
 const goals=[];const width=size===11?7.32:6,height=size===11?2.44:2;
 function barBetween(p,q,w){const a=new T.Vector3(...p),b=new T.Vector3(...q),v=b.clone().sub(a);o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),v.clone().normalize());o.scale.set(v.length(),w,w);o.updateMatrix();matrices.push(o.matrix.clone());}
 for(const end of [0,1]){
  const P=map(end*W,H/2-width/2),Q=map(end*W,H/2+width/2),u=map(end?W-.4:.4,H/2);
  if(![P,Q,u].every(p=>clear(...p,true)&&!curbGrid.carriageway(...p)&&!outsideCut(...p)))continue;
  const floor=p=>info.ground(...p)+.071,yp=floor(P),yq=floor(Q);if(!Number.isFinite(yp)||!Number.isFinite(yq))continue;const top=Math.max(yp,yq)+height;
  barBetween([P[0],yp,P[1]],[P[0],top,P[1]],.115);
  barBetween([Q[0],yq,Q[1]],[Q[0],top,Q[1]],.115);
  barBetween([P[0],top,P[1]],[Q[0],top,Q[1]],.115);goals.push({P,Q,top,yp,yq});
 }
 const frames=new T.InstancedMesh(bar,mat,matrices.length);matrices.forEach((m,i)=>frames.setMatrixAt(i,m));frames.name=name+' · porterías';frames.castShadow=true;frames.receiveShadow=true;frames.computeBoundingSphere();scene.add(frames);
 if(globalThis.__RIVAS_QA!==true){delete info.ground;delete info.safe;}
 return {name,info,goals,frames,W,H,turf,play,marks};
}
const campos277=campos277Data.map((data,index)=>makeFootballPitch277(data,index));
