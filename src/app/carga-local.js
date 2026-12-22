function bootStage(text){document.querySelector('#bootStatus').textContent=text;}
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
 const button=document.querySelector('#enter');button.disabled=true;
 try{
  [D,RELIEF,CITYWIDE,URBAN_COVER,EXPANSION,ELEVATION,TRAFFIC,COMMERCE,URBAN_PLOTS]=await Promise.all([readCompressed("/*DATA*/"),readCompressed("/*RELIEF*/"),readCompressed("/*CITY_DATA*/"),readCompressed("/*URBAN_DATA*/"),readCompressed("/*EXPANSION_DATA*/"),readCompressed("/*ELEVATION_DATA*/"),readCompressed("/*TRAFFIC_DATA*/"),readCompressed("/*COMMERCE_DATA*/"),readCompressed("/*URBAN_PLOTS_DATA*/")]);
  D.oldBounds=[...D.bounds]; D.bounds=EXPANSION.bounds; D.r.push(...EXPANSION.r);
  bootStage('Preparando calles y edificios…');
  await waitForBootPaint();
  /* mobile-renderer-boot */
  loadGame();
  if(typeof window.rivasStatus!=='function')throw new Error('No se pudo iniciar WebGL');
  button.disabled=false;document.querySelector('#bootStatus').hidden=true;
  performance.mark('rivas-ready');
 }catch(e){button.disabled=true;document.querySelector('#enterDrive').disabled=true;bootStage('No se ha podido iniciar el juego.');document.querySelector('#help').textContent='No se pudo cargar el mapa. Descarga el archivo y ábrelo con Brave o Chrome actualizado.';console.error(e);}
})();
