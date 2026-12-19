/* CEIP La Escuela: OSM 32683502, public exterior only; no interior or copied photo. */
const schoolSite=(()=>{
 const site=[[-92.05,-120.12],[-104.99,-210.56],[-108.17,-216.72],[-112.1,-251.31],[-40.47,-272.91],[-31.62,-257.78],[-29.7,-254.5],[-20.83,-239.19],[-14.29,-224.29],[-12.29,-206.09],[-17.58,-188.41],[-32.27,-168.11],[-48.27,-143.02],[-58.67,-112.84]];
 const heights={'669089606':[9.8,'main'],'669089584':[5.95,'gym'],'669089598':[3.55,'low'],'669089602':[3.45,'low'],'669089607':[3.0,'utility'],'669089608':[3.35,'low'],'669089610':[3.0,'utility'],'669089600':[2.9,'cover'],'669089604':[2.85,'cover'],'669089609':[2.9,'cover']};
 const records=D.b.filter(b=>heights[b[3]]),layer=new Map();if(records.length<2)return null;
 function edge(a,b,n=1){const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1;return {a,b,L,dx:dx/L,dz:dz/L,nx:n*dz/L,nz:-n*dx/L};}
 function outline(q){const d=Math.sign(q.reduce((s,p,i)=>s+p[0]*q[(i+1)%q.length][1]-p[1]*q[(i+1)%q.length][0],0))||1;return q.map((a,i)=>edge(a,q[(i+1)%q.length],d));}
 const at=(p,h)=>[p[0],typeof h==='function'?h(p):h,p[1]];
 function tri(col,a,b,c){if(!layer.has(col))layer.set(col,[]);layer.get(col).push(...a,...b,...c);}
 function quad(col,a,b,c,d){tri(col,a,b,c);tri(col,a,c,d);}
 function flat(q,h,col){for(const [i,j,k] of T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]))tri(col,at(q[i],h),at(q[j],h),at(q[k],h));}
 function strip(a,b,w,col){const e=edge(a,b),off=(p,n)=>[p[0]+e.nx*n,p[1]+e.nz*n],q=[off(a,w/2),off(b,w/2),off(b,-w/2),off(a,-w/2)];flat(q,p=>heightAt(...p)+.068,col);}
 for(const [q,_,__,id] of records){
  const [h,type]=heights[id],es=outline(q),c=q.reduce((a,p)=>[a[0]+p[0]/q.length,a[1]+p[1]/q.length],[0,0]),y=heightAt(...c),roof=y+h;
  flat(q,roof,type==='gym'?0xadb4b0:type==='cover'?0x535550:0x9d998e);
  if(type==='cover'){
   for(const e of es){edgeBox(0x535550,e,e.L*.5,roof-.045,0,e.L+.03,.115,.11);if(e.L>5)for(const u of [.08,.52,.92]){
    const p=localPt(e,e.L*u,-.12),base=heightAt(...p),len=roof-base;edgeBox(0x6f776d,e,e.L*u,base+len*.5,-.12,.09,len,.09);
   }}continue;
  }
  for(const e of es){
   if(e.L<.17)continue;
   const A=at(e.a,p=>heightAt(...p)-.30),B=at(e.b,p=>heightAt(...p)-.30);
   quad(type==='gym'?0xbdb9ac:type==='low'?0xc2b09a:0xbf9a84,A,at(e.a,roof),at(e.b,roof),B);
   edgeBox(type==='gym'?0xa3a59b:0x535550,e,e.L*.5,roof-.09,.019,e.L+.10,.18,.23);
   if(type==='utility'||e.L<3||type==='gym')continue;
   const windows=Math.max(1,Math.floor(e.L/(type==='main'?3.12:3.58))),nFloors=type==='main'?3:1;
   for(let f=0;f<nFloors;f++){
    const wy=y+(type==='main'?1.66+2.72*f:1.75),width=Math.min(type==='main'?2.25:1.65,e.L/(windows+.28)*.78);
    if(type==='main')edgeBox(0xa59884,e,e.L*.5,wy-.69,.04,e.L,.13,.09);
    for(let i=0;i<windows;i++){
     const u=e.L*(i+.50)/windows;
     edgeBox(0x354c55,e,u,wy,.019,width,1.28,.074);
     edgeBox(i%4===0?0x70858a:0x5c757b,e,u,wy,.061,width-.10,1.16,.031);
     edgeBox(0xa3a59b,e,u,wy,.083,.045,1.14,.033);
     edgeBox(0xbdb9ac,e,u,wy-.68,.094,width+.12,.105,.15);
    }
   }
  }
  if(type==='gym'){
   // An original graphic in the site's color family, not a tracing of the public mural.
   for(const [ix,e] of [es[1],es[3]].entries()){
    if(!e)continue;
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=256;
    const g=canvas.getContext('2d');g.fillStyle=ix?'#c98655':'#f1ae72';g.fillRect(0,0,768,256);
    const shape=(c,p)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i++)i?g.lineTo(...p[i]):g.moveTo(...p[i]);g.closePath();g.fill();};
    shape('#50786d',[[0,163],[181,101],[384,147],[606,84],[768,114],[768,256],[0,256]]);
    shape('#eac764',[[0,35],[201,72],[399,2],[522,21],[340,110],[84,98],[0,111]]);
    shape('#d26870',[[0,192],[161,155],[366,198],[526,172],[768,216],[768,256],[0,256]]);
    const bx=ix?287:495,by=ix?124:118,r=ix?42:68;
    g.fillStyle='#be5545';g.strokeStyle='#654839';g.lineWidth=7;g.beginPath();g.arc(bx,by,r,0,Math.PI*2);g.fill();g.stroke();
    g.beginPath();g.moveTo(bx-r+6,by);g.lineTo(bx+r-6,by);g.moveTo(bx,by-r+6);g.lineTo(bx,by+r-6);g.stroke();
    mural(canvas,e,e.L*.50,y+2.88,.035,e.L*.975,5.19);
   }
  }
 }
 const courts=[[[ -95.66,-195.63],[-46,-196.24],[-45.70,-154.01],[-95.50,-153.56]],[[-46,-195.61],[-31.28,-195.70],[-31.31,-176.99],[-45.87,-176.87]]];
 for(const [index,[a,b,c,d]] of courts.entries()){
  const l=(a,b,t)=>[mixR(a[0],b[0],t),mixR(a[1],b[1],t)],p=(u,v)=>l(l(a,b,u),l(d,c,u),v);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++)flat([p(i/8,j/8),p((i+1)/8,j/8),p((i+1)/8,(j+1)/8),p(i/8,(j+1)/8)],k=>heightAt(...k)+.043,index?0x78949a:0x688791);
  for(const u of [.055,.50,.945])strip(p(u,.08),p(u,.92),.10,0xd9d3be);
  for(const v of [.08,.50,.92])strip(p(.055,v),p(.945,v),.10,0xd9d3be);
 }
 const per=outline(site),gate=per[5];
 for(const e of per){
  if(e.L<.3)continue;
  const n=Math.max(1,Math.ceil(e.L/2.5));
  for(let j=0;j<n;j++){
   const u=(j+.5)*e.L/n,p=localPt(e,u,.015),y=heightAt(...p),len=e.L/n;
   edgeBox(0xbdb9ac,e,u,y+.21,-.018,len+.03,.49,.30);
   for(const k of [.48,1.56])edgeBox(0x64726c,e,u,y+k,-.015,len,.069,.056);
   for(let i=0;i<4;i++){const a=u+len*(i/4-.39),q=localPt(e,a,0);edgeBox(0x64726c,e,a,heightAt(...q)+.88,-.018,i===0?.080:.029,1.77,.058);}
  }
 }
 const pos=localPt(gate,gate.L*.50,.06),y=heightAt(...pos);
 sign('CEIP LA ESCUELA',gate,gate.L*.50,y+1.49,.074,2.7,.39,'#ece8db','#34443e');
 blocks.push({q:site,l:-112.1,r:-12.29,t:-272.91,b:-112.84});
 for(const [c,vertices] of layer)if(vertices.length)vertexMesh(vertices,3,[['position',3,0]],mat(c));
 return {visit:[-24.65,-259.18],look:[-49.2,-246.64],muralVisit:[-48.10,-139.2],muralLook:[-54.5,-136.9],surfaceOnly:true,wayId:'32683502'};
})();
