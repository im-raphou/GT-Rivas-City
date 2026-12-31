function makeGardens614(data,label){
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
 bark.name=label+'troncos';foliage.name=label+'vegetación';bark.castShadow=foliage.castShadow=false;bark.receiveShadow=foliage.receiveShadow=true;if(bark.count)scene.add(bark);if(foliage.count)scene.add(foliage);
 return {bounds:B,stats:{plants:accepted.length},features:{},axes:[],trees:accepted,rejected,meshes:[bark,foliage].filter(m=>m.count>0),safe};
}
const garden614_0Data=[[3012.823,2505.471,2.27,4.28,1]];
const garden614_0=publicParks402?greenStream363.group("gardens614_12_10",{features:{},axes:[]},"Jardines614 · 0 · "):makeGardens614(garden614_0Data,"Jardines614 · 0 · ");
const garden614_1Data=[[3115.342,2687.055,2.4,4.36,1],[3109.71,2745.661,1.65,1.59,0]];
const garden614_1=publicParks402?greenStream363.group("gardens614_12_11",{features:{},axes:[]},"Jardines614 · 1 · "):makeGardens614(garden614_1Data,"Jardines614 · 1 · ");
const garden614_2Data=[[3326.723,2702.264,2.4,4.36,1],[3138.606,2733.467,2.2,4.23,1],[3303.931,2651.344,1.98,4.09,1],[3325.98,2662.721,1.98,4.09,1],[3314.883,2645.269,1.74,1.62,0],[3162.531,2725.309,1.74,3.93,1]];
const garden614_2=publicParks402?greenStream363.group("gardens614_13_11",{features:{},axes:[]},"Jardines614 · 2 · "):makeGardens614(garden614_2Data,"Jardines614 · 2 · ");
const garden614_3Data=[[3402.4,2662.247,1.65,1.59,0]];
const garden614_3=publicParks402?greenStream363.group("gardens614_14_11",{features:{},axes:[]},"Jardines614 · 3 · "):makeGardens614(garden614_3Data,"Jardines614 · 3 · ");
const garden614_4Data=[[3384.312,2968.729,2.4,4.36,1]];
const garden614_4=publicParks402?greenStream363.group("gardens614_14_12",{features:{},axes:[]},"Jardines614 · 4 · "):makeGardens614(garden614_4Data,"Jardines614 · 4 · ");
const garden614_5Data=[[697.456,-682.032,2.33,4.31,1],[664.984,-682.832,1.74,3.93,1],[710.384,-691.624,1.65,3.87,1],[655.652,-657.243,1.65,3.87,1],[680.613,-659.4,1.65,1.59,0]];
const garden614_5=publicParks402?greenStream363.group("gardens614_2_-3",{features:{},axes:[]},"Jardines614 · 5 · "):makeGardens614(garden614_5Data,"Jardines614 · 5 · ");
const garden614_6Data=[[600.505,-932.734,2.4,4.36,1],[680.328,-948.247,2.27,4.28,1],[685.937,-929.76,2.2,4.23,1],[619.664,-903.818,1.74,3.93,1],[590.006,-934.171,1.74,1.62,0],[675.367,-942.71,1.74,1.62,0],[607.565,-921.765,1.65,1.59,0]];
const garden614_6=publicParks402?greenStream363.group("gardens614_2_-4",{features:{},axes:[]},"Jardines614 · 6 · "):makeGardens614(garden614_6Data,"Jardines614 · 6 · ");
const garden614_7Data=[[678.74,-962.755,2.27,4.28,1],[697.454,-1005.923,2.2,4.23,1],[645.053,-998.589,1.98,4.09,1],[606.156,-1150.031,1.74,3.93,1],[597.522,-1173.006,1.65,1.59,0],[650.559,-996.621,1.65,1.59,0]];
const garden614_7=publicParks402?greenStream363.group("gardens614_2_-5",{features:{},axes:[]},"Jardines614 · 7 · "):makeGardens614(garden614_7Data,"Jardines614 · 7 · ");
const garden614_8Data=[[743.876,-930.119,2.4,4.36,1],[752.441,-918.158,2.4,4.36,1],[908.125,-863.056,2.4,4.36,1],[762.037,-901.197,2.33,4.31,1]];
const garden614_8=publicParks402?greenStream363.group("gardens614_3_-4",{features:{},axes:[]},"Jardines614 · 8 · "):makeGardens614(garden614_8Data,"Jardines614 · 8 · ");
const garden614_9Data=[[822.086,-1045.242,1.74,1.62,0]];
const garden614_9=publicParks402?greenStream363.group("gardens614_3_-5",{features:{},axes:[]},"Jardines614 · 9 · "):makeGardens614(garden614_9Data,"Jardines614 · 9 · ");
