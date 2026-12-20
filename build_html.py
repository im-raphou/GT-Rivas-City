"""Build the standalone HTML or the split static site. Only Python's standard library is needed."""
import argparse
import base64
import functools
import gzip
import json
from pathlib import Path
import re
import shutil

ROOT = Path(__file__).resolve().parent
MARKER = re.compile(r'/\*([A-Z][A-Z0-9_]*)\*/')
DATASETS = {
    'DATA': 'sector', 'RELIEF': 'relief', 'CITY_DATA': 'citywide', 'URBAN_DATA': 'urban_cover',
    'EXPANSION_DATA': 'expansion', 'ELEVATION_DATA': 'elevation',
}
VENDOR = 'vendor/three/three.min.js'
MOBILE_TITLE = 'GT: Rivas City · Móvil'
DESKTOP_TITLE = 'Rivas · Sector 01'


def read(name):
    return (ROOT / name).read_text(encoding='utf-8')


def b64_bytes(payload):
    return base64.b64encode(payload).decode('ascii')


def ordered(directory):
    order = read(directory + '/orden.txt').splitlines()
    if not order or len(order) != len(set(order)):
        raise ValueError(f'Lista de archivos incompleta o repetida: {directory}')
    return ''.join(read(directory + '/' + name) for name in order if name)


def replace_once(text, old, new):
    if text.count(old) != 1:
        raise ValueError(f'Se esperaba una sola aparición de {old!r}')
    return text.replace(old, new, 1)


def compile_game():
    manifest = json.loads(read('src/componentes.json'))
    used = set()

    @functools.lru_cache(maxsize=None)
    def fragment(key, parents):
        if key in parents:
            raise ValueError('Dependencia circular: ' + ' → '.join((*parents, key)))
        if key not in manifest:
            raise ValueError(f'Componente sin resolver: {key}')
        used.add(key)
        body = '\n'.join(read(path) for path in manifest[key])
        return MARKER.sub(lambda match: fragment(match[1], (*parents, key)), body)

    game = MARKER.sub(lambda match: fragment(match[1], ()), ordered('src/game'))
    unused = sorted(set(manifest) - used)
    if unused:
        raise ValueError(f'Componentes sin usar: {unused}')
    return game


def configure_hud(game, edition):
    if edition == 'desktop':
        return replace_once(game, '/* mobile-hud */', '')
    source = read('src/ui/mobile_hud.js')
    if edition == 'web':
        source = 'if (mobileEdition) {\n' + source + '\n}'
    return replace_once(game, '/* mobile-hud */', source)


def base_page(mobile=False):
    page = read('src/app/pagina.html')
    return replace_once(page, f'<title>{DESKTOP_TITLE}</title>', f'<title>{MOBILE_TITLE}</title>') if mobile else page


def build_offline(mobile, out):
    game = configure_hud(compile_game(), 'mobile' if mobile else 'desktop')
    css = ordered('src/styles')
    if mobile:
        game = re.sub(r'(?m)^[ \t]+', '', game)
        game = re.sub(r'(?m)^//[^\r\n]*(?:\r?\n|$)', '', game)
        css = re.sub(r'(?m)^[ \t]+', '', css + read('src/styles/movil.css') + '\n')
        css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
        css = re.sub(r'\s*([{};])\s*', r'\1', css)
    page = base_page(mobile)
    page = replace_once(page, '/*BASE_STYLES*/', css)
    bootstrap = read('src/app/carga-local.js')
    ortho = ROOT / 'assets/ortofoto' / ('pnoa-mobile.jpg' if mobile else 'pnoa.jpg')
    values = {key: b64_bytes(gzip.compress((ROOT / f'data/{name}.json').read_bytes(), compresslevel=9, mtime=0))
              for key, name in DATASETS.items()}
    values.update(ORTHO=b64_bytes(ortho.read_bytes()), TRAFFIC_DATA=b64_bytes(gzip.compress((ROOT / 'data/traffic.json').read_bytes(), compresslevel=9, mtime=0)),
                  COMMERCE_DATA=b64_bytes(gzip.compress((ROOT / 'data/mapped_shops.json').read_bytes(), compresslevel=9, mtime=0)), GAME=game)
    boot = MARKER.sub(lambda m: values[m[1]].replace('</script', '<\\/script'), bootstrap)
    if mobile:
        renderer_z = b64_bytes(gzip.compress((ROOT / VENDOR).read_bytes(), compresslevel=9, mtime=0))
        bootstrap_renderer = (
            'async function loadMobileRenderer(){'
            'const raw=Uint8Array.from(atob("' + renderer_z + '"),s=>s.charCodeAt(0));'
            'const s=document.createElement("script");'
            's.textContent=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("gzip"))).text();'
            'document.head.appendChild(s); if(typeof THREE!=="object")throw new Error("No se pudo iniciar Three.js");'
            '}'
        )
        boot = replace_once(boot, 'button.disabled=false;loadGame();', 'await loadMobileRenderer();button.disabled=false;loadGame();')
        scripts = f'<script>{bootstrap_renderer}{boot}</script>'
    else:
        scripts = f'<script>{read(VENDOR)}</script><script>{boot}</script>'
    page = replace_once(page, '<!--SCRIPTS-->', scripts)
    out.write_text(page, encoding='utf-8')


def web_page(mobile):
    page = base_page(mobile)
    page = replace_once(page, '<html lang="es">', '<html lang="es" data-edicion="movil">' if mobile else '<html lang="es" data-edicion="escritorio">')
    styles = '<link rel="stylesheet" href="assets/juego.css">'
    if mobile:
        styles += '\n<link rel="stylesheet" href="assets/movil.css">'
    page = replace_once(page, '<style>\n/*BASE_STYLES*/</style>', styles)
    return replace_once(page, '<!--SCRIPTS-->',
                        '<script src="assets/three.min.js" defer></script>\n'
                        '<script src="assets/juego.js" defer></script>')


def build_site(out):
    game = configure_hud(compile_game(), 'web')
    game = replace_once(game, "orthoImg.src='data:image/jpeg;base64,'+ORTHO;", 'orthoImg.src=ORTHO;')
    boot = replace_once(read('src/app/carga-web.js'), '/*GAME*/', game)
    for name in ('assets', 'datos', 'media'):
        (out / name).mkdir(parents=True, exist_ok=True)
    (out / '.nojekyll').touch()
    (out / 'index.html').write_text(web_page(False), encoding='utf-8')
    (out / 'movil.html').write_text(web_page(True), encoding='utf-8')
    (out / 'assets/juego.css').write_text(ordered('src/styles'), encoding='utf-8')
    (out / 'assets/juego.js').write_text(boot, encoding='utf-8')
    shutil.copyfile(ROOT / VENDOR, out / 'assets/three.min.js')
    shutil.copyfile(ROOT / 'vendor/three/THREE-LICENSE.txt', out / 'assets/THREE-LICENSE.txt')
    shutil.copyfile(ROOT / 'src/styles/movil.css', out / 'assets/movil.css')
    for name in (*DATASETS.values(), 'traffic', 'mapped_shops'):
        shutil.copyfile(ROOT / f'data/{name}.json', out / f'datos/{name}.json')
    for name in ('pnoa.jpg', 'pnoa-mobile.jpg'):
        shutil.copyfile(ROOT / f'assets/ortofoto/{name}', out / f'media/{name}')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument('--movil', action='store_true', help='crear el HTML autónomo para móvil')
    modes.add_argument('--web', action='store_true', help='generar el sitio servido por GitHub Pages')
    parser.add_argument('--salida', type=Path, help='archivo HTML o carpeta del sitio')
    args = parser.parse_args()
    if args.web:
        build_site(args.salida or ROOT / 'docs')
    else:
        build_offline(args.movil, args.salida or ROOT / ('Rivas_Sector01_v36_Movil.html' if args.movil else 'Rivas_Sector01_v36.html'))


if __name__ == '__main__':
    main()
