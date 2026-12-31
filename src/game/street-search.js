/* Local map lookup: only named model roads and public sites, never private addresses. */
const streetSearch=(()=>{
 const trigger=$('#streetSearch'),resetView=$('#streetSearchReset'),el=document.createElement('dialog');
 const fold=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const short=s=>fold(s).replace(/^(calle|avenida|paseo|plaza|camino|carretera|bulevar|travesia|ronda|glorieta|parque)\s+(?:(?:de la|de los|de las|del|de)\s+)?/,'');
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const valid=p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&p[0]>=left&&p[0]<=right&&p[1]>=top&&p[1]<=bottom;
 let index=null,focus=null,pin=null,results=[],localBase=null;
 // Only build a high-resolution vector tile when a search result is selected.
 // The existing minimap background and initial scene are unchanged.
 function prepareLocal(view){
  const tile=document.createElement('canvas'),res=2;
  tile.width=tile.height=size*res;const g=tile.getContext('2d');g.scale(res,res);
  const x=p=>(p[0]-view.x)*view.scale+size*.5,z=p=>(p[1]-view.z)*view.scale+size*.5;
  const r=size/view.scale/2+20,inside=q=>{
   let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;
   for(const p of q){minX=Math.min(minX,p[0]);maxX=Math.max(maxX,p[0]);minZ=Math.min(minZ,p[1]);maxZ=Math.max(maxZ,p[1]);}
   return minX<=view.x+r&&maxX>=view.x-r&&minZ<=view.z+r&&maxZ>=view.z-r;
  };
  const path=(q,close=false)=>{g.beginPath();q.forEach((p,i)=>i?g.lineTo(x(p),z(p)):g.moveTo(x(p),z(p)));if(close)g.closePath();};
  g.fillStyle='#19231e';g.fillRect(0,0,size,size);
  g.fillStyle='#25382a';g.fillRect(x([left,top]),z([left,top]),(right-left)*view.scale,(bottom-top)*view.scale);
  g.save();g.beginPath();g.rect(x([left,top]),z([left,top]),(right-left)*view.scale,(bottom-top)*view.scale);g.clip();
  g.fillStyle='#4b684a';for(const q of [...D.p,...EXPANSION.p])if(inside(q)){path(q,true);g.fill();}
  g.lineJoin='round';g.lineCap='round';
  for(const [q,w,type] of D.r)if(inside(q)){g.strokeStyle=walk.has(type)?'#6a806e':'#8fa08e';g.lineWidth=Math.max(.6,w*view.scale);path(q);g.stroke();}
  const seen=new Set();g.fillStyle='#b4a58c';
  for(const b of [...D.b,...EXPANSION.b]){
   const [q,,,id]=b;if(id&&seen.has(String(id)))continue;if(id)seen.add(String(id));
   if(inside(q)){path(q,true);g.fill();}
  }
  for(const q of mapBuildingExtras779)if(inside(q)){path(q,true);g.fill();}
  g.fillStyle='#e2bc7c';if(inside(D.s)){path(D.s,true);g.fill();}g.restore();
  return tile;
 }
 function build(){
  if(index)return index;
  const byName=new Map(),roads=[];
  for(const [q,,kind,name] of D.r){
   if(typeof name!=='string'||!name.trim()||!Array.isArray(q)||kind==='steps')continue;
   const key=fold(name);
   for(let i=1;i<q.length;i++){
    const a=q[i-1],b=q[i];if(!valid(a)||!valid(b))continue;
    const length=dist(a,b);if(length<.1)continue;
    const p=[(a[0]+b[0])/2,(a[1]+b[1])/2];
    roads.push({name,a,b});
    if(!byName.has(key)||byName.get(key).len<length)byName.set(key,{name,p,len:length,type:'Calle',q:key,s:short(name)});
   }
  }
  // Exact nearest named street. Query only segments whose boxes meet the previous 120 m radius.
  const streetGrid779=surveyGrid(160);roads.forEach((r,i)=>{r.i779=i;streetGrid779.addRect(Math.min(r.a[0],r.b[0]),Math.min(r.a[1],r.b[1]),Math.max(r.a[0],r.b[0]),Math.max(r.a[1],r.b[1]),r);});
  const nearest=p=>{
   let d=120,name='',first=Infinity;const seen=new Set();
   streetGrid779.eachCell([p[0]-120,p[1]-120,p[0]+120,p[1]+120],(x,z)=>{for(const r of streetGrid779.atCell(x,z)){
    if(seen.has(r))continue;seen.add(r);
    const dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],t=Math.max(0,Math.min(1,((p[0]-r.a[0])*dx+(p[1]-r.a[1])*dz)/(dx*dx+dz*dz))),gap=Math.hypot(p[0]-r.a[0]-t*dx,p[1]-r.a[1]-t*dz);
    if(gap<d||gap===d&&d<120&&r.i779<first){d=gap;name=r.name;first=r.i779;}
   }});return name;
  };
  const places=[];
  function add(name,p,type){
   if(typeof name!=='string'||!name.trim()||!valid(p))return;
   const q=fold(name);
   if(places.some(r=>(r.q===q||r.q.startsWith(q+' ')||q.startsWith(r.q+' '))&&dist(r.p,p)<18))return;
   places.push({name,p,type,q,s:q,near:null});
  }
  for(const [name,p] of [...D.poi,...(EXPANSION.poi||[])])add(name,p,'Lugar');
  for(const r of commerceSigns313.records){
   const names={'35630094':'Centro Comercial Covibar 2','941060471':'Ahorramás · Gabriela Mistral','1062194596':'Mercadona · La Luna'};
   add(names[r.id]||r.name,[r.x,r.z],'Comercio');
  }
  for(const [,name,,,p] of COMMERCE)add(name,p,'Comercio');
add('Centro Cívico Comercial Covibar',[-216.948,-1103.688],'Centro cívico · referencia pública');
add('Sala Covibar',[-216.948,-1103.688],'Cultura · referencia pública');
add('Centro Comercial Parque Rivas',[981.036,1553.335],'Comercio · referencia pública');
  // Public-directory civic points only; not verified shop doors.
  for(const [name,p,category] of [["Cheesequería by la Carmela · Cervantes 2",[2509.9,3183.7],"Cafetería"],["Carnicería Etiqueta Negra · Avenida de Levante 101",[2965.7,2855.7],"Carnicería"],["Tecnocasa Rivas Pueblo · Lago Garda 1",[3019.8,2902.1],"Inmobiliaria"],["Frutería Los Primos · Plaza Pau Casals 6",[-276.4,-1031.5],"Frutería"],["El Rincón de Rivas · Plaza Naranjo de Bulnes 12",[-137.6,-619.5],"Hostelería"]])add(name,p,'Comercio · '+category+' · directorio municipal');
  // Public-directory civic points only; not verified shop doors.
  for(const [name,p,category] of [["La Casa de Papel · Blas de Otero 2",[-175.2,-1178.8],"Papelería"],["QMPONGO QMCALZO · Blas de Otero 3",[-187.0,-1203.1],"Moda"],["Peluquería Ceuta · Blas de Otero 5",[-170.1,-1234.7],"Peluquería"]])add(name,p,'Comercio · '+category+' · directorio municipal');
  index=[...byName.values(),...places];index.near=nearest;
  return index;
 }
 el.id='streetSearchDialog';el.setAttribute('aria-labelledby','streetSearchTitle');
 el.innerHTML='<header><h2 id="streetSearchTitle">Buscar calle o sitio</h2><button type="button" data-close aria-label="Cerrar búsqueda">×</button></header><p>Busca en el mapa del juego. Seleccionar solo centra el mapa, no te mueve ni cambia tu ruta.</p><label for="streetSearchField">Calle, comercio o lugar</label><input id="streetSearchField" type="search" autocapitalize="off" autocomplete="off" placeholder="Boras, Mercadona, Rivas Centro…"><output aria-live="polite"></output><ul></ul>';
 document.body.append(el);
 const field=el.querySelector('input'),list=el.querySelector('ul'),count=el.querySelector('output');
 function draw(){
  const q=fold(field.value),terms=q.split(' ').filter(Boolean),s=short(q);
  const items=build();results=q?items.filter(r=>terms.every(t=>r.q.includes(t))||(s&&r.s===s)):items.filter(r=>r.type==='Lugar');
  const rank=r=>r.q===q||(s&&r.s===s)?0:r.q.startsWith(q)||(s&&r.s.startsWith(s))?1:2;
  results.sort((a,b)=>rank(a)-rank(b)||a.name.localeCompare(b.name,'es')||dist(a.p,playerXZ())-dist(b.p,playerXZ()));
  list.replaceChildren();count.textContent=results.length+' resultados'+(results.length>40?' · primeros 40':'');
  for(const r of results.slice(0,40)){
   if(r.near===null)r.near=items.near(r.p);
   const li=document.createElement('li'),b=document.createElement('button'),n=document.createElement('strong'),meta=document.createElement('small');
   b.type='button';n.textContent=r.name;meta.textContent=r.type+(r.near?' · '+r.near:'')+' · punto aproximado';b.append(n,meta);li.append(b);list.append(li);b.onclick=()=>pick(r);
  }
 }
 function pick(r){
 if(el.open)el.close();
 if(cityMap.active)cityMap.set(false);
 mapZoom.clear();
  const scale=size/850,rr=size/scale/2;
  focus={x:clampN(r.p[0],left+rr,right-rr),z:clampN(r.p[1],top+rr,bottom-rr),scale};
  pin={p:r.p,name:r.name,type:r.type};localBase=prepareLocal(focus);resetView.hidden=false;
  setMap(true);announce('Mapa · '+r.name);
 }
 trigger.onclick=()=>{if(!active||cameraMode||el.open)return;keys.clear();unlock();if(!mapLarge)setMap(true);draw();el.showModal();(touch?el.querySelector('[data-close]'):field).focus({preventScroll:true});};
 const clearFocus=()=>{focus=null;pin=null;localBase=null;resetView.hidden=true;};
 resetView.onclick=()=>{mapZoom.clear();clearFocus();minimap();};
 el.querySelector('[data-close]').onclick=()=>el.close();
 el.addEventListener('cancel',e=>{e.preventDefault();el.close();});
 el.addEventListener('click',e=>{if(e.target===el)el.close();});
 for(const name of ['keydown','keyup','keypress'])el.addEventListener(name,e=>{e.stopPropagation();if(name==='keydown'&&e.key==='Escape'){e.preventDefault();el.close();}});
 el.addEventListener('close',()=>{keys.clear();trigger.focus({preventScroll:true});});
 field.addEventListener('input',draw);
 function paint(g){
  if(!pin||!mapLarge)return;
  const x=X(pin.p[0]),z=Z(pin.p[1]);if(x<0||x>size||z<0||z>size)return;
  g.save();g.strokeStyle='#fff4cb';g.fillStyle='#ff8d4a';g.lineWidth=3;
  g.beginPath();g.arc(x,z,10,0,Math.PI*2);g.fill();g.stroke();
  g.font='800 16px system-ui';const w=Math.min(size-10,g.measureText(pin.name).width+18),tx=Math.max(5,Math.min(size-w-5,x+15)),ty=Math.max(5,Math.min(size-30,z-30));
  g.fillStyle='#18231ef7';g.fillRect(tx,ty,w,25);g.fillStyle='#ffdb9c';g.fillText(pin.name,tx+9,ty+18,w-18);g.restore();
 }
 return {get focus(){return focus},get pin(){return pin},get isOpen(){return el.open},clearFocus,paint,paintBase(g){if(!mapLarge||!localBase)return false;g.drawImage(localBase,0,0,size,size);return true;}};
})();
