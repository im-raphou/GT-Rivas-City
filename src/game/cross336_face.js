/* Local convex-mask face partition, deterministic and independent of WebGL.
 * A face is [x,z,y,...] (extra attributes interpolate along its original plane).
 * Each mask convex ring must be simple with consistent winding.  Results
 * preserve all exterior fragments, including original face height/normal fields.
 */
function clipFace336(face,masks){
 const eps=1e-10,cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const signed=p=>p.reduce((s,q,i)=>s+q[0]*p[(i+1)%p.length][1]-q[1]*p[(i+1)%p.length][0],0)*.5;
 const area=p=>Math.abs(signed(p)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const bounds=p=>[Math.min(...p.map(a=>a[0])),Math.min(...p.map(a=>a[1])),Math.max(...p.map(a=>a[0])),Math.max(...p.map(a=>a[1]))];
 const overlap=(a,b)=>a[0]<=b[2]&&b[0]<=a[2]&&a[1]<=b[3]&&b[1]<=a[3];
 function half(poly,fn){const inside=[],outside=[];if(!poly.length)return[inside,outside];let p=poly.at(-1),d=fn(p);for(const q of poly){const e=fn(q);if((d>=0)!==(e>=0)){const r=mix(p,q,d/(d-e));inside.push(r);outside.push(r);}if(e>=0)inside.push(q);else outside.push(q);p=q;d=e;}return[inside,outside];}
 let remains=[face],cut=0;
 for(const mask of masks){if(mask.length<3||area(mask)<eps)continue;const B=bounds(mask),ss=Math.sign(signed(mask)),next=[];
   for(const f of remains){if(!overlap(bounds(f),B)){next.push(f);continue;}let poly=f,off=[];for(let i=0;i<mask.length&&poly.length>=3;i++){const a=mask[i],b=mask[(i+1)%mask.length],[yes,no]=half(poly,p=>ss*cross(a,b,p));if(no.length>=3&&area(no)>eps)off.push(no);poly=yes;}
    const removed=poly.length>=3?area(poly):0;
    // Do not subdivide a disjoint or boundary-only touched face.
    if(removed<=eps){next.push(f);continue;}next.push(...off);cut+=removed;
   }
   remains=next;
 }
 const sourceArea=area(face),outside=remains.reduce((s,p)=>s+area(p),0),error=Math.abs(sourceArea-outside-cut);
 if(error>Math.max(1e-6,sourceArea*1e-6))throw Error('Local face partition error '+error);
 return {remains,cut,sourceArea,outside,error};
}
if(typeof module!=='undefined')module.exports=clipFace336;
