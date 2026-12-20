/* Lightweight measured OSM footprints. Heights without applicable OSM attributes are estimates. */
const expansionBuildings=(()=>{
 // CV-B01: repeated modules of the same Regenta block; the elbow and
 // short cap are not regular modules. Retain the survey polygon per piece.
 const regentaCandidates=new Set(['594718511','594718512','594718513','594718514','594718515']);
 const regentaFamily={accepted:[],excluded:[]};
 // CV-B02: two offset-end modules at the west side of Regenta. Short cap,
 // crossbar and irregular corner are not repeats of this footprint.
 const westRegentaCandidates=new Set(['594718516','594718518','594718519','594718520','594718521']);
 const westRegentaFamily={accepted:[],excluded:[]};
 const regentaArea=q=>Math.abs(q.reduce((a,[x,z],i)=>{
  const [u,v]=q[(i+1)%q.length];return a+x*v-z*u;
 },0))/2;
 const tiles=new Map(),palettes={
  apartments:[0xb3917c,0xa96e58,0xb57d64,0xc0ad95,0xbba599,0xad8171],
  house:[0xd0b79e,0xc49679,0xd3c4ae,0xc69580,0xc3ac91,0xcca57b],
  institution:[0xb09e8b,0xadaea6],shed:[0xa0a5a1,0x969b98],shops:[0xacaead,0xc3b9a2],canopy:[0xb0aaa2]
 };
 const wall=new T.MeshStandardMaterial({vertexColors:true,roughness:.89,side:T.DoubleSide});
 const roof=new T.MeshStandardMaterial({vertexColors:true,roughness:.98,side:T.DoubleSide});
 wall.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec3 facade; varying vec3 vLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLocal=facade;');
  shader.fragmentShader='varying vec3 vLocal;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 grids=vLocal.xy;vec2 f=fract(grids);vec2 dv=max(vec2(.01),fwidth(grids));
   vec2 bay=floor(grids);float r=fract(sin(dot(bay+vec2(floor(vLocal.z)*.43,0.),vec2(12.9898,78.233)))*43758.5453);
   float type=floor(vLocal.z),hasWindows=fract(vLocal.z)*2.;
   float modern=step(1.5,type),jam=modern*step(.55,fract(bay.x*.333));
   float aa=1.-smoothstep(.21,.98,max(dv.x,dv.y));
   vec2 low=vec2(.23+jam*.09,.24+modern*.055),high=vec2(.77-jam*.085,.81);
   vec2 taper=smoothstep(low-dv*.6,low+vec2(.038,.042)+dv*.6,f)*(1.-smoothstep(high-vec2(.04,.04)-dv*.5,high+dv*.5,f));
   float mixWin=taper.x*taper.y*hasWindows*aa;
   vec2 band=smoothstep(low-vec2(.07),low,f)*(1.-smoothstep(high,high+vec2(.07),f));
   diffuseColor.rgb*=1.-aa*.12*band.x*band.y+aa*modern*.057*(2.*step(.33,fract(bay.x*.333))-1.);
   diffuseColor.rgb*=1.-aa*.12*(1.-smoothstep(.025,.061,f.y));
   vec3 tint=mix(vec3(.096,.132,.148),vec3(.205,.251,.254),r*.75+smoothstep(.62,.85,f.y)*.25);
   float mullion=1.-smoothstep(.015,.045,abs(f.x-.5));
   tint=mix(tint,vec3(.30,.30,.275),mullion*.53);
   if(type>3.5){
    vec2 uv=vec2(grids.x*9.,grids.y*40.);
    uv.x+=mod(floor(uv.y),2.)*.5;
    float joints=smoothstep(.43,.50,max(abs(fract(uv.x)-.5),abs(fract(uv.y)-.5)));
    float crisp=1.-smoothstep(.2,.8,max(fwidth(uv.x),fwidth(uv.y)));
    diffuseColor.rgb*=1.-.17*joints*crisp-.12*(1.-smoothstep(0.,.04,min(f.y,1.-f.y)));
    vec2 reg0=vec2(.24,.33),reg1=vec2(.76,.80);
    vec2 opening=smoothstep(reg0-dv,reg0+dv,f)*(1.-smoothstep(reg1-dv,reg1+dv,f));
    mixWin=opening.x*opening.y*hasWindows*aa;
    tint=mix(tint,vec3(.30,.29,.26),.55*(1.-smoothstep(.013,.052,abs(f.x-.5))));
   }
   diffuseColor.rgb=mix(diffuseColor.rgb,tint,mixWin*.86);
  `);
 };
 wall.customProgramCacheKey=()=> 'rivas-outskirts-v50';
 const emit=(g,p,y,c,u=0,v=0,w=0)=>{g.p.push(p[0],y,p[1]);g.c.push(c.r,c.g,c.b);if(g.a)g.a.push(u,v,w);};
 let rendered=0,bSize=0;
 const venueHuts=new Set(['221796000','221796001','221796002','221796003','221796004','221796005','221796006','1375201377']);
 for(const [q,height,kind,id,profile,floors] of EXPANSION.b){
  if(q.length<3||q.length>180||id==='221795999'||id==='445288558')continue;  // Permanent base behind the temporary stage is modeled with the venue, not as housing.
  // The mapped Regenta outline is exactly the union of ten surveyed parts.
  // Keep the original collision outline but do not render its coplanar
  // walls or the extra 8.5 m roof underneath the four-storey modules.
  if(id==='101623432'){
   const d=datumOf(q);
   blocks.push({q,l:d.l,r:d.r,t:d.t,b:d.b,kind:'expansionBuilding'});
   continue;
  }
  const venueHut=venueHuts.has(id);
  const area=regentaCandidates.has(id)?regentaArea(q):0;
  const regenta=area>=365&&area<=403&&q.length===5&&floors===4&&profile==='apartments'&&height===12.9;
  if(area)(regenta?regentaFamily.accepted:regentaFamily.excluded).push({id,area,floors,corners:q.length});
  const westArea=westRegentaCandidates.has(id)?regentaArea(q):0;
  const westRegenta=westArea>=405&&westArea<=418&&q.length===7&&floors===4&&profile==='apartments'&&height===12.9;
  if(westArea)(westRegenta?westRegentaFamily.accepted:westRegentaFamily.excluded).push({id,area:westArea,floors,corners:q.length});
  const d=datumOf(q),cx=(d.l+d.r)/2,cz=(d.t+d.b)/2,k=(Math.floor(cx/440))+':'+(Math.floor(cz/440));
  const A=tiles.get(k)||{walls:{p:[],c:[],a:[]},roofs:{p:[],c:[]}};
  const colors=palettes[profile]||palettes.house,seed=Number(id)%10007||1;
  const typical=profile==='shed'?2:profile==='shops'?3:1;
  const width=Math.max(2.6,Math.min(5.2,height*.43)),storeys=Math.max(1,floors||Math.round(height/2.95));
  const nearPueblo=cz>2900&&cx>2200&&cx<2850;
  const puebloPalette=[0xd9cdb7,0xcdbea1,0xded7c7,0xc1a586,0xb8856d,0xcbb99d];
  const color=new T.Color(venueHut?0xb7b8ad:regenta?0xad6e56:westRegenta?0xa96d57:nearPueblo?puebloPalette[Math.abs(seed)%puebloPalette.length]:colors[Math.abs(seed)%colors.length]),extent=(d.r-d.l)*(d.b-d.t);
  const textureGroup=(regenta||westRegenta)?4:profile==='apartments'?2+(seed%2===0?1:0):profile==='house'?1:0;
  const cRoof=new T.Color(venueHut?0x888c85:profile==='shed'||profile==='shops'||profile==='canopy'?0x999e9c:nearPueblo||profile==='house'?0xa0715e:0xa09383);
  const H=venueHut?2.65:Math.max(2.5,height),Y=d.cy+H;
  if(profile!=='canopy')blocks.push({q,l:d.l,r:d.r,t:d.t,b:d.b,kind:'expansionBuilding'});
  for(let i=0;i<q.length;i++){
   const a=q[i],b=q[(i+1)%q.length],L=Math.hypot(a[0]-b[0],a[1]-b[1]);if(L<.12)continue;
   const G0=Math.min(heightAt(...a)-.20,Y-.24),G1=Math.min(heightAt(...b)-.20,Y-.24),un=Math.max(1,Math.floor(L/(regenta?2.75:westRegenta?2.81:width+typical*.14)+.15));
   const part=color.clone().multiplyScalar(.92+(i%5)*.032),haveWindows=!venueHut&&profile!=='shed'&&profile!=='canopy'&&L>1.65?1:0;
   for(const [p,y,u,v] of [[a,G0,0,0],[b,G1,un,0],[b,Y,un,storeys],[a,G0,0,0],[b,Y,un,storeys],[a,Y,0,storeys]])
    emit(A.walls,p,y,part,u+.011,v,textureGroup+haveWindows*.5);
  }
  for(const tri of T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]))for(const i of tri)
   emit(A.roofs,q[i],Y,cRoof);
  tiles.set(k,A);rendered++;bSize+=extent;
 }
 for(const V of tiles.values())for(const [G,m] of [[V.walls,wall],[V.roofs,roof]]){
  if(!G.p.length)continue;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(G.p,3));g.setAttribute('color',new T.Float32BufferAttribute(G.c,3));
  if(G.a)g.setAttribute('facade',new T.Float32BufferAttribute(G.a,3));
  g.computeVertexNormals();g.computeBoundingSphere();const ob=new T.Mesh(g,m);ob.receiveShadow=true;scene.add(ob);
 }
 return {rendered,tiles:tiles.size,areaBoundingM2:Math.round(bSize),regentaFamily,westRegentaFamily};
})();
