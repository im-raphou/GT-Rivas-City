"""Lossless CAD3 dictionary order pilot: metadata and all path coordinates
stay identical; existing decoder unchanged (split stays 1000)."""
import re,base64,gzip,lzma,struct,json,math,sys
from pathlib import Path
src=Path(sys.argv[1]).read_text();raw=None
for m in re.finditer(r'[A-Za-z0-9+/=]{1000,}',src):
 try:b=base64.b64decode(m[0],validate=True)
 except:continue
 if b.startswith(b'\x1f\x8b'):
  a=gzip.decompress(b)
  if a.startswith(b'CAD3'):raw=a;break
assert raw
n=struct.unpack_from('<I',raw,4)[0];meta=raw[:8+n];pos=8+n
def u():
 global pos
 v=k=0
 while True:
  b=raw[pos];pos+=1;v|=(b&127)<<k;k+=7
  if b<128:return v
def s():
 a=u();return a//2 if a%2==0 else -(a+1)//2
count=u();split=u();assert split==1000 and u()==0
arrays=[]
for _ in range(2):
 x=0;q=[]
 for i in range(count):x+=s();q.append(x*split)
 arrays.append(q)
for d in range(2):
 for i in range(count):arrays[d][i]+=u()
pts=list(zip(*arrays));paths=[];ringstart=0
while pos<len(raw):
 n=u();assert 2<=n<1000000;ix=ringstart;path=[]
 for i in range(n):
  ix+=s();assert 0<=ix<count;path.append(pts[ix])
  if i==0:ringstart=ix
 paths.append(path)
assert pos==len(raw)
def enc(order):
 a=bytearray(meta);ids={p:i for i,p in enumerate(order)}
 def put(n):
  while n>=128:a.append((n&127)|128);n>>=7
  a.append(n)
 def sig(n):put(2*n if n>=0 else -2*n-1)
 put(count);put(1000);put(0)
 for d in range(2):
  last=0
  for p in order:
   q=p[d]//split;sig(q-last);last=q
 for d in range(2):
  for p in order:put(p[d]%split)
 ringstart=0
 for q in paths:
  put(len(q));prev=ringstart
  for j,p in enumerate(q):
   i=ids[p];sig(i-prev);prev=i
   if j==0:ringstart=i
 return bytes(a)
assert enc(pts)==raw
def measure(a):
 d=4194304
 z=lzma.compress(a,format=lzma.FORMAT_ALONE,filters=[{'id':lzma.FILTER_LZMA1,'preset':9|lzma.PRESET_EXTREME,'dict_size':d}])
 assert lzma.decompress(z,format=lzma.FORMAT_ALONE)==a
 return len(z)
rows=[]
for t in [3200000,800000,1600000,6400000,12800000,25600000]:
 for swap in [False,True]:
  # original CAD3 has x/z bins, z/x inside. Its inverse is z/x bins x/z inside.
  order=sorted(pts,key=(lambda p:(p[1]//t,p[0]//t,p[0],p[1]))if swap else(lambda p:(p[0]//t,p[1]//t,p[1],p[0])))
  a=enc(order);r={'tile':t,'swap':swap,'raw':len(a),'lzma':measure(a)};rows.append(r);print(r,flush=True)
  Path(sys.argv[2]).write_text(json.dumps(rows,indent=2))
