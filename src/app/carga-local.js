
let D,RELIEF,CITYWIDE,URBAN_COVER,EXPANSION,ELEVATION;
const ORTHO="/*ORTHO*/";
const TRAFFIC=/*TRAFFIC_DATA*/;
const loadGame=()=>{const COMMERCE=/*COMMERCE_DATA*/;
/*GAME*/};
async function readCompressed(b64){
 const bytes=Uint8Array.from(atob(b64),s=>s.charCodeAt(0));
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 return new Response(stream).json();
}
(async()=>{
 const button=document.querySelector('#enter');button.disabled=true;
 try{
  [D,RELIEF,CITYWIDE,URBAN_COVER,EXPANSION,ELEVATION]=await Promise.all([readCompressed("/*DATA*/"),readCompressed("/*RELIEF*/"),readCompressed("/*CITY_DATA*/"),readCompressed("/*URBAN_DATA*/"),readCompressed("/*EXPANSION_DATA*/"),readCompressed("/*ELEVATION_DATA*/")]);
  D.oldBounds=[...D.bounds]; D.bounds=EXPANSION.bounds; D.r.push(...EXPANSION.r);
  button.disabled=false;loadGame();
 }catch(e){button.disabled=true;document.querySelector('#help').textContent='No se pudo cargar el mapa. Descarga el archivo y ábrelo con Chrome o Edge actualizado.';console.error(e);}
})();
