const camelia605Data=[[957.866,-87.928,1.1,1.43,0],[1036.144,50.754,2.4,4.36,1],[1047.577,41.672,1.98,4.09,1],[1023.716,60.343,2.4,4.36,1],[1004.424,9.901,1.56,1.57,0],[946.73,-30.79,1.74,3.93,1]];
function makeCamelia605(){
 const bounds=surveyBounds(camelia605Data.map(p=>[p[0],p[1]])),B=[bounds[0]-4,bounds[1]-4,bounds[2]+4,bounds[3]+4],ter=surveyTerrain(B),src=surveyRoadsNear378(B,true),road=surveyWayMask(src.filter(([q,w,k])=>/^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service|living_street|cycleway|footway|path|pedestrian|steps)$/.test(k)).map(([q,w])=>[q,w*.5+.35]),1),existing=[...D.t,...EXPANSION.t,...outsideTrees,...coreTrees.positions];
 const X=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),ground=(x,z)=>{const p=[x,z];for(const t of ter.query([x,z,x,z]))if(t.q.every((a,i)=>X(a,t.q[(i+1)%3],p)*Math.sign(t.D)>=-1e-5)){const [a,b,c]=t.q;return a[2]+((b[2]-a[2])*X(a,p,c)+(c[2]-a[2])*X(a,b,p))/t.D;}return null;};
 const safe=(x,z)=>clear(x,z,true)&&!outsideCut(x,z)&&!curbGrid.surfaceBlocked(x,z)&&!road(x,z);
 const accepted=[],rejected=[];
 for(const [x,z,r,h,tree] of camelia605Data){
  const probes=[[x,z],[x+r*.5,z],[x-r*.5,z],[x,z+r*.5],[x,z-r*.5]];const y=ground(x,z);
  if(y==null||!probes.every(([x,z])=>safe(x,z))||existing.some(p=>Math.hypot(p[0]-x,p[1]-z)<Math.max(2.4,r*1.25))){rejected.push({x,z,r});continue;}
  accepted.push({x,y,z,r,h,tree,probes});
 }
 const bark=new T.InstancedMesh(new T.CylinderGeometry(.70,1,1,7),new T.MeshStandardMaterial({color:0x71624c,roughness:.96}),accepted.filter(r=>r.tree).length);
 const foliage=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.96}),accepted.length*5);const obj=new T.Object3D();
 function place(m,i,x,y,z,sx,sy,sz,rot,color){obj.position.set(x,y,z);obj.rotation.set(0,rot,0);obj.scale.set(sx,sy,sz);obj.updateMatrix();m.setMatrixAt(i,obj.matrix);if(color!==undefined)m.setColorAt(i,new T.Color(color));}
 let j=0;accepted.forEach(({x,y,z,r,h,tree},i)=>{if(tree)place(bark,j++,x,y+h*.32,z,.11+r*.035,h*.65,.11+r*.035,0);
  const c=tree?[0x486638,0x597847,0x6a8451,0x4c6b3b,0x3e5b35]:[0x4e6d3e,0x647b45,0x597746,0x4a6636,0x557342];
  place(foliage,i*5,x,y+h*(tree?.68:.48),z,r*.7,h*(tree?.32:.46),r*.67,i*.61,c[0]);
  for(let k=0;k<4;k++){const a=i*.89+k*Math.PI*.5;place(foliage,i*5+k+1,x+Math.cos(a)*r*.35,y+h*(tree?.61:.43)+h*.044*k,z+Math.sin(a)*r*.35,r*.61,h*(tree?.23:.36),r*.62,a,c[k+1]);}
 });
 bark.name='Camelia605 · troncos';foliage.name='Camelia605 · vegetación';bark.castShadow=foliage.castShadow=false;bark.receiveShadow=foliage.receiveShadow=true;scene.add(bark,foliage);
 return {bounds:B,stats:{plants:accepted.length},features:{},axes:[],trees:accepted,rejected,meshes:[bark,foliage],safe};
}
const cameliaGarden605=publicParks402?greenStream363.group('cameliaGarden605',{features:{},axes:[]},'Camelia605 · '):makeCamelia605();
