function makeGardens628(data,label){
 const bounds=surveyBounds(data.map(p=>[p[0],p[1]])),B=[bounds[0]-4,bounds[1]-4,bounds[2]+4,bounds[3]+4],ter=surveyTerrain(B),src=surveyRoadsNear378(B,true),road=surveyWayMask(src.filter(([q,w,k])=>/^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service|living_street|cycleway|footway|path|pedestrian|steps)$/.test(k)).map(([q,w])=>[q,w*.5+.35]),1),existing=[...D.t,...EXPANSION.t,...outsideTrees,...coreTrees.positions];
 const X=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),ground=(x,z)=>{const p=[x,z];for(const t of ter.query([x,z,x,z]))if(t.q.every((a,i)=>X(a,t.q[(i+1)%3],p)*Math.sign(t.D)>=-1e-5)){const [a,b,c]=t.q;return a[2]+((b[2]-a[2])*X(a,p,c)+(c[2]-a[2])*X(a,b,p))/t.D;}return null;};
 const safe=(x,z)=>clear(x,z,true)&&!outsideCut(x,z)&&!curbGrid.surfaceBlocked(x,z)&&!road(x,z);
 const accepted=[],rejected=[];
 for(const [x,z,r,h,tree] of data){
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
 applyFoliageFinish535(foliage.material);bark.name=label+'troncos';foliage.name=label+'vegetación';bark.castShadow=foliage.castShadow=false;bark.receiveShadow=foliage.receiveShadow=true;if(bark.count)scene.add(bark);if(foliage.count)scene.add(foliage);
 return {bounds:B,stats:{plants:accepted.length},features:{},axes:[],trees:accepted,rejected,meshes:[bark,foliage].filter(m=>m.count>0),safe};
}
const garden628_0Data=[[711.436,-1410.998,1.98,3.77,1],[682.148,-1300.684,1.74,3.44,1]];
const garden628_0=publicParks402?greenStream363.group("gardens628_2_-6",{features:{},axes:[]},"Jardines628 · 0 · "):makeGardens628(garden628_0Data,"Jardines628 · 0 · ");
const garden628_1Data=[[777.678,-1441.946,2.4,4.36,1],[790.337,-1495.089,1.98,3.77,1],[836.56,-1532.42,1.74,1.77,0]];
const garden628_1=publicParks402?greenStream363.group("gardens628_3_-7",{features:{},axes:[]},"Jardines628 · 1 · "):makeGardens628(garden628_1Data,"Jardines628 · 1 · ");
const garden628_2Data=[[1581.248,-2593.814,2.4,2.1,0],[1496.976,-2489.667,2.27,2.04,0],[1546.762,-2597.105,2.2,4.08,1]];
const garden628_2=publicParks402?greenStream363.group("gardens628_6_-11",{features:{},axes:[]},"Jardines628 · 2 · "):makeGardens628(garden628_2Data,"Jardines628 · 2 · ");
const garden628_3Data=[[1868.401,-2198.616,2.4,4.36,1],[1842.94,-2196.456,2.4,4.36,1],[1852.051,-2176.989,2.2,4.08,1],[1892.847,-2203.273,1.98,3.77,1]];
const garden628_3=publicParks402?greenStream363.group("gardens628_7_-10",{features:{},axes:[]},"Jardines628 · 3 · "):makeGardens628(garden628_3Data,"Jardines628 · 3 · ");
const garden628_4Data=[[1804.347,-2056.047,2.4,4.36,1],[1877.257,-2139.6,2.27,4.18,1]];
const garden628_4=publicParks402?greenStream363.group("gardens628_7_-9",{features:{},axes:[]},"Jardines628 · 4 · "):makeGardens628(garden628_4Data,"Jardines628 · 4 · ");
const garden628_5Data=[[1942.548,-1839.142,2.4,4.36,1],[1946.743,-1887.726,2.4,4.36,1],[1995.501,-1919.066,1.65,3.31,1]];
const garden628_5=publicParks402?greenStream363.group("gardens628_8_-8",{features:{},axes:[]},"Jardines628 · 5 · "):makeGardens628(garden628_5Data,"Jardines628 · 5 · ");
const garden628_6Data=[[1996.585,-1986.154,2.33,4.26,1],[1943.056,-2080.436,1.98,1.89,0],[1967.088,-1990.476,1.98,3.77,1],[1977.25,-1962.506,1.65,1.73,0]];
const garden628_6=publicParks402?greenStream363.group("gardens628_8_-9",{features:{},axes:[]},"Jardines628 · 6 · "):makeGardens628(garden628_6Data,"Jardines628 · 6 · ");
