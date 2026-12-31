// Mobile relief RLF1: exact integer 2D prediction with zigzag varints.
// Retains the original metadata and ordinary Array, including key order.
async function readCompressedRelief(b64){
 const bytes=compressedBytes(b64);
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 const raw=new Uint8Array(await new Response(stream).arrayBuffer());
 return decodeReliefRLF1(raw);
}
function decodeReliefRLF1(raw){
 if(raw.length<8||raw[0]!==82||raw[1]!==76||raw[2]!==70||raw[3]!==49)throw new Error('Relieve incompatible');
 const n=new DataView(raw.buffer,raw.byteOffset,raw.byteLength).getUint32(4,true);
 if(n<2||n>raw.length-8)throw new Error('Metadatos del relieve incompletos');
 const relief=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw.subarray(8,8+n)));
 const {cols:w,rows:h}=relief;
 if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||w*h>8000000||relief.data!==null)throw new Error('Dimensiones del relieve inválidas');
 const data=new Array(w*h);let pos=8+n;
 for(let i=0;i<data.length;i++){
  let b,x=0,k=0;
  do{
   if(pos>=raw.length||k>28)throw new Error('Relieve incompleto');
   b=raw[pos++];x+=(b&127)*2**k;k+=7;
  }while(b&128);
  const left=i%w!==0,up=i>=w;
  const p=(left?data[i-1]:0)+(up?data[i-w]:0)-(left&&up?data[i-w-1]:0);
  const v=p+(x%2===0?x/2:-(x+1)/2);
  if(!Number.isSafeInteger(v)||v<-2147483648||v>2147483647)throw new Error('Altura fuera de rango');
  data[i]=v;
 }
 if(pos!==raw.length)throw new Error('Longitud del relieve inválida');
 relief.data=data;
 return relief;
}
