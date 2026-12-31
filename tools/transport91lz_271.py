"""Lossless mobile transport, gzip / Zstd / bounded LZMA1. Exact inputs.
LZMA1: LZM1 magic + CRC32 + 13 byte LZMA-alone header with known size.
Choose only sufficiently smaller streams; never use for untrusted arbitrary files.
"""
import base64,gzip,re,sys,json,subprocess,hashlib,lzma,struct,binascii,math
from pathlib import Path
from transport91 import encode,decode,JS,MARKER,HOOK,PREFIX
from transport91z import INFLATE
ROOT=Path(__file__).resolve().parents[1]
LZM_WRAP="""
const rivasLzmaCRC239=(()=>{const t=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0);t[i]=c>>>0;}return t;})();
let rivasWasmOK239=null;
function rivasReleaseLzma239(){lzma_wasm=null;RivasLZMA239=null;}
function rivasWasm239(){
 if(rivasWasmOK239===null){try{lzma_wasm.initWasmSync();rivasWasmOK239=true;}catch(_){rivasWasmOK239=false;}}
 return rivasWasmOK239;
}
async function rivasInflateLzma239(raw){
 if(raw.length<26||(raw[8]!==93&&raw[8]!==2))throw Error('LZMA: invalid frame');
 const v=new DataView(raw.buffer,raw.byteOffset,raw.byteLength),dict=v.getUint32(9,true),size=v.getUint32(13,true);
 if(dict<4096||dict>4194304||size<1||size>16777216||v.getUint32(17,true)!==0)throw Error('LZMA: invalid bounds');
 const result=rivasWasm239()?lzma_wasm.decompress(raw.subarray(8),{expectedSize:size,memLimit:33554432}):await new Promise((resolve,reject)=>RivasLZMA239.decompress(raw.subarray(8),(bytes,error)=>error?reject(error):resolve(bytes)));
 if(!(result instanceof Uint8Array)||result.length!==size)throw Error('LZMA: output length mismatch');
 let crc=0xffffffff;
 for(let i=0;i<result.length;i++)crc=(crc>>>8)^rivasLzmaCRC239[(crc^result[i])&255];
 if(((crc^0xffffffff)>>>0)!==v.getUint32(4,true))throw Error('LZMA: CRC mismatch');
 return new Blob([result]).stream();
}
"""
def frame(raw):
 d=min(4194304,max(65536,2**math.ceil(math.log2(len(raw)))))
 candidates=[lzma.compress(raw,format=lzma.FORMAT_ALONE,filters=[{'id':lzma.FILTER_LZMA1,'preset':9|lzma.PRESET_EXTREME,'dict_size':d,**params}]) for params in ({},{'lc':2,'lp':0,'pb':0})]
 # Patching LZMA-alone length can reveal a trailing EOS discrepancy in
 # xz's strict decoder even when Python's liblzma wrapper returns bytes.
 # Check both native decoders before allowing a candidate into the frame.
 valid=[]
 for z in candidates:
  assert z[0] in (93,2) and int.from_bytes(z[1:5],'little')<=4194304
  z=z[:5]+struct.pack('<Q',len(raw))+z[13:]
  try:
   if lzma.decompress(z,format=lzma.FORMAT_ALONE)!=raw:continue
  except lzma.LZMAError:continue
  q=subprocess.run(['xz','--format=lzma','-dc'],input=z,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
  if q.returncode!=0 or q.stdout!=raw:continue
  valid.append(z)
 if not valid:return None
 z=min(valid,key=len)
 return b'LZM1'+struct.pack('<I',binascii.crc32(raw)&0xffffffff)+z

def pack(s):
 assert s.count(MARKER)==1 and PREFIX not in s and 'mobileInflateStream' not in s
 fz=(ROOT/'vendor/fzstd/fzstd.min.js').read_text();fl=(ROOT/'vendor/fzstd/LICENSE.txt').read_text()
 lz=(ROOT/'vendor/lzma239/lzma-d-rivas.min.js').read_text();ll=(ROOT/'vendor/lzma239/LICENSE.txt').read_text()
 wasm=(ROOT/'vendor/lzma-wasm239/iife-rivas.min.js').read_text();wl='\n'.join((ROOT/'vendor/lzma-wasm239'/name).read_text() for name in ('LICENSE-MIT','LICENSE-APACHE'))
 assert all('</script' not in v.lower() for v in (fz,lz,wasm)) and all('*/' not in v for v in (fl,ll,wl))
 matches=[];stats=[]
 for m in re.finditer(r'[A-Za-z0-9+/=]{1000,}',s):
  try:b=base64.b64decode(m[0],validate=True)
  except ValueError:continue
  if not b.startswith(b'\x1f\x8b'):continue
  raw=gzip.decompress(b)
  z=subprocess.run(['zstd','-q','-19',f'--stream-size={len(raw)}','-c'],input=raw,stdout=subprocess.PIPE,check=True).stdout
  assert z[:4]==b'\x28\xb5\x2f\xfd' and z[4]&63==36 and z[4]>>6<3
  assert subprocess.run(['zstd','-q','-d','-c'],input=z,stdout=subprocess.PIPE,check=True).stdout==raw
  old=z if len(z)<len(b)else b
  l=frame(raw)
  selected=l if l is not None and len(old)-len(l)>=4096 else old
  kind='lzma' if selected is l else 'zstd' if selected is z else 'gzip'
  packed=encode(selected);assert decode(packed)==selected
  matches.append((m.start(),m.end(),PREFIX+packed))
  stats.append({'raw':len(raw),'gzip':len(b),'zstd':len(z),'lzma':len(l) if l is not None else None,'chosen':kind,'selected':len(selected),'priorSelected':len(old),'lzmaProperty':l[8] if l is not None else None,'sha256':hashlib.sha256(raw).hexdigest()})
 assert len(matches)==12,len(matches)
 out=s
 for i,j,b in reversed(matches):out=out[:i]+b+out[j:]
 out,n=re.subn(r'new Blob\(\[(raw|bytes)\]\)\.stream\(\)\.pipeThrough\(new DecompressionStream\(([\'"])gzip\2\)\)',r'await mobileInflateStream(\1)',out)
 assert n==7,n
 boot="await Promise.all([loadMobileRenderer(),loadMobileGame()]);"
 assert out.count(boot)==1
 out=out.replace(boot,boot+"rivasReleaseLzma239();",1)
 inflate=INFLATE.replace('async function mobileInflateStream(raw){','async function mobileInflateStream(raw){\n if(raw.length>=4&&raw[0]===76&&raw[1]===90&&raw[2]===77&&raw[3]===49)return rivasInflateLzma239(raw);',1)
 out=out.replace(MARKER,'/* fzstd 0.1.1\n'+fl+'\n*/\n'+fz+'\n/* LZMA-JS 2.3.2 adapted byte decoder\n'+ll+'\n*/\n'+lz+'\n/* lzma-wasm 1.0.7, lzma-rust2 \n'+wl+'\n*/\n'+wasm+'\n'+LZM_WRAP+inflate+JS+MARKER+HOOK)
 return out,stats
if __name__=='__main__':
 p=Path(sys.argv[1]);s=p.read_text();out,stats=pack(s)
 from transport91z import pack as old
 prior,_=old(s);assert len(out.encode())<len(prior.encode()),'No net gain with LZMA'
 p.write_text(out)
 print(json.dumps({'base64':len(s.encode()),'priorHybrid91':len(prior.encode()),'hybridLZMA91':len(out.encode()),'saved':len(prior.encode())-len(out.encode()),'headroom':5*1024*1024-len(out.encode()),'streams':stats}))
