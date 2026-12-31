"""Lossless optional mobile release transport; pack only known gzip payloads.
Run after compactar_movil.py. No code, texture, mesh or gzip bytes are altered.
"""
import base64,gzip,re,sys,json
from pathlib import Path
RFC=b'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+-;<=>?@^_`{|}~'
SAFE=bytes(c for c in range(33,127) if c not in b'"\'<>\\`&?=')
assert len(SAFE)==len(RFC)==85
CONVERT=bytes.maketrans(RFC,SAFE)
INVERSE=bytes.maketrans(SAFE,RFC)
PREFIX='~85:'
JS='''const TRANSPORT85_ALPHABET="'''+SAFE.decode()+'''";
function decodeTransport85(encoded){
 const s=encoded.slice(4),n=s.length,remainder=n%5;
 if(remainder===1)throw new Error('Transporte 85 incompleto');
 const table=new Int16Array(128);table.fill(-1);
 for(let i=0;i<85;i++)table[TRANSPORT85_ALPHABET.charCodeAt(i)]=i;
 const out=new Uint8Array(Math.floor(n/5)*4+(remainder?remainder-1:0));
 let o=0;
 for(let i=0;i<n;i+=5){
  const count=Math.min(5,n-i);let v=0;
  for(let j=0;j<5;j++){
   const k=i+j<n?table[s.charCodeAt(i+j)]:84;
   if(k==null||k<0)throw new Error('Símbolo de transporte 85 inválido');
   v=v*85+k;
  }
  if(v>4294967295)throw new Error('Transporte 85 fuera de rango');
  for(let j=0;j<count-1;j++)out[o++]=(v>>>(24-j*8))&255;
 }
 return out;
}
'''
MARKER='function compressedBytes(b64){'
HOOK='\n if(b64.startsWith("~85:"))return decodeTransport85(b64);'
def pack(s):
 assert s.count(MARKER)==1 and PREFIX not in s
 matches=[]
 # Only strings decoding to gzip; non-gzip Base64 (including the map JPEG)
 # is unchanged. The restricted alphabet cannot close a JS or script string.
 for m in re.finditer(r'[A-Za-z0-9+/=]{1000,}',s):
  try:b=base64.b64decode(m[0],validate=True)
  except ValueError:continue
  if not b.startswith(b'\x1f\x8b'):continue
  encoded=base64.b85encode(b).translate(CONVERT)
  assert base64.b85decode(encoded.translate(INVERSE))==b
  gzip.decompress(b)
  matches.append((m.start(),m.end(),PREFIX+encoded.decode()))
 out=s
 for i,j,b in reversed(matches):out=out[:i]+b+out[j:]
 assert len(matches)==12
 out=out.replace(MARKER,JS+MARKER+HOOK)
 return out,len(matches)
def unpack(s):
 assert s.count(JS)==1 and s.count(MARKER+HOOK)==1
 s=s.replace(JS,'').replace(MARKER+HOOK,MARKER)
 matches=list(re.finditer(r'~85:([^"\r\n]+)"',s))
 assert len(matches)==12
 for m in reversed(matches):
  b=base64.b85decode(m[1].encode().translate(INVERSE))
  assert b.startswith(b'\x1f\x8b');s=s[:m.start()]+base64.b64encode(b).decode()+s[m.end()-1:]
 return s
if __name__=='__main__':
 p=Path(sys.argv[1]);s=p.read_text()
 if len(sys.argv)>2 and sys.argv[2]=='--unpack':
  out=unpack(s);assert pack(out)[0]==s;p.write_text(out);print(json.dumps({'unpacked':True,'bytes':len(out.encode())}));sys.exit(0)
 out,streams=pack(s)
 assert unpack(out)==s
 p.write_text(out)
 print(json.dumps({'before':len(s.encode()),'after':len(out.encode()),'saved':len(s.encode())-len(out.encode()),'streams':streams,'byteExact':True}))
