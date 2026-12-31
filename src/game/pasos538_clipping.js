/* Only the photo-confirmed public carriageway envelopes are used. Exact
 * hosted mesh clipping is baked; the full desktop source mirrors the same
 * 3D conservative clip when it builds geometry from original arrays. */
const cross538Masks=[{"id":151,"ring":[[533.3823,-1315.0945],[538.3679,-1318.6283],[542.0348,-1312.7361],[537.0492,-1309.2023]],"bounds":[533.3823,-1318.6283,542.0348,-1309.2023],"sign":1},{"id":42,"ring":[[439.6867,-1195.9983],[442.6222,-1201.9145],[448.2745,-1197.7178],[445.3391,-1191.8015]],"bounds":[439.6867,-1201.9145,448.2745,-1191.8015],"sign":1},{"id":1235,"ring":[[1607.4821,-596.2537],[1611.4092,-600.3713],[1618.1183,-595.9409],[1614.1913,-591.8233]],"bounds":[1607.4821,-600.3713,1618.1183,-591.8233],"sign":1},{"id":561,"ring":[[1054.6159,-1319.0411],[1059.8522,-1323.2976],[1064.1442,-1316.499],[1058.9079,-1312.2425]],"bounds":[1054.6159,-1323.2976,1064.1442,-1312.2425],"sign":1},{"id":534,"ring":[[1170.3818,-718.8758],[1164.5802,-715.5244],[1161.0588,-721.6204],[1166.8604,-724.9718]],"bounds":[1161.0588,-724.9718,1170.3818,-715.5244],"sign":1},{"id":612,"ring":[[1097.1184,-420.4065],[1102.2469,-414.1],[1096.2596,-410.7928],[1091.131,-417.0993]],"bounds":[1091.131,-420.4065,1102.2469,-410.7928],"sign":1},{"id":613,"ring":[[1182.9486,-471.3886],[1186.6348,-465.5558],[1181.698,-462.4359],[1178.0118,-468.2687]],"bounds":[1178.0118,-471.3886,1186.6348,-462.4359],"sign":1},{"id":713,"ring":[[1184.3773,-609.3084],[1187.8694,-603.4735],[1181.9144,-599.9096],[1178.4223,-605.7444]],"bounds":[1178.4223,-609.3084,1187.8694,-599.9096],"sign":1},{"id":655,"ring":[[723.3073,-193.2988],[727.5465,-187.6655],[721.63,-184.2332],[717.3908,-189.8665]],"bounds":[717.3908,-193.2988,727.5465,-184.2332],"sign":1},{"id":653,"ring":[[814.1409,-248.9261],[816.7046,-242.2917],[810.0933,-238.267],[807.5296,-244.9014]],"bounds":[807.5296,-248.9261,816.7046,-238.267],"sign":1},{"id":601,"ring":[[1122.9538,-545.4502],[1117.2134,-541.5332],[1113.413,-548.8444],[1119.1534,-552.7615]],"bounds":[1113.413,-552.7615,1122.9538,-541.5332],"sign":1},{"id":543,"ring":[[765.349,305.0946],[759.8157,298.8655],[766.5921,294.7274],[772.1254,300.9564]],"bounds":[759.8157,294.7274,772.1254,305.0946],"sign":1},{"id":1263,"ring":[[1603.6022,-1448.8372],[1608.9685,-1447.912],[1606.8703,-1441.1291],[1601.5041,-1442.0543]],"bounds":[1601.5041,-1448.8372,1608.9685,-1441.1291],"sign":1}];
const cross538Clipping=(()=>{
 const overlap=(a,b)=>a[0]<=b[2]&&a[2]>=b[0]&&a[1]<=b[3]&&a[3]>=b[1];
 const S=(a,b,v,sg)=>((b[0]-a[0])*(v[2]-a[1])-(b[1]-a[1])*(v[0]-a[0]))*sg;
 const mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);
 function split(poly,a,b,sign){const inside=[],outside=[];let p=poly.at(-1),d=S(a,b,p,sign);for(const q of poly){const e=S(a,b,q,sign);if((d>=0)!==(e>=0)){const v=mix(p,q,d/(d-e));inside.push(v);outside.push(v);}(e>=0?inside:outside).push(q);p=q;d=e;}return [inside,outside];}
 function subtract(poly,m){const q=m.ring;
  for(let j=0;j<q.length;j++)if(Math.max(...poly.map(v=>S(q[j],q[(j+1)%q.length],v,m.sign)))<=1e-10)return [poly];
  let p=poly;const out=[];for(let j=0;j<q.length&&p.length>=3;j++){const [a,b]=split(p,q[j],q[(j+1)%q.length],m.sign);if(b.length>=3)out.push(b);p=a;}return out;
 }
 function contains(m,x,z){if(x<m.bounds[0]||x>m.bounds[2]||z<m.bounds[1]||z>m.bounds[3])return false;return m.ring.every((a,j)=>S(a,m.ring[(j+1)%m.ring.length],[x,0,z],m.sign)>=-.00001);}
 function staticGeometry(g,color){
  if(color!==0xbeb9ad&&color!==0x9c9b8e)return g;
  if(!g.boundingBox)g.computeBoundingBox();const {min,max}=g.boundingBox,b=[min.x,min.z,max.x,max.z],near=cross538Masks.filter(m=>overlap(b,m.bounds));if(!near.length)return g;
  const a=g.attributes.position.array,n=g.attributes.normal.array,out=[],norm=[];
  function area3(a,b,c){const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2];return Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)*.5;}
  function emit(p){for(let j=1;j+1<p.length;j++){const q=[p[0],p[j],p[j+1]];if(area3(...q)<1e-10)continue;for(const v of q){out.push(v[0],v[1],v[2]);norm.push(v[3],v[4],v[5]);}}}
  for(let i=0;i<a.length;i+=9){const t=[0,3,6].map(j=>[a[i+j],a[i+j+1],a[i+j+2],n[i+j],n[i+j+1],n[i+j+2]]),b=[Math.min(...t.map(v=>v[0])),Math.min(...t.map(v=>v[2])),Math.max(...t.map(v=>v[0])),Math.max(...t.map(v=>v[2]))];let parts=[t];
   for(const m of near)if(overlap(b,m.bounds))parts=parts.flatMap(p=>subtract(p,m));for(const p of parts)emit(p);
  }
  g.setAttribute('position',new T.Float32BufferAttribute(out,3));g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));g.computeBoundingBox();g.computeBoundingSphere();return g;
 }
 return {staticGeometry,contains};
})();
