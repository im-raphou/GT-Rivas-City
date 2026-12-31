/* Representative PNOA-visible roadside vegetation; no grass carpet, no new
   routes, no inferred species, and no collision edits. Source points outside
   the actual road/path and existing surface/parcel/furniture/vegetation masks. */
const vegetacion326=(()=>{
 const accepted=[],rejected={},bins=new Map(),obj=new T.Object3D();let safe=null,path326Audit=null;
 const baked=greenBake363&&globalThis.__RIVAS_GREEN_MANIFEST__?.vegetation326;
 if(baked){Object.assign(rejected,baked.rejected);for(const rec of baked.accepted){accepted.push(rec);const {x,z,group}=rec,k=Math.floor(x/128)+':'+Math.floor(z/128),key=group+':'+k;if(!bins.has(key))bins.set(key,{group,k,rows:[]});bins.get(key).rows.push(rec);}}
 else{
 const occupied=surveyGrid(8),occupy=(x,z,r)=>occupied.add([x-r-5,z-r-5,x+r+5,z+r+5],{x,z,r});
 const prior=[...Object.values(vegetacion298Data).flat(),...D.t,...EXPANSION.t,...coreTrees.positions,...almendrosTrees.out.map(t=>[t.x,t.z]),
  ...expansionBuildings.courtyardTrees.map(t=>t.p),...mappedFurniture209.accepted.tree.map(r=>[r.x,r.z,.9]),
  ...mappedFurniture209.accepted.bench.map(r=>[r.x,r.z,.9]),...mappedFurniture209.accepted.lamp.map(r=>[r.x,r.z,.5]),
  ...D.street.bench.map(p=>[p[0],p[1],.9]),...D.coreDetails.benches.map(r=>[r[0][0],r[0][1],.9]),...D.street.lamp.map(p=>[p[0],p[1],.4]),
  ...olivarPartija.trees.map(t=>[t.x,t.z,t.r||1.2]),...gardenEdges105.placed,...pareadosStreetEdges.green.placed,
  ...[covibarEntorno,covibarNorthStreet,covibarComplexGround,partijaGround,clarinGround,santaMartaGround,choperaCourtGround,...westGreen,...cycleNet198,suresteGround,...parques274,...viveroVerde280].flatMap(a=>a.trees.map(t=>[t.x,t.z,Math.min(t.r||1,3)])),
  ...[jardines227,jardines250,jardines251,jardines253,jardines267].flatMap(a=>a.items.map(t=>[t.x,t.z,Math.min(t.r,3)])),
  ...hedges270.pieces.map(t=>[t.x,t.z,Math.max(t.length*.65,t.width*.8)]),
  ...publicFurniture288.accepted.map(t=>[t.x,t.z,t.shelter?1.5:t.kind==='bike'?.85:.30])];
 for(const [x,z,r]of prior)if(Number.isFinite(x)&&Number.isFinite(z))occupy(x,z,Number.isFinite(r)?Math.min(r,3):1.2);
 const all=Object.values(vegetacion326Data).flat(),bounds=surveyBounds(all.map(p=>p.slice(0,2))),near=b=>surveyOverlap(bounds,b);
 const buildings=surveyFootprints([...D.b,...EXPANSION.b].map(b=>b[0]).filter(q=>near(surveyBounds(q))));
 const roads=surveyWayMask(surveyMergedWays378().filter(([q,w,k])=>near(surveyBounds(q))&&/^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service|living_street|cycleway|footway|path|pedestrian|steps|track|.*_link)$/.test(k)).map(([q,w])=>[q,w*.5+.35]),1);
 
 // Protect actual existing rendered public paths, including surfaces not
 // tagged as OSM footways. Also guard the visible south park path trace.
 const path326Names=new Set(['Parque Charlie Hebdo · compact','Parque Charlie Hebdo · stone','Recinto Ferial · light']);
 const path326Meshes=scene.children.filter(m=>path326Names.has(m.name));
 const path326Mask=[[[[2645.984,1279.938],[2643.523,1285.96],[2643.486,1286.063],[2641.525,1292.083],[2641.478,1292.263],[2640.51,1297.275],[2640.484,1297.622],[2640.538,1297.965],[2642.07,1303.462],[2642.178,1303.738],[2644.706,1308.728],[2644.8,1308.889],[2648.833,1314.871],[2648.993,1315.069],[2649.183,1315.238],[2652.809,1317.928],[2654.703,1323.874],[2654.598,1324.054],[2654.452,1324.47],[2654.39,1324.908],[2654.415,1325.349],[2654.417,1325.356],[2651.774,1329.962],[2647.534,1334.265],[2643.726,1337.356],[2643.569,1337.356],[2643.233,1337.422],[2643.18,1337.444],[2639.997,1336.049],[2634.587,1333.135],[2628.108,1329.195],[2627.705,1329.015],[2621.199,1327.053],[2620.794,1326.981],[2612.799,1326.53],[2612.456,1326.544],[2612.123,1326.626],[2611.813,1326.77],[2611.536,1326.973],[2611.304,1327.226],[2611.126,1327.519],[2611.008,1327.842],[2610.955,1328.181],[2610.97,1328.524],[2611.05,1328.858],[2611.195,1329.169],[2611.397,1329.447],[2611.649,1329.679],[2611.942,1329.858],[2612.264,1329.976],[2612.602,1330.029],[2620.39,1330.468],[2626.484,1332.306],[2632.812,1336.155],[2632.891,1336.2],[2638.404,1339.17],[2638.531,1339.232],[2641.082,1340.349],[2639.233,1343.796],[2639.118,1344.063],[2639.047,1344.346],[2639.025,1344.636],[2639.062,1350.643],[2639.084,1350.909],[2640.123,1357.411],[2640.224,1357.778],[2640.401,1358.114],[2644.423,1364.081],[2647.767,1369.275],[2648.448,1372.585],[2648.347,1372.786],[2648.229,1373.211],[2647.264,1378.724],[2647.258,1378.756],[2647.166,1379.336],[2644.249,1383.408],[2640.481,1386.277],[2640.23,1386.511],[2640.029,1386.789],[2639.886,1387.101],[2639.806,1387.435],[2639.794,1387.779],[2639.848,1388.118],[2639.967,1388.44],[2640.147,1388.732],[2640.38,1388.984],[2640.657,1389.186],[2640.969,1389.329],[2641.302,1389.408],[2641.645,1389.421],[2641.983,1389.367],[2642.304,1389.247],[2642.596,1389.068],[2646.496,1386.098],[2646.653,1386.387],[2649.678,1390.874],[2649.954,1391.208],[2650.289,1391.484],[2650.67,1391.69],[2651.083,1391.818],[2658.085,1393.277],[2658.238,1393.303],[2665.237,1394.261],[2665.555,1394.282],[2673.047,1394.235],[2673.407,1394.204],[2673.757,1394.115],[2681.234,1391.566],[2681.599,1391.404],[2687.074,1388.366],[2687.437,1388.116],[2687.744,1387.799],[2687.983,1387.428],[2688.146,1387.018],[2688.226,1386.583],[2688.219,1386.142],[2688.127,1385.71],[2687.952,1385.305],[2687.702,1384.941],[2687.386,1384.633],[2687.016,1384.393],[2686.607,1384.23],[2686.173,1384.151],[2685.733,1384.157],[2685.302,1384.25],[2684.897,1384.425],[2679.597,1387.365],[2672.655,1389.732],[2665.687,1389.775],[2658.924,1388.85],[2652.892,1387.593],[2650.876,1384.603],[2651.694,1379.486],[2652.657,1373.989],[2652.69,1373.549],[2652.637,1373.111],[2652.499,1372.691],[2652.283,1372.307],[2652.17,1372.175],[2654.979,1370.746],[2660.222,1369.757],[2660.564,1369.655],[2660.877,1369.487],[2666.846,1365.445],[2667.081,1365.254],[2667.104,1365.228],[2669.879,1366.471],[2674.356,1363.44],[2676.332,1359.923],[2675.302,1354.924],[2671.275,1349.943],[2662.263,1346.494],[2655.779,1348.036],[2655.816,1354.043],[2660.349,1360.022],[2663.704,1363.344],[2659.22,1366.38],[2654.087,1367.348],[2653.619,1367.508],[2651.224,1368.727],[2651.125,1368.246],[2651.031,1367.937],[2650.882,1367.651],[2647.351,1362.166],[2647.331,1362.135],[2643.515,1356.474],[2642.558,1350.487],[2642.524,1345.061],[2644.656,1341.085],[2644.84,1340.962],[2649.81,1336.926],[2649.953,1336.796],[2654.421,1332.263],[2654.692,1331.905],[2657.238,1327.469],[2672.068,1331.087],[2680.53,1333.524],[2680.546,1333.529],[2687.552,1335.488],[2687.946,1335.561],[2692.636,1336.002],[2694.611,1338.607],[2696.405,1343.892],[2695.076,1350.774],[2692.203,1357.611],[2689.256,1364.115],[2689.14,1364.464],[2689.1,1364.83],[2689.136,1365.197],[2689.249,1365.547],[2689.431,1365.867],[2691.95,1369.355],[2692.208,1369.64],[2692.521,1369.861],[2692.875,1370.009],[2697.879,1371.48],[2698.23,1371.545],[2698.588,1371.537],[2698.936,1371.457],[2699.261,1371.307],[2705.233,1367.765],[2705.354,1367.687],[2709.948,1364.421],[2714.662,1363.962],[2719.628,1365.286],[2724.434,1368.136],[2724.744,1368.281],[2725.077,1368.363],[2725.373,1368.375],[2723.564,1363.549],[2721.201,1362.147],[2720.76,1361.962],[2715.257,1360.495],[2714.95,1360.441],[2714.638,1360.444],[2710.553,1360.842],[2710.519,1355.268],[2711.45,1345.313],[2711.451,1345.084],[2710.377,1333.076],[2710.335,1332.845],[2708.113,1325.019],[2708.196,1324.863],[2708.293,1324.546],[2708.329,1324.217],[2708.302,1323.887],[2708.214,1323.568],[2706.691,1319.572],[2706.552,1319.289],[2706.366,1319.036],[2702.845,1315.053],[2702.621,1314.841],[2702.364,1314.671],[2696.851,1311.702],[2696.663,1311.614],[2689.241,1308.692],[2682.081,1304.922],[2678.007,1300.442],[2676.204,1295.128],[2676.616,1289.279],[2678.824,1284.33],[2681.853,1281.256],[2686.769,1278.98],[2691.969,1278.513],[2697.542,1281.262],[2697.863,1281.383],[2698.201,1281.439],[2698.543,1281.427],[2698.877,1281.349],[2699.189,1281.207],[2699.467,1281.007],[2699.702,1280.756],[2699.882,1280.464],[2700.003,1280.143],[2700.058,1279.804],[2700.047,1279.46],[2699.969,1279.126],[2699.827,1278.813],[2699.627,1278.534],[2699.377,1278.3],[2699.086,1278.118],[2693.074,1275.152],[2692.777,1275.038],[2692.464,1274.979],[2692.146,1274.979],[2686.155,1275.517],[2685.86,1275.569],[2685.578,1275.671],[2680.099,1278.208],[2679.828,1278.365],[2679.588,1278.568],[2676.114,1282.093],[2675.914,1282.336],[2675.762,1282.609],[2673.298,1288.131],[2673.198,1288.421],[2673.15,1288.723],[2672.691,1295.234],[2672.691,1295.239],[2672.69,1295.244],[2672.696,1295.41],[2672.7,1295.577],[2672.702,1295.582],[2672.702,1295.587],[2672.74,1295.749],[2672.777,1295.912],[2672.779,1295.917],[2672.78,1295.922],[2674.815,1301.916],[2674.965,1302.243],[2675.178,1302.532],[2679.704,1307.51],[2679.927,1307.716],[2680.183,1307.881],[2687.7,1311.839],[2687.874,1311.919],[2695.288,1314.838],[2700.434,1317.61],[2703.538,1321.121],[2704.628,1323.98],[2702.3,1327.527],[2697.884,1331.112],[2694.216,1331.804],[2694.204,1331.796],[2693.796,1331.629],[2693.363,1331.545],[2688.566,1331.094],[2681.763,1329.192],[2673.265,1326.744],[2673.176,1326.72],[2657.541,1322.905],[2655.517,1316.553],[2655.392,1316.267],[2655.21,1316.013],[2654.981,1315.802],[2651.173,1312.977],[2647.336,1307.285],[2644.917,1302.511],[2643.52,1297.498],[2644.403,1292.926],[2646.317,1287.048],[2648.725,1281.154],[2651.02,1276.953],[2653.788,1274.612],[2653.993,1274.401],[2654.152,1274.154],[2654.261,1273.881],[2654.314,1273.591],[2654.31,1273.297],[2654.249,1273.009],[2654.133,1272.739],[2653.966,1272.496],[2653.756,1272.291],[2653.509,1272.131],[2653.237,1272.022],[2652.948,1271.968],[2652.654,1271.972],[2652.367,1272.034],[2652.097,1272.15],[2651.855,1272.317],[2648.873,1274.838],[2648.68,1275.036],[2648.526,1275.265],[2646.056,1279.786]],[[2699.504,1334.276],[2699.742,1334.114],[2704.712,1330.078],[2704.907,1329.893],[2705.072,1329.68],[2706.306,1327.8],[2707.9,1333.417],[2708.953,1345.193],[2708.026,1355.097],[2708.021,1355.221],[2708.06,1361.468],[2703.39,1364.786],[2698.134,1367.903],[2694.432,1366.815],[2692.859,1364.637],[2695.396,1359.038],[2695.415,1358.993],[2698.369,1351.967],[2698.474,1351.619],[2699.926,1344.101],[2699.958,1343.8],[2699.937,1343.498],[2699.865,1343.204],[2697.83,1337.209],[2697.719,1336.951],[2697.567,1336.714],[2696.257,1334.985],[2698.965,1334.474],[2699.243,1334.398]]]];
 scene.updateMatrixWorld(true);
 const path326Ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,8);
 // The original raycast remains authoritative whenever a vertical ray can
 // possibly reach one of these static path meshes. A conservative projection
 // grid prevents traversing thousands of triangles for clearly distant points.
 const path326MaskBounds=path326Mask.map(q=>surveyBounds(q[0])),path326Cells=new Set(),cell326=8,key326=(x,z)=>x+':'+z;
 let path326Indexed=path326Meshes.length===path326Names.size;
 if(path326Indexed){
  const v=new T.Vector3();
  for(const m of path326Meshes){
   const g=m.geometry,a=g?.attributes?.position,j=g?.index;
   if(!a||m.isInstancedMesh||m.isSkinnedMesh||m.morphTargetInfluences?.some(x=>x!==0)){path326Indexed=false;break;}
   const n=j?.count??a.count;if(n%3){path326Indexed=false;break;}
   for(let i=0;i<n;i+=3){
    let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
    for(let k=0;k<3;k++){
     v.fromBufferAttribute(a,j?j.getX(i+k):i+k).applyMatrix4(m.matrixWorld);
     if(!Number.isFinite(v.x)||!Number.isFinite(v.z)){path326Indexed=false;break;}
     l=Math.min(l,v.x);r=Math.max(r,v.x);t=Math.min(t,v.z);b=Math.max(b,v.z);
    }
    if(!path326Indexed)break;
    // 1cm padding handles the inverse-transform/raycast numerical boundary.
    for(let x=Math.floor((l-.01)/cell326);x<=Math.floor((r+.01)/cell326);x++)for(let z=Math.floor((t-.01)/cell326);z<=Math.floor((b+.01)/cell326);z++)path326Cells.add(key326(x,z));
   }
   if(!path326Indexed)break;
  }
 }
 const path326Exact=(x,z)=>{
  if(path326Meshes.length!==path326Names.size)return true;
  if(path326Mask.some(q=>fundInside(x,z,q[0])&&!q.slice(1).some(r=>fundInside(x,z,r))))return true;
  const y=heightAt(x,z);path326Ray.ray.origin.set(x,y+5,z);
  return path326Ray.intersectObjects(path326Meshes,false).some(h=>Math.abs(h.point.y-y)<.6);
 };
 // Called only during initial vegetation generation; the diagnostic safe query
 // retains the exact original path raycast for all later uses.
 const path326Fast=(x,z)=>{
  if(!path326Indexed||path326MaskBounds.some(b=>x>=b[0]-.01&&x<=b[2]+.01&&z>=b[1]-.01&&z<=b[3]+.01)||path326Cells.has(key326(Math.floor(x/cell326),Math.floor(z/cell326))))return path326Exact(x,z);
  if(path326Audit)path326Audit.skipped++;
  return false;
 };
 path326Audit=globalThis.__RIVAS_QA===true?{checked:0,skipped:0,indexed:path326Indexed,cells:path326Cells.size}:null;
 const onExistingPath=(x,z)=>{
  const hit=path326Fast(x,z);
  if(path326Audit){
   path326Audit.checked++;
   if(path326Exact(x,z)!==hit)throw Error('Ámbito de vegetación 326: raycast no coincide');
  }
  return hit;
 };
 const safeBase=(x,z)=>clear(x,z)&&!roads(x,z)&&!buildings(x,z)&&!curbGrid.carriageway(x,z)&&!curbGrid.sidewalkBlocked(x,z)&&!outsideCut(x,z)&&!plotContains288(x,z);
 safe=(x,z)=>safeBase(x,z)&&!path326Exact(x,z);
 const reject=k=>rejected[k]=(rejected[k]||0)+1;
 for(const [group,rows]of Object.entries(vegetacion326Data))for(const [x,z,r,style]of rows){
  const radius=Math.min(r*.76,2.7),probes=[[x,z],...Array.from({length:8},(_,i)=>[x+radius*Math.cos(i*Math.PI/4),z+radius*Math.sin(i*Math.PI/4)])];
  if(path326Audit?probes.map(p=>onExistingPath(...p)).some(Boolean):probes.some(p=>onExistingPath(...p))){reject('existingPath');continue;}
  if(!probes.every(p=>safeBase(...p))){reject('surface');continue;}
  if(occupied.at(x,z).some(t=>Math.hypot(x-t.x,z-t.z)<Math.max(2.6,.65*(t.r+r)))){reject('existing');continue;}
  const y=heightAt(x,z);if(!Number.isFinite(y)||probes.some(p=>Math.abs(heightAt(...p)-y)>2.0)){reject('slope');continue;}
  const h=style?1.6*r+1.35:Math.min(1.7,.7*r),rec={group,x,z,r,style,y,h,probes};
  accepted.push(rec);occupy(x,z,r);
  const k=Math.floor(x/128)+':'+Math.floor(z/128),key=group+':'+k;if(!bins.has(key))bins.set(key,{group,k,rows:[]});bins.get(key).rows.push(rec);
 }
 }
 const barkGeo=new T.CylinderGeometry(.70,1,1,7),leafGeo=new T.IcosahedronGeometry(1,1);
 const wood=new T.MeshStandardMaterial({color:0x71624c,roughness:.96}),leaf=new T.MeshStandardMaterial({roughness:.94});
 const palette=[0x4b6940,0x405b36,0x506845,0x59784a,0x47653b].map(c=>new T.Color(c)),meshes=[];
 function place(m,i,x,y,z,w,h,d,yaw,color){obj.position.set(x,y,z);obj.rotation.set(0,yaw,0);obj.scale.set(w,h,d);obj.updateMatrix();m.setMatrixAt(i,obj.matrix);if(color)m.setColorAt(i,color);}
 for(const {group,k,rows}of bins.values()){
  const trees=rows.filter(t=>t.style),b=new T.InstancedMesh(barkGeo,wood,trees.length),l=new T.InstancedMesh(leafGeo,leaf,rows.length*5);
  trees.forEach(({x,y,z,r,h},i)=>place(b,i,x,y+h*.34-.04,z,.13+r*.035,h*.68+.10,.13+r*.035,0));
  rows.forEach(({x,y,z,r,h,style},i)=>{
   const height=style?h*.72:h*.53,ry=style?h*.28:h*.53;
   place(l,i*5,x,y+height,z,r*.73,ry,r*.69,i,palette[i%5]);
   for(let j=0;j<4;j++){const yaw=j*Math.PI/2+i*.73;place(l,i*5+j+1,x+Math.sin(yaw)*r*.35,y+height*.92,z+Math.cos(yaw)*r*.35,r*.61,ry*.80,r*.62,yaw,palette[(i+j+1)%5]);}
  });
  for(const [m,name]of [[b,'trunks'],[l,'foliage']])if(m.count){m.name='Roadside326 · '+group+' · '+k+' · '+name;m.castShadow=true;m.receiveShadow=true;m.computeBoundingSphere();scene.add(m);meshes.push({m,group,k,name,rows:name==='trunks'?trees:rows});}
 }
 return globalThis.__RIVAS_QA===true?{accepted,rejected,meshes,safe,path326Audit}:null;
})();
