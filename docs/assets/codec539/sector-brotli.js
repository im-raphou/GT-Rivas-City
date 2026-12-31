/* Bounded lossless Brotli decoder for trusted content-addressed geometry.
 * Vendor: brotli-dec-wasm 2.3.2, MIT OR Apache-2.0. Local WASM only. */
import init,* as BR from './brotli_dec_wasm.js';
let initialized=null;
function moduleReady(){return initialized??=init();}
function valid({id,buffer,expected}){return Number.isSafeInteger(id)&&buffer instanceof ArrayBuffer&&Number.isInteger(expected)&&expected>0&&expected<=2*1024*1024&&buffer.byteLength>0&&buffer.byteLength<=2*1024*1024;}
async function unpack(data){
 if(!valid(data))throw Error('Brotli bounds');
 const {buffer,expected}=data,inBytes=new Uint8Array(buffer),out=new Uint8Array(expected);await moduleReady();const stream=new BR.BrotliDecStream();let inputOffset=0,outputOffset=0,passes=0;
 try{
  for(;;){
   if(++passes>70)throw Error('Brotli stalled');
   const cap=Math.min(65536,Math.max(1,expected-outputOffset+1));const r=stream.decompress(inBytes.subarray(inputOffset),cap);
   try{
    const b=r.buf,used=r.input_offset,code=r.code;
    if(used<0||inputOffset+used>inBytes.length||outputOffset+b.length>expected)throw Error('Brotli output bound');
    out.set(b,outputOffset);inputOffset+=used;outputOffset+=b.length;
    if(code===BR.BrotliStreamResultCode.ResultSuccess){if(inputOffset!==inBytes.length||outputOffset!==expected)throw Error('Brotli exact size');return out.buffer;}
    if(code===BR.BrotliStreamResultCode.NeedsMoreInput&&inputOffset===inBytes.length)throw Error('Brotli truncated');
    if(code!==BR.BrotliStreamResultCode.NeedsMoreOutput&&code!==BR.BrotliStreamResultCode.NeedsMoreInput)throw Error('Brotli result');
    if(!used&&!b.length)throw Error('Brotli no progress');
   }finally{r.free();}
  }
 }finally{stream.free();}
}
self.onmessage=async({data})=>{try{const start=performance.now();const raw=await unpack(data);self.postMessage({id:data.id,raw,ms:performance.now()-start,wasm:true},[raw]);}catch(e){self.postMessage({id:data?.id,error:String(e)});}};
