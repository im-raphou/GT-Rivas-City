const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const r=path.resolve(process.argv[2]||'tmp/rivas-v316-search/GT-Rivas-City'),T=require(r+'/vendor/three/three.min.js'),scene=new T.Scene(),D=JSON.parse(fs.readFileSync(r+'/data/sector.json')),ctx=vm.createContext({T,scene,console,Math});
const inside=fs.readFileSync(r+'/src/game/colisiones-espaciales.js','utf8').split('\nfunction ')[0];
vm.runInContext(inside+'\n'+fs.readFileSync(path.join(__dirname,'rocodromo317.js'),'utf8')+'\nglobalThis.rock=rock317;',ctx);
for(const id of ['428043830','428043838']){
 const [q,h]=D.b.find(r=>r[3]===id),dir=Math.sign(q.reduce((tot,[x,z],i)=>{const[u,v]=q[(i+1)%q.length];return tot+x*v-z*u;},0));
 const m=ctx.rock.emit(id,q,{cy:100},99.4,h,dir),p=m.geometry.attributes.position, rec=ctx.rock.records.at(-1);
 assert.equal(p.count,rec.vertices);assert.equal(p.count%3,0);assert(rec.holds>0);assert(Math.abs(m.geometry.boundingBox.max.y-(100+h))<.002);
 let bad=0,degen=0;for(let i=0;i<p.count;i+=3){const a=new T.Vector3().fromBufferAttribute(p,i),b=new T.Vector3().fromBufferAttribute(p,i+1),c=new T.Vector3().fromBufferAttribute(p,i+2),n=b.clone().sub(a).cross(c.clone().sub(a));if(n.lengthSq()<1e-12)degen++;}
 assert.equal(degen,0);console.log(JSON.stringify({id,vertices:p.count,holds:rec.holds,triangles:p.count/3,height:m.geometry.boundingBox.max.y-100,degenerate:degen}));
}
