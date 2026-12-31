// CAD1: transport-only fixed point dictionary for surveyed building parts.
async function readCompressedCadastre(b64){
 const raw=compressedBytes(b64);
 const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'));
 return decodeCadastreCAD1(new Uint8Array(await new Response(stream).arrayBuffer()));
}
function decodeCadastreCAD1(raw){
 if(raw.length<8||raw[0]!==67||raw[1]!==65||raw[2]!==68||(raw[3]!==49&&raw[3]!==50&&raw[3]!==51&&raw[3]!==52))throw new Error('Catastro incompatible');
 const cad4=raw[3]===52,cad3=raw[3]===51||cad4,cad2=raw[3]===50||cad3;
 const n=new DataView(raw.buffer,raw.byteOffset,raw.byteLength).getUint32(4,true);
 if(n<2||n>raw.length-8)throw new Error('Metadatos catastrales incompletos');
 const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw.subarray(8,8+n)));
 let pos=8+n;
 const unsigned=()=>{let b,v=0,k=0;do{if(pos>=raw.length||k>28)throw new Error('Catastro incompleto');b=raw[pos++];v+=(b&127)*2**k;k+=7;}while(b&128);return v;};
 const signed=()=>{const v=unsigned();return v%2===0?v/2:-(v+1)/2;};
 // CAD4 restores canonical base64 byte-for-byte, not float approximations.
 const blobs=[];let blobBytes=0,blobIndex=0;
 if(cad4){
  const n=unsigned();if(n>256)throw Error('Bloques CAD4 inválidos');
  for(let i=0;i<n;i++){
   const k=unsigned();blobBytes+=k;
   if(k<1||k>1048576||blobBytes>2097152||k>raw.length-pos)throw Error('Longitud CAD4 inválida');
   const b=raw.subarray(pos,pos+k);pos+=k;let str='';
   for(let j=0;j<b.length;j+=32768)str+=String.fromCharCode(...b.subarray(j,j+32768));
   blobs.push(btoa(str));
  }
 }
 const count=unsigned();
 if(count<1||count>8000000||count*2>raw.length-pos)throw new Error('Diccionario catastral inválido');
 const pts=new Array(count);let x=0,z=0;
 const valid=n=>Number.isSafeInteger(n)&&n>=-2147483648&&n<=2147483647;
 if(cad3){
  const split=unsigned(),format=unsigned();
  if(split!==1000||format!==0)throw new Error('Precisión catastral incompatible');
  for(let i=0;i<count;i++){x+=signed();if(!valid(x*split))throw new Error('Cociente catastral inválido');pts[i]=[x*split,0];}
  for(let i=0;i<count;i++){z+=signed();if(!valid(z*split))throw new Error('Cociente catastral inválido');pts[i][1]=z*split;}
  for(let axis=0;axis<2;axis++)for(let i=0;i<count;i++){
   const low=unsigned(),v=pts[i][axis]+low;
   if(low>=split||!valid(v))throw new Error('Resto catastral inválido');pts[i][axis]=v/100000;
  }
 }else if(cad2){
  for(let i=0;i<count;i++){x+=signed();if(!valid(x))throw new Error('Coordenadas catastrales inválidas');pts[i]=[x/100000,0];}
  for(let i=0;i<count;i++){z+=signed();if(!valid(z))throw new Error('Coordenadas catastrales inválidas');pts[i][1]=z/100000;}
 }else for(let i=0;i<count;i++){
  x+=signed();z+=signed();if(!valid(x)||!valid(z))throw new Error('Coordenadas catastrales inválidas');
  pts[i]=[x/100000,z/100000];
 }
 let points=0,ringStart=0;
 const ring=(min=3)=>{const count=unsigned();points+=count;if(count<min||count>1000000||points>8000000||count>raw.length-pos)throw new Error('Anillo catastral inválido');const q=new Array(count);let ix=cad2?ringStart:0;for(let i=0;i<count;i++){ix+=signed();if(!pts[ix])throw new Error('Índice catastral inválido');q[i]=[...pts[ix]];if(i===0)ringStart=ix;}return q;};
 for(const name of ['covibarNorthData','covibarComplexData','residentialTierData','residentialSouthData','residentialEastData','westCoreFit','coreEdgeFit','courtyardSurveyData']){
  const rows=data[name];if(!rows||typeof rows!=='object'||Array.isArray(rows))throw new Error('Registro catastral inválido');
  for(const [id,entry] of Object.entries(rows)){
   const meta=entry.hostStreamParts366===true;
   if(meta&&(!data.hostStreamMeta366||globalThis.__RIVAS_HOST_META366__!==true||name==='westCoreFit'||name==='coreEdgeFit'||name==='courtyardSurveyData'||Object.hasOwn(data.courtyardSurveyData,id)))throw Error('Metadatos de geometría no autorizados');
   if(!Array.isArray(entry.parts))throw new Error('Cuerpos catastrales inválidos');
   for(const p of entry.parts){
    if(!Array.isArray(p)||p.length<2)throw new Error('Cuerpo catastral inválido');
    if(name==='westCoreFit'||name==='coreEdgeFit'){if(p[1]!==null)throw new Error('Metadato catastral inválido');p[1]=ring();}
    else if(meta){if(!Array.isArray(p[1])||p[1].length!==0)throw Error("Metadato de sector inválido");}
    else {if(!Array.isArray(p[1])||!p[1].length)throw new Error('Anillos catastrales inválidos');for(let i=0;i<p[1].length;i++){if(p[1][i]!==null)throw new Error('Metadato catastral inválido');p[1][i]=ring();}}
   }
  }
 }
 if(cad2){
  const hydrate=obj=>{
   if(Array.isArray(obj)){
    if(obj.length===1&&obj[0]==='~CAD2_PATH~')return ring(2);
    if(cad4&&obj[0]==='~CAD4_B64~'){
     if(obj.length!==2||obj[1]!==blobIndex||blobIndex>=blobs.length)throw Error('Índice CAD4 inválido');
     return blobs[blobIndex++];
    }
    for(let i=0;i<obj.length;i++)obj[i]=hydrate(obj[i]);
   }else if(obj&&typeof obj==='object')for(const k of Object.keys(obj))obj[k]=hydrate(obj[k]);
   return obj;
  };
  hydrate(data);
 }
 if(pos!==raw.length||blobIndex!==blobs.length)throw new Error('Longitud catastral inválida');
 return data;
}
