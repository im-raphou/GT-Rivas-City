"""Compress embedded licensed WASM bytes losslessly with existing fzstd
instead of storing uncompressed Base64. No network dependency."""
import base64,re,subprocess,hashlib
from pathlib import Path
p=Path(__file__).resolve().parents[1]/'vendor/lzma-wasm239'
s=(p/'upstream-iife.js').read_text();m=max(re.finditer(r'[A-Za-z0-9+/=]{1000,}',s),key=lambda q:len(q[0]))
b=base64.b64decode(m[0],validate=True);assert b[:8]==b'\x00asm\x01\x00\x00\x00'
z=subprocess.run(['zstd','-q','-19',f'--stream-size={len(b)}','-c'],input=b,stdout=subprocess.PIPE,check=True).stdout
assert subprocess.run(['zstd','-q','-d','-c'],input=z,stdout=subprocess.PIPE,check=True).stdout==b
s=s[:m.start()]+base64.b64encode(z).decode()+s[m.end():]
q='function q(){if(typeof Buffer<"u")return Buffer.from(c,"base64");{let A=atob(c),I=new Uint8Array(A.length);for(let g=0;g<A.length;g++)I[g]=A.charCodeAt(g);return I}}'
assert s.count(q)==1
s=s.replace(q,'function q(){const text=atob(c),raw=new Uint8Array(text.length);for(let i=0;i<raw.length;i++)raw[i]=text.charCodeAt(i);const b=fzstd.decompress(raw);if(b.length!=='+str(len(b))+')throw Error("LZMA-WASM binary length");return b;}')
s=s.replace('window.LzmaWasm = lzma_wasm;','')
assert '</script' not in s.lower()
(p/'iife-rivas.min.js').write_text('/* lzma-wasm 1.0.7, wasm payload Zstandard-compressed, upstream bytes exact. MIT/Apache-2.0. */\n'+s)
print('WASM raw',len(b),'compressed',len(z),'sha256',hashlib.sha256(b).hexdigest())
