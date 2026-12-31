"""Lossless build cache: reuse previous compacted gzip on byte-identical raw streams."""
import base64,gzip,re,sys,json
from pathlib import Path
import zopfli.gzip
p=Path(sys.argv[1]);s=p.read_text();old=Path(sys.argv[2]).read_text()
def streams(s):
 out=[]
 for m in re.finditer(r'[A-Za-z0-9+/=]{1000,}',s):
  try:b=base64.b64decode(m[0],validate=True)
  except ValueError:continue
  if b.startswith(b'\x1f\x8b'):out.append((m.start(),m.end(),b,gzip.decompress(b)))
 return out
now=streams(s);prev=streams(old);assert len(now)==len(prev)==12
changed=[];ranges=[]
for k,((i,j,b,raw),(_,_,prevb,prevraw))in enumerate(zip(now,prev)):
 if raw==prevraw:z=prevb
 else:
  z=zopfli.gzip.compress(raw,numiterations=3);changed.append(k)
  if len(z)>len(b):z=b
 assert gzip.decompress(z)==raw
 ranges.append((i,j,base64.b64encode(z).decode()))
out=s
for i,j,z in reversed(ranges):out=out[:i]+z+out[j:]
p.write_text(out)
print(json.dumps({'unchangedGzip':12-len(changed),'changedStreams':changed,'before':len(s.encode()),'after':len(out.encode()),'rawExact':True}))
