"""Lossless parcel table permutations, PLT3 layout unchanged. Only vertex
dictionary order varies, polygon and edge order preserved exactly."""
import json,sys,math,lzma,time
from pathlib import Path
src=json.load(open(sys.argv[1]));q=lambda p:tuple(round(x*1000)for x in p)
pts={q(p)for plot in src['plots']for ring in plot for p in ring};pts.update(q(p)for _,x,z,u,v in src['edges']for p in [(x,z),(u,v)])
# Quantized original references cached, order preserved.
plots=[[[q(p)for p in ring]for ring in plot]for plot in src['plots']]
edges=[(t,q([x,z]),q([u,v]))for t,x,z,u,v in src['edges']]
def encode(order,split=False,start_delta=False):
 ids={p:i for i,p in enumerate(order)};a=bytearray(b'PLT3'if not(split or start_delta)else b'PLT4')
 def varint(n):
  while n>=128:a.append((n&127)|128);n>>=7
  a.append(n)
 def signed(n):varint(2*n if n>=0 else -2*n-1)
 varint(len(order))
 if split:
  # split exact coordinates into axis-wise deltas and low millimetre residuals
  for axis in (0,1):
   last=0
   for p in order:
    value=p[axis]//split;signed(value-last);last=value
  if split>1:
   for axis in (0,1):
    for p in order:varint(p[axis]%split)
 else:
  x0=z0=0
  for x,z in order:signed(x-x0);signed(z-z0);x0,z0=x,z
 varint(len(plots));rstart=0
 for plot in plots:
  varint(len(plot))
  for ring in plot:
   varint(len(ring));prev=rstart if start_delta else 0
   for i,p in enumerate(ring):
    n=ids[p];signed(n-prev);prev=n
    if i==0:rstart=n
 varint(len(edges));prior=0
 for t,aa,bb in edges:
  x,y=ids[aa],ids[bb];signed(x-prior);v=y-x;varint(2*(2*v if v>=0 else -2*v-1)+t);prior=x
 return bytes(a)
def measure(raw):
 d=min(4194304,max(65536,2**math.ceil(math.log2(len(raw)))))
 return len(lzma.compress(raw,format=lzma.FORMAT_ALONE,filters=[{'id':lzma.FILTER_LZMA1,'preset':9|lzma.PRESET_EXTREME,'dict_size':d}]))

orders={}
def seq(rings,edges):
 seen=set();order=[]
 def add(p):
  if p not in seen:seen.add(p);order.append(p)
 for r in rings:
  for p in r:add(p)
 for _,a,b in edges:add(a);add(b)
 assert len(order)==len(pts);return order
allrings=[r for p in plots for r in p]
orders['first-use']=seq(allrings,edges)
orders['ordered-ring-x']=seq(sorted(allrings,key=lambda r:(min(x for x,z in r)//16000,min(z for x,z in r)//16000, r[0])),edges)
orders['ordered-ring-z']=seq(sorted(allrings,key=lambda r:(min(z for x,z in r)//16000,min(x for x,z in r)//16000,r[0])),edges)
# Alternative preserves plot traversal but starts each ring at a canonical corner in dictionary only.
rotated=[]
for r in allrings:
 i=min(range(len(r)),key=lambda i:(r[i][1],r[i][0]));rotated.append(r[i:]+r[:i])
orders['canonical-ring']=seq(rotated,edges)
result=[]
for name,order in orders.items():
 for delta in [False,True]:
  a=encode(order,False,delta);r={'order':name,'raw':len(a),'lzma':measure(a),'delta_start':delta};result.append(r);print(r,flush=True)
  Path(sys.argv[2]).write_text(json.dumps(result,indent=2))
