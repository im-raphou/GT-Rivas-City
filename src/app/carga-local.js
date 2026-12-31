const rivasMobileDiag364=document.documentElement.dataset.edicion==='movil';
const rivasBuild364=document.querySelector('.tag small')?.textContent.match(/Prototipo ([0-9.]+)/)?.[1]??'móvil';
const rivasPhaseTitles364={download:'Descarga',prepare:'Preparando mundo',first:'Primer fotograma',sector:'Cargando sector inicial',ready:'Listo para conducir',context:'WebGL perdió el contexto',error:'Error de arranque'};
let rivasPhase364='download',rivasDetail364='Cargando mapa…',rivasStarted364=performance.now(),rivasLast364=null;
if(rivasMobileDiag364){try{const old=JSON.parse(sessionStorage.getItem('rivas-load364')||'null');if(old&&old.build===rivasBuild364&&old.phase!=='ready')rivasLast364=old;}catch(_){}}
function bootPhase364(phase,detail=''){
 if(!rivasMobileDiag364)return;
 if(phase!==rivasPhase364||!performance.getEntriesByName('rivas-phase-'+phase).length){rivasPhase364=phase;performance.mark('rivas-phase-'+phase);}
 if(detail)rivasDetail364=detail;
 const elapsed=Math.round((performance.now()-rivasStarted364)/1000),label='v'+rivasBuild364+' · '+(rivasPhaseTitles364[phase]||phase)+' · '+elapsed+' s';
 const screen=document.querySelector('#bootDiagnostic364'),live=document.querySelector('#bootDiagnosticLive364');if(screen){screen.textContent=label+(rivasLast364&&phase!=='ready'?' · Última carga: '+(rivasPhaseTitles364[rivasLast364.phase]||rivasLast364.phase):'');screen.hidden=false;}
 if(live){live.textContent=label+(detail?' · '+detail:'');live.hidden=!['first','sector','context','error'].includes(phase)||!document.querySelector('#start')?.hidden;}
 try{sessionStorage.setItem('rivas-load364',JSON.stringify({build:rivasBuild364,phase,detail:rivasDetail364,elapsed}));}catch(_){}
}
function bootStage(text){document.querySelector('#bootStatus').textContent=text;if(rivasMobileDiag364)bootPhase364(rivasPhase364,text);}
window.rivasBootStatus=()=>({build:rivasBuild364,phase:rivasPhase364,detail:rivasDetail364,elapsed:performance.now()-rivasStarted364,marks:performance.getEntriesByType('mark').filter(x=>x.name.startsWith('rivas-phase-')||x.name==='rivas-ready'||x.name==='rivas-first-frame').map(x=>[x.name,x.startTime])});
bootPhase364('download','Descargando y descomprimiendo datos');
function waitForBootPaint(){
 return new Promise(resolve=>{
  let timer=setTimeout(done,90);
  function done(){clearTimeout(timer);resolve();}
  requestAnimationFrame(()=>setTimeout(done,0));
 });
}

let D,RELIEF,CITYWIDE,URBAN_COVER,EXPANSION,ELEVATION,TRAFFIC,COMMERCE,URBAN_PLOTS;
const ORTHO="/*ORTHO*/";
const loadGame=()=>{
/*GAME*/};
// One native decode on current browsers; the fallback avoids one callback per byte.
function compressedBytes(b64){
 if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(b64);
 const raw=atob(b64),bytes=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 return bytes;
}
async function readCompressed(b64){
 const bytes=compressedBytes(b64);
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 return new Response(stream).json();
}
(async()=>{
 const button=document.querySelector('#enter');button.disabled=true;document.querySelector('#enterDrive').disabled=true;
 try{
  [D,RELIEF,CITYWIDE,URBAN_COVER,EXPANSION,ELEVATION,TRAFFIC,COMMERCE,URBAN_PLOTS]=await Promise.all([readCompressed("/*DATA*/"),readCompressed("/*RELIEF*/"),readCompressed("/*CITY_DATA*/"),readCompressed("/*URBAN_DATA*/"),readCompressed("/*EXPANSION_DATA*/"),readCompressed("/*ELEVATION_DATA*/"),readCompressed("/*TRAFFIC_DATA*/"),readCompressed("/*COMMERCE_DATA*/"),readCompressed("/*URBAN_PLOTS_DATA*/")]);
  D.oldBounds=[...D.bounds]; D.bounds=EXPANSION.bounds; D.r.push(...EXPANSION.r);
  bootPhase364('prepare','Preparando calles y edificios');bootStage('Preparando calles y edificios…');
  await waitForBootPaint();
  /* mobile-renderer-boot */
  await loadGame();
  if(typeof window.rivasStatus!=='function')throw new Error('No se pudo iniciar WebGL');
  button.disabled=false;document.querySelector('#enterDrive').disabled=false;document.querySelector('#bootStatus').hidden=true;
  performance.mark('rivas-ready');
  bootPhase364('first','Pulsa Explorar o Conducir');
 }catch(e){button.disabled=true;document.querySelector('#enterDrive').disabled=true;bootStage('No se ha podido iniciar el juego.');bootPhase364('error',String(e).slice(0,200));document.querySelector('#help').textContent='No se pudo cargar el mapa. Descarga el archivo y ábrelo con Brave o Chrome actualizado.';console.error(e);}
})();
