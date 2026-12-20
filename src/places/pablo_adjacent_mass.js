/* PI-02 · initial typology, not surveyed façades.
   COAM 1980 records low-rise cooperative design. Photo-backed neighboring
   exteriors justify the family of stepped tops/recessed galleries, not the
   count or exact location of any window on these five blocks. */
const pabloAdjacentMass=(()=>{
 const defs=[
  ['669292049',5,1,[.08,.32,.55,.77],0xb88370],
  ['669292051',1,5,[.08,.35,.64,.82],0xbe8870],
  ['669292052',4,0,[.11,.38,.61,.80],0xba8073],
  ['669292053',5,1,[.08,.31,.57,.79],0xba846f],
  ['669292054',1,5,[.13,.37,.60,.82],0xb4806e]
 ];
 const batches=new Map(),details=new Map(),reports=[];
 const finish={
  metal:[0xabaaa0,.70,.14], posts:[0xb9ad99,.88,.03],
  frame:[0xa59c88,.80,.08], stone:[0xb9ae9d,.97,.01],
  glazing:[0x657879,.38,.07], shutter:[0x9b8a73,.90,.02], lining:[0x8d7a69,.96,0],
  reveal:[0x694e43,.96,0]
 };
 function detail(role,e,u,h,v,w,hh,d){
  if(w<=0||hh<=0||d<=0)return;
  const [x,z]=localPt(e,u,v),set=details.get(role)||[];
  set.push([x,h,z,w,hh,d,-Math.atan2(e.dz,e.dx)]);details.set(role,set);
 }
 function trimRole(color){
  if(color===pale)return 'stone';if(color===wood)return 'shutter';if(color===glass)return 'glazing';return 'reveal';
 }
 function bakeFinish(){
  const o=new T.Object3D(),g=new T.BoxGeometry(1,1,1);
  for(const [role,vals] of details){
   const [color,roughness,metalness]=finish[role];
   const m=new T.MeshStandardMaterial({color,roughness,metalness});
   if(role==='glazing'||role==='shutter'||role==='metal'){
    m.onBeforeCompile=s=>{
     s.vertexShader='varying vec3 piFinish;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npiFinish=position;');
     const terms=role==='glazing'?[
      'float p=pow(clamp(piFinish.y+.53,0.,1.),1.75);',
      'vec3 reflected=mix(vec3(.30,.38,.36),vec3(.88,1.08,1.18),p);',
      'vec2 slope=vec2(piFinish.x*piFinish.y,piFinish.y*1.35+piFinish.x*.16);',
      'float broad=1.-smoothstep(.20,.49,abs(slope.y-.12));',
      'float mullionFade=smoothstep(.04,.40,abs(piFinish.x));',
      'diffuseColor.rgb*=reflected*(.75+mullionFade*.12+broad*.18);'
      ]:role==='shutter'?[
      'float f=fract((piFinish.y+.5)*16.);',
      'float piAA=1.-smoothstep(.065,.25,fwidth(piFinish.y)*16.);',
      'diffuseColor.rgb*=1.-.19*piAA*(1.-smoothstep(.07,.20,f));'
      ]:[
      'float edge=smoothstep(.30,.51,abs(piFinish.y));',
      'diffuseColor.rgb*=mix(1.,.84,edge);'
      ];
     s.fragmentShader='varying vec3 piFinish;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+terms.join('\n'));
    };m.customProgramCacheKey=()=>'pi02-detail-'+role;
   }
   const mesh=new T.InstancedMesh(g,m,vals.length);
   for(const [i,[x,y,z,w,h,d,yaw]] of vals.entries()){
    o.position.set(x,y,z);o.rotation.y=yaw;o.scale.set(w,h,d);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);
   }
   mesh.name='PI-02 · '+role;mesh.castShadow=role!=='glazing'&&role!=='shutter';mesh.receiveShadow=role!=='glazing';
   mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();scene.add(mesh);
  }
 }
 function wallFinish(color,base){
  const m=new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.96});
  const code=[
   'varying vec3 piMineral;',
   'float piHash(vec3 v){return fract(sin(dot(v,vec3(73.89,37.43,91.27)))*19743.872);}',
   'float piNoise(vec3 v){',
   '  vec3 q=floor(v), r=fract(v);r=r*r*(3.-2.*r);',
   '  return mix(mix(mix(piHash(q),piHash(q+vec3(1.,0.,0.)),r.x),mix(piHash(q+vec3(0.,1.,0.)),piHash(q+vec3(1.,1.,0.)),r.x),r.y),',
   '             mix(mix(piHash(q+vec3(0.,0.,1.)),piHash(q+vec3(1.,0.,1.)),r.x),mix(piHash(q+vec3(0.,1.,1.)),piHash(q+vec3(1.,1.,1.)),r.x),r.y),r.z);',
   '}'
  ].join('\n');
  m.onBeforeCompile=s=>{
   s.uniforms.piBase={value:base};
   s.vertexShader='varying vec3 piMineral;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npiMineral=position;');
   s.fragmentShader=code+'\nuniform float piBase;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float piP=piNoise(piMineral*vec3(.74,1.15,.82));
    float piStreak=piNoise(piMineral*vec3(2.42,.25,2.38));
    float piWidth=max(length(dFdx(piMineral)),length(dFdy(piMineral)));
    float piFine=1.-smoothstep(.026,.12,piWidth);
    float piAggregate=(piHash(floor(piMineral*61.))-.5)*piFine;
    float piGrade=piMineral.y-piBase;
    float piBaseBand=(1.-smoothstep(.42,.54,piGrade));
    float piMuted=(1.-smoothstep(.36,1.75,piGrade))*smoothstep(.23,.72,piStreak);
    float piScale=.94+.15*piP+.074*piAggregate-.12*piBaseBand-.09*piMuted;
    diffuseColor.rgb*=piScale;
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.93,1.017,1.07),piBaseBand*.59+piMuted*.26);
   `);
  };m.customProgramCacheKey=()=>'pi02-mineral-render';return m;
 }
 const roof=0xa28879,pale=0xc6b7a3,dark=0x8c6255,shade=0x68544c,glass=0x536468,wood=0x8d7a69;
 const signed=p=>Math.sign(p.reduce((a,[x,z],i)=>{const [u,v]=p[(i+1)%p.length];return a+x*v-z*u;},0))||1;
 function edge(p,i){const a=p[i],b=p[(i+1)%p.length],L=projected(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,s=signed(p);return {a,b,L,dx,dz,nx:dz*s,nz:-dx*s};}
 let baseForWall=0;
 function tri(col,...p){
  const mineral=col!==roof;
  const key=mineral?col+':'+baseForWall:col;
  if(!batches.has(key))batches.set(key,{col,mineral,base:baseForWall,pts:[]});
  batches.get(key).pts.push(...p.flat());
 }
 function quad(col,a,b,c,d){tri(col,a,b,c);tri(col,a,c,d);}
 function flat(p,y,col){
  for(const i of T.ShapeUtils.triangulateShape(p.map(a=>new T.Vector2(...a)),[])){
   const [a,b,c]=i.map(j=>p[j]);
   if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0)i.reverse();
   tri(col,...i.map(j=>[p[j][0],y,p[j][1]]));
  }
 }
 function skin(e,h0,h1,c){
  const [x,z]=e.a,[u,v]=e.b;
  const pts=[[x,h0(e.a),z],[u,h0(e.b),v],[u,h1,v],[x,h1,z]];
  if(e.nx*(-e.dz)+e.nz*e.dx<0)pts.reverse();
  quad(c,...pts);
 }
 function inShape(p,q){return p.every((a,k)=>Array.from({length:11},(_,n)=>n/10).every(t=>{const b=p[(k+1)%p.length];return fundInside(mixR(a[0],b[0],t),mixR(a[1],b[1],t),q);}));}
 for(const [id,front,back,sections,color] of defs){
  const row=D.b.find(b=>b[3]===id);if(!row)continue;
  const [q]=row,k=datumOf(q),Y=k.cy,L=Number(D.coreFacade?.[id]?.[0]||row[5]);
  baseForWall=Y;
  const view=edge(q,front), rear=edge(q,back), a=view.L;
  const top=5.60+Math.min(4,L)*.61, nominal=L*2.85+.22;
  const split=[0,.265*a,.51*a,.755*a,a];
  const windows=(e,j,n,lowerOnly)=>{
   const u=(j+.52)*e.L/n,w=j%4===0?1.14:.84;
   for(const h of lowerOnly?[3.93]:[3.93,6.54]){
    detail('reveal',e,u,Y+h,.048,w+.16,1.32,.102);
    const panel=j%4===0?'shutter':'glazing';
    detail(panel,e,u,Y+h,.102,w-.078,1.15,.048);
    for(const l of [-1,1])detail('frame',e,u+l*(w*.5-.006),Y+h,.142,.043,1.22,.065);
    for(const k of [-.589,.589])detail('frame',e,u,Y+h+k,.142,w+.024,.045,.066);
    detail('frame',e,u,Y+h,.153,.029,1.168,.039);
    detail('stone',e,u,Y+h-.637,.138,w+.19,.075,.216);
    if(panel==='shutter')detail('frame',e,u,Y+h+.567,.166,w+.006,.085,.081);
   }
  };
  const pub=(x,n,h)=>{const [u,v]=localPt(view,x,n);return [u,Y+h,v];};
  const face=(c,A,B,C,D,nx,ny,nz)=>{
   const u=B.map((v,i)=>v-A[i]),v=C.map((v,i)=>v-A[i]);
   const d=(u[1]*v[2]-u[2]*v[1])*nx+(u[2]*v[0]-u[0]*v[2])*ny+(u[0]*v[1]-u[1]*v[0])*nz;
   if(d<0)quad(c,D,C,B,A);else quad(c,A,B,C,D);
  };
  const band=(x,u,lo,hi,n,c,d=.15,role=trimRole(c))=>detail(role,view,(x+u)/2,Y+(lo+hi)/2,n,u-x,hi-lo,d);
  for(let i=0;i<q.length;i++){
   const e=edge(q,i);
   if(i===front){
    skin(e,p=>Math.min(Y-.43,heightAt(...p)-.38),Y+5.25,color);
    // Geometry rather than a dark decal: the gallery has a ceiling,
    // a setback back wall and solid slab spanning to original shell.
    const inset=1.16, shoulder=Math.min(1.0,a*.065), end=a-shoulder;
    face(shade,pub(shoulder,-inset,5.25),pub(end,-inset,5.25),pub(end,-inset,top),pub(shoulder,-inset,top),view.nx,0,view.nz);
    face(shade,pub(shoulder,0,top),pub(end,0,top),pub(end,-inset,top),pub(shoulder,-inset,top),0,-1,0);
    face(color,pub(0,0,5.25),pub(shoulder,0,5.25),pub(shoulder,0,top),pub(0,0,top),view.nx,0,view.nz);
    face(color,pub(end,0,5.25),pub(a,0,5.25),pub(a,0,top),pub(end,0,top),view.nx,0,view.nz);
    for(const [x,s] of [[shoulder,1],[end,-1]])face(dark,pub(x,0,5.25),pub(x,-inset,5.25),pub(x,-inset,top),pub(x,0,top),s*view.dx,0,s*view.dz);
    for(const y of [2.67,5.25,top])band(.018,a-.018,y-.057,y+.057,.004,pale,.20);
    for(const x of [shoulder,...split.slice(1,-1),end])band(x-.072,x+.072,5.25,top,-.03,pale,.16,'posts');
    for(const y of [5.45,5.69,5.94,6.20])band(shoulder,end,y-.013,y+.013,-.03,pale,.037,'metal');
    for(let x=shoulder;x<end;x+=1.02)band(x-.018,x+.018,5.27,6.22,-.03,pale,.035,'metal');
    for(let x=shoulder+.07;x<end-.04;x+=.27)band(x,x+.05,top-.037,top-.013,-.57,wood,1.13,'lining');
    for(let j=0;j<8;j++)windows(e,j,8,true);
   }else{
    skin(e,p=>Math.min(Y-.43,heightAt(...p)-.38),Y+top,color);
    if(i===back){
     for(let j=0;j<8;j++)windows(rear,j,8,false);
     edgeBox(pale,e,e.L*.5,Y+2.71,0,e.L-.025,.12,.17);
     edgeBox(pale,e,e.L*.5,Y+5.28,0,e.L-.025,.12,.17);
    }
   }
  }
  flat(q,Y+top,roof);
  const modules=[];
  for(const [j,t] of sections.entries()){
   const lo=t*a,hi=Math.min(a*.97,(t+(j%2===0?.146:.12))*a);
   for(const n of [1.32,1.72,2.38]){
    const p=[localPt(view,lo,-n),localPt(view,hi,-n),localPt(view,hi,-n-4.2),localPt(view,lo,-n-4.2)];
    if(!inShape(p,q))continue;
    const h=Y+nominal-[.32,.82,.39,.61][j];
    p.forEach((v,i)=>skin(edge(p,i),()=>Y+top-.025,h,color));
    flat(p,h,roof);
    const e=edge(p,0);
    for(const t of [.29,.71]){
     const u=t*e.L;
     detail('reveal',e,u,h-1.11,.044,.74,.92,.090);
     detail('glazing',e,u,h-1.11,.084,.625,.81,.053);
     detail('frame',e,u,h-1.11,.119,.034,.84,.042);
     detail('stone',e,u,h-1.55,.097,.83,.08,.143);
    }
    modules.push({points:p,height:h});break;
   }
  }
  blocks.push({q,l:k.l,r:k.r,t:k.t,b:k.b,kind:'pi02-'+id});
  reports.push({id,q,view,rear,levels:L,modules,evidence:'cartographic footprint/level; typological massing and openings'});
 }
 bakeFinish();
 for(const {col:color,pts:p,mineral,base} of batches.values()){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();
  const o=new T.Mesh(g,mineral?wallFinish(color,base):new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.94}));o.name='Pablo Iglesias · PI-02';o.receiveShadow=true;o.castShadow=true;scene.add(o);
 }
 return reports;
})();
