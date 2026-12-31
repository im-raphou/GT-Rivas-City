"""Optional release-only DEFLATE optimization. No decoded bytes are altered.
Use system Python with zopfli installed; the normal builder needs only stdlib.
"""
import base64,gzip,re,sys,json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import zopfli.gzip

p=Path(sys.argv[1] if len(sys.argv)>1 else 'Rivas_Sector01_v36_Movil.html')
s=p.read_text();matches=[]
for m in re.finditer(r'([A-Za-z0-9+/=]{1000,})',s):
    try:b=base64.b64decode(m[0],validate=True)
    except ValueError:continue
    if not b.startswith(b'\x1f\x8b'):continue
    matches.append((m.start(),m.end(),b,gzip.decompress(b)))
def compact(row):
    i,j,b,raw=row
    z=zopfli.gzip.compress(raw,numiterations=3)
    if len(z)>=len(b):z=b
    assert gzip.decompress(z)==raw
    return i,j,base64.b64encode(z).decode(),len(b),len(z)
with ThreadPoolExecutor(max_workers=2) as pool:
    outputs=list(pool.map(compact,matches))
out=s
for i,j,b,_,_ in reversed(outputs):out=out[:i]+b+out[j:]
assert len(out)<=len(s)
p.write_text(out)
print(json.dumps(dict(before=len(s.encode()),after=len(out.encode()),saved=len(s.encode())-len(out.encode()),streams=len(outputs),gzipSavings=sum(b-a for _,_,_,b,a in outputs),exactDecoded=True)))
