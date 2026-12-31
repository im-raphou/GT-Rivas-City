function inside(x, z, q) {
  let hit = false;
  for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
    const a=q[i][0],b=q[i][1],c=q[j][0],d=q[j][1];
    if (b > z != d > z && x < ((c - a) * (z - b)) / (d - b) + a) hit = !hit;
  }
  return hit;
}
function nearEdge(x,z,q){
 // A conservative edge box with margin .49 > sqrt(.24) avoids projection
 // and division when an edge cannot possibly be within the original radius.
 for(let i=0,j=1;i<q.length;i++,j++){
  if(j===q.length)j=0;const p=q[i],r=q[j],a=p[0],b=p[1],c=r[0],d=r[1];
  if(x<Math.min(a,c)-.49||x>Math.max(a,c)+.49||z<Math.min(b,d)-.49||z>Math.max(b,d)+.49)continue;
  const dx=c-a,dz=d-b,k=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
  if((x-a-k*dx)**2+(z-b-k*dz)**2<0.24)return true;
 }
 return false;
}
const cell = 58,
  blockIndex = new Map(),EMPTY_BLOCKS=[];
const blockKey=(a,b)=>a>=-1048576&&a<1048576&&b>=-524288&&b<524288?a*1048576+b:a+':'+b;
for (const k of blocks) {
  for (let x = Math.floor((k.l - 0.5) / cell); x <= Math.floor((k.r + 0.5) / cell); x++)
    for (let z = Math.floor((k.t - 0.5) / cell); z <= Math.floor((k.b + 0.5) / cell); z++) {
      const id = blockKey(x,z),
        B = blockIndex.get(id) || [];
      B.push(k);
      blockIndex.set(id, B);
    }
}
const waterBoundaries = [D.h2o?.lake, D.eco?.lagoon, D.bella?.water].filter(
  (q) => Array.isArray(q) && q.length >= 3 && q.every((p) => Array.isArray(p))
);
const waterBounds = waterBoundaries.map((q) => [
  q,
  Math.min(...q.map((p) => p[0])),
  Math.max(...q.map((p) => p[0])),
  Math.min(...q.map((p) => p[1])),
  Math.max(...q.map((p) => p[1])),
]);
function isWater(x, z) {
  for (const [q, a, b, c, d] of waterBounds)
    if (x >= a && x <= b && z >= c && z <= d && inside(x, z, q)) return true;
  return false;
}
function clear(x, z, carCanMount=false) {
  if (x < left || x > right || z < top || z > bottom || isWater(x, z)) return false;
  if (extraGroundObstacles.some(blocked => blocked(x, z))) return false;
  const around = blockIndex.get(blockKey(Math.floor(x/cell),Math.floor(z/cell)))||EMPTY_BLOCKS;
  for (const k of around) {
    if (x < k.l - 0.49 || x > k.r + 0.49 || z < k.t - 0.49 || z > k.b + 0.49) continue;
    if (carCanMount&&k.mountableHeight>0) continue;
    if (inside(x, z, k.q) || nearEdge(x, z, k.q)) return false;
  }
  return true;
}

function wheelCurbHeight(x,z){
if(cross538HeightOverride){const h=cross538HeightOverride(x,z);if(h!==null)return h;}
 let rise=curbGrid.rise(x,z);
 const around=blockIndex.get(blockKey(Math.floor(x/cell),Math.floor(z/cell)))||EMPTY_BLOCKS;
 for(const k of around){
  if(k.mountableHeight>rise&&x>=k.l&&x<=k.r&&z>=k.t&&z<=k.b&&inside(x,z,k.q))rise=k.mountableHeight;
 }
 return rise;
}
