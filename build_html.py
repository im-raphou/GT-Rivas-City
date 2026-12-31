"""Build the standalone HTML or the split static site. Only Python's standard library is needed."""
import argparse
import base64
import functools
import gzip
import json
from pathlib import Path
import re
import shutil
import struct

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


def encode_plot_data(raw_mobile=False):
    """Exact millimetre geometry, shared vertices and delta/varint encoding."""
    source = json.loads(read('data/urban_plots.json'))
    quantize = lambda p: tuple(round(x * 1000) for x in p)
    pts = {quantize(p) for plot in source['plots'] for ring in plot for p in ring}
    pts.update(quantize(p) for _, x, z, u, v in source['edges'] for p in [(x, z), (u, v)])
    # Spatial bins keep consecutive differences short, without changing layout order.
    if raw_mobile:
        # First use in original ring/edge traversal order, not a change to any
        # ring or edge. PLT4 also predicts the first index from the last ring.
        order = {}
        for plot in source['plots']:
            for ring in plot:
                for point in ring:
                    order.setdefault(quantize(point), None)
        for _, x, z, u, v in source['edges']:
            order.setdefault(quantize((x,z)), None)
            order.setdefault(quantize((u,v)), None)
        assert set(order) == pts
        pts = list(order)
    else:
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
    ringStart = 0
    for plot in source['plots']:
        varint(len(plot))
        for ring in plot:
            varint(len(ring))
            j = ringStart if raw_mobile else 0
            for k, point in enumerate(ring):
                n = ids[quantize(point)]
                signed(n-j); j = n
                if k == 0: ringStart = n
    varint(len(source['edges']))
    prior=0
    for shared, x, z, u, v in source['edges']:
        a,b = ids[quantize((x,z))], ids[quantize((u,v))]
        if raw_mobile:
            signed(a-prior)
            delta=b-a
            varint(2*(2*delta if delta>=0 else -2*delta-1)+shared)
            prior=a
        else:
            varint(2*a+shared); signed(b-a)
    if raw_mobile:
        # PLT4 keeps the PLT3 edge deltas and predicts ring starts.
        return b'PLT4'+data
    return json.dumps({'version':2,'coordinates':b64_bytes(data)},separators=(',',':')).encode()


def encode_relief_mobile():
    """Exact centimetre samples: planar predictor, zigzag, varint. RLF1."""
    relief = json.loads(read('data/relief.json'))
    data = relief['data']
    w, h = relief['cols'], relief['rows']
    if type(w) is not int or type(h) is not int or not (0 < w*h <= 8_000_000 and w > 0 and h > 0) or len(data) != w*h:
        raise ValueError('Dimensiones de relieve inválidas')
    if not all(type(v) is int and -2**31 <= v < 2**31 for v in data):
        raise ValueError('RLF1 requiere muestras enteras sin redondeo')
    relief['data'] = None
    meta = json.dumps(relief, ensure_ascii=False, separators=(',', ':'), allow_nan=False).encode('utf-8')
    packed = bytearray(b'RLF1' + struct.pack('<I', len(meta)) + meta)
    for i, v in enumerate(data):
        left, up = i % w != 0, i >= w
        prediction = (data[i-1] if left else 0) + (data[i-w] if up else 0) - (data[i-w-1] if left and up else 0)
        residual = v - prediction
        n = 2*residual if residual >= 0 else -2*residual-1
        if n >= 2**35:
            raise ValueError('Residual RLF1 fuera de rango')
        while n >= 128:
            packed.append((n & 127) | 128)
            n >>= 7
        packed.append(n)
    return bytes(packed)


def encode_geometry_mobile(name):
    """GEO1: delta-varints for exact centimetre path coordinates, JSON metadata."""
    source = json.loads(read(f'data/{name}.json'))
    paths = []
    for key in ('b', 'r', 'p'):
        rows = source[key]
        for j, row in enumerate(rows):
            if key == 'p':
                pts = row
                rows[j] = None
            else:
                pts = row[0]
                row[0] = None
            paths.append(pts)
    meta = json.dumps(source, ensure_ascii=False, separators=(',', ':'), allow_nan=False).encode('utf-8')
    data = bytearray(b'GEO1' + struct.pack('<I', len(meta)) + meta)
    def varint(n):
        if not 0 <= n < 2**35:
            raise ValueError('GEO1 varint fuera de rango')
        while n >= 128:
            data.append((n & 127) | 128)
            n >>= 7
        data.append(n)
    def signed(n):
        varint(2*n if n >= 0 else -2*n-1)
    x0 = z0 = 0
    for pts in paths:
        varint(len(pts))
        for a,b in pts:
            x,z = round(a*100), round(b*100)
            if x/100 != a or z/100 != b or not (-2**31 <= x < 2**31 and -2**31 <= z < 2**31):
                raise ValueError('GEO1 requiere coordenadas exactas en centímetros')
            signed(x-x0); signed(z-z0)
            x0,z0=x,z
    return bytes(data)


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
    saved_index = ROOT / 'data/district_walkers_road_index.json'
    if saved_index.is_file():
        near = json.loads(saved_index.read_text(encoding='utf-8'))
        if len(near) != len(sources) or any(not isinstance(i, int) or not 0 <= i < len(roads) for row in near for i in row):
            raise ValueError('Índice de rutas peatonales incompatible')
        return sources, near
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
    "olivarPartijaData", "roofPalette221Data", "lidarMass233Data", "lidarGable234Data", "lidarMono237Data", "lidarTerrain235Data", "lidarTerrain236Data", "lidarTerrain238Data", "lidarTerrain241Data", "almendrosBodies", "lowTierFit", "puebloCasasData", "lunaCorridorData",
    "pareadosSurData", "higueraCorridorData", "levanteRoofFamilies",
    "casasRomanasSurvey", "metroSurfaceData", "lunaHoles", "zarzuelaThirdStoreys",
    "enebroRidgeFit", "coreRidge204Data", "modernRoof205Data", "puebloMetroData", "gavilanesRoofFamilies",
    "analyzedLowFloors", "gavilanesTierFit", "covibarEntornoData", "covibarParkingData", "covibarNorthData", "covibarNorthStreetData", "covibarComplexData", "covibarComplexGroundData", "partijaGroundData", "clarinGroundData", "clarinPaintBaked", "residentialTierData", "residentialSouthData", "residentialEastData", "westCoreFit", "coreEdgeFit", "westHipData", "westBodyTone", "westSlateTone", "residentialDuplicateData", "courtyardSurveyData", "westGreenData", "cycleNet198Data",
    "soil300Data", "roofTier341Core", "sureste226Data", "dgcMissing244", "dgcMissing246", "dgcMissing248", "santaMartaData", "choperaCourtData", "hedges270Data", "parques274Data", "parking290Data", "parkingPaint291Data", "sidewalk295Data", "solar297Data", "diamonds307Data", "courts310Data", "path326Mask", "camino328Data", "aurelio334Data", "roofTier342Core", "roofTier343Core", "roofTier344Core", "roofTier346Core", "central344Data", "courtyard343Data",
)

# CAD1 preserves all surveyed vertical building registries. Quantization
# is exact (the survey stored five decimal places); points are reused only
# in transport, then cloned when reconstructed by the browser.
CADASTRE_REGISTRIES = ("covibarNorthData", "covibarComplexData",
    "residentialTierData", "residentialSouthData", "residentialEastData",
    "westCoreFit", "coreEdgeFit", "courtyardSurveyData")

def js_keys(obj):
    numeric = sorted((k for k in obj if k.isascii() and k.isdigit()
        and str(int(k)) == k and int(k) < 2**32-1), key=int)
    seen = set(numeric)
    return numeric + [k for k in obj if k not in seen]

def encode_cadastre_mobile(source):
    paths = []
    for name in CADASTRE_REGISTRIES:
        for i in js_keys(source[name]):
            for part in source[name][i]["parts"]:
                if name in ("westCoreFit","coreEdgeFit"):
                    paths.append(part[1])
                    part[1] = None
                else:
                    for k, ring in enumerate(part[1]):
                        paths.append(ring)
                        part[1][k] = None
    def point(p):
        a,b = p
        x,z = round(a*100000), round(b*100000)
        if x/100000 != a or z/100000 != b or not (-2**31 <= x < 2**31 and -2**31 <= z < 2**31):
            raise ValueError("CAD1 requiere coordenadas exactas a cinco decimales")
        return x,z
    # CAD2: preserve every finite five-decimal pair sequence, including
    # the landscaping and street-survey modules that were formerly JSON.
    blobs = []
    def extract(obj):
        # CAD4: transport canonical base64 strings as their exact raw bytes.
        # Only long strings are eligible; hydrate to the same original string.
        if isinstance(obj, str) and len(obj) >= 1000 and re.fullmatch(r"[A-Za-z0-9+/=]+", obj):
            try:
                raw = base64.b64decode(obj, validate=True)
            except ValueError:
                pass
            else:
                if base64.b64encode(raw).decode("ascii") == obj:
                    if not raw or len(raw)>1048576 or len(blobs)>=256:
                        raise ValueError("Bloque CAD4 fuera de rango")
                    marker = ["~CAD4_B64~", len(blobs)]
                    blobs.append(raw)
                    return marker
        if isinstance(obj, list):
            if obj and obj[0] == "~CAD4_B64~":
                raise ValueError("Marcador CAD4 reservado")
            if obj == ["~CAD2_PATH~"]:
                raise ValueError("Marcador CAD2 reservado")
            if len(obj) >= 2 and all(isinstance(p,list) and len(p)==2 and
                    all(type(x) in (int,float) and abs(x)<21474 for x in p)
                    for p in obj):
                try:
                    for p in obj: point(p)
                except ValueError:
                    pass
                else:
                    paths.append(obj)
                    return ["~CAD2_PATH~"]
            return [extract(v) for v in obj]
        if isinstance(obj,dict):
            return {k:extract(obj[k]) for k in js_keys(obj)}
        return obj
    # Existing vertical registries have just had their ring slots removed.
    # Traversal follows JavaScript numeric-key order for exact reconstruction.
    source = extract(source)
    pts = sorted({point(p) for q in paths for p in q},key=lambda p:(p[0]//3200000,p[1]//3200000,p[1],p[0]))
    ids = {p:i for i,p in enumerate(pts)}
    meta = json.dumps(source, ensure_ascii=False, separators=(",", ":"), allow_nan=False).encode("utf-8")
    data = bytearray(b"CAD4" + struct.pack("<I", len(meta)) + meta)
    def varint(n):
        if not 0 <= n < 2**35:
            raise ValueError("CAD1 varint fuera de rango")
        while n >= 128:
            data.append((n & 127) | 128)
            n >>= 7
        data.append(n)
    def signed(n):
        varint(2*n if n >= 0 else -2*n-1)
    if sum(map(len,blobs)) > 2097152:
        raise ValueError("Bloques CAD4 demasiado grandes")
    varint(len(blobs))
    for raw in blobs:
        varint(len(raw))
        data.extend(raw)
    varint(len(pts))
    # CAD3: exact integer quotient and nonnegative remainder streams.
    # Many source points have centimetre precision; separate residuals
    # preserve the mixed precision without scattering zero low digits.
    split=1000
    varint(split); varint(0)
    for axis in (0,1):
        previous=0
        for p in pts:
            value=p[axis]//split
            signed(value-previous);previous=value
    for axis in (0,1):
        for p in pts:
            varint(p[axis]%split)
    ringStart=0
    for q in paths:
        varint(len(q)); previous=ringStart
        for k,p in enumerate(q):
            ix=ids[point(p)];signed(ix-previous);previous=ix
            if k==0: ringStart=ix
    return bytes(data)

def pack_mobile_static(game, host_stream=False):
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
    if host_stream:
        # Hosted streaming has already exported the exact exterior meshes. The
        # runtime never enters the tier polygon renderer for these non-courtyard
        # records. Keep classification, count and every other field unchanged.
        full = data["courtyardSurveyData"]
        rows = parts = points = 0
        for name in CADASTRE_REGISTRIES[:5]:
            for id, entry in data[name].items():
                if id in full or not entry["parts"]: continue
                entry["hostStreamParts366"] = True
                rows += 1
                for part in entry["parts"]:
                    parts += 1
                    points += sum(map(len, part[1]))
                    part[1] = []
        data["hostStreamMeta366"] = True
        print(f"Host stream metadata: {rows} records, {parts} parts, {points} omitted render-only ring vertices")
    blob = encode_cadastre_mobile(data)
    return game, b64_bytes(gzip.compress(blob, compresslevel=9, mtime=0))


def build_offline(mobile, out, qa_expandido=False, host_stream=False):
    game = configure_hud(compile_game(), 'mobile' if mobile else 'desktop')
    css = ordered('src/styles')
    static_blob = None
    if mobile:
        game, static_blob = pack_mobile_static(game, host_stream)
        if host_stream:
            cached_sidewalk = (ROOT / 'data/sidewalk389.json').read_text(encoding='utf-8')
            game = replace_once(game, '/* sidewalk389 cache */null', cached_sidewalk)
        game = re.sub(r'(?m)^[ \t]+', '', game)
        game = re.sub(r'(?m)^//[^\r\n]*(?:\r?\n|$)', '', game)
        css = re.sub(r'(?m)^[ \t]+', '', css + read('src/styles/movil.css') + '\n')
        css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
        css = re.sub(r'\s*([{};])\s*', r'\1', css)
    page = base_page(mobile)
    if mobile:
        page = replace_once(page, '<html lang="es">', '<html lang="es" data-edicion="movil">')
    page = replace_once(page, '/*BASE_STYLES*/', css)
    bootstrap = read('src/app/carga-local.js')
    ortho = ROOT / 'assets/ortofoto' / ('pnoa-mobile.jpg' if mobile else 'pnoa.jpg')
    if mobile:
        bootstrap = replace_once(bootstrap, 'readCompressed("/*RELIEF*/")', 'readCompressedRelief("/*RELIEF*/")')
        bootstrap = replace_once(bootstrap, 'readCompressed("/*URBAN_PLOTS_DATA*/")', 'readCompressedPlots("/*URBAN_PLOTS_DATA*/")')
        bootstrap = replace_once(bootstrap, 'readCompressed("/*DATA*/")' , 'readCompressedGeometry("/*DATA*/")')
        bootstrap = replace_once(bootstrap, 'readCompressed("/*EXPANSION_DATA*/")', 'readCompressedGeometry("/*EXPANSION_DATA*/")')
    values = {key: b64_bytes(gzip.compress(encode_relief_mobile() if mobile and name == 'relief' else encode_geometry_mobile(name) if mobile and name in ('sector','expansion') else encode_plot_data(raw_mobile=True) if mobile and name == "urban_plots" else dataset_bytes(name), compresslevel=9, mtime=0))
              for key, name in DATASETS.items()}
    values.update(ORTHO=b64_bytes(ortho.read_bytes()), TRAFFIC_DATA=b64_bytes(gzip.compress((ROOT / 'data/traffic.json').read_bytes(), compresslevel=9, mtime=0)),
                  COMMERCE_DATA=b64_bytes(gzip.compress((ROOT / 'data/mapped_shops.json').read_bytes(), compresslevel=9, mtime=0)), GAME=game)
    boot = MARKER.sub(lambda m: values[m[1]].replace('</script', '<\\/script'), bootstrap)
    if mobile:
        # Parallel decode alongside the ordinary map datasets. No eval or
        # on-demand network work, and the web/desktop loader is unmodified.
        boot = replace_once(boot, "let D,RELIEF,", "let MOBILE_CADASTRE;\nlet D,RELIEF,")
        boot = replace_once(boot, "[D,RELIEF,CITYWIDE,URBAN_COVER,EXPANSION,ELEVATION,TRAFFIC,COMMERCE,URBAN_PLOTS]=await Promise.all([", "[D,RELIEF,CITYWIDE,URBAN_COVER,EXPANSION,ELEVATION,TRAFFIC,COMMERCE,URBAN_PLOTS,MOBILE_CADASTRE]=await Promise.all([")
        boot = replace_once(boot, "]);\n  D.oldBounds=", ',readCompressedCadastre("' + static_blob + '")]);\n  D.oldBounds=')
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
        scripts = f'<script>{read("src/app/carga-relieve-movil.js")}{read("src/app/carga-geometria-movil.js")}{read("src/app/carga-cadastre-movil.js")}{read("src/app/carga-parcelas-movil.js")}{bootstrap_renderer}{boot}</script>'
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
    parser.add_argument("--host-stream", action="store_true", help="solo artefacto con manifiesto de geometría en hosting")
    args = parser.parse_args()
    if args.host_stream and (not args.movil or args.qa_expandido):
        parser.error("--host-stream requiere --movil sin --qa-expandido")
    if args.qa_expandido and not args.movil:
        parser.error('--qa-expandido requiere --movil')
    if args.web:
        build_site(args.salida or ROOT / 'docs')
    else:
        build_offline(args.movil, args.salida or ROOT / ('Rivas_Sector01_v36_Movil.html' if args.movil else 'Rivas_Sector01_v36.html'), args.qa_expandido, args.host_stream)


if __name__ == '__main__':
    main()
