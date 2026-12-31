/* Compact HUD for the dedicated mobile build. Reuses all original buttons and handlers. */
if(touch){
 const hud=$('#hud'),bar=$('.viewbar'),pad=$('.pad'),car=$('#carToggle');
 const make=(tag,cls,label='')=>{const el=document.createElement(tag);if(cls)el.className=cls;if(label)el.textContent=label;return el;};
 const btn=(cls,label)=>{const b=make('button',cls,label);b.type='button';return b;};
 const quick=make('div','mobile-quick'),toggle=btn('mobile-menu-toggle','☰ Menú');
 toggle.setAttribute('aria-controls','mobileMenu');toggle.setAttribute('aria-expanded','false');
 quick.append(car,toggle);hud.append(quick);
 const overlay=make('section','mobile-menu');overlay.id='mobileMenu';overlay.hidden=true;
 overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-labelledby','mobileMenuTitle');
 const panel=make('div','mobile-menu-panel'),head=make('header','mobile-menu-head'),name=make('h2','','Rivas City'),close=btn('mobile-menu-close','Cerrar ×');
 name.id='mobileMenuTitle';head.append(name,close);panel.append(head);overlay.append(panel);hud.append(overlay);
 const scroll=make('div','mobile-menu-scroll');
 const tabs=make('div','mobile-menu-tabs'),actions=btn('','Opciones'),mapTab=btn('','Mapa');
 tabs.append(actions,mapTab);panel.append(tabs,scroll);
 const mapBox=$('.map'),mapSlot=make('div','mobile-map-slot');
 const credits=$('.credits'),position=$('#positionHud');
 mapSlot.append(mapBox);scroll.append(position,bar,mapSlot,credits);
 const sections=[
  ['Desplazarse',['routeBambu','urbanJump','cristoEntrance','westLoop','pk17Madrid','pk17Valencia','pk19Madrid','pk19Valencia','lower','bridge','bridgeNorth']],
  ['Rivas Centro',['mallNorth','mallDoor','lorcaFacade','hallWalk','northStairs','bambuDoor','rcParking']],
  ['Metro',['metro','metroPueblo','futura','viaductFutura','futuraLift']],
  ['Explorar',['grimeyVisit','commerce','facadeTour','portals','bellavista','bellaBridge','piruli','piruliWalk','h2o','santaMonica','school','sports','suresteVisit','eco']],
  ['Partida',['onlineMenu']],
  ['Ajustes',['lighting','quality','sound','traffic','carMode','footView','garage','photoBtn','aerial','citywide']]
 ];
 for(const [label,ids] of sections){
  const detail=make('details','mobile-group'),summary=make('summary','',label),grid=make('div','mobile-grid');
  for(const id of ids){const el=$('#'+id);if(el)grid.append(el);}
  detail.append(summary,grid);bar.append(detail);
 }
 const rest=Array.from(bar.children).filter(el=>el.tagName==='BUTTON'&&el.id!=='moreControls');
 if(rest.length){const other=make('details','mobile-group');other.append(make('summary','','Más opciones'),...rest);bar.append(other);}
 bar.querySelector('details').open=true;
 const resetBtn=btn('mobile-reset','Volver a la plaza');bar.append(resetBtn);
 const left=make('div','mobile-steering'),right=make('div','mobile-pedals');
 left.append(pad.querySelector('[data-key="KeyA"]'),pad.querySelector('[data-key="KeyD"]'));
 const up=pad.querySelector('[data-key="KeyW"]'),down=pad.querySelector('[data-key="KeyS"]'),brake=$('#brake');
 right.append(brake,down,up);pad.append(left,right);
 pad.querySelector('[data-key="reset"]').hidden=true;
 // Surface labels stay accessible in both orientations and switch between walking/driving.
 const labels=[[left.children[0],'Ir a la izquierda','Girar a la izquierda'],[left.children[1],'Ir a la derecha','Girar a la derecha'],[up,'Avanzar','Acelerar'],[down,'Retroceder','Frenar o marcha atrás']];
 const syncPad=()=>{
  const moving=drivingCar&&!cameraMode;
  for(const [el,walk,drive] of labels)el.setAttribute('aria-label',moving?drive:walk);
  up.textContent=moving?'GAS':'▲';down.textContent=moving?'REV':'▼';brake.textContent='✦';
 };
 new MutationObserver(syncPad).observe(document.body,{attributes:true,attributeFilter:['class']});
 syncPad();
 function group(which){
  const isMap=which==='map';
  actions.setAttribute('aria-pressed',String(!isMap));mapTab.setAttribute('aria-pressed',String(isMap));
  bar.hidden=isMap;mapSlot.hidden=!isMap;
  if(isMap&&!mapLarge)setMap(true);
  else if(!isMap&&mapLarge)setMap(false);
  scroll.scrollTop=0;
 }
 function show(on,part){
  if(on){keys.clear();unlock();group(part||'actions');}
  else {if(mapLarge)setMap(false);keys.clear();}
  overlay.hidden=!on;toggle.setAttribute('aria-expanded',String(on));
  document.body.classList.toggle('mobile-menu-open',on);
  (on?close:toggle).focus({preventScroll:true});
 }
 toggle.addEventListener('click',()=>show(overlay.hidden));
 close.addEventListener('click',()=>show(false));
 overlay.addEventListener('click',e=>{if(e.target===overlay)show(false);});
 overlay.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();show(false);}
  if(e.key==='Tab'){
   const f=[...overlay.querySelectorAll('button:not(:disabled),summary,a[href],canvas[tabindex]')].filter(el=>el.getClientRects().length);
   if(f.length&&(e.shiftKey?document.activeElement===f[0]:document.activeElement===f.at(-1))){e.preventDefault();(e.shiftKey?f.at(-1):f[0]).focus();}
  }
 });
 actions.addEventListener('click',()=>group('actions'));mapTab.addEventListener('click',()=>group('map'));
 bar.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||b.id==='moreControls')return;
  if(b.id==='citywide'){group('map');return;}
  if(['lighting','quality','sound','traffic','carMode'].includes(b.id))return;
  show(false);
 });
 resetBtn.addEventListener('click',()=>{reset();facility=null;clearGoal();jump=null;setMap(false);setAerial(false);});
 for(const id of ['castanosJump','bohemiosJump','covibarJump','partijaJump','santaMartaJump','clarinJump'])$('#'+id).addEventListener('click',()=>show(false));
 $('#map').addEventListener('click',()=>{if(!navMode&&god&&jump&&performance.now()-jump.at<200)show(false);});
 document.body.classList.add('mobile-edition');
}

/* Leave text entry, editable content and real links alone. Do not cancel touchstart
   globally: pointer capture and normal menu scrolling/clicks still work. */
(() => {
  const blockNativeHold = e => {
    if (!document.body?.classList.contains('mobile-edition')) return;
    const target = e.target instanceof Element ? e.target : e.target?.parentElement;
    if (!target || target.closest('input,textarea,[contenteditable="true"],a[href]')) return;
    if (e.cancelable) e.preventDefault();
  };
  for (const type of ['contextmenu','selectstart','dragstart']) {
    document.addEventListener(type, blockNativeHold, {capture:true, passive:false});
  }
})();
