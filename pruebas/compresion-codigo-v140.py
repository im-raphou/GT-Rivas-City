"""Verify game bytes and page invariants without running a browser."""
import base64,gzip,re,sys,json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root))
import build_html as b
before=Path(sys.argv[1])
expanded=Path(sys.argv[2]).read_text()
mobile=(root/'Rivas_Sector01_v36_Movil.html').read_text()
blob,=re.findall(r'const RIVAS_GAME_GZIP="([A-Za-z0-9+/=]+)";',mobile)
js=gzip.decompress(base64.b64decode(blob)).decode()
assert expanded.count(js)==1
assert js.startswith('const loadGame=()=>{\n') and js.endswith('};')
assert js not in mobile
def norm(p):
    return p.read_bytes().replace(b'Prototipo 0.140',b'Prototipo 0.139').replace(b'GT RIVAS CITY / 0.140',b'GT RIVAS CITY / 0.139')
for f in ['Rivas_Sector01_v36.html','docs/assets/juego.js','docs/index.html','docs/movil.html']:
    assert norm(root/f)==norm(before/f),f
prior=(before/'Rivas_Sector01_v36_Movil.html').stat().st_size
size=(root/'Rivas_Sector01_v36_Movil.html').stat().st_size
assert expanded.replace('0.140','0.139')== (before/'Rivas_Sector01_v36_Movil.html').read_text(), 'expanded/mobile baseline changed'
assert size<5*1024*1024 and prior-size>200000
print(json.dumps(dict(codeBytes=len(js.encode()),codeBase64=len(blob),before=prior,after=size,savings=prior-size,headroom=5*1024*1024-size,exactExpanded=True,desktopWebUnchanged=True)))
