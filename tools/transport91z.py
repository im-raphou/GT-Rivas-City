"""Optional hybrid release transport. Input: normal mobile Base64 gzip HTML
(pre91, optionally compacted with Zopfli). No server/browser network. Each
stream retains the smaller of its input gzip and stock Zstandard frame.
The decompressed bytes, geometry and script text are unchanged.
"""
import base64,gzip,re,sys,json,subprocess,hashlib
from pathlib import Path
from transport91 import encode,decode,JS,MARKER,HOOK,PREFIX
ROOT=Path(__file__).resolve().parents[1]
# Only compile-time known gzip streams are transformed. Zstd input must
# contain one bounded single-segment, dictionary-free, checksummed frame.
ZSTD=b'\x28\xb5\x2f\xfd'
INFLATE='''async function mobileInflateStream(raw){
 if(raw.length>=9&&raw[0]===40&&raw[1]===181&&raw[2]===47&&raw[3]===253){
  const flags=raw[4],f=flags>>>6;
  if((flags&63)!==36||f===3)throw new Error('Zstandard: cabecera incompatible');
  const n=1<<f,v=new DataView(raw.buffer,raw.byteOffset,raw.byteLength);
  if(raw.length<5+n+7)throw new Error('Zstandard: trama incompleta');
  const size=f===0?v.getUint8(5):f===1?v.getUint16(5,true)+256:v.getUint32(5,true);
  if(size<1||size>16*1024*1024)throw new Error('Zstandard: tamaño incompatible');
  const decoded=fzstd.decompress(raw);
  if(decoded.length!==size)throw new Error('Zstandard: longitud incorrecta');
  return new Blob([decoded]).stream();
 }
 if(raw[0]!==31||raw[1]!==139)throw new Error('Compresión incompatible');
 return new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'));
}
'''
def pack(s):
 assert s.count(MARKER)==1 and PREFIX not in s and 'mobileInflateStream' not in s
 vendor=(ROOT/'vendor/fzstd/fzstd.min.js').read_text()
 license=(ROOT/'vendor/fzstd/LICENSE.txt').read_text()
 assert '</script' not in vendor.lower() and '*/' not in license
 matches=[];stats=[]
 for m in re.finditer(r'[A-Za-z0-9+/=]{1000,}',s):
  try:b=base64.b64decode(m[0],validate=True)
  except ValueError:continue
  if not b.startswith(b'\x1f\x8b'):continue
  raw=gzip.decompress(b)
  z=subprocess.run(['zstd','-q','-19',f'--stream-size={len(raw)}','-c'],input=raw,stdout=subprocess.PIPE,check=True).stdout
  assert z[:4]==ZSTD and z[4]&63==36 and z[4]>>6<3
  assert subprocess.run(['zstd','-q','-d','-c'],input=z,stdout=subprocess.PIPE,check=True).stdout==raw
  selected=z if len(z)<len(b) else b
  packed=encode(selected);assert decode(packed)==selected
  matches.append((m.start(),m.end(),PREFIX+packed))
  stats.append({'raw':len(raw),'gzip':len(b),'zstd':len(z),'chosen':'zstd' if selected is z else 'gzip','selected':len(selected),'sha256':hashlib.sha256(raw).hexdigest()})
 assert len(matches)==12,len(matches)
 out=s
 for i,j,b in reversed(matches):out=out[:i]+b+out[j:]
 # All seven existing inflate call sites: same asynchronous stream interface.
 out,n=re.subn(r'new Blob\(\[(raw|bytes)\]\)\.stream\(\)\.pipeThrough\(new DecompressionStream\(([\'"])gzip\2\)\)',r'await mobileInflateStream(\1)',out)
 assert n==7,n
 out=out.replace(MARKER,'/* fzstd 0.1.1\n'+license+'\n*/\n'+vendor+'\n'+INFLATE+JS+MARKER+HOOK)
 return out,stats
if __name__=='__main__':
 p=Path(sys.argv[1]);s=p.read_text();out,stats=pack(s)
 # Never replace the candidate if net transport is larger than standard gzip/91.
 from transport91 import pack as pack91
 standard,_=pack91(s)
 assert len(out.encode())<len(standard.encode()),'No net gain with hybrid'
 p.write_text(out)
 print(json.dumps({'base64':len(s.encode()),'standard91':len(standard.encode()),'hybrid91':len(out.encode()),'saved':len(standard.encode())-len(out.encode()),'headroom':5*1024*1024-len(out.encode()),'streams':stats}))
