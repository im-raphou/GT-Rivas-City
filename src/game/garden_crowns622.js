function makeGardens622(data,label){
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
const garden622_0Data=[[-267.495,-22.759,3.11,6.61,1],[-256.183,-51.363,2.46,5.38,1],[-273.03,-29.232,1.98,3.9,1],[-250.261,-62.914,1.65,1.82,0]];
const garden622_0=publicParks402?greenStream363.group("gardens622_-2_-1",{features:{},axes:[]},"Jardines622 · 0 · "):makeGardens622(garden622_0Data,"Jardines622 · 0 · ");
const garden622_1Data=[[-270.719,21.314,3.2,6.62,1],[-263.776,13.262,2.96,5.34,1],[-271.521,53.358,2.75,5.64,1],[-277.064,45.383,2.75,5.03,1],[-263.659,32.284,2.75,5.63,1],[-272.628,35.844,2.46,4.57,1],[-279.515,52.907,2.2,4.32,1]];
const garden622_1=publicParks402?greenStream363.group("gardens622_-2_0",{features:{},axes:[]},"Jardines622 · 1 · "):makeGardens622(garden622_1Data,"Jardines622 · 1 · ");
const garden622_2Data=[[-317.767,-75.01,2.75,4.95,1],[-291.473,-23.111,2.75,4.95,1],[-364.621,-139.798,2.46,5.17,1],[-296.463,-103.176,2.27,5.0,1],[-281.103,-123.296,1.98,4.06,1],[-314.511,-32.98,1.98,3.97,1],[-411.375,-26.872,1.98,4.52,1],[-292.526,-112.712,1.74,1.87,0],[-313.651,-55.512,1.74,1.87,0],[-364.287,-85.735,1.74,1.87,0],[-375.294,-88.67,1.65,1.82,0],[-419.361,-25.822,1.65,1.82,0],[-292.763,-70.159,1.65,1.82,0],[-413.402,-112.463,1.65,1.82,0]];
const garden622_2=publicParks402?greenStream363.group("gardens622_-3_-1",{features:{},axes:[]},"Jardines622 · 2 · "):makeGardens622(garden622_2Data,"Jardines622 · 2 · ");
const garden622_3Data=[[-371.777,-166.286,3.2,6.05,1],[-392.311,-175.169,3.2,6.42,1],[-397.682,-155.112,3.11,6.66,1],[-386.11,-141.667,2.27,5.2,1],[-344.374,-177.469,2.27,5.11,1],[-378.696,-154.228,2.2,4.28,1],[-365.222,-156.314,1.65,1.82,0],[-401.311,-176.615,1.65,1.82,0]];
const garden622_3=publicParks402?greenStream363.group("gardens622_-3_-2",{features:{},axes:[]},"Jardines622 · 3 · "):makeGardens622(garden622_3Data,"Jardines622 · 3 · ");
const garden622_4Data=[[-330.464,133.82,3.2,6.37,1],[-390.902,53.097,3.2,6.51,1],[-343.179,96.855,3.2,5.65,1],[-363.936,51.929,3.11,6.64,1],[-311.105,114.177,3.11,5.56,1],[-388.54,31.056,2.96,6.09,1],[-380.298,71.554,2.75,6.04,1],[-373.457,46.982,2.75,4.96,1],[-400.01,34.131,2.75,5.74,1],[-404.117,16.135,2.75,6.04,1],[-344.608,27.279,2.75,5.97,1],[-294.705,100.559,2.46,4.54,1],[-346.012,123.404,2.46,4.67,1],[-381.856,62.052,2.46,4.59,1],[-322.633,107.74,2.33,4.65,1],[-285.94,63.96,2.33,4.93,1],[-281.895,71.945,2.27,4.41,1],[-318.191,18.105,2.27,4.26,1],[-294.173,24.964,2.2,4.97,1],[-287.14,31.428,2.2,4.92,1],[-300.135,111.105,1.98,3.97,1],[-350.361,66.362,1.98,4.24,1],[-315.345,74.655,1.98,4.44,1],[-323.349,72.703,1.98,4.36,1],[-357.525,119.471,1.74,1.87,0],[-306.54,44.564,1.74,1.87,0],[-382.494,39.529,1.65,1.82,0],[-372.002,39.964,1.65,1.82,0]];
const garden622_4=publicParks402?greenStream363.group("gardens622_-3_0",{features:{},axes:[]},"Jardines622 · 4 · "):makeGardens622(garden622_4Data,"Jardines622 · 4 · ");
const garden622_5Data=[[-455.849,-110.698,2.96,5.39,1],[-427.297,-16.761,2.8,6.09,1],[-425.852,-106.379,1.65,1.82,0]];
const garden622_5=publicParks402?greenStream363.group("gardens622_-4_-1",{features:{},axes:[]},"Jardines622 · 5 · "):makeGardens622(garden622_5Data,"Jardines622 · 5 · ");
const garden622_6Data=[[-480.235,-177.127,2.75,5.74,1],[-425.646,-153.937,2.27,4.61,1],[-457.542,-142.226,2.2,4.94,1]];
const garden622_6=publicParks402?greenStream363.group("gardens622_-4_-2",{features:{},axes:[]},"Jardines622 · 6 · "):makeGardens622(garden622_6Data,"Jardines622 · 6 · ");
