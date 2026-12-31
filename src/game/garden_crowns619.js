function makeGardens619(data,label){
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
const garden619_0Data=[[617.176,-93.324,1.98,1.89,0]];
const garden619_0=publicParks402?greenStream363.group("gardens619_2_-1",{features:{},axes:[]},"Jardines619 · 0 · "):makeGardens619(garden619_0Data,"Jardines619 · 0 · ");
const garden619_1Data=[[608.714,-250.461,2.4,4.36,1],[614.679,-255.004,2.4,4.36,1],[679.808,-304.467,2.27,4.18,1],[642.606,-343.283,1.98,3.77,1],[641.256,-319.246,1.98,1.89,0]];
const garden619_1=publicParks402?greenStream363.group("gardens619_2_-2",{features:{},axes:[]},"Jardines619 · 1 · "):makeGardens619(garden619_1Data,"Jardines619 · 1 · ");
const garden619_2Data=[[613.228,-570.876,2.4,4.36,1]];
const garden619_2=publicParks402?greenStream363.group("gardens619_2_-3",{features:{},axes:[]},"Jardines619 · 2 · "):makeGardens619(garden619_2Data,"Jardines619 · 2 · ");
const garden619_3Data=[[831.74,-371.489,2.4,4.36,1],[953.028,-305.16,2.27,4.18,1],[791.671,-389.262,2.2,4.08,1],[730.084,-413.41,1.98,3.77,1],[741.699,-392.957,1.98,3.77,1],[784.301,-450.29,1.74,1.78,0]];
const garden619_3=publicParks402?greenStream363.group("gardens619_3_-2",{features:{},axes:[]},"Jardines619 · 3 · "):makeGardens619(garden619_3Data,"Jardines619 · 3 · ");
const garden619_4Data=[[1082.887,-225.869,2.4,4.36,1],[1034.269,-10.308,2.33,4.26,1]];
const garden619_4=publicParks402?greenStream363.group("gardens619_4_-1",{features:{},axes:[]},"Jardines619 · 4 · "):makeGardens619(garden619_4Data,"Jardines619 · 4 · ");
const garden619_5Data=[[1184.639,-411.223,2.4,4.36,1],[1076.141,-266.877,2.4,4.36,1],[1156.057,-429.068,2.4,4.36,1],[1176.567,-424.189,2.4,4.36,1],[1170.477,-277.975,2.4,4.36,1],[1047.077,-362.813,2.4,4.36,1],[966.958,-314.258,2.4,4.36,1],[1155.049,-268.868,2.27,4.18,1]];
const garden619_5=publicParks402?greenStream363.group("gardens619_4_-2",{features:{},axes:[]},"Jardines619 · 5 · "):makeGardens619(garden619_5Data,"Jardines619 · 5 · ");
const garden619_6Data=[[1873.931,72.09,2.4,4.36,1],[1887.009,5.929,1.98,1.89,0],[1854.212,114.263,1.74,3.44,1]];
const garden619_6=publicParks402?greenStream363.group("gardens619_7_0",{features:{},axes:[]},"Jardines619 · 6 · "):makeGardens619(garden619_6Data,"Jardines619 · 6 · ");
const garden619_7Data=[[1907.317,948.941,2.4,4.36,1]];
const garden619_7=publicParks402?greenStream363.group("gardens619_7_3",{features:{},axes:[]},"Jardines619 · 7 · "):makeGardens619(garden619_7Data,"Jardines619 · 7 · ");
const garden619_8Data=[[2030.321,160.728,2.2,4.08,1],[2055.603,129.534,1.98,1.89,0]];
const garden619_8=publicParks402?greenStream363.group("gardens619_8_0",{features:{},axes:[]},"Jardines619 · 8 · "):makeGardens619(garden619_8Data,"Jardines619 · 8 · ");
const garden619_9Data=[[2006.124,529.323,2.4,4.36,1],[2073.851,658.059,2.4,4.36,1],[2056.496,678.691,1.74,1.78,0]];
const garden619_9=publicParks402?greenStream363.group("gardens619_8_2",{features:{},axes:[]},"Jardines619 · 9 · "):makeGardens619(garden619_9Data,"Jardines619 · 9 · ");
const garden619_10Data=[[2138.942,764.284,2.2,1.99,0],[2084.301,732.584,1.98,1.89,0]];
const garden619_10=publicParks402?greenStream363.group("gardens619_8_3",{features:{},axes:[]},"Jardines619 · 10 · "):makeGardens619(garden619_10Data,"Jardines619 · 10 · ");
const garden619_11Data=[[1922.109,1079.507,2.33,4.26,1],[1976.518,1073.663,2.2,4.08,1],[1947.467,1141.425,1.74,1.78,0]];
const garden619_11=publicParks402?greenStream363.group("gardens619_8_4",{features:{},axes:[]},"Jardines619 · 11 · "):makeGardens619(garden619_11Data,"Jardines619 · 11 · ");
const garden619_12Data=[[2355.02,1054.796,2.4,4.36,1],[2331.279,1011.891,2.33,4.26,1],[2366.967,1048.214,2.2,1.99,0],[2325.322,1017.935,1.98,1.89,0]];
const garden619_12=publicParks402?greenStream363.group("gardens619_9_4",{features:{},axes:[]},"Jardines619 · 12 · "):makeGardens619(garden619_12Data,"Jardines619 · 12 · ");
