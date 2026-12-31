// PLT3 mobile transport: the same shared millimetre geometry without nested base64.
function decodePlotTransport(raw){
 if(raw.length<5||raw[0]!==80||raw[1]!==76||raw[2]!==84||(raw[3]!==51&&raw[3]!==52))throw new Error('Transporte de parcelas incompatible');
 return {version:raw[3]-48,coordinates:raw.subarray(4)};
}
async function readCompressedPlots(b64){
 const raw=compressedBytes(b64);
 const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'));
 return decodePlotTransport(new Uint8Array(await new Response(stream).arrayBuffer()));
}
