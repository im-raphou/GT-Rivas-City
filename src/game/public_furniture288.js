/* Public bus-stop markers, shelters where explicitly mapped, bins and bike
   stands. Representative exterior meshes; no timetable, access routing,
   exact fixtures or new physical collision inferred. */
const publicFurniture288=(()=>{
 const road=surveyWayMaskLazy807(surveyMergedWays378().filter(r=>/^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service|living_street|cycleway|.*_link)$/.test(r[2])).map(([q,w])=>[q,w*.5+.22]),.6,false,"public_furniture288-road");
 const occupied=surveyGrid(8),occupy=(x,z,r)=>occupied.add([x-r-3,z-r-3,x+r+3,z+r+3],{x,z,r});
 const prior=[...D.t,...EXPANSION.t,...coreTrees.positions,...almendrosTrees.out.map(t=>[t.x,t.z]),...expansionBuildings.courtyardTrees.map(t=>t.p),
  ...[covibarEntorno,covibarNorthStreet,covibarComplexGround,partijaGround,clarinGround,santaMartaGround,choperaCourtGround,...westGreen,...parques274,...viveroVerde280].flatMap(a=>a.trees.map(t=>[t.x,t.z,.9])),
  ...mappedFurniture209.accepted.tree.map(r=>[r.x,r.z,.85]),...mappedFurniture209.accepted.bench.map(r=>[r.x,r.z,.9]),...mappedFurniture209.accepted.lamp.map(r=>[r.x,r.z,.30]),
  ...D.street.bench.map(p=>[p[0],p[1],.9]),...D.coreDetails.benches.map(r=>[r[0][0],r[0][1],.9]),...D.street.lamp.map(p=>[p[0],p[1],.3]),
  ...olivarPartija.trees.map(t=>[t.x,t.z,.8]),...gardenEdges105.placed,...pareadosStreetEdges.green.placed,
  ...[jardines227,jardines250,jardines251,jardines253,jardines267].flatMap(a=>a.items.map(t=>[t.x,t.z,Math.min(t.r,.95)])),
  ...hedges270.pieces.map(t=>[t.x,t.z,Math.max(t.length*.65,t.width*.8)])];
 for(const [x,z,r]of prior)if(Number.isFinite(x)&&Number.isFinite(z))occupy(x,z,Number.isFinite(r)?Math.min(r,2):.7);
 const meshBins=new Map(),obj=new T.Object3D(),accepted=[],rejected={},downgraded=[];
 const solid=new T.MeshStandardMaterial({vertexColors:true,roughness:.88});
 const glass=new T.MeshStandardMaterial({color:0x688c88,roughness:.35,transparent:true,opacity:.48,depthWrite:false,side:T.DoubleSide});
 // Tiled batches have exact per-feature transforms and share small geometry.
 function combined(parts){const pos=[],col=[];for(const [geo,x,y,z,c]of parts){geo.translate(x,y,z);const v=geo.index?geo.toNonIndexed():geo,p=v.attributes.position.array,k=new T.Color(c);for(let i=0;i<p.length;i+=3){pos.push(p[i],p[i+1],p[i+2]);col.push(k.r,k.g,k.b);}if(v!==geo)v.dispose();geo.dispose();}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return g;}
 const box=(w,h,d,x,y,z,c)=>[new T.BoxGeometry(w,h,d),x,y,z,c];
 const cyl=(a,b,h,x,y,z,c)=>[new T.CylinderGeometry(a,b,h,9),x,y,z,c];
 const pole=combined([cyl(.038,.06,2.52,0,1.26,0,0x59676c),box(.32,.43,.075,0,2.35,.065,0x29665b),box(.25,.095,.082,0,2.42,.066,0xf5ebd7),box(.23,.05,.083,0,2.27,.066,0xf5ebd7)]);
 const shedRows=[box(2.80,.13,1.15,0,2.35,0,0x677a73),box(2.70,.10,.11,0,2.28,-.48,0x405e56),box(2.70,.10,.11,0,2.28,.48,0x405e56),box(1.7,.095,.33,0,.47,-.25,0x687a72),box(.07,.77,.28,-.65,.085,-.25,0x4c5854),box(.07,.77,.28,.65,.085,-.25,0x4c5854)];
 for(const x of [-1.25,1.25])for(const z of [-.47,.47])shedRows.push(box(.075,2.59,.075,x,.995,z,0x48645a));
 shedRows.push(box(.06,2.52,.06,0,.96,-.47,0x48645a));const shelter=combined(shedRows);
 const busCanvas=document.createElement('canvas');busCanvas.width=128;busCanvas.height=64;
 const busCtx=busCanvas.getContext('2d');busCtx.fillStyle='#29665b';busCtx.fillRect(0,0,128,64);busCtx.fillStyle='#fff9e8';busCtx.font='bold 34px Arial';busCtx.textAlign='center';busCtx.textBaseline='middle';busCtx.fillText('BUS',64,34);
 const busTex=new T.CanvasTexture(busCanvas);busTex.colorSpace=T.SRGBColorSpace;
 const busMat=new T.MeshStandardMaterial({map:busTex,roughness:.65,side:T.FrontSide});
 const busSign=new T.PlaneGeometry(.29,.145).translate(0,2.35,.108),shelterSign=new T.PlaneGeometry(.48,.24).translate(0,2.12,.54);
 const shelterGlass=combined([box(1.19,1.73,.025,-.62,1.23,-.47,0xffffff),box(1.19,1.73,.025,.62,1.23,-.47,0xffffff),box(.025,1.73,.70,-1.25,1.23,-.08,0xffffff)]);
 const bin=combined([cyl(.20,.17,.67,0,.335,0,0x54605c),cyl(.22,.22,.07,0,.70,0,0x354b46),cyl(.13,.13,.025,0,.745,0,0x263531)]);
 const bikeRows=[];for(const x of [-.63,0,.63]){for(const z of [-.27,.27])bikeRows.push(cyl(.033,.045,.84,x,.30,z,0x717e7c));bikeRows.push(box(.07,.07,.61,x,.72,0,0x717e7c));}const rack=combined(bikeRows);
 function put(k,g,m,ref,yaw){const cell=Math.floor(ref.x/192)+':'+Math.floor(ref.z/192),key=k+':'+cell;if(!meshBins.has(key))meshBins.set(key,{k,g,m,cell,items:[]});meshBins.get(key).items.push({ref,yaw});}
 if(typeof plotContains288!=='function')throw new Error('Public furniture parcel guard unavailable');
 const inPlot=plotContains288;
 const safe=(x,z)=>clear(x,z)&&!road(x,z)&&!curbGrid.carriageway(x,z)&&!outsideCut(x,z)&&!inPlot(x,z)&&!occupied.at(x,z).some(t=>Math.hypot(x-t.x,z-t.z)<t.r+.18);
 function footprint(x,z,yaw,w,d){const a=Math.cos(yaw),b=Math.sin(yaw),pts=[];for(const u of [-w/2,0,w/2])for(const v of [-d/2,0,d/2])pts.push([x+u*a+v*b,z-u*b+v*a]);return pts;}
 const report=(reason)=>rejected[reason]=(rejected[reason]||0)+1;
 for(const row of publicFurniture288Data){const [id,kind,x,z,yaw,wants,name,street]=row;let isShelter=!!wants,pts=footprint(x,z,yaw,kind==='bike'?1.7:kind==='bin'?.4:.32,kind==='bike'?.7:kind==='bin'?.4:.21);
  if(!pts.every(p=>safe(...p))){report(kind+' unsafe');continue;}
  const y=heightAt(x,z),at=(u,v)=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)];if(kind==='bike')for(const u of [-.63,0,.63])for(const v of [-.27,.27])pts.push(at(u,v));if(kind==='bike'&&!pts.every(p=>safe(...p)&&Math.abs(heightAt(...p)-y)<.11)){report('bike slope');continue;}if(!Number.isFinite(y)){report(kind+' height');continue;}
  if(isShelter){const full=footprint(x,z,yaw,2.8,1.15);for(const u of [-1.25,1.25,0])for(const v of [-.47,.47])full.push(at(u,v));for(const u of [-.65,.65])full.push(at(u,-.25));if(!full.every(p=>safe(...p)&&Math.abs(heightAt(...p)-y)<.28)){isShelter=false;downgraded.push(id);}else pts=full;}
  // Repeated samples retain exact source centre and actual support elevation.
  const rec={id,kind,x,z,y,yaw,shelter:isShelter,points:pts,name,street};accepted.push(rec);
  if(kind==='bus'){if(isShelter){put('shelter',shelter,solid,rec,yaw);put('glass',shelterGlass,glass,rec,yaw);put('shelter-sign',shelterSign,busMat,rec,yaw);}else{put('pole',pole,solid,rec,yaw);put('pole-sign',busSign,busMat,rec,yaw);}}
  if(kind==='bin')put('bin',bin,solid,rec,yaw);if(kind==='bike')put('bike',rack,solid,rec,yaw);
  occupy(x,z,isShelter?1.50:kind==='bike'?.82:.30);
 }
 const meshes=[];for(const {k,g,m,cell,items}of meshBins.values()){
  const mesh=new T.InstancedMesh(g,m,items.length);mesh.name='OSM288 · '+k+' · '+cell;
  items.forEach(({ref,yaw},i)=>{obj.position.set(ref.x,ref.y,ref.z);obj.rotation.set(0,yaw,0);obj.scale.set(1,1,1);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);});
  mesh.castShadow=k!=='glass'&&!k.endsWith('-sign');mesh.receiveShadow=true;mesh.computeBoundingSphere();scene.add(mesh);meshes.push({mesh,k,cell,items});
 }
 return {accepted,rejected,downgraded,meshes,sourceCount:publicFurniture288Data.length,inPlot};
})();
