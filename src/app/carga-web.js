function bootStage(text){document.querySelector('#bootStatus').textContent=text;}
function waitForBootPaint(){
 return new Promise(resolve=>{
  let timer=setTimeout(done,90);
  function done(){clearTimeout(timer);resolve();}
  requestAnimationFrame(()=>setTimeout(done,0));
 });
}
/* Carga del sitio estático. Los datos se piden en paralelo antes de arrancar la escena. */
let D, RELIEF, CITYWIDE, URBAN_COVER, EXPANSION, ELEVATION, TRAFFIC, ORTHO, URBAN_PLOTS;
const mobileEdition = document.documentElement.dataset.edicion === 'movil';
const loadGame = (COMMERCE) => {
/*GAME*/
};

async function readDataset(name) {
  const response = await fetch(new URL(`./datos/${name}.json`, document.baseURI));
  if (!response.ok) throw new Error(`No se pudo cargar ${name} (HTTP ${response.status})`);
  return response.json();
}

(async () => {
  const button = document.querySelector('#enter');
  button.disabled = true;
  document.querySelector('#enterDrive').disabled = true;
  try {
    let commerce;
    [D, RELIEF, CITYWIDE, URBAN_COVER, EXPANSION, ELEVATION, TRAFFIC, commerce, URBAN_PLOTS] =
      await Promise.all(['sector', 'relief', 'citywide', 'urban_cover', 'expansion',
        'elevation', 'traffic', 'mapped_shops', 'urban_plots'].map(readDataset));

    ORTHO = './media/' + (mobileEdition ? 'pnoa-mobile.jpg' : 'pnoa.jpg');
    D.oldBounds = [...D.bounds];
    D.bounds = EXPANSION.bounds;
    D.r.push(...EXPANSION.r);
    bootStage('Preparando calles y edificios…');
    await waitForBootPaint();
    await loadGame(commerce);
    if(typeof window.rivasStatus!=='function')throw new Error('No se pudo iniciar WebGL');
    button.disabled = false;
    document.querySelector('#enterDrive').disabled = false;
    document.querySelector('#bootStatus').hidden=true;
    performance.mark('rivas-ready');
  } catch (error) {
    button.disabled = true;
    document.querySelector('#enterDrive').disabled=true;
    bootStage('No se ha podido iniciar el juego.');
    document.querySelector('#help').textContent =
      'No se pudo cargar el mapa. Recarga la página o prueba en un navegador con WebGL.';
    console.error(error);
  }
})();
