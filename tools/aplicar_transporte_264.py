"""Apply measured reversible first-use dictionary & ring start delta PLT4,
plus optional best of LZMA1 presets 93 and 2, only in a copied source tree.
Requires full actual decoder/geometry/playability QA before release."""
import sys
from pathlib import Path
src=Path(sys.argv[1])
p=src/'build_html.py';s=p.read_text()
a="pts = sorted(pts, key=lambda p: (p[0]//8000, p[1]//8000, p))"
b="""if raw_mobile:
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
        pts = sorted(pts, key=lambda p: (p[0]//8000, p[1]//8000, p))"""
assert s.count(a)==1;s=s.replace(a,b)
a="""    varint(len(source['plots']))
    for plot in source['plots']:
        varint(len(plot))
        for ring in plot:
            varint(len(ring))
            j = 0
            for point in ring:
                n = ids[quantize(point)]
                signed(n-j); j = n"""
b="""    varint(len(source['plots']))
    ringStart = 0
    for plot in source['plots']:
        varint(len(plot))
        for ring in plot:
            varint(len(ring))
            j = ringStart if raw_mobile else 0
            for k, point in enumerate(ring):
                n = ids[quantize(point)]
                signed(n-j); j = n
                if k == 0: ringStart = n"""
assert s.count(a)==1;s=s.replace(a,b)
assert s.count("return b'PLT3'+data")==1;s=s.replace("return b'PLT3'+data","return b'PLT4'+data").replace('# PLT3 removes nested Base64 and delta-encodes edge starts.','# PLT4 keeps the PLT3 edge deltas and predicts ring starts.')
p.write_text(s)
p=src/'src/app/carga-parcelas-movil.js';s=p.read_text()
a="raw[3]!==51)";b="(raw[3]!==51&&raw[3]!==52))";assert s.count(a)==1;s=s.replace(a,b);a="return {version:3,coordinates:raw.subarray(4)};";assert s.count(a)==1;s=s.replace(a,"return {version:raw[3]-48,coordinates:raw.subarray(4)};");p.write_text(s)
p=src/'src/places/parcelas_almendros.js';s=p.read_text()
assert s.count("if(version!==2&&version!==3)")==1;s=s.replace("if(version!==2&&version!==3)","if(version!==2&&version!==3&&version!==4)")
assert s.count("if(version===3&&!(coordinates instanceof Uint8Array))")==1;s=s.replace("if(version===3&&!(coordinates instanceof Uint8Array))","if(version>=3&&!(coordinates instanceof Uint8Array))")
assert s.count("const bytes=version===3?coordinates:")==1;s=s.replace("const bytes=version===3?coordinates:","const bytes=version>=3?coordinates:")
a=""" const plots=[];
 for(let i=0,N=n();i<N;i++){
  const rings=[];
  for(let j=0,M=n();j<M;j++){
   const ring=[];let at=0;
   for(let k=0,P=n();k<P;k++){at+=s();ring.push(pt(at));}rings.push(ring);"""
b=""" const plots=[];let ringStart=0;
 for(let i=0,N=n();i<N;i++){
  const rings=[];
  for(let j=0,M=n();j<M;j++){
   const ring=[];let at=version===4?ringStart:0;
   for(let k=0,P=n();k<P;k++){at+=s();ring.push(pt(at));if(k===0)ringStart=at;}rings.push(ring);"""
assert s.count(a)==1;s=s.replace(a,b)
assert s.count("if(version===3){")==1;s=s.replace("if(version===3){","if(version>=3){")
p.write_text(s)
# Separate file: leave previous codec script intact for reproducibility.
p=src/'tools/transport91lz_239.py';s=p.read_text()
assert s.count('raw[8]!==93')==1;s=s.replace('raw[8]!==93','(raw[8]!==93&&raw[8]!==2)')
a=""" z=lzma.compress(raw,format=lzma.FORMAT_ALONE,filters=[{'id':lzma.FILTER_LZMA1,'preset':9|lzma.PRESET_EXTREME,'dict_size':d}])
 assert z[0]==93 and int.from_bytes(z[1:5],'little')<=4194304"""
b=""" candidates=[lzma.compress(raw,format=lzma.FORMAT_ALONE,filters=[{'id':lzma.FILTER_LZMA1,'preset':9|lzma.PRESET_EXTREME,'dict_size':d,**params}]) for params in ({},{'lc':2,'lp':0,'pb':0})]
 z=min(candidates,key=len)
 assert z[0] in (93,2) and int.from_bytes(z[1:5],'little')<=4194304"""
assert s.count(a)==1;s=s.replace(a,b)
s=s.replace("'sha256':hashlib.sha256(raw).hexdigest()","'lzmaProperty':l[8],'sha256':hashlib.sha256(raw).hexdigest()")
(src/'tools/transport91lz_264.py').write_text(s)
print('PLT4 reversible ring/edge order, mobile only, LZMA property pilot 93/2')
