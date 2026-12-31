// Mobile GEO1: exact integer centimetre paths. The original arrays, row order,
// key order, metadata, coordinates and object references on reconstruction remain.
async function readCompressedGeometry(b64){
 const bytes=compressedBytes(b64);
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 return decodeGeometryGEO1(new Uint8Array(await new Response(stream).arrayBuffer()));
}
function decodeGeometryGEO1(raw){
 if(raw.length<8||raw[0]!==71||raw[1]!==69||raw[2]!==79||raw[3]!==49)throw new Error('Geometría incompatible');
 const n=new DataView(raw.buffer,raw.byteOffset,raw.byteLength).getUint32(4,true);
 if(n<2||n>raw.length-8)throw new Error('Metadatos geométricos incompletos');
 const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw.subarray(8,8+n)));
 let pos=8+n,x=0,z=0;
 function unsigned(){
  // Bounded fast path for the common short binary varints; the original
  // checked loop remains responsible for all tails and long encodings.
  if(pos+2<raw.length){
   const b0=raw[pos];if(b0<128){pos++;return b0;}
   const b1=raw[pos+1];if(b1<128){pos+=2;return (b0&127)+b1*128;}
   const b2=raw[pos+2];if(b2<128){pos+=3;return (b0&127)+(b1&127)*128+b2*16384;}
  }
  let b,v=0,k=0;do{
   if(pos>=raw.length||k>28)throw new Error('Geometría incompleta');
   b=raw[pos++];v+=(b&127)*2**k;k+=7;
  }while(b&128);
  return v;
 }
 const signed=()=>{const v=unsigned();return v%2===0?v/2:-(v+1)/2;};
 let total=0;
 for(const key of ['b','r','p']){
  const rows=data[key];
  if(!Array.isArray(rows)||rows.length>1000000)throw new Error('Filas geométricas inválidas');
  for(let i=0;i<rows.length;i++){
   const row=rows[i];
   if(key==='p'?row!==null:(!Array.isArray(row)||row[0]!==null))throw new Error('Metadatos de ruta inválidos');
   const count=unsigned();total+=count;
   if(total>8000000||count>1000000||count*2>raw.length-pos)throw new Error('Tamaño geométrico inválido');
   const q=new Array(count);
   for(let j=0;j<count;j++){
    x+=signed();z+=signed();
    if(!Number.isSafeInteger(x)||!Number.isSafeInteger(z)||x<-2147483648||x>2147483647||z<-2147483648||z>2147483647)throw new Error('Coordenadas fuera de rango');
    q[j]=[x/100,z/100];
   }
   if(key==='p')rows[i]=q;else row[0]=q;
  }
 }
 if(pos!==raw.length)throw new Error('Longitud geométrica inválida');
 return data;
}
