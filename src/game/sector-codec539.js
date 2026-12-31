/* Lazy, size-bounded, content-checked Brotli on selected far sector assets.
 * Native streaming if supported; otherwise local decode-only WASM worker.
 * No worker or wasm download during boot; never changes decoded geometry. */
const sectorCodec539=(()=>{
 let worker=null,sequence=0,idle=null,nativeSupport=null;const pending=new Map(),stats={requests:0,completed:0,aborted:0,failures:0,rawBytes:0,packedBytes:0,workerStarts:0,peakPending:0,native:0,wasm:0,wallMs:0,peakMs:0};
 const max=2*1024*1024,abortError=()=>new DOMException('Sector cancelled','AbortError');
 function stop(){clearTimeout(idle);idle=null;if(worker){worker.terminate();worker=null;}}
 function arm(){clearTimeout(idle);if(!pending.size)idle=setTimeout(stop,2500);}
 function failAll(e){for(const [id,p]of pending){p.clean();p.reject(e);}pending.clear();stop();}
 function getWorker(){
  if(worker)return worker;const w=new Worker(new URL('assets/codec539/sector-brotli.js',document.baseURI),{type:'module'});worker=w;stats.workerStarts++;
  w.onmessage=({data})=>{if(worker!==w)return;const p=pending.get(data?.id);if(!p)return;pending.delete(data.id);p.clean();
   if(data.error||!(data.raw instanceof ArrayBuffer)||data.raw.byteLength!==p.expected)p.reject(Error(data.error||'Brotli worker size'));
   else p.resolve(data.raw);arm();};
  w.onerror=e=>{if(worker===w)failAll(Error(e.message||'Brotli worker error'));};
  return w;
 }
 function wasmDecode(buffer,expected,signal){
  if(signal?.aborted)return Promise.reject(abortError());
  return new Promise((resolve,reject)=>{
   let w;try{w=getWorker();}catch(e){reject(e);return;}clearTimeout(idle);const id=++sequence;
   const onAbort=()=>{const p=pending.get(id);if(!p)return;pending.delete(id);p.clean();reject(abortError());if(!pending.size)stop();else arm();};
   const timer=setTimeout(()=>{if(!pending.has(id))return;pending.delete(id);clean();reject(Error('Brotli timeout'));if(!pending.size)stop();else arm();},15000);
   const clean=()=>{clearTimeout(timer);signal?.removeEventListener('abort',onAbort);};
   pending.set(id,{expected,resolve,reject,clean});stats.peakPending=Math.max(stats.peakPending,pending.size);signal?.addEventListener('abort',onAbort,{once:true});
   try{w.postMessage({id,buffer,expected},[buffer]);}catch(e){pending.delete(id);clean();reject(e);arm();}
  });
 }
 function nativeBrotli(){if(nativeSupport===null)try{nativeSupport=!!new DecompressionStream('brotli');}catch{nativeSupport=false;}return nativeSupport;}
 async function nativeDecode(buffer,expected,signal){const out=new Uint8Array(expected),reader=new Blob([buffer]).stream().pipeThrough(new DecompressionStream('brotli')).getReader();let offset=0;
  try{for(;;){if(signal?.aborted)throw abortError();const {done,value}=await reader.read();if(done)break;if(offset+value.length>expected)throw Error('Brotli native bound');out.set(value,offset);offset+=value.length;}if(offset!==expected)throw Error('Brotli native length');return out.buffer;}
  finally{try{await reader.cancel();}catch{}}
 }
 const digest=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(n=>n.toString(16).padStart(2,'0')).join('');
 async function decode(buffer,record,signal){
  if(record.transport539!=='br')return new Response(new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const expected=record.raw;if(!Number.isInteger(expected)||expected<1||expected>max||buffer.byteLength<1||buffer.byteLength>max||!/^[a-f0-9]{64}$/.test(record.packedSha539||''))throw Error('Brotli asset bounds');
  if(signal?.aborted)throw abortError();if(await digest(buffer)!==record.packedSha539)throw Error('Brotli packed integrity');if(signal?.aborted)throw abortError();
  const start=performance.now(),bytes=buffer.byteLength;stats.requests++;
  try{const native=nativeBrotli();const raw=native?await nativeDecode(buffer,expected,signal):await wasmDecode(buffer,expected,signal);if(signal?.aborted)throw abortError();if(raw.byteLength!==expected)throw Error('Brotli raw length');
    stats.completed++;stats.rawBytes+=expected;stats.packedBytes+=bytes;stats[native?'native':'wasm']++;const ms=performance.now()-start;stats.wallMs+=ms;stats.peakMs=Math.max(stats.peakMs,ms);return raw;
  }catch(e){if(signal?.aborted||e.name==='AbortError')stats.aborted++;else stats.failures++;throw e;}
 }
 return {decode,stats:()=>({...stats,workerLive:!!worker,pending:pending.size,nativeSupport})};
})();
