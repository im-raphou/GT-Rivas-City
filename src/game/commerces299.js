/* Public business names independently confirmed on their official websites.
   Geometry is a thin, opaque, representative exterior treatment supported by
   real runtime walls. No copied logos, image textures, doors, or interiors. */
const commerces299=(()=>{
 const records=[],meshes=[],atlas=document.createElement('canvas'),W=1024,H=512,TW=256,TH=128;
 atlas.width=W;atlas.height=H;const ctx=atlas.getContext('2d');ctx.clearRect(0,0,W,H);
 const texture=new T.CanvasTexture(atlas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 const signMaterial=new T.MeshStandardMaterial({map:texture,roughness:.72,side:T.DoubleSide});
 let signCount=0;
 function tile(name){
  const i=signCount++,x=(i%4)*TW,y=Math.floor(i/4)*TH,trend=name==='Trend Cars',quien=name==='Quien Lo Busca Lo Encuentra';
  ctx.fillStyle=trend?'#21282b':quien?'#f2ede1':'#30383e';ctx.fillRect(x,y,TW,TH);
  if(!trend){ctx.strokeStyle='#c2c9c8';ctx.lineWidth=2;ctx.strokeRect(x+4,y+4,TW-8,TH-8);}
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=trend?'#fa5845':quien?'#404650':'#f1f0e9';
  if(quien){ctx.font='800 25px Arial, sans-serif';ctx.fillStyle='#39485f';ctx.fillText('QUIEN LO BUSCA',x+TW/2,y+TH*.36,TW-18);ctx.fillStyle='#994d48';ctx.fillText('LO ENCUENTRA',x+TW/2,y+TH*.67,TW-18);}else{let f=36;while(f>13){ctx.font='600 '+f+'px Arial, sans-serif';if(ctx.measureText(name).width<TW-22)break;f--;}ctx.fillText(name,x+TW/2,y+TH/2,TW-20);}
  return [(x+3)/W,1-(y+TH-3)/H,(x+TW-3)/W,1-(y+3)/H];
 }
 function facadeMaterial(width,height,edge,type,start,total,reverse){
  const c=document.createElement('canvas');c.width=Math.min(1536,Math.max(512,Math.round(width*48)));c.height=384;
  const w=c.width,h=c.height,g=c.getContext('2d'),upper=.62*h,glassEnd=.94*h;
  const finish=()=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return new T.MeshStandardMaterial({map:t,roughness:.82,side:T.DoubleSide});};
  // Painted procedural materials referenced from public exterior photographs;
  // no photo textures, exact windows, entrance or interior geometry is reproduced.
  if(type==='palacio681'){
   const stoneH=.54*h,band=.045*h,cols=Math.max(8,Math.round(width/.57)),rows=Math.max(7,Math.round(height*.54/.32));
   g.fillStyle='#bba384';g.fillRect(0,0,w,h);
   const stones=['#c3ab8d','#beaa8c','#cbb69a','#bd9f82','#cfb99c','#ba9e83','#c3ae93'];
   // Variable stone lengths and slightly irregular edges, deliberately
   // generated rather than sampling the historical photo.
   let rng=681920;const rand=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296);
   for(let j=0;j<rows;j++){const yy=j*stoneH/rows,sh=stoneH/rows;let xx=-w/cols*(j%2)*.5;
    while(xx<w){const sw=w/cols*(.6+.95*rand()),m=Math.max(.6,w*.0008),f=rand();
     g.fillStyle=stones[Math.floor(rand()*stones.length)];g.beginPath();g.moveTo(xx+m,yy+m+sh*.06*rand());g.lineTo(xx+sw*.65,yy+m+sh*.08*rand());g.lineTo(xx+sw-m,yy+m+sh*.13*rand());g.lineTo(xx+sw-m-sh*.07,yy+sh-m);g.lineTo(xx+sw*.22,yy+sh-m-sh*.06*rand());g.lineTo(xx+m,yy+sh-m-sh*.13*rand());g.closePath();g.fill();
     if(f>.48){g.fillStyle='#98765a18';g.fillRect(xx+sw*.18,yy+sh*.2,sw*.58,sh*.17);}
     xx+=sw;
    }
   }
   for(let i=0;i<850;i++){const x=rand()*w,y=rand()*stoneH;g.fillStyle=i%3===0?'#987a5c1f':'#e3cfb522';g.fillRect(x,y,1+rand()*2.2,1+rand()*2.4);}
   // A narrow horizontal burgundy awning band and dark, opaque reflective glazing.
   g.fillStyle='#59403b';g.fillRect(0,stoneH-band*.30,w,band*1.35);
   g.fillStyle='#863d3d';g.fillRect(0,stoneH-band*.12,w,band*.77);
   g.fillStyle='#6d635b';g.fillRect(0,stoneH+band,w,h-stoneH-band);
   const y0=stoneH+band*1.8,gh=h-y0-h*.035;
   const grad=g.createLinearGradient(0,y0,w,y0+gh);grad.addColorStop(0,'#67736b');grad.addColorStop(.30,'#445654');grad.addColorStop(.60,'#4e6464');grad.addColorStop(1,'#697c7c');
   g.fillStyle=grad;g.fillRect(w*.025,y0,w*.95,gh);
   g.fillStyle='#aa7160';g.fillRect(w*.025,y0+h*.025,w*.95,h*.045);
   g.fillStyle='#56544c';g.fillRect(w*.485,y0,w*.030,gh);g.fillRect(0,h*.965,w,h*.035);
   g.fillStyle='#aaa39a';for(const u of [.025,.25,.485,.515,.75,.975])g.fillRect(u*w-2,y0,4,gh);
   // Small recessed-looking decorative panes on the upper stone, visually approximate.
   for(const u of [.22,.60,.74]){g.fillStyle='#6a4b35';g.fillRect(u*w-w*.025,stoneH*.63,w*.054,stoneH*.14);g.fillStyle='#465453';g.fillRect(u*w-w*.017,stoneH*.65,w*.036,stoneH*.105);}
   return finish();
  }
  if(type==='quien681'){
   // Grey speckled masonry and stationery storefront, from the municipal
   // exterior photo; keep all openings symbolic and opaque.
   g.fillStyle='#a5a39a';g.fillRect(0,0,w,h);
   const cols=Math.max(6,Math.round(width/.64)),rows=Math.max(8,Math.round(height/.42));
   const tones=['#9d9c95','#aaa9a1','#b2b1a9','#a3a29b','#a7a69f','#9f9e96'];
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){g.fillStyle=tones[(i*7+j*11+i*j)%tones.length];g.fillRect(i*w/cols,(j*h/rows)+.6,w/cols-.5,h/rows-.75);}
   for(const y of [.23,.34,.59,.65]){g.fillStyle='#b7ad9e';g.fillRect(0,y*h,w,h*.016);}
   // Horizontal upper window group, not a counted window survey.
   for(const [a,b] of [[.08,.44],[.56,.91]]){const x=a*w,pw=(b-a)*w,y=h*.38,hh=h*.18;
    g.fillStyle='#58534d';g.fillRect(x,y,pw,hh);
    g.fillStyle='#827f72';g.fillRect(x+4,y+4,pw-8,hh*.64);
    g.fillStyle='#455a72';g.fillRect(x+4,y+hh*.64,pw-8,hh*.34-3);
    g.fillStyle='#575b5c';for(let k=1;k<3;k++)g.fillRect(x+pw*k/3-2,y,4,hh);
   }
   // The lower level is represented with closed, opaque commercial material.
   g.fillStyle='#666866';g.fillRect(w*.05,h*.75,w*.90,h*.23);
   for(let j=0;j<16;j++){g.fillStyle=j%2?'#737775':'#606562';g.fillRect(w*.05,h*.75+j*h*.23/16,w*.90,h*.23/16-.75);}
   g.fillStyle='#66645a';g.fillRect(0,h*.985,w,h*.015);
   return finish();
  }
  if(type==='trendUpper'){g.fillStyle='#303638';g.fillRect(0,0,w,h);g.strokeStyle='#191f22';g.lineWidth=1.5;for(let i=1,n=Math.max(2,Math.round(width/1.82));i<n;i++){g.beginPath();g.moveTo(i*w/n,0);g.lineTo(i*w/n,h);g.stroke();}for(let i=1,n=Math.max(1,Math.round(height/.67));i<n;i++){g.beginPath();g.moveTo(0,i*h/n);g.lineTo(w,i*h/n);g.stroke();}return finish();}
  if(type==='volkswagen'){
   g.fillStyle='#b9bdbe';g.fillRect(0,0,w,h);
   const grad=g.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#6f848b');grad.addColorStop(.38,'#9babad');grad.addColorStop(.63,'#52676f');grad.addColorStop(1,'#889a9d');
   g.fillStyle=grad;g.fillRect(.035*w,.10*h,.93*w,.80*h);
   g.fillStyle='#555e62';for(let i=1,n=Math.max(4,Math.round(width/1.55));i<n;i++)g.fillRect(w*i/n-2,.10*h,4,.80*h);
   g.fillRect(.035*w,.48*h,.93*w,4);
   g.fillStyle='#bfc2c2';g.fillRect(0,.04*h,w,.06*h);g.fillRect(0,.90*h,w,.10*h);g.fillRect(.57*w,.10*h,.16*w,.80*h);
   g.fillStyle='#9da3a6';g.fillRect(.57*w,.49*h,.16*w,.006*h);
   return finish();
  }
  if(type==='flexicar'){
   g.fillStyle='#d5ccba';g.fillRect(0,0,w,h);g.fillStyle='#ccc1ac';g.fillRect(0,.94*h,w,.06*h);
   const x=(v)=>reverse?w-(v-start)*w/width:(v-start)*w/width;
   const groups=[[.04,.18],[.24,.30],[.38,.52],[.56,.70],[.76,.81],[.85,.98]];
   for(const [a,b]of groups){const x0=Math.min(x(a*total),x(b*total)),x1=Math.max(x(a*total),x(b*total)),pw=x1-x0;if(x1<0||x0>w)continue;
    g.fillStyle='#d76529';g.fillRect(x0,.40*h,pw,.54*h);g.fillStyle='#41575d';g.fillRect(x0+pw*.055,.418*h,pw*.89,.50*h);
    g.fillStyle='#d76529';g.fillRect(x0,.58*h,pw,.04*h);g.fillRect(x0,.75*h,pw,.014*h);
    if(pw>w*.075)for(let k=1;k<3;k++)g.fillRect(x0+pw*k/3-2,.40*h,4,.54*h);
   }
   return finish();
  }
  g.fillStyle='#252b2e';g.fillRect(0,0,w,h);
  const grad=g.createLinearGradient(0,0,0,upper);grad.addColorStop(0,'#41474a');grad.addColorStop(.28,'#303638');grad.addColorStop(1,'#20272a');g.fillStyle=grad;g.fillRect(0,0,w,upper);
  const cols=Math.max(2,Math.round(width/1.82)),rows=Math.max(2,Math.round(height*.62/.67));
  g.lineWidth=1.5;g.strokeStyle='#191f22';for(let i=1;i<cols;i++){g.beginPath();g.moveTo(i*w/cols,0);g.lineTo(i*w/cols,upper);g.stroke();}
  for(let i=1;i<rows;i++){g.beginPath();g.moveTo(0,i*upper/rows);g.lineTo(w,i*upper/rows);g.stroke();}
  const glass=g.createLinearGradient(0,upper,w*.2,glassEnd);glass.addColorStop(0,'#74878e');glass.addColorStop(.38,'#52696f');glass.addColorStop(.7,'#3c535a');glass.addColorStop(1,'#6c7776');
  g.fillStyle=glass;g.fillRect(0,upper,w,glassEnd-upper);
  const gc=Math.max(3,Math.round(width/1.6));g.fillStyle='#1f2c32';for(let i=0;i<=gc;i++)g.fillRect(i*w/gc-2,upper,4,glassEnd-upper);
  g.fillRect(0,upper-4,w,6);g.fillRect(0,glassEnd-4,w,h-glassEnd+4);
  // Two upper glazing patches on the wide facade are visible in the public photo.
  // Opaque symbolic glazing, not openings/access or an interior reconstruction.
  if(edge===1){for(const x of [.72,.88]){g.fillStyle='#171d21';g.fillRect((x-.04)*w,.39*h,.08*w,.09*h);g.fillStyle='#607278';g.fillRect((x-.035)*w,.397*h,.07*w,.075*h);g.fillStyle='#30373b';g.fillRect(x*w-1,.397*h,2,.075*h);}}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  return new T.MeshStandardMaterial({map:t,roughness:.82,side:T.DoubleSide});
 }
 for(const rec of commerces299Data){
  const {a,ux,uz,nx,nz}=rec,out={...rec,patches:[]};
  const reverse=ux*nz+uz*(-nx)<0;
  for(const p of rec.patches){
   const [u0,y0,u1,y1]=p.bounds,v=(u,y)=>[a[0]+u*ux+nx*p.offset,y,a[1]+u*uz+nz*p.offset],vertices=[v(u0,y0),v(u1,y0),v(u1,y1),v(u0,y1)];
   const uv=p.kind==='sign'?tile(rec.name):[0,0,1,1],xs=reverse?[uv[2],uv[0]]:[uv[0],uv[2]],tc=[[xs[0],uv[1]],[xs[1],uv[1]],[xs[1],uv[3]],[xs[0],uv[3]]];
   const pos=[],coords=[];for(const i of [0,1,2,0,2,3]){pos.push(...vertices[i]);coords.push(...tc[i]);}
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(coords,2));geo.computeVertexNormals();geo.computeBoundingSphere();
   const material=p.kind==='sign'?signMaterial:facadeMaterial(u1-u0,y1-y0,rec.edge,p.kind==='facadeUpper'?'trendUpper':rec.facadeType,rec.facadeStart+u0,rec.facadeTotal,reverse);
   const mesh=new T.Mesh(geo,material);mesh.name='Commerce299 · '+rec.name+' · '+rec.edge+' · '+p.kind;mesh.receiveShadow=true;scene.add(mesh);meshes.push(mesh);out.patches.push({...p,vertices,mesh});
  }
  records.push(out);
 }
 texture.needsUpdate=true;
 return globalThis.__RIVAS_QA===true?{records,meshes}:null;
})();
