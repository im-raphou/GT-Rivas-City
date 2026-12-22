/* Static geometry smoke test; not a substitute for in-browser runtime. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||'.'),T=require(path.join(root,'vendor/three/three.min.js'));
const D=JSON.parse(fs.readFileSync(path.join(root,'data/sector.json'))),E=JSON.parse(fs.readFileSync(path.join(root,'data/expansion.json')));
D.r.push(...E.r);D.b.push(...E.b);
const scene=new T.Scene(),datumOf=()=>({cy:0}),heightAt=()=>0;
const fundInside=(x,z,q)=>q.reduce((n,a,i)=>{const b=q[(i+1)%q.length];return n^Number((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]);},0);
const route=D.r.filter(([q,w,k])=>!['footway','steps','track','cycleway','path','pedestrian'].includes(k)&&q.some(([x,z])=>x>=350&&x<=455&&z>=660&&z<=800));
const curbGrid={carriageway:(x,z)=>route.some(([q,w])=>q.slice(1).some(([b,c],i)=>{
 const [a,e]=q[i],dx=b-a,dz=c-e,f=Math.max(0,Math.min(1,((x-a)*dx+(z-e)*dz)/(dx*dx+dz*dz||1)));
 return Math.hypot(x-a-dx*f,z-e-dz*f)<=w/2;
}))};
const noop=()=>{},ctx={fillRect:noop,beginPath:noop,moveTo:noop,lineTo:noop,closePath:noop,fill:noop,stroke:noop,bezierCurveTo:noop};
const document={createElement:()=>({getContext:()=>ctx})};
const file=process.argv[3]||path.join(root,'src/places/grimey_yard.js');
const yard=new Function('T','D','scene','heightAt','datumOf','fundInside','curbGrid','document',fs.readFileSync(file,'utf8')+'\nreturn grimeyYard;')(T,D,scene,heightAt,datumOf,fundInside,curbGrid,document);
assert.equal(yard.event,false);assert.equal(yard.toggleEvent(),true);assert.equal(yard.event,true);assert.equal(yard.toggleEvent(),false);
assert(yard.hoop&&yard.mural&&yard.canopy&&yard.rear&&yard.forecourtTriangles>0);
for(const o of scene.children.flatMap(m=>[m,...m.children,...m.children.flatMap(x=>x.children)])){
 if(o.geometry){const attr=o.geometry.getAttribute('position');assert(Array.from(attr.array).every(Number.isFinite));}
}
console.log(JSON.stringify({kind:'no DOM/physics: candidate positions and generated geometry',...yard}));
