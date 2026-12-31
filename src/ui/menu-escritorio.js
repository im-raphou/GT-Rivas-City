/* Menú de ordenador. Reutiliza los botones originales con sus acciones, igual que mobile_hud.js. */
if(!document.body.classList.contains('mobile-edition')){
 const hud=$('#hud'),bar=$('.viewbar');
 const make=(tag,cls,label='')=>{const el=document.createElement(tag);if(cls)el.className=cls;if(label)el.textContent=label;return el;};
 const btn=(cls,label)=>{const b=make('button',cls,label);b.type='button';return b;};
 // El título dice qué hace cada botón; el CSS lo muestra debajo del nombre.
 const sections=[
  ['Lugares',['urbanJump','commerce','facadeTour','portals','grimeyVisit','h2o','piruli','piruliWalk','bellavista','bellaBridge','eco','sports','suresteVisit','school','santaMonica']],
  ['Rivas Centro',['routeBambu','mallNorth','mallDoor','bambuDoor','rcParking','lorcaFacade','hallWalk','northStairs']],
  ['Metro',['metro','metroPueblo','futura','viaductFutura','futuraLift']],
  ['Carreteras',['westLoop','cristoEntrance','lower','bridge','bridgeNorth','pk17Madrid','pk17Valencia','pk19Madrid','pk19Valencia']],
  ['Coche y cámara',['garage','carMode','footView','photoBtn','aerial','citywide']],
  ['Partida y ajustes',['onlineMenu','lighting','quality','sound','traffic']]
 ];
 const stayOpen=new Set(['lighting','quality','sound','traffic','carMode']);
 $('#onlineMenu').title='Sala compartida; necesita el servidor de juego';

 // Una sola columna a la izquierda: al apilarse, nada puede quedar encima de otra cosa.
 const column=make('div','desk-column'),quick=make('div','desk-quick');
 const toggle=btn('desk-menu-toggle','Menú'),leaveAerial=btn('desk-leave-aerial','Salir de la vista aérea');
 toggle.append(make('kbd','','Esc'));
 toggle.setAttribute('aria-haspopup','dialog');toggle.setAttribute('aria-controls','deskMenu');toggle.setAttribute('aria-expanded','false');
 quick.append(toggle,$('#carToggle'),leaveAerial);
 column.append($('.tag'),quick,$('#onlineState'));hud.prepend(column);

 const overlay=make('section','desk-menu'),panel=make('div','desk-panel'),head=make('header','desk-head');
 overlay.id='deskMenu';overlay.hidden=true;
 overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-labelledby','deskMenuTitle');
 const title=make('h2','','Rivas City'),close=btn('desk-close','×');
 title.id='deskMenuTitle';close.setAttribute('aria-label','Cerrar menú');head.append(title,close);
 const tabs=make('div','desk-tabs'),pages=make('div','desk-pages'),entries=[];
 tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Secciones del menú');
 function select(index,focus=false){
  entries.forEach(({tab,page},i)=>{
   tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;page.hidden=i!==index;
  });
  pages.scrollTop=0;
  if(focus)entries[index].tab.focus();
 }
 function section(label,buttons){
  const index=entries.length,tab=btn('',label),page=make('div','desk-grid');
  tab.id='deskTab'+index;page.id='deskPage'+index;
  tab.setAttribute('role','tab');tab.setAttribute('aria-controls',page.id);
  page.setAttribute('role','tabpanel');page.setAttribute('aria-labelledby',tab.id);
  page.append(...buttons);tabs.append(tab);pages.append(page);entries.push({tab,page});
  tab.addEventListener('click',()=>select(index));
 }
 for(const [label,ids] of sections)section(label,ids.map(id=>$('#'+id)).filter(Boolean));
 // Un botón nuevo en pagina.html que nadie haya clasificado sigue siendo accesible.
 const rest=[...bar.children].filter(el=>el.tagName==='BUTTON'&&el.id!=='moreControls');
 if(rest.length)section('Otros',rest);
 const plaza=btn('','VOLVER A LA PLAZA');plaza.title='Reinicia la posición y deja el coche (R)';
 entries[sections.length-1].page.append(plaza);
 bar.hidden=true;
 panel.append(head,tabs,pages);overlay.append(panel);hud.append(overlay);
 select(0);

 const info=$('.info');
 info.replaceChildren(
  make('span','info-foot','WASD / flechas · arrastra para mirar · L fija el ratón · Mayús corre · Espacio salta · M mapa · R vuelve'),
  make('span','info-drive','W/S acelera y frena · A/D gira · Espacio freno de mano · X Calle/Drift · C baja del coche · M mapa'));

 function show(on){
  if(on===!overlay.hidden)return;
  keys.clear();
  if(on)unlock();
  overlay.hidden=!on;toggle.setAttribute('aria-expanded',String(on));
  document.body.classList.toggle('desk-menu-open',on);
  if(on)entries.find(e=>!e.page.hidden).tab.focus({preventScroll:true});
  else toggle.focus({preventScroll:true});
 }
 toggle.addEventListener('click',()=>show(true));
 close.addEventListener('click',()=>show(false));
 leaveAerial.addEventListener('click',()=>setAerial(false));
 overlay.addEventListener('click',e=>{if(e.target===overlay)show(false);});
 pages.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!stayOpen.has(b.id))show(false);});
 plaza.addEventListener('click',()=>{reset();facility=null;clearGoal();jump=null;setMap(false);setAerial(false);});
 tabs.addEventListener('keydown',e=>{
  const step={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];
  if(!step)return;
  e.preventDefault();
  const now=entries.findIndex(x=>!x.page.hidden);
  select((now+step+entries.length)%entries.length,true);
 });
 // En captura: con el menú abierto las teclas no deben llegar a los atajos del juego.
 addEventListener('keydown',e=>{
  if(!overlay.hidden){
   if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();show(false);return;}
   if(e.key==='Tab'){
    const f=[...overlay.querySelectorAll('button:not(:disabled)')].filter(el=>el.tabIndex>=0&&el.getClientRects().length);
    const edge=e.shiftKey?f[0]:f.at(-1);
    if(document.activeElement===edge||!overlay.contains(document.activeElement)){e.preventDefault();(e.shiftKey?f.at(-1):f[0]).focus();}
   }
   if(!tabs.contains(e.target))e.stopImmediatePropagation();
   return;
  }
  if(e.key!=='Escape'||e.repeat||!active||mapLarge||aerial||cameraMode||garage.on||commerce.isOpen||RivasInterior.active)return;
  e.preventDefault();e.stopImmediatePropagation();show(true);
 },true);
 // Las flechas de las pestañas sí llegan a sus oyentes, pero no pasan de ahí al juego.
 overlay.addEventListener('keydown',e=>e.stopPropagation());
 document.body.classList.add('desk-edition');
}
