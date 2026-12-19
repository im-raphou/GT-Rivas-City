/* La Espiral island: visible terrace materials and risers, aligned to the IGN
   0.20 m plan and the user's three oblique exterior views. No full-width roof,
   no new deck or collision surface is created; all pieces avoid the low lanes. */
const piruliIsland=(()=>{
 const polygons={
  north:[[-233.36,29.74],[-230.98,26.12],[-225.60,23.09],[-218.23,20.44],[-210.84,19.39],[-206.63,22.37],[-213.41,23.41],[-220.0,24.45],[-226.38,26.50],[-230.36,29.52]],
  middle:[[-223.12,36.49],[-213.96,32.83],[-207.96,32.39],[-201.75,35.75],[-207.53,38.79],[-214.10,41.84],[-219.68,44.88],[-225.08,43.11]],
  redMid:[[-221.72,37.80],[-214.35,34.36],[-212.70,37.65],[-219.55,41.25]],
  east:[[-207.03,21.17],[-200.03,22.73],[-195.02,25.30],[-190.39,30.68],[-186.35,38.86],[-189.93,41.09],[-192.75,37.10],[-196.79,29.72],[-200.41,26.33],[-205.21,24.96]],
  south:[[-226.54,57.56],[-221.30,60.70],[-216.59,61.05],[-208.78,61.63],[-204.19,60.60],[-200.01,58.17],[-197.03,55.35],[-193.11,49.57],[-195.00,46.84],[-198.85,50.43],[-204.07,54.25],[-210.60,56.42],[-216.70,57.36],[-222.85,56.11]],
  sandNE:[[-201.50,23.4],[-197.00,25.8],[-193.0,30.0],[-196.6,30.4],[-200.1,28.2]]
 };
 const colors={pale:0xb8b3a5,chip:0x9d8b73,pave:0x997861,red:0xa76d58,redDeep:0x995744,stone:0xa6a292,gap:0x81796a,cap:0xb6b0a1,rail:0x617e7b,earth:0xa69577};
 const tess=new Map(),edges=new Map();
 function inside(x,z,p){
  let h=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)h=!h;}return h;
 }
 function safe(x,z,slack=.04){
  for(const r of tunnelRoutes){
   const h=nearestRoute(r,x,z);
   // A footprint can dress the adjacent terrace, never cover either traffic slot.
   if(h?.dist<r.width*.50+.34+slack&&h.s>.2&&h.s<r.total-.2)return false;
  }
  return !outsideCut(x,z);
 }
 function V(x,z,h){return[x,heightAt(x,z)+h,z];}
 const tri=(dest,a,b,c)=>dest.push(...a,...b,...c);
 function quad(dest,a,b,c,d){tri(dest,a,b,c);tri(dest,a,c,d);}
 function pave(q,c,lift){
  const dst=tess.get(c)||[];tess.set(c,dst);
  const a=Math.min(...q.map(p=>p[0])),b=Math.max(...q.map(p=>p[0])),s=Math.min(...q.map(p=>p[1])),n=Math.max(...q.map(p=>p[1])),g=.42;
  function hit(P){return inside(...P,q)&&safe(...P);}
  for(let x=a;x<b;x+=g)for(let z=s;z<n;z+=g){
   const A=[x,z],B=[x+g,z],C=[x+g,z+g],D=[x,z+g];
   if([A,B,C].every(hit))tri(dst,...[A,B,C].map(p=>V(...p,lift)));
   if([A,C,D].every(hit))tri(dst,...[A,C,D].map(p=>V(...p,lift)));
  }
 }
 function beam(c,a,b,w,h){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),L=v.length();if(L<.01)return;
  const o=new T.Object3D();o.position.copy(A).lerp(B,.50);o.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),v.normalize());
  o.scale.set(L,h,w);o.updateMatrix();if(!edges.has(c))edges.set(c,[]);edges.get(c).push(o.matrix);
 }
 function stripe(q,c,lift,w=.14,rails=false){
  for(let i=1;i<q.length;i++){
   const a=q[i-1],b=q[i],L=Math.hypot(a[0]-b[0],a[1]-b[1]),m=Math.max(1,Math.ceil(L/.83));
   for(let j=0;j<m;j++){
    const A=a.map((h,k)=>mixR(h,b[k],j/m)),B=a.map((h,k)=>mixR(h,b[k],(j+1)/m));
    if(!safe(...A,.14)||!safe(...B,.14))continue;
    beam(c,V(...A,lift),V(...B,lift),w,.176);
    if(rails){
     beam(colors.rail,V(...A,lift+.66),V(...B,lift+.66),.056,.059);
     if(j%2===0)beam(colors.rail,V(...A,lift+.12),V(...A,lift+.65),.058,.061);
    }
   }
  }
 }
 pave(polygons.north,colors.pale,.114);pave(polygons.middle,colors.pale,.084);
 pave(polygons.redMid,colors.redDeep,.118);pave(polygons.east,colors.red,.101);
 pave(polygons.south,colors.chip,.085);pave(polygons.sandNE,colors.earth,.121);
 stripe([[-233.25,29.63],[-228.70,26.22],[-223.30,23.59],[-216.79,21.71],[-211.11,20.35]],colors.cap,.18,.39);
 stripe([[-229.76,30.2],[-225.40,27.59],[-219.21,25.62],[-213.28,23.71]],colors.stone,.14,.245,true);
 stripe([[-224.2,39.14],[-221.1,41.64],[-217.73,42.57],[-213.29,40.31]],colors.cap,.18,.32);
 stripe([[-222.15,59.42],[-216.59,60.61],[-208.78,61.38],[-204.18,60.22],[-200.01,58.01],[-196.86,55.36],[-193.68,50.46]],colors.cap,.20,.43);
 stripe([[-218.19,58.23],[-211.74,58.76],[-205.24,57.89],[-200.76,55.93]],colors.stone,.15,.37);
 // Jointed low retaining risers on the grounded edge of the lower platform.
 // No seating is presumed: several low linear blocks read as terrace caps, not benches.
 const wallRuns=[
  [[-214.7,38.93],[-209.12,36.77],[-205.64,35.75]],
  [[-224.21,41.52],[-221.59,43.28],[-218.97,43.18]],
  [[-219.73,56.42],[-215.30,56.96],[-209.65,56.26],[-205.43,54.64]]
 ];
 for(const q of wallRuns){
  for(let i=1;i<q.length;i++){
   const a=q[i-1],b=q[i],N=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.66);
   for(let j=0;j<N;j++){
    const p=a.map((v,k)=>mixR(v,b[k],j/N)),e=a.map((v,k)=>mixR(v,b[k],(j+.965)/N));
    if(!safe(...p,.19)||!safe(...e,.19))continue;
    const h=.37;
    beam(j%3===0?colors.stone:colors.gap,V(...p,h*.49),V(...e,h*.49),.31,h);
    beam(colors.cap,V(...p,h+.045),V(...e,h+.045),.395,.088);
   }
  }
 }
 for(const [color,X] of tess){
  if(!X.length)continue;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(X,3));g.computeVertexNormals();
  const o=new T.Mesh(g,mat(color));o.receiveShadow=true;scene.add(o);
 }
 const cube=new T.BoxGeometry(1,1,1);
 for(const [color,arr] of edges){
  const m=new T.InstancedMesh(cube,mat(color),arr.length);for(let i=0;i<arr.length;i++)m.setMatrixAt(i,arr[i]);
  m.castShadow=true;m.receiveShadow=true;scene.add(m);
 }
 return {terracePatches:[...tess.values()].filter(x=>x.length).length,lowRiserRuns:wallRuns.length,roadFacesAdded:0};
})();
