/* Fictional tuning bay in the playable underground parking. All presets are local to the game. */
const garage=(()=>{
 const key='rivas.v58.garage',id=$('#garage'),panel=$('#garagePanel'),hint=$('#garageHint'),area=$('#garageControls'),view=new T.PerspectiveCamera(54,1,.08,1800);
 const sets={
  motor:{label:'Motor / caja',values:[['Serie',1],['Sport',1.18],['Rally',1.31]]},
  tire:{label:'Neumáticos',values:[['Calle',1],['Adherencia',1.11],['Derrape',.90]]},
  brakes:{label:'Frenos',values:[['Serie',0],['Sport',1],['Pista',2]]},
  spring:{label:'Suspensión',values:[['Serie',[170,23,0]],['Firme',[225,28,-.056]],['Confort',[132,19,.028]]]},
  body:{label:'Pintura',values:[['Original',null],['Rojo clásico',0xb23732],['Azul noche',0x214669],['Verde botella',0x26554a],['Blanco perla',0xe8e5d6],['Amarillo rally',0xf0a322],['Gris grafito',0x404550]]},
  wheel:{label:'Color de llantas',values:[['Plata',0xafb7ba],['Grafito',0x40484c],['Bronce',0xa9744d]]},
  stance:{label:'Ancho de vía y caída',values:[['De serie',[0,0]],['Sport',[.035,.035]],['Ancho',[.065,.052]],['Circuito',[.035,.070]]]},
  rimStyle:{label:'Diseño de llantas',values:[['De serie',0],['Cinco radios',1],['Multirradio',2],['Turbina',3],['Competición',4]]}
 };
 Object.assign(sets,{
  skirt:{label:'Faldones',values:[['Sin faldones',0],['Sport',1],['Circuito',2]]},
  wing:{label:'Alerón',values:[['De serie',0],['Labio',1],['Ala alta',2]]},
  neon:{label:'Neón inferior',values:[['Apagado',0],['Turquesa',0x2bf7dc],['Ámbar',0xff8c31],['Violeta',0xa960ff],['Rojo',0xff324d]]},
  finish:{label:'Acabado de pintura',values:[['Original',null],['Brillo',{roughness:.16,metalness:.70,clearcoat:1,clearcoatRoughness:.06}],['Mate',{roughness:.68,metalness:.12,clearcoat:0,clearcoatRoughness:.55}],['Satinado',{roughness:.39,metalness:.42,clearcoat:.32,clearcoatRoughness:.29}],['Metalizado',{roughness:.24,metalness:.92,clearcoat:.85,clearcoatRoughness:.12}]]}
 });
 const aesthetic=new Set(['body','wheel','rimStyle','skirt','wing','neon','finish','stance']),dressCache=new WeakMap(),rimCache=new WeakMap();
 function wheelStyle(m,style){
  let cache=rimCache.get(m);if(!cache){cache={groups:new Map(),mat:new T.MeshStandardMaterial({color:m.rim.color.clone(),roughness:.22,metalness:.78,envMap:m.body.envMap,envMapIntensity:1.24,side:T.DoubleSide})};rimCache.set(m,cache);}
  cache.mat.color.copy(m.rim.color);cache.mat.envMap=m.body.envMap;cache.mat.needsUpdate=true;
  for(const [w,byStyle] of cache.groups)for(const [id,g] of byStyle)g.visible=style===id;
  for(const w of m.wheels){const spinner=w.userData.spinner;spinner.traverse(o=>{if(o.isMesh&&(o.material===m.rim||o.material?.userData?.rivasStockRim)&&!o.userData.customRim)o.visible=style===0;});if(!style)continue;let groupStyles=cache.groups.get(w);if(!groupStyles)cache.groups.set(w,groupStyles=new Map());if(groupStyles.has(style)){groupStyles.get(style).visible=true;continue;}
   const sign=w.userData.x<0?-1:1,code=w.userData.code||((w.userData.z<0?'F':'R')+(sign<0?'L':'R')),rig=globalThis.__RIVAS_VEHICLE_ASSETS__?.[m.spec.externalId]?.rig,wheel=rig?.wheels?.[code],radius=wheel?.radius||m.spec.radius,width=wheel?.width||m.spec.tire,R=radius*.765,x=sign*(width*.5+.007),g=new T.Group();g.name='Llanta personalizada '+style;g.userData.customRim=true;spinner.add(g);groupStyles.set(style,g);
   const add=(geo,y=0,z=0)=>{const a=new T.Mesh(geo,cache.mat);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;a.userData.customRim=true;g.add(a);return a;};
   for(const [factor,tube] of [[1,.012],[.88,.007]]){const ring=add(new T.TorusGeometry(R*factor,Math.max(.004,tube*radius/.34),6,34));ring.rotation.y=Math.PI/2;}
   const hub=add(new T.CylinderGeometry(R*.24,R*.24,.025,20));hub.rotation.z=Math.PI/2;const count=[0,5,16,10,8][style],tw=R*([0,.128,.045,.080,.067][style]);
   for(let i=0;i<count;i++){const a=i*2*Math.PI/count,offset=style===3?.18:style===4?(i%2?.13:-.13):0;const spoke=add(new T.BoxGeometry(.020,R*.72,tw),Math.cos(a)*R*.49,Math.sin(a)*R*.49);spoke.rotation.x=a+offset;}
  }
 }
 const stanceAllowed=m=>!m.spec.bike&&!m.spec.threeWheel&&!m.spec.multiAxle&&!m.spec.heavy&&!m.spec.openWheel&&!m.spec.fixedAero&&!m.spec.riderVehicle&&m.wheels.length===4;
 function applyStance(m,f){const [offset,camber]=stanceAllowed(m)?sets.stance.values[f.stance||0][1]:[0,0];for(const w of m.wheels){const k=w.userData;k.stockX??=k.x;const sign=Math.sign(k.stockX);k.x=k.stockX+sign*offset;k.camber=sign*camber;w.position.x=k.x;w.rotation.z=k.camber;}}
 function dress(m,f){
  applyStance(m,f);
  if(m.spec.bike||m.spec.drumVehicle)return;
  let q=dressCache.get(m);
  if(!q){
   const {width:w,length:l,wheelbase:b,hood,tail}=m.spec;
   const trim=new T.MeshStandardMaterial({color:0x20262d,roughness:.43,metalness:.26});
   const pale=new T.MeshStandardMaterial({color:0x9c9b97,roughness:.43,metalness:.65});
   const skirts=[null,new T.Group(),new T.Group()],wings=[null,new T.Group(),new T.Group()],tubes=new T.Group();
   function part(g,mat,x,y,z,W,H,D,r=0){const p=new T.Mesh(new T.BoxGeometry(W,H,D),mat);p.position.set(x,y,z);p.rotation.x=r;p.castShadow=true;p.receiveShadow=true;g.add(p);return p;}
   function plate(g,mat,x,y,z,W,H,D,points,r=0){const shape=new T.Shape();points.forEach(([a,b],i)=>{if(i)shape.lineTo(a*W,-b*D);else shape.moveTo(a*W,-b*D);});shape.closePath();const geo=new T.ExtrudeGeometry(shape,{depth:H,bevelEnabled:true,bevelThickness:Math.min(.008,H*.20),bevelSize:Math.min(.012,H*.26),bevelSegments:1,steps:1,curveSegments:2});geo.rotateX(-Math.PI/2);const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y-H*.5,z);mesh.rotation.x=r;mesh.castShadow=mesh.receiveShadow=true;g.add(mesh);return mesh;}
   const taper=[[-.42,-.50],[.42,-.50],[.50,-.25],[.50,.34],[.32,.50],[-.32,.50],[-.50,.34],[-.50,-.25]];
   const splitter=[[-.35,-.50],[.35,-.50],[.48,-.17],[.50,.15],[.40,.50],[-.40,.50],[-.50,.15],[-.48,-.17]];
   const aerofoil=[[-.37,-.5],[.37,-.5],[.50,-.15],[.48,.32],[.36,.5],[-.36,.5],[-.48,.32],[-.50,-.15]];

   for(let v=1;v<3;v++){
    const sk=skirts[v],wing=wings[v],big=v===2;
    const mount=m.spec.tuningMount||{},y=mount.skirtY??(hood>1?.37:.16),sx=mount.skirtX??w*.478;
    sk.name='Faldones '+v;wing.name='Alerón '+v;
    for(const s of [-1,1]){
     plate(sk,trim,s*sx,y,.012,big?.145:.095,big?.071:.048,b*.52,taper);
     part(sk,m.body,s*(mount.skirtX!==undefined?sx+.048:w*.536),y+.029,.012,.025,.023,b*.485);
     if(big)part(sk,trim,s*(mount.skirtX!==undefined?sx+.025:w*.492),y+.055,-b*.225,.078,.147,.152,-.32);
    }
    plate(sk,trim,0,mount.splitterY??(y+.016),mount.splitterZ??(-l*.470),w*(big?.83:.77),.030,big?.150:.10,splitter,-.045);
    const h=(mount.wingBase??tail)+(big?.247:.034)+(m.spec.name==='Brava 2.0'&&big?.35:0),z=mount.wingZ??(l*.455);
    if(big){
     for(const s of [-1,1]){
      const pillar=m.spec.name==='Brava 2.0'?.40:.23;
      part(wing,trim,s*(mount.wingSupportX??w*.283),h-pillar*.49,z-.055,.051,pillar,.145,.27);
      part(wing,pale,s*(mount.wingSupportX??w*.283),h-pillar+.013,z-.078,.095,.023,.163);
      part(wing,trim,s*w*.451,h,z,.024,.098,.261,.071);
     }
    }
    plate(wing,trim,0,h,z,w*(big?.912:.76),big?.035:.028,big?.227:.145,aerofoil,-.118);
    part(wing,m.body,0,h+.014,z+(big?.12:.071),w*(big?.846:.713),.018,.027,-.11);
    sk.userData.cosmetic=wing.userData.cosmetic=true;m.shell.add(sk,wing);
   }
   const wire=new T.MeshBasicMaterial({color:0xffffff});
   for(const s of [-1,1]){const p=part(tubes,wire,s*w*.417,.111,0,.027,.023,b*.54);p.castShadow=false;}
   m.shell.add(tubes);
   const glowMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{tint:{value:new T.Color()}},vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 tint;varying vec2 p;void main(){vec2 q=abs(p*2.-1.);float a=(1.-smoothstep(.19,1.,q.x))*(1.-smoothstep(.38,1.,q.y));gl_FragColor=vec4(tint,a*.42);}'});
   const glow=new T.Mesh(new T.PlaneGeometry(w*2.08,l*.99),glowMat);glow.rotation.x=-Math.PI*.5;glow.position.y=.044;glow.renderOrder=4;glow.name='Neón inferior';m.group.add(glow);
   q={skirts,wings,tubes,glow,wire};dressCache.set(m,q);
  }
  for(const [list,i] of [[q.skirts,f.skirt],[q.wings,f.wing]])list.forEach((v,j)=>{if(v)v.visible=j===i&&!m.spec.openWheel&&!m.spec.heavy&&!m.spec.fixedAero;});
  m.stockWing?.forEach(part=>{part.visible=!!(f.wing===0||m.spec.heavy||m.spec.fixedAero);});
  const color=f.neonCustom??sets.neon.values[f.neon][1];q.glow.visible=q.tubes.visible=!!color;
  if(color){q.glow.material.uniforms.tint.value.setHex(color);q.wire.color.setHex(color);}
  wheelStyle(m,f.rimStyle||0);
 }
 const customKeys=['body','wheel','neon'];const defaults=()=>Object.assign(Object.fromEntries(Object.keys(sets).map(k=>[k,0])),{bodyCustom:null,wheelCustom:null,neonCustom:null});
 const fleet=Object.fromEntries(Object.keys(playerModelSpecs).map(k=>[k,defaults()]));
 const favorites=new Set();
 let borrowed=null;let selected='hatch', page='parts',fleetQuery='',fleetCategory='all',orbit=0,zoom=1;
 try{
  const p=JSON.parse(localStorage.getItem(key)||'null');
  if(Object.hasOwn(fleet,p?.selected))selected=p.selected;
  if(Array.isArray(p?.favorites))for(const id of p.favorites)if(typeof id==='string'&&Object.hasOwn(fleet,id))favorites.add(id);
  if(p){
   for(const [id,c] of Object.entries(fleet)){for(const k in sets)if(Number.isInteger(p.fleet?.[id]?.[k])&&sets[k].values[p.fleet[id][k]])c[k]=p.fleet[id][k];for(const k of customKeys){const v=p.fleet?.[id]?.[k+'Custom'];if(Number.isInteger(v)&&v>=0&&v<=0xffffff)c[k+'Custom']=v;}}
  }else{
   const old=JSON.parse(localStorage.getItem('rivas.v26.garage')||'null');
   if(old)for(const k of ['body','wheel','motor','tire','spring']){
    const i=old[k]+(k==='body'?1:0);if(Number.isInteger(i)&&sets[k].values[i])fleet.hatch[k]=i;
   }
  }
 }catch{}
 const cfg=()=>borrowed?.id===selected?borrowed.cfg:fleet[selected];const speed=()=>Math.abs(carSpeed),data=k=>cfg()[k+'Custom']??sets[k].values[cfg()[k]][1];
 const photoLight=new T.PointLight(0xffedcd,12,10,2);photoLight.visible=false;scene.add(photoLight);
 function applyFinish(m,f){const preset=sets.finish.values[f.finish||0][1],source=globalThis.__RIVAS_VEHICLE_ASSETS__?.[m.spec.externalId]?.paintFinish||{};for(const mat of new Set([m.body,m.doorPaint,m.atlasPaint404,...(m.externalMaterial404||[]).filter(x=>/ · paintAtlas/.test(x.name||''))].filter(Boolean))){const u=mat.userData??(mat.userData={});u.originalFinish??={roughness:mat.roughness,metalness:mat.metalness,clearcoat:mat.clearcoat,clearcoatRoughness:mat.clearcoatRoughness};let original=u.originalFinish;if(m.externalState==='ready'&&mat===m.body&&!m.atlasPaint404)original={roughness:source.roughness??.24,metalness:source.metalness??.68,clearcoat:source.roughness?.45:1,clearcoatRoughness:source.roughness??.10};if(mat===m.atlasPaint404||/ · paintAtlas/.test(mat.name||''))original={roughness:.27,metalness:.28,clearcoat:1,clearcoatRoughness:.10};const value=preset??original;let changed=false;for(const k of ['roughness','metalness','clearcoat','clearcoatRoughness'])if(k in mat&&typeof value[k]==='number'&&mat[k]!==value[k]){mat[k]=value[k];changed=true;}if(changed)mat.needsUpdate=true;}}
 function paint(){
  const m=loadVehicle(selected),tint=data('body')??m.spec.defaultPaint;
  m.body.color.setHex(tint);m.doorPaint.color.setHex(tint);m.rim.color.setHex(data('wheel'));applyFinish(m,cfg());dress(m,cfg());const toggle=document.getElementById('carToggle');if(toggle&&drivingCar)toggle.textContent=m.spec.bike?'BAJAR DE LA MOTO':m.spec.riderVehicle?'BAJAR DEL VEHÍCULO':'SALIR DEL COCHE';
  renderer.shadowMap.needsUpdate=true;
 }
 function save(){try{localStorage.setItem(key,JSON.stringify({selected:borrowed?.prior??selected,fleet,favorites:[...favorites]}));}catch{}}
 // Stable garage UI: each vehicle button is created once, not again on every tuning click.
 let fleetUI=null,fleetOrder='catalog';
 const categories={sports:/deport|hypercar|gran turismo|muscle|rally/i,classic:/clásic|histórico/i,suv:/SUV|todoterreno|pickup|4x4/i,utility:/compact|utilitario|familiar|minivan|monovolumen|berlina/i,service:/servicio|policía|ambulancia|furgoneta|camión|autobús/i,electric:/eléctri|híbri/i,moto:/moto|scooter/i,circuit:/circuito|competición|drift/i};
 const normalizeFleet=t=>String(t).toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 function stableFleet(){
  if(fleetUI)return fleetUI;
  const cars=document.createElement('div');cars.className='vehicle-fleet';cars.setAttribute('aria-label','Seleccionar coche');
  const hit=document.createElement('output');hit.className='fleet-hits';hit.setAttribute('aria-live','polite');
  const total=Object.keys(playerModelSpecs).length,real=Object.values(playerModelSpecs).filter(x=>x.externalId&&!x.originalExternal).length;
  const entries=Object.entries(playerModelSpecs).map(([k,s],i)=>{
   const b=document.createElement('button');b.type='button';b.dataset.model=k;
   b.style.setProperty('--swatch','#'+s.defaultPaint.toString(16).padStart(6,'0'));
   const main=document.createElement('strong'),sub=document.createElement('small');sub.textContent=s.kind.split(' · ')[0];b.append(main,sub);cars.append(b);
   b.onclick=()=>{if(k!==selected){borrowed=null;selected=k;if(playerModelSpecs[k].oversize&&roadLayer==='parking')goExterior();paint();clearMotion();save();}render();area.querySelector('[data-model="'+k+'"]')?.focus();};
   return {id:k,s,b,main,i,search:normalizeFleet(s.name+' '+s.kind+' '+k)};
  });
  const col=new Intl.Collator('es',{numeric:true,sensitivity:'base'}),sortBar=document.createElement('div');sortBar.className='fleet-sort';sortBar.setAttribute('aria-label','Orden de vehículos');
  const sortButtons=[];
  const applyOrder=()=>{const ordered=[...entries];switch(fleetOrder){case 'az':ordered.sort((a,b)=>col.compare(a.s.name,b.s.name)||a.i-b.i);break;case 'new':ordered.reverse();break;case 'fav':ordered.sort((a,b)=>Number(favorites.has(b.id))-Number(favorites.has(a.id))||a.i-b.i);break;}for(const row of ordered)cars.append(row.b);for(const b of sortButtons)b.setAttribute('aria-pressed',String(b.dataset.fleetOrder===fleetOrder));};
  for(const [id,label] of [['catalog','Catálogo'],['new','Últimos añadidos'],['az','A–Z'],['fav','★ Primero']]){const b=document.createElement('button');b.type='button';b.dataset.fleetOrder=id;b.textContent=label;b.onclick=()=>{fleetOrder=id;applyOrder();cars.scrollTop=0;};sortButtons.push(b);sortBar.append(b);}
  function filterFleet(){let n=0;const words=normalizeFleet(fleetQuery).split(' ').filter(Boolean);for(const row of entries){const m=row.s,hidden=!!(!words.every(q=>row.search.includes(q))||(fleetCategory==='favorites'&&!favorites.has(row.id))||(fleetCategory==='real'&&(!m.externalId||m.originalExternal))||(fleetCategory==='fictional'&&m.externalId&&!m.originalExternal)||(categories[fleetCategory]&&!categories[fleetCategory].test(m.kind)));if(row.b.hidden!==hidden)row.b.hidden=hidden;if(!hidden)n++;}const count=n+' de '+total+' vehículos';if(hit.textContent!==count)hit.textContent=count;}
  const filter=document.createElement('div');filter.className='fleet-filter';const input=document.createElement('input');input.type='search';input.placeholder='Buscar coche';input.setAttribute('aria-label','Buscar coche');input.value=fleetQuery;input.oninput=()=>{fleetQuery=input.value;filterFleet()};
  const select=document.createElement('select');select.setAttribute('aria-label','Tipo de vehículo');for(const [v,l] of [['all','Todos ('+total+')'],['favorites','★ Favoritos ('+favorites.size+')'],['real','Modelos reales ('+real+')'],['fictional','Originales ('+(total-real)+')'],['sports','Deportivos'],['classic','Clásicos'],['suv','SUV / 4×4'],['utility','Calle y familiares'],['service','Servicio'],['electric','Eléctricos / híbridos'],['moto','Motos / scooters'],['circuit','Competición / drift']]){const opt=document.createElement('option');opt.value=v;opt.textContent=l;select.add(opt);}select.value=fleetCategory;select.onchange=()=>{fleetCategory=select.value;filterFleet()};filter.append(input,select);
  const favoriteOpt=select.querySelector('[value="favorites"]');
  fleetUI={cars,hit,filter,sortBar,entries,select,input,filterFleet,applyOrder,favoriteOpt,total};applyOrder();return fleetUI;
 }
 function render(){
  const choices=cfg(),ui=stableFleet(),scroll=ui.cars.scrollTop;
  area.replaceChildren();
  for(const row of ui.entries){const pressed=String(row.id===selected),label=(favorites.has(row.id)?'★ ':'')+row.s.name;if(row.b.getAttribute('aria-pressed')!==pressed)row.b.setAttribute('aria-pressed',pressed);if(row.main.textContent!==label)row.main.textContent=label;}
  ui.favoriteOpt.textContent='★ Favoritos ('+favorites.size+')';if(fleetOrder==='fav')ui.applyOrder();
  if(ui.total>9)area.append(ui.filter,ui.sortBar);
  area.append(ui.hit,ui.cars);ui.filterFleet();ui.cars.scrollTop=scroll;const credit=globalThis.__RIVAS_VEHICLE_ASSETS__?.attribution?.file;if(/^assets\/vehicles\/ATTRIBUTION-[a-f0-9]{12}\.md$/.test(credit||'')){const a=document.createElement('a');a.id='garageCredits';a.href=new URL(credit,document.baseURI);a.target='_blank';a.rel='noopener';a.textContent='Créditos y licencias de los modelos';area.append(a);}const fal=globalThis.__RIVAS_VEHICLE_ASSETS__?.falAssets?.file;if(/^assets\/vehicles\/FAL-Speed-Dreams-[a-f0-9]{12}\.zip$/.test(fal||'')){const a=document.createElement('a');a.id='garageFAL';a.href=new URL(fal,document.baseURI);a.download='GT-Rivas-Speed-Dreams-Modelos-FAL.zip';a.textContent='Modelos Free Art License (descarga)';area.append(a);}const fal2=globalThis.__RIVAS_VEHICLE_ASSETS__?.falAssets442?.file;if(/^assets\/vehicles\/FAL-Speed-Dreams-[a-f0-9]{12}\.zip$/.test(fal2||'')){const a=document.createElement('a');a.id='garageFAL442';a.href=new URL(fal2,document.baseURI);a.download='GT-Rivas-Speed-Dreams-Rally-GT-FAL.zip';a.textContent='Modelos de rally y GT (Free Art License)';area.append(a);}const fal3=globalThis.__RIVAS_VEHICLE_ASSETS__?.falAssets444?.file;if(/^assets\/vehicles\/FAL-Speed-Dreams-[a-f0-9]{12}\.zip$/.test(fal3||'')){const a=document.createElement('a');a.id='garageFAL444';a.href=new URL(fal3,document.baseURI);a.download='GT-Rivas-Speed-Dreams-Historicos-FAL.zip';a.textContent='Monoplazas históricos y GT (Free Art License)';area.append(a);}
  const viewControls=document.createElement('div');viewControls.className='garage-view-controls';viewControls.setAttribute('aria-label','Vista del vehículo');
  for(const [label,action] of [['Girar ←',()=>{orbit-=Math.PI/6;}],['Girar →',()=>{orbit+=Math.PI/6;}],['Zoom',()=>{zoom=zoom===1?.79:1;}],['Puertas',()=>vehicleFX.toggleAllDoors()]]){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=action;if(label==='Puertas'){b.id='garageDoorPreview';b.disabled=carModel.externalDoorRig===false;}viewControls.append(b);}const largeBay=document.createElement('button');largeBay.type='button';largeBay.textContent='Taller exterior';largeBay.id='garageExterior';largeBay.onclick=()=>{goExterior();render();};viewControls.append(largeBay);const favorite=document.createElement('button');favorite.type='button';favorite.id='garageFavorite';favorite.textContent=favorites.has(selected)?'★ Quitar favorito':'☆ Favorito';favorite.setAttribute('aria-pressed',String(favorites.has(selected)));favorite.onclick=()=>{if(favorites.has(selected))favorites.delete(selected);else favorites.add(selected);save();render();area.querySelector('#garageFavorite')?.focus();};viewControls.append(favorite);area.append(viewControls);

  const tabs=document.createElement('div');tabs.className='garage-tabs';
  for(const [k,label] of [['parts','Puesta a punto'],['style','Estética']]){
   const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.page=k;
   b.setAttribute('aria-pressed',String(k===page));b.onclick=()=>{page=k;render();area.querySelector('[data-page="'+k+'"]')?.focus();};tabs.append(b);
  }
  area.append(tabs);
  for(const [k,v] of Object.entries(sets)){
   if(aesthetic.has(k)!==(page==='style')||(k==='stance'&&!stanceAllowed(carModel))||(carModel.spec.drumVehicle&&['wheel','rimStyle','skirt','wing','neon'].includes(k))||((carModel.spec.bike||carModel.spec.threeWheel)&&['rimStyle','skirt','wing','neon'].includes(k)||(carModel.spec.openWheel||carModel.spec.heavy||carModel.spec.fixedAero)&&['skirt','wing'].includes(k)))continue;
   const wrap=document.createElement('fieldset'),lb=document.createElement('legend');lb.textContent=v.label;wrap.append(lb);
   v.values.forEach(([label,color],i)=>{
    const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.kind=k;b.dataset.choice=i;
    b.setAttribute('aria-pressed',String(i===choices[k]&&choices[k+'Custom']==null));
    if(k==='body'||k==='wheel'||k==='neon')b.style.setProperty('--swatch','#'+(color??carModel.spec.defaultPaint).toString(16).padStart(6,'0'));
    b.onclick=()=>{choices[k]=i;if(customKeys.includes(k))choices[k+'Custom']=null;paint();save();render();area.querySelector('[data-kind="'+k+'"][data-choice="'+i+'"]')?.focus();};wrap.append(b);
   });
   if(customKeys.includes(k)){const label=document.createElement('label'),input=document.createElement('input'),out=document.createElement('span');label.className='garage-color-custom';input.type='color';input.id='garageColor-'+k;input.setAttribute('aria-label','Color personalizado de '+v.label.toLowerCase());const current=data(k)??carModel.spec.defaultPaint;input.value='#'+((k==='neon'&&current===0)?0x2bf7dc:current).toString(16).padStart(6,'0');out.textContent=(choices[k+'Custom']!=null?'Personalizado '+input.value.toUpperCase():'Color personalizado');input.oninput=()=>{const v=parseInt(input.value.slice(1),16);if(!Number.isInteger(v)||v<0||v>0xffffff)return;choices[k+'Custom']=v;wrap.querySelectorAll('button[data-choice]').forEach(b=>b.setAttribute('aria-pressed','false'));out.textContent='Personalizado '+input.value.toUpperCase();paint();};input.onchange=()=>save();label.append(input,out);wrap.append(label);}
   area.append(wrap);
  }
  const car=playerModelSpecs[selected];
  $('#garageSpecs').textContent=car.kind+' · '+car.tip;if(car.externalId)$('#garageSpecs').textContent+=' · '+(carModel.externalState==='ready'?'Modelo 3D cargado':carModel.externalState==='error'?'Modelo original alternativo':'Cargando modelo 3D…');
  $('#garageBalance').textContent='Motor '+sets.motor.values[choices.motor][0]+'  /  Frenos '+sets.brakes.values[choices.brakes][0]+'  /  '+sets.tire.values[choices.tire][0]+'  /  '+sets.spring.values[choices.spring][0];
 }
 const station=127,axis=parking.sample(station),Y=parking.floor(station),X=axis.x-axis.dz*3.1,Z=axis.z+axis.dx*3.1;
 const exterior={x:1712,z:2118,yaw:.9,label:'Thomas Edison'};
 function goExterior(){unlock();keys.clear();setAerial(false);setMap(false);surfaceDestination([exterior.x,exterior.z]);riding([exterior.x,exterior.z],exterior.yaw);roadLayer='ground';facility='tallerExterior';announce('Taller exterior · Thomas Edison');}
 function install(){
  const o=new T.Group();o.position.set(X,Y+.016,Z);o.rotation.y=forwardYaw(axis.dx,axis.dz);scene.add(o);
  function box(x,y,z,w,h,d,m){
   const b=new T.Mesh(new T.BoxGeometry(w,h,d),typeof m==='number'?mat(m):m);b.position.set(x,y,z);o.add(b);
  }
  const lamp=new T.MeshStandardMaterial({color:0xe6ffe9,emissive:0x9fe0be,emissiveIntensity:1.55});
  const yellow=0xf5c671,dark=0x20342b;
  box(0,.01,0,3.8,.018,6.35,0x40584b);
  for(const x of [-1.96,1.96])box(x,.025,0,.085,.025,6.5,yellow);
  for(const z of [-3.24,3.24])box(0,.026,z,3.95,.024,.085,yellow);
  box(0,3.03,-2.8,3.83,.24,.18,dark);box(0,2.88,-1.9,3.45,.055,.12,lamp);
  for(const x of [-1.77,1.77])box(x,3.0,0,.11,.08,5.25,lamp);
  const c=document.createElement('canvas');c.width=640;c.height=100;
  const g=c.getContext('2d');g.fillStyle='#153127';g.fillRect(0,0,640,100);g.fillStyle='#ffdc90';g.font='800 44px system-ui';g.textAlign='center';g.fillText('TALLER · RIVAS CENTRO',320,61);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  const sign=new T.Mesh(new T.PlaneGeometry(3.66,.57),new T.MeshBasicMaterial({map:t,side:T.FrontSide}));
  sign.position.set(0,2.60,-2.66);o.add(sign);
 }
 function near(){return drivingCar&&(roadLayer==='parking'&&Math.hypot(carPos.x-X,carPos.z-Z)<4.0||roadLayer==='ground'&&Math.hypot(carPos.x-exterior.x,carPos.z-exterior.z)<8.0);}
 function open(){
  if(!active)return;
  if(!near()){if(carModel.spec.oversize){setGoal([exterior.x,exterior.z]);announce('Taller exterior para vehículos grandes · Thomas Edison');return;}if(roadLayer!=='parking'){const q=parking.sample(0);setGoal([q.x,q.z]);}announce(roadLayer==='parking'?'Taller a '+Math.round(Math.hypot(carPos.x-X,carPos.z-Z))+' m · sigue el rombo del mapa.':'Taller · conduce hasta el parking de Rivas Centro.');return;}
  if(speed()>.6){announce('Para el coche en el cajón para abrir el taller.');return;}
  setMap(false);setAerial(false);keys.clear();clearMotion();panel.showModal();if(carModel.rider)carModel.rider.visible=false;if(carModel.driver)carModel.driver.visible=false;document.body.classList.add('tuning');render();
 }
 function close(){if(panel.open)panel.close();keys.clear();document.body.classList.remove('tuning');}
 panel.addEventListener('close',()=>{keys.clear();document.body.classList.remove('tuning');});
 panel.addEventListener('cancel',e=>{e.preventDefault();close();});
 id.addEventListener('click',open);$('#closeGarage').addEventListener('click',close);
 $('#resetGarage').addEventListener('click',()=>{if(borrowed?.id===selected)borrowed.cfg=defaults();else fleet[selected]=defaults();paint();save();render();});
 let last=null;
 function ui(){
  const n=near(),ready=n&&speed()<=.6;
  if(last!==ready){id.classList.toggle('ready',ready);last=ready;}
  hint.hidden=!ready||panel.open||mapLarge||aerial||cameraMode;photoLight.visible=panel.open;
 }
 function camera(){
  const f=-Math.sin(carYaw),z=-Math.cos(carYaw),side=Math.cos(carYaw),sideZ=-Math.sin(carYaw);
  const W=innerWidth,H=innerHeight,m=W<=550;
  view.setViewOffset(W,H,m?0:Math.round(W*.16),m?Math.round(H*.18):0,W,H);
  const orient=page==='style'?-1:1,c=Math.cos(orbit),s=Math.sin(orbit),fit=carModel.spec.bike?.67:Math.max(1,Math.min(carModel.spec.oversize?3.5:1.55,Math.max(carModel.spec.length/4.55,carModel.spec.width/1.87))),forward=(3.75*orient*c-3.05*s)*zoom*fit,lateral=(3.75*orient*s+3.05*c)*zoom*fit;const h=carModel.spec.roof;
  view.position.set(carPos.x+f*forward+side*lateral,carPos.y+Math.max(carModel.spec.bike?1.34:1.95,h+(carModel.spec.bike?.40:1.05))*zoom,carPos.z+z*forward+sideZ*lateral);
  photoLight.position.set(carPos.x+f*forward*.65+side*lateral*.65,carPos.y+Math.max(2.5,h+.75),carPos.z+z*forward*.65+sideZ*lateral*.65);
  view.lookAt(carPos.x,carPos.y+carModel.spec.roof*.52,carPos.z);return view;
 }
 const tuneCache=new Map();
 function tuning(){
  const c=cfg(),hash=[selected,c.motor,c.tire,c.brakes,c.spring].join(':');
  if(tuneCache.has(hash))return tuneCache.get(hash);
  const [spring,damping,drop]=data('spring'),t={model:selected,engine:data('motor'),motor:c.motor,motorName:sets.motor.values[c.motor][0],traction:data('tire'),spring,damping,drop,brakes:c.brakes,suspension:c.spring===1?2:0};
  tuneCache.set(hash,t);return t;
 }
 function marker(g,Xp,Zp){
  const outside=roadLayer!=='parking';
  const x=Xp(outside?exterior.x:X),z=Zp(outside?exterior.z:Z);
  if(x<12||z<12||x>size-12||z>size-12)return;
  g.fillStyle='#ffce7b';g.beginPath();g.moveTo(x,z-8);g.lineTo(x+8,z);g.lineTo(x,z+8);g.lineTo(x-8,z);g.closePath();g.fill();
  g.font='800 16px system-ui';g.fillStyle='#d5f1dc';g.fillText(outside?'Taller exterior':'Taller',x+11,z-8);
 }
 function vehiclePreset(){return {selected,borrowed:borrowed?{...borrowed,cfg:{...borrowed.cfg}}:null};}
 function restorePreset(row){if(!row||!Object.hasOwn(fleet,row.selected))return;selected=row.selected;borrowed=row.borrowed?{...row.borrowed,cfg:{...row.borrowed.cfg}}:null;paint();}
 function useTraffic(id,color){if(!Object.hasOwn(fleet,id))return false;const prior=borrowed?.prior??selected;selected=id;borrowed={id,prior,cfg:defaults()};if(Number.isInteger(color))borrowed.cfg.bodyCustom=color;paint();return true;}
 function resetTraffic(){if(borrowed){selected=borrowed.prior;borrowed=null;paint();}}
 resetBorrowedVehicle=resetTraffic;
 paint();install();
 return {vehiclePreset,restorePreset,useTraffic,resetTraffic,refreshAppearance(m){if(m===carModel&&cfg()){applyFinish(m,cfg());dress(m,cfg());const b=document.getElementById('garageDoorPreview');if(b)b.disabled=m.externalDoorRig===false;}},near,ui,open,close,camera,tuning,marker,goExterior,exterior,point:{x:X,z:Z,y:Y,station},get on(){return panel.open;},get setup(){return {model:selected,...cfg()};}};
})();
