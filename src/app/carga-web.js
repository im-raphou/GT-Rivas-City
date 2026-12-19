/* Carga del sitio estático. Los datos se piden en paralelo antes de arrancar la escena. */
let D, RELIEF, CITYWIDE, URBAN_COVER, EXPANSION, ELEVATION, TRAFFIC, ORTHO;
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
  try {
    let commerce;
    [D, RELIEF, CITYWIDE, URBAN_COVER, EXPANSION, ELEVATION, TRAFFIC, commerce] =
      await Promise.all(['sector', 'relief', 'citywide', 'urban_cover', 'expansion',
        'elevation', 'traffic', 'mapped_shops'].map(readDataset));

    ORTHO = './media/' + (mobileEdition ? 'pnoa-mobile.jpg' : 'pnoa.jpg');
    D.oldBounds = [...D.bounds];
    D.bounds = EXPANSION.bounds;
    D.r.push(...EXPANSION.r);
    button.disabled = false;
    loadGame(commerce);
  } catch (error) {
    button.disabled = true;
    document.querySelector('#help').textContent =
      'No se pudo cargar el mapa. Recarga la página o prueba en un navegador con WebGL.';
    console.error(error);
  }
})();
