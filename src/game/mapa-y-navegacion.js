const mapEl = $('#map'),
  mapBox = $('.map');
const size = mapEl.width,
  originMap = {
    x: (left + right) * 0.5,
    z: (top + bottom) * 0.5,
    scale: (size - 28) / Math.max(right - left, bottom - top),
  };
let mapView = { ...originMap };
// Building-only exact collider footprints supplied by the independently verified DGC batches.
// Do not add fence, water, pavement or navigation obstacles to map building outlines.
const mapBuildingExtras779=(()=>{const seen=new Set([...D.b,...EXPANSION.b].map(r=>r[0]));return blocks.filter(r=>/^dgc\d+Building$/.test(r.kind??'')&&!seen.has(r.q)).map(r=>r.q);})();
const X = (x) => (x - mapView.x) * mapView.scale + size * 0.5,
  Z = (z) => (z - mapView.z) * mapView.scale + size * 0.5;
function playerXZ() {
 if(rideTransfer)return [rideTransfer.actor.x,rideTransfer.actor.z];
  const p = drivingCar ? carPos : cam.position;
  return [p.x, p.z];
}
function updateMapView() {
  const [x, z] = playerXZ(),
    scale = size / 290,
    r = (size / scale) * 0.5;
  mapView = mapLarge
    ? { ...(mapZoom.view ?? streetSearch.focus ?? originMap) }
    : { x: clampN(x, left + r, right - r), z: clampN(z, top + r, bottom - r), scale };
}
/* Expanded-map camera in world metres. Keep the 290 m driving map independent. */
const mapZoom=(()=>{
 const minScale=originMap.scale,maxScale=size/45;
 const bounds=(c,span,lo,hi)=>span>=hi-lo?(lo+hi)/2:clampN(c,lo+span/2,hi-span/2);
 let manual=null,raf=0,blocked=false,dragged=false,activeControls=false;
 let pointers=new Map();
 const panel=document.createElement('div'),viewport=document.createElement('div');
 panel.className='map-zoom-controls';panel.hidden=true;panel.setAttribute('role','group');panel.setAttribute('aria-label','Navegar por el mapa ampliado');
 viewport.className='map-viewport';
 mapEl.before(viewport);viewport.append(mapEl,panel);
 const button=(id,label,title,fn)=>{
  const b=document.createElement('button');b.type='button';b.id=id;b.textContent=label;b.title=title;b.setAttribute('aria-label',title);
  b.addEventListener('click',fn);panel.append(b);return b;
 };
 const usable=()=>active&&mapLarge&&!cityMap.active;
 const view=()=>manual||streetSearch.focus||originMap;
 const clamp=v=>{
  const scale=clampN(v.scale,minScale,maxScale),span=size/scale;
  return {x:bounds(v.x,span,left,right),z:bounds(v.z,span,top,bottom),scale};
 };
 const schedule=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(mapLarge&&!cityMap.active)minimap();});};
 function change(v){
  manual=clamp(v);mapView={...manual};schedule();
 }
 // Keep the map coordinate under the old pointer fixed under the new pointer.
 function anchored(v,f,from,to=from){
  const scale=clampN(v.scale*f,minScale,maxScale);
  return clamp({scale,x:v.x+(from[0]-size/2)/v.scale-(to[0]-size/2)/scale,
   z:v.z+(from[1]-size/2)/v.scale-(to[1]-size/2)/scale});
 }
 const centre=[size/2,size/2];
 function adjust(f,at=centre){if(usable())change(anchored(view(),f,at));}
 const plus=button('mapZoomIn','+','Acercar mapa',()=>adjust(1.6));
 const minus=button('mapZoomOut','−','Alejar mapa',()=>adjust(1/1.6));
 const commerceButton779=button('mapZoomCommerce','POI','Mostrar comercios del mapa (ubicaciones aproximadas)',()=>{if(usable())commerce.toggleMap779();});commerceButton779.setAttribute('aria-pressed','false');
 button('mapZoomPlayer','◎','Centrar mapa en el jugador',()=>{
  if(!usable())return;const [x,z]=playerXZ();change({x,z,scale:Math.max(view().scale,size/850)});
 });
 button('mapZoomReset','↺','Volver a la vista general',()=>{
  if(!usable())return;clear();streetSearch.clearFocus();minimap();
 });
 function clear(){manual=null;}
 function sync(){
  const enabled=usable();
  if(activeControls!==enabled){activeControls=enabled;panel.hidden=!enabled;}
  if(enabled){
   const zoom=view().scale;
   plus.disabled=zoom>=maxScale*(1-1e-8);minus.disabled=zoom<=minScale*(1+1e-8);commerceButton779.setAttribute('aria-pressed',String(commerce.mapShown779));
  }else if(pointers.size){pointers.clear();dragged=false;mapEl.classList.remove('map-panning');}
 }
 function point(e){
  const r=mapEl.getBoundingClientRect();
  return [(e.clientX-r.left)*size/r.width,(e.clientY-r.top)*size/r.height];
 }
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const centreOf=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 const markDrag=()=>{dragged=true;mapEl.classList.add('map-panning');};
 mapEl.addEventListener('wheel',e=>{
  if(!usable())return;
  e.preventDefault();e.stopPropagation();
  const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?120:1);
  if(dy)adjust(Math.exp(Math.max(-1,Math.min(1,-dy*.0028))),point(e));
 },{passive:false});
 mapEl.addEventListener('pointerdown',e=>{
  if(!pointers.size){blocked=false;dragged=false;}
  if(!usable()||(e.pointerType==='mouse'&&e.button!==0))return;
  const p=point(e);pointers.set(e.pointerId,{p,start:p,css:[e.clientX,e.clientY]});
  try{mapEl.setPointerCapture(e.pointerId);}catch{}
  if(pointers.size>1)markDrag();
 });
 mapEl.addEventListener('pointermove',e=>{
  if(!usable()||!pointers.has(e.pointerId))return;
  const r=pointers.get(e.pointerId),next=point(e),entries=[...pointers.entries()];
  if(entries.length>=2){
   const [idA,a]=entries[0],[idB,b]=entries[1];
   if(e.pointerId===idA||e.pointerId===idB){
    const from=centreOf(a.p,b.p),oldD=dist(a.p,b.p);
    const qa=e.pointerId===idA?next:a.p,qb=e.pointerId===idB?next:b.p;
    const to=centreOf(qa,qb),ratio=oldD>2?dist(qa,qb)/oldD:1;
    markDrag();change(anchored(view(),clampN(ratio,.5,2),from,to));
   }
  }else{
   const wasDragged=dragged;
   if(!dragged&&Math.hypot(e.clientX-r.css[0],e.clientY-r.css[1])>=5)markDrag();
   if(dragged)change(anchored(view(),1,wasDragged?r.p:r.start,next));
  }
  r.p=next;
  if(dragged)e.preventDefault();
 },{passive:false});
 function end(e,cancel=false){
  if(!pointers.has(e.pointerId))return;
  if(cancel||dragged)blocked=true;
  pointers.delete(e.pointerId);
  if(!pointers.size){dragged=false;mapEl.classList.remove('map-panning');}
 }
 mapEl.addEventListener('pointerup',e=>end(e));
 mapEl.addEventListener('pointercancel',e=>end(e,true));
 mapEl.addEventListener('lostpointercapture',e=>end(e,true));
 // Capture-phase guard precedes both map teleport and mobile menu-close click listeners.
 mapEl.addEventListener('click',e=>{
  if(blocked){blocked=false;e.preventDefault();e.stopImmediatePropagation();}
 },true);
 mapEl.addEventListener('contextmenu',e=>{if(usable())e.preventDefault();});
 mapEl.addEventListener('keydown',e=>{
  if(!usable()||!['+','=','-','_'].includes(e.key))return;
  e.preventDefault();e.stopPropagation();adjust(e.key==='+'||e.key==='='?1.6:1/1.6);
 });
 return {get view(){return manual;},sync,clear};
})();
const mapBase = document.createElement('canvas'),
  MAP_HI = mobileLite?2:3;
let mapBaseReady=false;
function buildMapBase(){
  if(mapBaseReady)return;
  const previousMapView=mapView;mapView={...originMap};
  mapBase.width = mapBase.height = size * MAP_HI;
  const g = mapBase.getContext('2d');
  g.scale(MAP_HI, MAP_HI);
  const trace = (q, close = false) => {
    g.beginPath();
    q.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))));
    if (close) g.closePath();
  };
  g.fillStyle = '#19231e';
  g.fillRect(0, 0, size, size);
  g.fillStyle = '#25382a';
  g.fillRect(X(left), Z(top), X(right) - X(left), Z(bottom) - Z(top));
  g.beginPath();
  g.rect(X(left), Z(top), X(right) - X(left), Z(bottom) - Z(top));
  g.clip();
  g.fillStyle = '#4b684a';
  for (const q of [...D.p,...EXPANSION.p]) {
  trace(q, true);
    g.fill();
  }
  g.lineJoin = 'round';
  g.lineCap = 'round';
  for (const [q, w, type] of D.r) {
    g.strokeStyle = walk.has(type) ? '#6a806e' : '#8fa08e';
    g.lineWidth = Math.max(0.31, w * 0.18);
    trace(q);
    g.stroke();
  }
  g.fillStyle = '#b4a58c';
  for (const [q] of [...D.b,...EXPANSION.b]) {
  trace(q, true);
    g.fill();
  }
  for(const q of mapBuildingExtras779){trace(q,true);g.fill();}
  g.fillStyle = '#e2bc7c';
  trace(D.s, true);
  g.fill();
  mapBaseReady=true;mapView=previousMapView;
}
/* A 290 m minimap is a vector scene, not a crop of the municipality raster.
   Chunk index + padded cache keeps map refresh independent of city size. */
const localMiniMap=(()=>{
 const step=192,cells=new Map(),big=[],seen=new Set();
 let indexed=false,tile=null,tx=0,tz=0,tileScale=0,tileSpan=0,tileRevision=0;
 const index=(q,kind,w=0,type='')=>{
  if(!Array.isArray(q)||q.length<2)return;
  let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity;
  for(const p of q){a=Math.min(a,p[0]);b=Math.min(b,p[1]);c=Math.max(c,p[0]);d=Math.max(d,p[1]);}
  const pad=kind===1?Math.max(1,w/2):0;
  a-=pad;b-=pad;c+=pad;d+=pad;
  if(![a,b,c,d].every(Number.isFinite))return;
  const row={q,kind,w,type,a,b,c,d};
  const x0=Math.floor(a/step),x1=Math.floor(c/step),z0=Math.floor(b/step),z1=Math.floor(d/step);
  if((x1-x0+1)*(z1-z0+1)>64){big.push(row);return;}
  for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){
   const k=i+','+j;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(row);
  }
 };
 function build(){
  if(indexed)return;
  for(const q of D.p)index(q,0);
  for(const q of EXPANSION.p||[])index(q,0);
  for(const [q,w,type] of D.r)index(q,1,w,type);
  const bridge=D.interchange?.overA3;if(bridge?.q)index(bridge.q,1,bridge.width,'secondary');
  for(const rows of [D.b,EXPANSION.b||[]])for(const [q,,,id] of rows){
   const key=id==null?'':String(id);if(key&&seen.has(key))continue;if(key)seen.add(key);index(q,2);
  }
  for(const q of mapBuildingExtras779)index(q,2);
  seen.clear();index(D.s,3);indexed=true;
 }
 function repaint(x,z,scale){
  build();tx=x;tz=z;tileScale=scale;
  const gutter=mapLarge?120/scale:70,visible=size/scale;tileSpan=visible+2*gutter;
  const px=Math.ceil(tileSpan*scale);
  if(!tile)tile=document.createElement('canvas');
  if(tile.width!==px||tile.height!==px)tile.width=tile.height=px;
  const g=tile.getContext('2d'),leftX=x-tileSpan/2,topZ=z-tileSpan/2;
  const xP=v=>(v-leftX)*scale,zP=v=>(v-topZ)*scale;
  const path=(q,closed=false)=>{g.beginPath();for(let i=0;i<q.length;i++){const p=q[i];if(i)g.lineTo(xP(p[0]),zP(p[1]));else g.moveTo(xP(p[0]),zP(p[1]));}if(closed)g.closePath();};
  g.fillStyle='#19231e';g.fillRect(0,0,px,px);
  g.fillStyle='#25382a';g.fillRect(xP(left),zP(top),(right-left)*scale,(bottom-top)*scale);
  g.save();g.beginPath();g.rect(xP(left),zP(top),(right-left)*scale,(bottom-top)*scale);g.clip();
  const maxX=x+tileSpan/2,maxZ=z+tileSpan/2,list=new Set(big);
  for(let i=Math.floor(leftX/step);i<=Math.floor(maxX/step);i++)for(let j=Math.floor(topZ/step);j<=Math.floor(maxZ/step);j++)for(const r of cells.get(i+','+j)||[])list.add(r);
  const levels=[[],[],[],[]];
  for(const r of list)if(r.a<=maxX&&r.c>=leftX&&r.b<=maxZ&&r.d>=topZ)levels[r.kind].push(r);
  g.fillStyle='#4b684a';for(const r of levels[0]){path(r.q,true);g.fill();}
  g.lineJoin='round';g.lineCap='round';
  // Paths behind carriageways, with scaled real widths (world metres).
  for(const wlk of [true,false])for(const r of levels[1]){
   if(walk.has(r.type)!==wlk)continue;
   g.strokeStyle=wlk?'#698071':'#a7b3a5';g.lineWidth=Math.max(1,r.w*scale);path(r.q);g.stroke();
  }
  g.fillStyle='#b4a58c';for(const r of levels[2]){path(r.q,true);g.fill();}
  g.fillStyle='#e2bc7c';for(const r of levels[3]){path(r.q,true);g.fill();}
  g.restore();tileRevision++;
  }
  return {stats:()=>({revision:tileRevision,center:[tx,tz],scale:tileScale,span:tileSpan,canvas:tile?[tile.width,tile.height]:null}),paint(g){
  const v=mapView,margin=mapLarge?100/v.scale:45;
  if(!tile||tileScale!==v.scale||Math.abs(tx-v.x)>margin||Math.abs(tz-v.z)>margin)repaint(v.x,v.z,v.scale);
  const sx=(v.x-tx+tileSpan/2)*tileScale-size/2,sz=(v.z-tz+tileSpan/2)*tileScale-size/2;
  g.drawImage(tile,sx,sz,size,size,0,0,size,size);
 }};
})();

function mapBasePaint(g) {
if(!mapLarge||mapView.scale>originMap.scale*MAP_HI){localMiniMap.paint(g);return;}
buildMapBase();
  const s = mapView.scale / originMap.scale;
  const tx = size * 0.5 + (originMap.x - mapView.x) * mapView.scale - s * size * 0.5;
  const tz = size * 0.5 + (originMap.z - mapView.z) * mapView.scale - s * size * 0.5;
  g.drawImage(mapBase, tx, tz, size * s, size * s);
}
let routeGraph=null;
const createRouteGraph=()=>RivasWaypoints.create([
  ...D.r,
  [D.interchange.overA3.q, D.interchange.overA3.width, 'secondary'],
]);
const router=mobileLite?{route(...args){return (routeGraph??=createRouteGraph()).route(...args);}}:createRouteGraph();
let navMode = false,
  destination = null,
  lastNav = null,
  solution = null;
const routeHud=$('#routeHud'),routeArrow=$('#routeArrow'),routeText=$('#routeText');
function clearRouteHud(){routeHud.hidden=true;}
function updateRouteHud(){
  if(!active||!destination||!solution||cityMap.active||commerce.isOpen||cameraMode||garage.on||
     aerial||mapLarge||RivasInterior.active||document.body.classList.contains('metro-riding')){
    clearRouteHud();return;
  }
  const pos=playerXZ(),points=solution.followRoad||solution.points;
  let next=destination;
  // Skip nearby points, but never aim far past an intersection.
  const gap=drivingCar?18:7;
  for(const p of points){
    if(Math.hypot(p[0]-pos[0],p[1]-pos[1])>=gap){next=p;break;}
  }
  const course=Math.atan2(next[0]-pos[0],pos[1]-next[1]);
  const relative=course+(drivingCar?carYaw:yaw);
  routeArrow.style.transform='rotate('+relative+'rad)';
  const km=solution.distance/1000;
  const length=km>=1?km.toFixed(1).replace('.',',')+' km':Math.round(solution.distance/5)*5+' m';
  const prefix=solution.hudLabel||(solution.kind==='road'?'Ruta aprox.':'En línea recta');
  const label=prefix+' · '+length;
  if(routeText.textContent!==label)routeText.textContent=label;
  routeHud.hidden=false;
}
function refreshMapNote() {
  if (navMode) {
    note.textContent = 'Pulsa el mapa para marcar una ruta';
    return;
  }
  if (destination && solution) {
    const distance = Math.round(solution.distance / 10) * 10;
    note.textContent =
      (solution.kind === 'road' ? 'Ruta aprox. · ' : 'Referencia directa · ') +
      (distance >= 1000 ? (distance / 1000).toFixed(1) + ' km' : distance + ' m');
    return;
  }
  note.textContent = god ? 'Pulsa para teletransportarte' : 'Teletransporte desactivado';
}
function setNav(flag) {
  navMode = flag;
  $('#route').setAttribute('aria-pressed', String(flag));
  mapBox.dataset.route = String(flag);
  refreshMapNote();
  if (flag && !mapLarge) setMap(true);
}
function setGoal(p) {
  guidedBambu.reset();
  destination = p;
  solution = null;
  lastNav = null;
  setNav(false);
  setMap(false);
  announce('Destino marcado');
}
function clearGoal() {
  guidedBambu.reset();
  if(mobileLite&&globalThis.__RIVAS_QA!==true)routeGraph=null;
  destination = null;
  solution = null;
  clearRouteHud();
  lastNav = null;
  setNav(false);
  refreshMapNote();
}
function updateNavigation() {
  if (guidedBambu.update()) return;
  if (!destination) return;
  const [x, z] = playerXZ(),
    mode = drivingCar ? 'drive' : 'walk';
  if (Math.hypot(x - destination[0], z - destination[1]) < 7) {
    clearGoal();
    announce('Has llegado');
    return;
  }
  if (!lastNav || Math.hypot(x - lastNav.x, z - lastNav.z) > 15 || lastNav.mode !== mode) {
    lastNav = { x, z, mode };
    solution = router.route([x, z], destination, { mode });
    refreshMapNote();
  }
}
function drawRoute(g) {
  if (!destination) return;
  const stroke = (pts, color, width, dots) => {
    if (pts.length < 2) return;
    g.beginPath();
    pts.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))));
    g.strokeStyle = color;
    g.lineWidth = width;
    g.setLineDash(dots);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.stroke();
    g.setLineDash([]);
  };
  if (solution?.kind === 'road') {
    stroke(solution.road, '#172a21cb', 9, []);
    stroke(solution.road, '#85e2bc', 5.2, []);
    for (const path of solution.connectors) stroke(path, '#e1efd3', 3, [5, 7]);
  } else if (solution) stroke(solution.points, '#efca86', 3.3, [6, 9]);
  const [x, z] = destination;
  g.fillStyle = '#86eac1';
  g.beginPath();
  g.arc(X(x), Z(z), 7.2, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#172822';
  g.lineWidth = 2;
  g.stroke();
}
