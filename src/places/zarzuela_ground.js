/* Pedestrian links between Zarzuela and Juan Ramón Jiménez.
   OpenStreetMap centre-lines compared with IGN PNOA. Width and finish
   estimated from imagery. This coats walkable terrain; it adds no ramps. */
const zarzuelaGround=coreGroundBake365?coreGroundStream365.group('zarzuelaGround'):(()=>{
 const east=([x,z])=>x>491&&x<631&&z>-1221&&z<-1045;
 const eastFinish=([x,z])=>x>490&&x<641&&z>-1254&&z<-1043;
 const local=([x,z])=>(x>388&&x<588&&z>-1170&&z<-981)||east([x,z])||eastFinish([x,z]);
 const paths=[
  [[522.7,-999.97],[501.7,-1145.41],1.53,'eje'],
  [[416.29,-1020.08],[471.55,-1076.63],1.13,'sur'],
  [[406.11,-1104.87],[467.41,-1094.10],1.07,'oeste'],
  [[463.83,-1042.49],[519.44,-1004.89],1.15,'jardin'],
  [[625.29,-1063.82],[576.08,-1270.31],1.37,'este-principal',[1,11]],
  [[535.69,-1108.12],[581.84,-1146.71],1.23,'este-central'],
  [[535.69,-1108.12],[533.99,-1107.22],.95,'este-acera'],
  [[541.47,-1111.7],[623.51,-1067.0],1.14,'este-meridional'],
  [[542.77,-1124.44],[529.38,-1207.54],1.05,'este-septentrional'],
  [[581.84,-1146.71],[633.76,-1170.21],1.11,'este-transversal'],
  [[633.76,-1170.21],[636.74,-1171.83],.88,'este-empalme'],
  [[625.29,-1063.82],[576.08,-1270.31],1.35,'este-remate-sur',[0,2]],
  [[625.29,-1063.82],[576.08,-1270.31],1.27,'este-remate-norte',[10,17]]
 ];
 const corridors=D.r.filter(([q,w,c])=>q.some(local)&&['living_street','residential','service','tertiary','secondary','primary','unclassified','cycleway'].includes(c));
 const buildings=D.b.map(b=>b[0]).filter(q=>q.some(local));
 const inBuilding=surveyFootprints(buildings),inCorridor=surveyWayMask(corridors.map(([q,w])=>[q,w*.5+.075]));
 function allowed([x,z]){
  return local([x,z])&&!curbGrid.surfaceBlocked(x,z)&&!outsideCut(x,z)&&
   !inBuilding(x,z)&&!inCorridor(x,z);
 }
 const vertices=[], stats=[];
 const midpoint=(a,b)=>a.map((v,i)=>(v+b[i])*.5);
 function tri(a,b,c,stat){
  const center=a.map((v,i)=>(v+b[i]+c[i])/3);
  if(![a,b,c,center,midpoint(a,b),midpoint(b,c),midpoint(c,a)].every(allowed))return 0;
  const det=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  if(Math.abs(det)<.00001)return 0;
  for(const [x,z] of det<0?[a,b,c]:[a,c,b])vertices.push(x,heightAt(x,z)+.047,z);
  stat.area+=Math.abs(det)*.5;stat.centres.push(center);return 1;
 }
 const eq=(a,b)=>a[0]===b[0]&&a[1]===b[1];
 for(const [from,to,width,name,slice] of paths){
  const match=D.r.find(([q,w,c])=>c==='footway'&&eq(from,q[0])&&eq(to,q.at(-1)));
  if(!match)continue;
  const q=slice?match[0].slice(...slice):match[0], stat={name,length:0,area:0,centres:[],walk:[]};
  const normal=(a,b)=>{const l=projected(a,b);return [-(b[1]-a[1])/l,(b[0]-a[0])/l];};
  const normals=q.map((p,i)=>{
   const a=normal(q[Math.max(0,i-1)],q[Math.max(1,i)]),b=normal(q[Math.min(i,q.length-2)],q[Math.min(i+1,q.length-1)]);
   const d=Math.max(1.33,1+a[0]*b[0]+a[1]*b[1]);return [(a[0]+b[0])/d,(a[1]+b[1])/d];
  });
  for(let i=1;i<q.length;i++){
   const [a,b]=[q[i-1],q[i]],L=projected(a,b),n=Math.ceil(L/.41),u=normals[i-1],v=normals[i];
   const p=(j,s)=>a.map((x,k)=>x+(b[k]-x)*(j/n)+s*(u[k]+(v[k]-u[k])*j/n));
   for(let j=0;j<n;j++){
    let count=0;
    for(let k=0;k<6;k++){
     const l=(k/3-1)*width,h=l+width/3;
     count+=tri(p(j,l),p(j+1,l),p(j+1,h),stat)+tri(p(j,l),p(j+1,h),p(j,h),stat);
    }
    const a=p(j,0),b=p(j+1,0);
    if(count>=6&&allowed(a)&&allowed(midpoint(a,b))&&allowed(b)){stat.length+=L/n;stat.walk.push([a,b]);}
   }
  }
  stats.push(stat);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals();
 const material=new T.MeshStandardMaterial({color:0xb6ac98,roughness:.96});
 material.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 zarP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nzarP=position.xz;');
  s.fragmentShader='varying vec2 zarP;\nfloat zarNoise(vec2 p){return fract(sin(dot(p,vec2(71.11,18.79)))*9471.75);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float fade=1.-smoothstep(.06,.45,max(fwidth(zarP.x),fwidth(zarP.y)));
   diffuseColor.rgb*=1.+(zarNoise(floor(zarP*34.))-.5)*fade*.14+(zarNoise(floor(zarP*.44))-.5)*.084;
  `);
 };
 const mesh=new T.Mesh(g,material);mesh.name='Zarzuela · caminos públicos';mesh.receiveShadow=true;scene.add(mesh);
 // Candidate crown centres were read manually from the aerial and then
 // clipped to the mapped public green. Species are not inferred.
 const crowns=[[474.88,-1143.06,4],[485.48,-1142.32,2],[483.35,-1130.5,1.9],
  [476.39,-1124.85,2.1],[480.65,-1114.66,2.9],[491.23,-1115.53,2.7],[500.79,-1120.79,4.1],
  [472.71,-1105.6,2.7],[477.35,-1099.42,4],[470.46,-1083.16,2.6],[477.3,-1074.59,2.8],
  [472.15,-1067.35,3.9],[476.01,-1057.96,3.1],[477.84,-1051.57,2.8],[480.69,-1042.97,4.8],
  [488.72,-1038.22,2.5],[505.41,-1020.5,2],[486.06,-1014.77,3.5],[489.31,-1006.18,2.5]];
 const publicGreen=D.p.find(q=>q.some(p=>eq(p,[457.66,-1037.28]))&&q.some(p=>eq(p,[500.72,-1144.82])));
 // Eastern pedestrian gardens traced against IGN PNOA, excluding adjoining lots.
 const eastBeds=[["este-pradera",[[542.78,-1116.25],[544.54,-1121.87],[550.52,-1123.7],[554.69,-1128.54],[561.09,-1127.78],[566.45,-1133.62],[571.84,-1134.25],[579.06,-1129.49],[581.7,-1121.9],[579.93,-1117.48],[573.16,-1113.83],[563.61,-1107.57],[558.62,-1106.13],[553.02,-1107.9]]],["este-parterre-sur",[[587.29,-1123.33],[589.7,-1120.54],[597.17,-1108.98],[605.04,-1096.41],[612.29,-1086.64],[617.76,-1075.06],[615.77,-1073.25],[609.55,-1077.41],[603.3,-1086.99],[596.64,-1098.16],[591.8,-1105.34],[588.55,-1113.93]]],["este-parterre-norte",[[537.81,-1208.33],[540.61,-1209.35],[549.29,-1194.98],[555.54,-1185.61],[564.42,-1170.45],[570.48,-1160.67],[573.32,-1152.48],[570.94,-1149.46],[567.92,-1154.45],[562.27,-1163.43],[552.38,-1179.58],[544.31,-1192.15],[539.07,-1199.73]]]];
 const eastCrowns=[[548.18,-1179.16,7],[554.45,-1167.58,5],[561.52,-1154.41,6],[566.75,-1148.64,4],[567.45,-1133.02,7],[573.07,-1129.45,4.7],[578.07,-1128.28,6],[563.51,-1123.59,4.1],[570.53,-1120.02,5],[560.18,-1113.95,4.5],[549.99,-1112.69,3.8],[546.17,-1116.27,3.4],[542.73,-1124.06,4.3],[539.11,-1128.64,3.4],[609.3,-1085.82,2.1],[611.73,-1080.23,2.8],[615.35,-1076.65,2.2],[601.25,-1094.38,2.8],[595.61,-1101.96,2],[591.17,-1109.94,2],[566.08,-1161.05,2.5],[570.93,-1152.47,2.5],[543.48,-1196.15,3.6],[549.74,-1186.18,3.5]];
 const walkAxes=paths.map(([a,b,w])=>[D.r.find(([q])=>eq(a,q[0])&&eq(b,q.at(-1)))?.[0],w]).filter(([q])=>q);
 // Query only nearby path segments. Use the same sqrt distance as the
 // previous scan, and the larger crown clearance for bin coverage.
 const nearWalk=surveyWayMask(walkAxes,.53,true);
 // The grass clearing and two dry planted beds in the older garden
 // are manually traced from the public aerial, not yard/parcel geometry.
 const beds=[
  ['clearing',[[466.72,-1040.49],[472.82,-1055.94],[479.01,-1056.58],[489.90,-1040.83],[504.60,-1022.50],[514.29,-1006.54],[509.92,-1000.91],[497.57,-995.02],[488.34,-1001.17],[476.84,-1019.92]]],
  ['bed-center',[[472.67,-1113.41],[478.82,-1120.26],[489.17,-1126.53],[498.31,-1133.99],[506.58,-1122.43],[509.40,-1117.84],[499.25,-1111.57],[487.50,-1105.09],[477.15,-1099.42],[472.93,-1102.80]]],
  ['bed-north',[[473.91,-1138.05],[478.81,-1153.70],[484.93,-1165.95],[490.78,-1156.97],[497.85,-1145.00],[491.89,-1139.56],[482.53,-1133.30],[476.96,-1130.66]]]
 ,...eastBeds];
 const gardenStats=[];
 function gardenAllowed([x,z]){
  return ((!!publicGreen&&fundInside(x,z,publicGreen))||eastBeds.some(([,q])=>fundInside(x,z,q)))&&allowed([x,z])&&
   !nearWalk(x,z,.20);
 }
 for(const [name,q] of beds){
  const vertices=[],centres=[];let area=0;
  function sub(a,b,c,depth){
   const u=midpoint(a,b),v=midpoint(b,c),w=midpoint(c,a);
   if(depth>0&&Math.max(projected(a,b),projected(b,c),projected(c,a))>1.10){
    sub(a,u,w,depth-1);sub(u,b,v,depth-1);sub(w,v,c,depth-1);sub(u,v,w,depth-1);return;
   }
   const middle=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3];
   if(![a,b,c,u,v,w,middle].every(gardenAllowed))return;
   const det=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
   if(Math.abs(det)<.00001)return;
   for(const [x,z] of det<0?[a,b,c]:[a,c,b])vertices.push(x,heightAt(x,z)+.047,z);
   centres.push(middle);area+=Math.abs(det)*.5;
  }
  for(const tri of T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]))sub(...tri.map(i=>q[i]),6);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals();
  const grass=name==='clearing'||name==='este-pradera',m=material.clone();m.color.setHex(grass?0x788052:0xa99a7c);m.onBeforeCompile=material.onBeforeCompile;
  const mesh=new T.Mesh(g,m);mesh.name='Zarzuela · '+name;mesh.receiveShadow=true;scene.add(mesh);
  gardenStats.push({name,area,centres,mesh});
 }
 const trees=crowns.filter(([x,z])=>publicGreen&&fundInside(x,z,publicGreen)&&allowed([x,z])&&
   !nearWalk(x,z,.53)&&
   !D.t.some(p=>Math.hypot(p[0]-x,p[1]-z)<2.4));
 const treesEast=eastCrowns.filter(([x,z])=>gardenAllowed([x,z])&&
   !nearWalk(x,z,.53)&&
   !D.t.some(p=>Math.hypot(p[0]-x,p[1]-z)<2.4));
 return {stats,mesh,allowed,trees:[...trees,...treesEast],treesEast,gardenStats,gardenAllowed};
})();
