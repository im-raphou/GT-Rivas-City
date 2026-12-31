"""Lossless optional mobile release transport; pack only known gzip payloads.
Run on Base64 HTML after compactar_movil.py. Safe printable ASCII, no '<',
double quote or backslash. All gzip bytes unchanged. Standard basE91 packing."""
import base64,gzip,re,sys,json
from pathlib import Path
SAFE=''.join(chr(c) for c in range(33,127) if c not in (34,60,92))
assert len(SAFE)==91
PREFIX='~91:'
def encode(raw):
    q=bits=0;out=[]
    for b in raw:
        q|=b<<bits;bits+=8
        if bits>13:
            v=q&8191
            if v>88:q>>=13;bits-=13
            else:v=q&16383;q>>=14;bits-=14
            out.append(SAFE[v%91]);out.append(SAFE[v//91])
    if bits:
        out.append(SAFE[q%91])
        if bits>7 or q>90:out.append(SAFE[q//91])
    return ''.join(out)
def decode(s):
    v=-1;q=bits=0;out=bytearray();table={k:i for i,k in enumerate(SAFE)}
    for c in s:
        k=table[c]
        if v<0:v=k
        else:
            v+=k*91;q|=v<<bits;bits+=13 if (v&8191)>88 else 14
            while bits>=8:out.append(q&255);q>>=8;bits-=8
            v=-1
    if v>=0:out.append((q|v<<bits)&255)
    result=bytes(out)
    if encode(result)!=s:raise ValueError('Transporte 91 incompleto o no canónico')
    return result
JS='''const TRANSPORT91_ALPHABET="'''+SAFE+'''";
const TRANSPORT91_TABLE=(()=>{const t=new Int16Array(128);t.fill(-1);for(let i=0;i<91;i++)t[TRANSPORT91_ALPHABET.charCodeAt(i)]=i;return t;})();
function decodeTransport91(encoded){
 const s=encoded.slice(4),n=s.length;
 if(n<2)throw new Error('Transporte 91 incompleto');
 const out=new Uint8Array(Math.ceil(n*7/8));let o=0,v=-1,q=0,bits=0;
 for(let i=0;i<n;i++){
  const k=TRANSPORT91_TABLE[s.charCodeAt(i)];if(k==null||k<0)throw new Error('Símbolo de transporte 91 inválido');
  if(v<0)v=k;
  else{
   v+=k*91;q|=v<<bits;bits+=(v&8191)>88?13:14;
   while(bits>=8){out[o++]=q&255;q>>>=8;bits-=8;}v=-1;
  }
 }
 if(v>=0){q|=v<<bits;out[o++]=q&255;q>>>=8;bits=Math.max(0,bits-8);}
 if(q!==0)throw new Error('Resto de transporte 91 inválido');
 return out.subarray(0,o);
}
'''
MARKER='function compressedBytes(b64){'
HOOK='\n if(b64.startsWith("~91:"))return decodeTransport91(b64);'
def pack(s):
 assert s.count(MARKER)==1 and PREFIX not in s
 matches=[]
 for m in re.finditer(r'[A-Za-z0-9+/=]{1000,}',s):
  try:b=base64.b64decode(m[0],validate=True)
  except ValueError:continue
  if not b.startswith(b'\x1f\x8b'):continue
  encoded=encode(b);assert decode(encoded)==b;gzip.decompress(b)
  matches.append((m.start(),m.end(),PREFIX+encoded))
 out=s
 for i,j,b in reversed(matches):out=out[:i]+b+out[j:]
 assert len(matches)==12
 out=out.replace(MARKER,JS+MARKER+HOOK)
 return out,len(matches)
def unpack(s):
 assert s.count(JS)==1 and s.count(MARKER+HOOK)==1
 s=s.replace(JS,'').replace(MARKER+HOOK,MARKER)
 matches=list(re.finditer(r'~91:([^"\r\n]+)"',s));assert len(matches)==12
 for m in reversed(matches):
  b=decode(m[1]);assert b.startswith(b'\x1f\x8b');s=s[:m.start()]+base64.b64encode(b).decode()+s[m.end()-1:]
 return s
if __name__=='__main__':
 p=Path(sys.argv[1]);s=p.read_text()
 if len(sys.argv)>2 and sys.argv[2]=='--unpack':
  out=unpack(s);assert pack(out)[0]==s;p.write_text(out);print(json.dumps({'unpacked':True,'bytes':len(out.encode())}));sys.exit(0)
 out,streams=pack(s);assert unpack(out)==s;p.write_text(out)
 print(json.dumps({'before':len(s.encode()),'after':len(out.encode()),'saved':len(s.encode())-len(out.encode()),'streams':streams,'byteExact':True}))
