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
    'EXPANSION_DATA': 'expansion', 'ELEVATION_DATA': 'elevation', 'URBAN_PLOTS_DATA': 'urban_plots',
}
VENDOR = 'vendor/three/three.min.js'
MOBILE_TITLE = 'GT: Rivas City · Móvil'
DESKTOP_TITLE = 'Rivas · Sector 01'


def read(name):
    return (ROOT / name).read_text(encoding='utf-8')


def b64_bytes(payload):
    return base64.b64encode(payload).decode('ascii')


def encode_plot_data():
    """Exact millimetre geometry, shared vertices and delta/varint encoding."""
    source = json.loads(read('data/urban_plots.json'))
    quantize = lambda p: tuple(round(x * 1000) for x in p)
    pts = {quantize(p) for plot in source['plots'] for ring in plot for p in ring}
    pts.update(quantize(p) for _, x, z, u, v in source['edges'] for p in [(x, z), (u, v)])
    # Spatial bins keep consecutive differences short, without changing layout order.
    pts = sorted(pts, key=lambda p: (p[0]//8000, p[1]//8000, p))
    ids = {p: i for i, p in enumerate(pts)}
    data = bytearray()

    def varint(n):
        while n >= 128:
            data.append((n & 127) | 128)
            n >>= 7
        data.append(n)

    def signed(n):
        varint(2*n if n >= 0 else -2*n-1)

    varint(len(pts))
    x0 = z0 = 0
    for x, z in pts:
        signed(x-x0); signed(z-z0)
        x0, z0 = x, z
    varint(len(source['plots']))
    for plot in source['plots']:
        varint(len(plot))
        for ring in plot:
            varint(len(ring))
            j = 0
            for point in ring:
                n = ids[quantize(point)]
                signed(n-j); j = n
    varint(len(source['edges']))
    for shared, x, z, u, v in source['edges']:
        a,b = ids[quantize((x,z))], ids[quantize((u,v))]
        varint(2*a+shared); signed(b-a)
    return json.dumps({'version':2,'coordinates':b64_bytes(data)},separators=(',',':')).encode()


def dataset_bytes(name):
    if name == 'urban_plots':
        return encode_plot_data()
    return (ROOT / f'data/{name}.json').read_bytes()


def ordered(directory):
    order = read(directory + '/orden.txt').splitlines()
    if not order or len(order) != len(set(order)):
        raise ValueError(f'Lista de archivos incompleta o repetida: {directory}')
    return ''.join(read(directory + '/' + name) for name in order if name)


def replace_once(text, old, new):
    if text.count(old) != 1:
        raise ValueError(f'Se esperaba una sola aparición de {old!r}')
    return text.replace(old, new, 1)


def pedestrian_sources():
    sources = json.loads(read('data/district_walkers.json'))
    roads = json.loads(read('data/sector.json'))['r'] + json.loads(read('data/expansion.json'))['r']
    types = re.compile(r'^(primary|secondary|tertiary|residential|unclassified|living_street|service|motorway|.*_link)$')
    bounds = []
    for i, (q, width, road, *_) in enumerate(roads):
        if q and types.fullmatch(road) and isinstance(width, (int, float)):
            x, z = zip(*q)
            bounds.append((i, min(x), min(z), max(x), max(z)))
    near = []
    for _, q, _ in sources:
        x, z = zip(*q)
        near.append([i for i, a, b, c, d in bounds if c >= min(x)-12 and a <= max(x)+12 and d >= min(z)-12 and b <= max(z)+12])
    return sources, near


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
    sources, near = pedestrian_sources()
    game = replace_once(game, '/* PED_DISTRICTS */[]', json.dumps(sources, ensure_ascii=False, separators=(',', ':')))
    return replace_once(game, '/* PED_ROAD_INDEX */[]', json.dumps(near, separators=(',', ':')))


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


# Strict JSON literal modules only. Keep the executable source as text so the
# desktop, web, diagnostics and instrumented browser tests still use it.
MOBILE_STATIC = (
    "almendrosBodies", "lowTierFit", "puebloCasasData", "lunaCorridorData",
    "pareadosSurData", "higueraCorridorData", "levanteRoofFamilies",
    "casasRomanasSurvey", "metroSurfaceData", "lunaHoles", "zarzuelaThirdStoreys",
    "enebroRidgeFit", "puebloMetroData", "gavilanesRoofFamilies",
    "analyzedLowFloors", "gavilanesTierFit", "covibarEntornoData", "covibarParkingData", "covibarNorthData", "covibarNorthStreetData", "covibarComplexData", "covibarComplexGroundData", "partijaGroundData", "clarinGroundData", "clarinPaintBaked", "residentialTierData", "residentialSouthData", "residentialDuplicateData",
)

def pack_mobile_static(game):
    decoder = json.JSONDecoder()
    data = {}
    ranges = []
    for name in MOBILE_STATIC:
        pattern = rf"(?m)^[ \t]*const[ \t]+{re.escape(name)}[ \t]*=[ \t]*(?=[\[{{])"
        matches = list(re.finditer(pattern, game))
        if len(matches) != 1:
            raise ValueError(f"Se esperaba una declaración JSON única: {name}")
        start = matches[0].end()
        value, count = decoder.raw_decode(game[start:])
        end = start + count
        if not game[end:].lstrip().startswith(";"):
            raise ValueError(f"Declaración no puramente JSON: {name}")
        # JS object literals and JSON.parse differ for __proto__.
        def verify(v):
            if isinstance(v, dict):
                if "__proto__" in v:
                    raise ValueError(f"Clave de prototipo no permitida: {name}")
                for e in v.values():
                    verify(e)
            elif isinstance(v, list):
                for e in v:
                    verify(e)
        verify(value)
        data[name] = value
        ranges.append((start, end, "MOBILE_CADASTRE." + name))
    for start, end, replacement in sorted(ranges, reverse=True):
        game = game[:start] + replacement + game[end:]
    blob = json.dumps(data, ensure_ascii=False, separators=(",", ":"), allow_nan=False).encode("utf-8")
    return game, b64_bytes(gzip.compress(blob, compresslevel=9, mtime=0))


def build_offline(mobile, out, qa_expandido=False):
    game = configure_hud(compile_game(), 'mobile' if mobile else 'desktop')
    css = ordered('src/styles')
    static_blob = None
    if mobile:
        game, static_blob = pack_mobile_static(game)
        game = re.sub(r'(?m)^[ \t]+', '', game)
        game = re.sub(r'(?m)^//[^\r\n]*(?:\r?\n|$)', '', game)
        css = re.sub(r'(?m)^[ \t]+', '', css + read('src/styles/movil.css') + '\n')
        css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
        css = re.sub(r'\s*([{};])\s*', r'\1', css)
    page = base_page(mobile)
    page = replace_once(page, '/*BASE_STYLES*/', css)
    bootstrap = read('src/app/carga-local.js')
    ortho = ROOT / 'assets/ortofoto' / ('pnoa-mobile.jpg' if mobile else 'pnoa.jpg')
    values = {key: b64_bytes(gzip.compress(dataset_bytes(name), compresslevel=9, mtime=0))
              for key, name in DATASETS.items()}
    values.update(ORTHO=b64_bytes(ortho.read_bytes()), TRAFFIC_DATA=b64_bytes(gzip.compress((ROOT / 'data/traffic.json').read_bytes(), compresslevel=9, mtime=0)),
                  COMMERCE_DATA=b64_bytes(gzip.compress((ROOT / 'data/mapped_shops.json').read_bytes(), compresslevel=9, mtime=0)), GAME=game)
    boot = MARKER.sub(lambda m: values[m[1]].replace('</script', '<\\/script'), bootstrap)
    if mobile:
        # Parallel decode alongside the ordinary map datasets. No eval or
        # on-demand network work, and the web/desktop loader is unmodified.
        boot = replace_once(boot, "let D,RELIEF,", "let MOBILE_CADASTRE;\nlet D,RELIEF,")
        boot = replace_once(boot, "[D,RELIEF,CITYWIDE,URBAN_COVER,EXPANSION,ELEVATION,TRAFFIC,COMMERCE,URBAN_PLOTS]=await Promise.all([", "[D,RELIEF,CITYWIDE,URBAN_COVER,EXPANSION,ELEVATION,TRAFFIC,COMMERCE,URBAN_PLOTS,MOBILE_CADASTRE]=await Promise.all([")
        boot = replace_once(boot, "]);\n  D.oldBounds=", ',readCompressed("' + static_blob + '")]);\n  D.oldBounds=')
        renderer_z = b64_bytes(gzip.compress((ROOT / VENDOR).read_bytes(), compresslevel=9, mtime=0))
        bootstrap_renderer = (
            'async function loadMobileRenderer(){'
            'const raw=compressedBytes("' + renderer_z + '");'
            'const s=document.createElement("script");'
            's.textContent=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("gzip"))).text();'
            'document.head.appendChild(s); if(typeof THREE!=="object")throw new Error("No se pudo iniciar Three.js");'
            '}'
        )
        if not qa_expandido:
            # Preserve the exact game wrapper emitted by the prior inline build.
            # Classic scripts share global lexical bindings (D, ORTHO, etc.).
            game_wrapper = "const loadGame=()=>{\n" + game.replace('</script', '<\\/script') + "};"
            game_z = b64_bytes(gzip.compress(game_wrapper.encode('utf-8'), compresslevel=9, mtime=0))
            boot = replace_once(boot, game_wrapper, 'const RIVAS_GAME_GZIP="' + game_z + '";')
            bootstrap_game = (
                'async function loadMobileGame(){'
                'const raw=compressedBytes(RIVAS_GAME_GZIP);'
                'const s=document.createElement("script");'
                's.textContent=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("gzip"))).text();'
                'document.head.appendChild(s); if(typeof loadGame!=="function")throw new Error("No se pudo cargar el juego");'
                '}'
            )
            bootstrap_renderer += bootstrap_game
            boot = replace_once(boot, '/* mobile-renderer-boot */', 'await Promise.all([loadMobileRenderer(),loadMobileGame()]);')
        else:
            boot = replace_once(boot, '/* mobile-renderer-boot */', 'await loadMobileRenderer();')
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


def compile_web_game():
    game = configure_hud(compile_game(), 'web')
    game = replace_once(game, "orthoImg.src='data:image/jpeg;base64,'+ORTHO;", 'orthoImg.src=ORTHO;')
    return replace_once(read('src/app/carga-web.js'), '/*GAME*/', game)


def build_site(out):
    boot = compile_web_game()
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
        (out / f'datos/{name}.json').write_bytes(dataset_bytes(name))
    for name in ('pnoa.jpg', 'pnoa-mobile.jpg'):
        shutil.copyfile(ROOT / f'assets/ortofoto/{name}', out / f'media/{name}')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument('--movil', action='store_true', help='crear el HTML autónomo para móvil')
    modes.add_argument('--web', action='store_true', help='generar el sitio servido por GitHub Pages')
    parser.add_argument('--salida', type=Path, help='archivo HTML o carpeta del sitio')
    parser.add_argument('--qa-expandido', action='store_true', help='solo con --movil: código JS visible para pruebas anteriores')
    args = parser.parse_args()
    if args.qa_expandido and not args.movil:
        parser.error('--qa-expandido requiere --movil')
    if args.web:
        build_site(args.salida or ROOT / 'docs')
    else:
        build_offline(args.movil, args.salida or ROOT / ('Rivas_Sector01_v36_Movil.html' if args.movil else 'Rivas_Sector01_v36.html'), args.qa_expandido)


if __name__ == '__main__':
    main()
