/* Grimey Factory, Cincel 2. Original reconstruction of the frontage shown on
   grimey.com/pages/shop/factory and official Block Party footage.
   Original materials and generic lettering; no video frames or mural art included. */
const grimeyFactory=(()=>{
 const pt=[414.6,756.41],r=D.b.find(b=>b[3]==='670998132');
 D.poi.push(['Grimey Factory · Cincel 2',pt]);
 if(!r)return {pt,facade:false};
 const [q,h]=r,a=q.at(-1),b=q[0],L=projected(a,b);
 if(L<14||L>16)return {pt,facade:false};
 const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,e={a,dx,dz,nx:dz,nz:-dx};
 const base=datumOf(q).cy,top=base+h;
 const ground=u=>heightAt(...localPt(e,u,.09));
 const sill=u=>Math.min(base+.86,Math.max(base-.10,ground(u)+.045));
 const angle=-Math.atan2(dz,dx),parts={upper:0,showcases:0,signs:0};
 const pigment=(color,roughness=.85,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const black=pigment(0x171b1b,.57,.13), cap=pigment(0x314d43,.55,.18), concrete=pigment(0xbebcaa), rails=pigment(0x292d2e,.6,.16), blind=pigment(0x393834);
 function box(u,y,v,w,hh,d,m,shadow=false) {
  const mesh=new T.Mesh(new T.BoxGeometry(w,hh,d),m);
  const [x,z]=localPt(e,u,v);mesh.position.set(x,y,z);mesh.rotation.y=angle;
  mesh.castShadow=shadow;mesh.receiveShadow=true;scene.add(mesh);return mesh;
 }
 const bricks=document.createElement('canvas');bricks.width=1024;bricks.height=512;
 const g=bricks.getContext('2d');g.fillStyle='#b9aaa1';g.fillRect(0,0,1024,512);
 const shades=['#906147','#a87352','#804e38','#b58260','#b48157','#986447','#87593f'];
 for(let j=0;j<90;j++)for(let i=-1;i<72;i++){
  const seed=Math.abs(Math.sin(j*31.22+i*12.18)*43758.5453)%1;
  g.fillStyle=shades[Math.floor(seed*shades.length)];
  g.fillRect(i*15+(j%2?7:0),j*5.7,14,4.8);
 }
 const lo=Math.min(...[0,L/4,L/2,.75*L,L].map(ground))-.23;
 mural(bricks,e,L/2,(lo+top)/2,.041,L-.018,top-lo);
 box(L/2,top-.044,.067,L+.05,.088,.15,cap,true);
 const band=base+3.00,concreteBar=base+4.91;
 box(L/2,concreteBar,.072,L-.06,.103,.071,concrete);
 for(const f of [.025,.278,.512,.748,.988])box(L*f,(band+.33+top)/2,.069,.094,top-band-.33,.067,concrete);
 // Upper openings: upright blue glass, one shallow transom and two tall columns.
 const glassUpper=[0x4e7794,0x6a91a9,0x577e99,0x7a9cad].map(x=>pigment(x,.27,.25));
 const glassLower=[0x293d3d,0x304045,0x3e4c4a,0x2d393c].map(x=>pigment(x,.37,.22));
 function glazed(u,low,high,w,glass,kind,i){
  const y=(high+low)/2,H=high-low,t=.095;
  box(u,y,.075,w+.115,H+.10,.058,black,true);
  box(u,y,.103,w,H,.035,rails);
  const C=kind==='upper'?[0,.34,.65,1]:[0,.31,.68,1],R=kind==='upper'?[0,.24,.55,1]:[0,.24,.77,1];
  for(let m=1;m<C.length;m++)for(let n=1;n<R.length;n++){
   const X=C[m]-C[m-1],Y=R[n]-R[n-1];
   const p=(C[m]+C[m-1]-1)*.5*w;
   box(u+p,high-(R[n]+R[n-1])*.5*H,.127,X*w-t,Y*H-t,.017,glass[(i+m+n)%glass.length]);
  }
 }
 for(const [i,f] of [.113,.33,.557,.801].entries()){
  glazed(L*f,band+.34,base+4.50,L*[.137,.151,.161,.173][i],glassUpper,'upper',i);
  parts.upper++;
 }
 // Street-level glass ends at the sloping existing modeled apron, not datumOf.
 for(const [i,f] of [.105,.307,.508,.76].entries()){
  const u=L*f,w=L*[.146,.155,.171,.188][i];
  const y=Math.max(sill(u-w*.4),sill(u+w*.4));
  glazed(u,y+.228,band-.30,w,glassLower,'store',i);
  box(u,y+.113,.108,w,.226,.069,black);
  if(i===1||i===2){
   for(const s of [-1,1])box(u+s*.114,y+1.00,.157,.021,.235,.055,concrete);
  }
  parts.showcases++;
 }
 // Original neutral cladding on piers; no reproduction of the photo posters.
 for(const [i,f] of [.026,.209,.413,.629,.924].entries()){
  const u=L*f, y=sill(u),w=L*[.044,.039,.043,.052,.059][i];
  box(u,(y+band-.28)/2,.071,w,band-.28-y,.062,i%2?blind:concrete);
 }
 // Continuous black projecting fascia, with three separate signs as in the
 // reference. Ordinary typesetting rather than the logo or photo montage.
 box(L/2,band,.22,L+.02,.52,.36,black,true);
 for(const [i,f] of [.907,.618,.206].entries()){
  const u=L*f,w=L*.117;
  box(u,band,.427,w,.33,.028,rails);
  for(const s of [-1,1]){
   box(u,band+s*.155,.447,w,.013,.012,concrete);
   box(u+s*(w/2-.008),band,.447,.014,.31,.012,concrete);
  }
  const glyphs=document.createElement('canvas');glyphs.width=512;glyphs.height=100;
  const ink=glyphs.getContext('2d');ink.fillStyle='#f3f0e5';ink.textAlign='center';ink.textBaseline='middle';
  ink.font='700 75px system-ui';ink.fillText('G R I M E Y',256,51,490);
  mural(glyphs,e,u,band,.458,w*.93,.279);
  parts.signs++;
 }
 for(const f of [.76,.422,.057])sign('F A C T O R Y',e,L*f,band,.418,L*.12,.207,'#b5b3aa');
 // Facade uplights sit above the fascia; the glow is local to the wall.
 const lamps=new T.Group();lamps.name='Grimey · iluminación de fachada';scene.add(lamps);
 const lightFace=pigment(0xcbb796,.46,.18);
 const glow=document.createElement('canvas');glow.width=64;glow.height=128;
 const gl=glow.getContext('2d'), pixels=gl.createImageData(64,128);
 for(let j=0;j<128;j++)for(let i=0;i<64;i++){
  const h=(127-j)/127, u=(i-31.5)/(4+h*28), k=(j*64+i)*4;
  pixels.data[k]=255;pixels.data[k+1]=211;pixels.data[k+2]=157;
  pixels.data[k+3]=Math.round(250*Math.exp(-2.2*u*u-2.8*h)*Math.min(1,h*37)*Math.max(0,1-h*h*h));
 }
 gl.putImageData(pixels,0,0);
 const glowTex=new T.CanvasTexture(glow);glowTex.colorSpace=T.SRGBColorSpace;
 const glowMat=new T.MeshBasicMaterial({map:glowTex,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.88,toneMapped:false,side:T.DoubleSide});
 for(const f of [.222,.451,.676,.91]){
  const u=L*f;box(u,band+.325,.24,.188,.095,.15,rails);
  box(u,band+.376,.23,.145,.024,.105,lightFace);
  const m=new T.Mesh(new T.PlaneGeometry(1.48,1.98),glowMat);
  const [x,z]=localPt(e,u,.145);m.position.set(x,band+1.30,z);m.rotation.y=angle;lamps.add(m);
 }
 lamps.visible=false;
 return {pt,facade:true,lights:lamps,id:r[3],face:[a,b],length:L,parts,groundRange:[ground(0),ground(L)]};
})();
