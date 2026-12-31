"""Measure dictionary-limited LZMA1 parameter options against actual source streams."""
import sys,re,base64,gzip,lzma,math,json,time
from pathlib import Path
src=Path(sys.argv[1]).read_text()
raws=[]
for m in re.finditer(r'[A-Za-z0-9+/=]{1000,}',src):
 try:b=base64.b64decode(m[0],validate=True)
 except ValueError:continue
 if b.startswith(b'\x1f\x8b'):raws.append(gzip.decompress(b))
assert len(raws)==12
configs=[(3,0,2),(4,0,2),(2,0,2),(1,0,2),(3,0,0),(3,0,1),(3,0,3),(3,0,4),(2,1,2),(2,2,2),(0,4,2),(0,2,2),(1,2,2),(2,0,0),(0,0,2)]
result=[]
for i in [11,10,2,1,6]:
 raw=raws[i];d=min(4194304,max(65536,2**math.ceil(math.log2(len(raw)))))
 rows=[];start=time.time()
 for lc,lp,pb in configs:
  z=lzma.compress(raw,format=lzma.FORMAT_ALONE,filters=[{'id':lzma.FILTER_LZMA1,'preset':9|lzma.PRESET_EXTREME,'dict_size':d,'lc':lc,'lp':lp,'pb':pb}])
  assert lzma.decompress(z,format=lzma.FORMAT_ALONE)==raw
  rows.append([lc,lp,pb,len(z),z[0]])
  print(i,rows[-1],flush=True)
 result.append({'stream':i,'raw':len(raw),'base':rows[0],'best':min(rows,key=lambda a:a[3]),'rows':rows,'elapsed':time.time()-start})
 Path(sys.argv[2]).write_text(json.dumps(result,indent=2))
