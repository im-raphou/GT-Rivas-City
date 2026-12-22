"""Exact static payload round-trip and build invariants. Standard Python."""
import base64,gzip,json,re,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
import build_html as builder
base=Path(sys.argv[1]) if len(sys.argv)>1 else None
game=builder.configure_hud(builder.compile_game(),'mobile')
packed,blob=builder.pack_mobile_static(game)
restored=json.loads(gzip.decompress(base64.b64decode(blob)))
decoder=json.JSONDecoder()
orig=0
for key in builder.MOBILE_STATIC:
    pattern=rf"(?m)^[ \t]*const[ \t]+{re.escape(key)}[ \t]*=[ \t]*(?=[\[{{])"
    matches=list(re.finditer(pattern,game))
    assert len(matches)==1,key
    value,n=decoder.raw_decode(game[matches[0].end():])
    orig+=n
    assert json.dumps(value,ensure_ascii=False,separators=(',',':'),allow_nan=False)==json.dumps(restored[key],ensure_ascii=False,separators=(',',':'),allow_nan=False),key
    assert f'const {key}=MOBILE_CADASTRE.{key};' in packed
assert list(restored)==list(builder.MOBILE_STATIC)
mobile=(ROOT/'Rivas_Sector01_v36_Movil.html').read_text()
assert mobile.count(blob)==1 and "readCompressed(\""+blob+"\")" in mobile
size=(ROOT/'Rivas_Sector01_v36_Movil.html').stat().st_size
assert size<5*1024*1024
result={'tables':len(restored),'literalChars':orig,'compressedBase64Chars':len(blob),'mobileBytes':size,'headroom':5*1024*1024-size}
if base:
    def norm(p):return p.read_text().replace('Prototipo 0.135','Prototipo 0.134').replace('GT RIVAS CITY / 0.135','GT RIVAS CITY / 0.134')
    for f in ['Rivas_Sector01_v36.html','docs/assets/juego.js','docs/index.html','docs/movil.html']:
        assert norm(ROOT/f)==norm(base/f),f
    prior=(base/'Rivas_Sector01_v36_Movil.html').stat().st_size
    result.update(priorBytes=prior,saved=prior-size,unchangedDesktopWeb=True)
    assert prior-size>60000
print(json.dumps(result,ensure_ascii=False))
