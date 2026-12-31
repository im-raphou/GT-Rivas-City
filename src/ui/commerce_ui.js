/* Searchable offline layer: [OSM id,name,key,subtype,[x,z]]. */
const commerce=(()=>{
 const trigger=$('#commerce'), el=document.createElement('dialog');
 const fold=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/['’‘ʼ]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const cats={
  food:['Restauración','#ffd485',/^(cafe|bar|restaurant|fast_food|pub|ice_cream|nightclub|bakery|pastry)$/,'restaurante restaurante cafeteria bar comida tapas'],
  road:['Motor','#f6a98a',/^(car|car_repair|car_parts|fuel|motorcycle.*)$/,'gasolinera taller vehiculo coche motor'],
  health:['Salud y cuidado','#cbb6ff',/^(pharmacy|doctors|dentist|clinic|beauty|optician|veterinary|hairdresser)$/,'farmacia clinica medico peluqueria estetica'],
  sport:['Deporte y ocio','#9ccbff',/^(sports_centre|fitness_centre|bowling_alley|cinema|sports)$/,'deporte gimnasio cine polideportivo'],
  retail:['Tiendas','#88e0c3',/never/,'tienda compras comercio'],
  other:['Servicios y alojamiento','#e0e0b5',/never/,'empresa local oficinas hotel servicios']
 };
 // Preserve the actual subtype as a search term without turning the field into a status assertion.
 const words={restaurant:'Restaurante',fast_food:'Comida rápida',cafe:'Cafetería',bar:'Bar',fuel:'Gasolinera',car_repair:'Taller',pharmacy:'Farmacia',dentist:'Dentista',hairdresser:'Peluquería',academy:'Academia',supermarket:'Supermercado',variety_store:'Bazar',convenience:'Alimentación',stationery:'Papelería',cinema:'Cine',sports_centre:'Polideportivo',fitness_centre:'Gimnasio',hotel:'Hotel',bakery:'Panadería',bicycle:'Bicicletas',car:'Concesionario',photo:'Fotografía',florist:'Floristería',clothes:'Moda',books:'Librería',pet:'Mascotas',bank:'Banco'};
 const items=cirueloFront?[...COMMERCE,[cirueloFront.id,cirueloFront.name,"amenity","academy",cirueloFront.near]]:COMMERCE;
 const all=items.map(([id,n,key,sub,p])=>{const c=Object.keys(cats).find(k=>cats[k][2].test(sub))??(key==='shop'?'retail':'other');return{id,n,p,c,sub,tag:words[sub]||cats[c][0],q:fold([n,sub,words[sub],cats[c][0],cats[c][3]].join(' '))};});
 const osmall=D.b.filter(b=>b[2]==='h2o'||b[2]==='mall');
 const css=document.createElement('style');css.textContent=`
 .directory{width:min(580px,calc(100vw - 20px));max-width:none;max-height:85dvh;margin:auto;padding:16px;border:1px solid #769481;border-radius:12px;background:#1a2a23;color:#f8efd9;font:500 14px system-ui;box-shadow:0 12px 55px #000b;overflow:auto;touch-action:pan-y}.directory::backdrop{background:#07120ccb}.directory form{display:grid;gap:12px}.directory h2,.directory p{margin:0}.directory h2{font-size:23px}.directory header,.directory .options{display:flex;align-items:center;justify-content:space-between;gap:10px}.directory input,.directory select,.directory button{min-height:44px;border:1px solid #698071;border-radius:6px;padding:8px 10px;background:#233b30;color:#f8efd9;font:inherit}.directory input{width:100%;font-size:16px}.directory button{cursor:pointer}.directory :focus-visible{outline:2px solid #ffd485;outline-offset:2px}.directory [data-close]{min-width:44px;font-size:23px}.directory small{color:#dbe5d6}.directory ul{margin:0;padding:0;list-style:none;display:grid;gap:6px}.directory li button{position:relative;text-align:left;width:100%;display:grid;gap:3px;padding-left:28px}.directory li button::before{content:"";position:absolute;left:8px;top:15px;width:10px;height:10px;border-radius:50%;background:var(--pin)}.directory a{color:#b6e4cc}.directory label{display:grid;gap:4px}.directory [aria-pressed=true]{background:#ffd485;color:#14251e}.commerce-open{touch-action:auto!important}`;
 document.head.append(css);el.className='directory';el.setAttribute('aria-labelledby','dir-title');
 el.innerHTML='<form method="dialog"><header><h2 id="dir-title">Comercios del mapa</h2><button type="button" data-close aria-label="Cerrar comercios">×</button></header><p data-intro></p><label>Nombre o actividad<input type="search" inputmode="search" placeholder="Ej. TEDi, farmacia o gasolinera" autocomplete="off"></label><div class="options"><select aria-label="Filtrar por actividad"><option value="">Todas las actividades</option></select><button data-dots type="button" aria-pressed="false">Puntos en el mapa: no</button></div><p data-count role="status"></p><ul aria-label="Resultados del mapa"></ul><button data-more type="button" hidden>Ver más resultados</button><small>Posición aproximada. El pin no indica la puerta exacta ni confirma que el negocio siga abierto. <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright/es">© OpenStreetMap</a> · <a target="_blank" rel="noopener" href="https://todoenrivas.rivasciudad.es/">Directorio municipal completo de participantes</a></small></form>';
 document.body.append(el);
 const get=s=>el.querySelector(s),field=get('input'),filter=get('select'),list=get('ul'),more=get('[data-more]'),dots=get('[data-dots]');
 for(const [id,[name]] of Object.entries(cats)){const o=document.createElement('option');o.value=id;o.textContent=name;filter.append(o);}
 let shown=false,matching=all,limit=60;
 // Matching remains the directory's exact filtered/sorted list. A lazily rebuilt point index
 // selects screen candidates without scanning all records once per category on every minimap refresh.
 let commerceGrid779=null,commerceIndexed779=null;const gridStep779=200,gridKey779=(x,z)=>x+':'+z;
 function visibleCommerce779(w){
  if(commerceIndexed779!==matching){commerceGrid779=new Map();matching.forEach((r,i)=>{const k=gridKey779(Math.floor(r.p[0]/gridStep779),Math.floor(r.p[1]/gridStep779));let a=commerceGrid779.get(k);if(!a)commerceGrid779.set(k,a=[]);a.push([i,r]);});commerceIndexed779=matching;}
  const span=w/mapView.scale/2,l=mapView.x-span,t=mapView.z-span,R=mapView.x+span,b=mapView.z+span,out=[];
  for(let x=Math.floor(l/gridStep779);x<=Math.floor(R/gridStep779);x++)for(let z=Math.floor(t/gridStep779);z<=Math.floor(b/gridStep779);z++)for(const r of commerceGrid779.get(gridKey779(x,z))??[])out.push(r);
  out.sort((a,b)=>a[0]-b[0]);return out.map(r=>r[1]);
 }
 function toggleMap779(){shown=!shown;dots.setAttribute('aria-pressed',String(shown));dots.textContent='Puntos en el mapa: '+(shown?'sí':'no');if(active&&mapLarge&&!cityMap.active)minimap();return shown;}
 function draw(reset=true){
  if(reset)limit=60;
  const [x,z]=playerXZ(),q=fold(field.value),terms=q?q.split(' '):[];
  const byName=n=>n===q?0:n.startsWith(q)?1:2,d=r=>(r.p[0]-x)**2+(r.p[1]-z)**2;
  matching=all.filter(r=>(!filter.value||r.c===filter.value)&&terms.every(w=>r.q.includes(w))).sort((a,b)=>byName(fold(a.n))-byName(fold(b.n))||d(a)-d(b)||a.n.localeCompare(b.n,'es'));list.replaceChildren();
  get('[data-count]').textContent=matching.length+' resultados'+(matching.length>limit?' · '+limit+' visibles':'');
  for(const a of matching.slice(0,limit)){
   const li=document.createElement('li'),b=document.createElement('button'),n=document.createElement('strong'),meta=document.createElement('small');
   n.textContent=a.n;b.type='button';b.dataset.id=a.id;b.style.setProperty('--pin',cats[a.c][1]);
   const m=Math.sqrt(d(a));meta.textContent=a.tag+' · '+(m>=1000?(m/1000).toFixed(1)+' km':Math.round(m/5)*5+' m');
   b.append(n,meta);li.append(b);list.append(li);b.addEventListener('click',()=>pick(a));
  }
  more.hidden=matching.length<=limit;
 }
 const mallExit=mall=>mall?.[2]==='h2o'?southLandmarks?.visitH2O:mall?.[2]==='mall'?municipal?.doors?.[0]?.pause:null;
 function pick(a){
  if(!a)return false;if(el.open)el.close();
  const mall=osmall.find(b=>inside(...a.p,b[0])),shelf=a.id===cirueloFront?.id?cirueloFront.visit:null,target=shelf??mallExit(mall)??a.p;
  let p=landing(...target);
  if(!p){announce(a.n+' · no hay suelo libre próximo');return true;}
  if(navMode||!god){setGoal(p);return true;}
  if(!mall&&!shelf){
   const [x,z]=target,d=Math.atan2(p[1]-z,p[0]-x);
   outer:for(const r of [12,16,24,32])for(const ang of [0,.45,-.45,1.1,-1.1,2.1,-2.1,Math.PI]){
    const a=x+r*Math.cos(d+ang),b=z+r*Math.sin(d+ang);
    if(clear(a,b)&&!outsideCut(a,b)){p=[a,b];break outer;}
   }
  }
  RivasInterior.flush();setDriving(false);walkLayer='ground';unlock();keys.clear();setMap(false);setAerial(false);
  cam.position.set(p[0],heightAt(...p)+1.72,p[1]);yaw=Math.atan2(p[0]-a.p[0],p[1]-a.p[1]);pitch=.038;facility='commerce';
  announce(a.n+(mall?' · acceso al centro comercial':' · ubicación aproximada'));return true;
 }
 trigger.addEventListener('click',()=>{
  if(!active||cameraMode||el.open)return;keys.clear();unlock();
  get('[data-intro]').textContent=god&&!navMode?'Elige un sitio para acercarte a su exterior.':'Elige un sitio para marcar una ruta aproximada.';
  draw();document.body.classList.add('commerce-open');el.showModal();(touch?get('[data-close]'):field).focus({preventScroll:true});
 });
 el.addEventListener('close',()=>document.body.classList.remove('commerce-open'));get('[data-close]').onclick=()=>el.close();
 el.addEventListener('click',e=>{if(e.target===el)el.close();});
 for(const name of ['keydown','keyup','keypress'])el.addEventListener(name,e=>{e.stopPropagation();if(name==='keydown'&&e.key==='Escape'){e.preventDefault();el.close();}});
 get('form').addEventListener('submit',e=>{e.preventDefault();if(field.value.trim()&&matching.length)pick(matching[0]);});
 field.addEventListener('input',()=>draw());filter.addEventListener('change',()=>draw());more.onclick=()=>{limit+=60;draw(false);};
 dots.onclick=()=>toggleMap779();
 function paint(g,X,Z,w){
  if(!shown)return [];g.save();const visible=visibleCommerce779(w).filter(r=>{const x=X(r.p[0]),z=Z(r.p[1]);return x>=0&&x<=w&&z>=0&&z<=w;});
  for(const [k,[,color]] of Object.entries(cats)){
   g.beginPath();g.strokeStyle='#16261a';g.fillStyle=color;g.lineWidth=.88;
   for(const r of visible){if(r.c!==k)continue;const x=X(r.p[0]),z=Z(r.p[1]);g.moveTo(x+2.55,z);g.arc(x,z,2.55,0,Math.PI*2);}
   g.fill();g.stroke();
  }
  const boxes=[];
  // Readable indicative names only on expanded neighborhood-scale maps, never on the driving minimap.
  // Map pins retain the directory's original location and tap behavior; no storefront/access is inferred.
  if(mapLarge&&mapView.scale>=w/850){
   const maxLabels=touch?12:18,center=w/2;g.font='600 13px system-ui';
   const sorted=visible.filter(r=>r.n&&['retail','food','road','other'].includes(r.c)).slice().sort((a,b)=>((X(a.p[0])-center)**2+(Z(a.p[1])-center)**2)-((X(b.p[0])-center)**2+(Z(b.p[1])-center)**2));
   for(const r of sorted){if(boxes.length>=maxLabels)break;const x=X(r.p[0]),z=Z(r.p[1]);let label=r.n;while(label.length>3&&g.measureText(label).width>148)label=label.slice(0,label.endsWith('…')?-2:-1)+'…';const ww=Math.min(158,g.measureText(label).width+10),hh=18;let placed=null;
    for(const [dx,dy]of [[7,-22],[7,7],[-ww-7,-22],[-ww-7,7]]){const l=x+dx,t=z+dy;if(l<3||t<3||l+ww>w-40||t+hh>w-3||l<60&&t<35)continue;if(boxes.some(b=>l<b[0]+b[2]+3&&b[0]<l+ww+3&&t<b[1]+b[3]+3&&b[1]<t+hh+3))continue;placed=[l,t,ww,hh];break;}
    if(!placed)continue;const [l,t]=placed;boxes.push(placed);g.fillStyle='#17231deb';g.fillRect(l,t,ww,hh);g.fillStyle=cats[r.c][1];g.fillText(label,l+5,t+13,ww-10);
   }
  }
  g.restore();return boxes;
 }
 function tap(px,pz,X,Z,r){
  if(!shown)return false;let choice=null,dd=r*r;
  for(const a of matching){const d=(px-X(a.p[0]))**2+(pz-Z(a.p[1]))**2;if(d<dd){dd=d;choice=a;}}
  return pick(choice);
 }
 return {get isOpen(){return el.open;},get mapShown779(){return shown;},toggleMap779,count:all.length,paint,tap};
})();
