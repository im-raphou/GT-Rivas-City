/* Local terrain model, layered on top of the IGN five-metre grid. */
const coreFeatures=D.coreDetails;
const hallLine=coreFeatures.hallBridge;
const hallStart=hallLine[0],mappedEnd=hallLine.at(-1);
const hallOutline=D.b.find(b=>b[2]==='hall')[0];
const ray=[mappedEnd[0]-hallStart[0],mappedEnd[1]-hallStart[1]];
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
let rearThreshold={t:1,index:-1,u:0};
hallOutline.forEach((a,i)=>{const b=hallOutline[(i+1)%hallOutline.length],s=[b[0]-a[0],b[1]-a[1]],rel=[a[0]-hallStart[0],a[1]-hallStart[1]],div=cross(ray,s);
 if(Math.abs(div)<1e-8)return;
 const t=cross(rel,s)/div,u=cross(rel,ray)/div;
 if(t>0&&t<rearThreshold.t&&u>0&&u<1)rearThreshold={t,index:i,u};
});
const hallThreshold=hallStart.map((v,i)=>v+ray[i]*rearThreshold.t);
const hallEnd=[...mappedEnd];
const hallDX=hallEnd[0]-hallStart[0],hallDZ=hallEnd[1]-hallStart[1],hallLength=Math.hypot(hallDX,hallDZ);
function hallMetric(x,z){
 const t=((x-hallStart[0])*hallDX+(z-hallStart[1])*hallDZ)/(hallLength*hallLength);
 return {t,side:((z-hallStart[1])*hallDX-(x-hallStart[0])*hallDZ)/hallLength};
}
function coreCut(x,z){
 if(x<-66||x>-32||z<47||z>78)return 0;
 const {t,side}=hallMetric(x,z);
 if(t<.025||t>.71||Math.abs(side)>6.8)return 0;
 const u=Math.sin(Math.PI*(t-.025)/.685), lateral=1-Math.min(1,(Math.abs(side)/6.8)**3.0);
 return -2.70*u*lateral;
}
// Update the same grid sampled by collision and rendering in the small southern cut.
for(let z=Math.max(0,Math.floor((46-H.z0)/H.step));z<=Math.min(H.rows-1,Math.ceil((79-H.z0)/H.step));z++)
 for(let x=Math.max(0,Math.floor((-67-H.x0)/H.step));x<=Math.min(H.cols-1,Math.ceil((-30-H.x0)/H.step));x++)
  H.data[z*H.cols+x]+=Math.round(100*coreCut(H.x0+x*H.step,H.z0+z*H.step));
// Low landscaped berms distinguish the public park and road. Heights are interpreted.
for(const [x,z,rx,rz,h] of D.eco?.hills||[]){
 for(let iz=Math.max(0,Math.floor((z-rz-H.z0)/H.step));iz<=Math.min(H.rows-1,Math.ceil((z+rz-H.z0)/H.step));iz++)
 for(let ix=Math.max(0,Math.floor((x-rx-H.x0)/H.step));ix<=Math.min(H.cols-1,Math.ceil((x+rx-H.x0)/H.step));ix++){
  const u=(H.x0+ix*H.step-x)/rx,v=(H.z0+iz*H.step-z)/rz,d=u*u+v*v;
  if(d<1)H.data[iz*H.cols+ix]+=Math.round(100*h*Math.pow(1-d,1.9));
 }
}
const fundLow=[[10.4,-160.9],[16.4,-160.1],[23.6,-157.9],[31.7,-154.74],[38.3,-150.7]];
const fundHigh=[[11.4,-157.1],[16.1,-156.95],[22.75,-153.78],[29.87,-149.58],[35.8,-145.9]];
const fundN=9,fundY=4.18,fundStart=3.00;
const fundDeck=[[-17.9,-129.3],[-13.7,-142.65],[-8.23,-149.93],[.9,-156.18],[6.62,-159.02],...fundHigh,[43.28,-137.4],[47.7,-126.25],[42.28,-107.48],[-2.08,-129.92]];
// The west edge of the forecourt is a graded apron, not a retaining wall across the street.
function fundDeckSurface(x,z){
 const ground=heightAt(x,z)+.017;
 if(x>=11)return Math.max(fundY,ground);
 let d=99;
 for(let i=1;i<5;i++){
  const a=fundDeck[i-1],b=fundDeck[i],dx=b[0]-a[0],dz=b[1]-a[1];
  const k=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
  d=Math.min(d,Math.hypot(x-a[0]-k*dx,z-a[1]-k*dz));
 }
 const u=Math.max(Math.min(1,d/5.5),Math.max(0,Math.min(1,(x-6)/5)));
 return ground+(Math.max(ground,fundY)-ground)*u*u*(3-2*u);
}
function fundInside(x,z,q){
 let yes=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const a=q[i],b=q[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;
}
const fundMix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const fundStepOutline=[...fundLow,...fundHigh.slice().reverse()];
// A short landing reconciles the stair datum with the surveyed terrain.
 // The same triangles provide the rendered pavement and the walking surface.
 const fundLanding=(()=>{
  const outer=fundLow.map((p,i)=>{
   const q=fundHigh[i],d=projected(p,q);
   return fundMix(p,q,-1.37/d);
  }),tri=[];
  const point=(k,i,t)=>{
   const [x,z]=fundMix(fundMix(fundLow[i],fundLow[i+1],k),fundMix(outer[i],outer[i+1],k),t);
   const ground=heightAt(x,z)+.043;
   return [x,fundStart+(ground-fundStart)*t*t*(3-2*t),z];
  };
  for(let i=0;i<fundLow.length-1;i++){
   const m=Math.ceil(projected(fundLow[i],fundLow[i+1])/.65),n=5;
   for(let j=0;j<m;j++)for(let k=0;k<n;k++){
    const a=point(j/m,i,k/n),b=point((j+1)/m,i,k/n),c=point((j+1)/m,i,(k+1)/n),d=point(j/m,i,(k+1)/n);
    tri.push([a,b,c],[a,c,d]);
   }
  }
  function at(x,z){
   if(x<8||x>42||z<-164||z>-148)return null;
   for(const [a,b,c] of tri){
    if(x<Math.min(a[0],b[0],c[0])||x>Math.max(a[0],b[0],c[0])||z<Math.min(a[2],b[2],c[2])||z>Math.max(a[2],b[2],c[2]))continue;
    const P=b[0]-a[0],Q=b[2]-a[2],R=c[0]-a[0],S=c[2]-a[2],D=P*S-Q*R;
    const u=((x-a[0])*S-(z-a[2])*R)/D,w=((z-a[2])*P-(x-a[0])*Q)/D;
    if(u>=-1e-5&&w>=-1e-5&&u+w<=1.00001)return a[1]+u*(b[1]-a[1])+w*(c[1]-a[1]);
   }return null;
  }
  return {tri,at};
 })();
function noCarStair(x,z,margin=.0){
 if(clarinSteps.near(x,z,margin))return true;
 if(x<8-margin||x>40+margin||z<-163-margin||z>-144+margin)return false;
 if(fundInside(x,z,fundStepOutline))return true;
 if(margin<=0)return false;
 for(let i=0;i<fundStepOutline.length;i++){
  const [a,b]=fundStepOutline[i],[c,d]=fundStepOutline[(i+1)%fundStepOutline.length],dx=c-a,dz=d-b;
  const u=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
  if(Math.hypot(x-a-dx*u,z-b-dz*u)<margin)return true;
 }
 return false;
}
function fundLevel(x,z,layer,currentY,radius){
 if(x<-23||x>51||z<-164||z>-105||radius>=.55)return null;
 for(let j=0;j<fundN;j++){
  const t0=j/fundN,t1=(j+1)/fundN,lo=fundLow.map((p,i)=>fundMix(p,fundHigh[i],t0)),hi=fundLow.map((p,i)=>fundMix(p,fundHigh[i],t1));
  if(fundInside(x,z,[...lo,...hi.reverse()])){
   const yy=fundStart+(fundY-fundStart)*(j+1)/fundN;
   if(Math.abs(currentY-yy)<.52)return {layer:'hallNorth',y:yy,hit:null};
  }
 }
 if(fundInside(x,z,fundDeck)){
  const y=fundDeckSurface(x,z);
  if(Math.abs(currentY-y)<.47)return {layer:'ground',y,hit:null};
 }
 const landing=fundLanding.at(x,z);
 if(landing!==null&&Math.abs(currentY-landing)<.32)return {layer:'ground',y:landing,hit:null};
 if(layer==='hallNorth'&&Math.abs(currentY-heightAt(x,z))<.32)return {layer:'ground',y:heightAt(x,z),hit:null};
 return null;
}
const rampPoints=coreFeatures.hallRamp.slice().reverse();
const rampSegments=rampPoints.slice(1).map((b,i)=>{
 const a=rampPoints[i];return {id:'hallRamp',a,b,width:i===1?1.78:2.24,ya:heightAt(...a)+.088,yb:heightAt(...b)+.088};
});
const rawPiruli=D.interchange.footbridge;
const pedDx=rawPiruli[1][0]-rawPiruli[0][0],pedDz=rawPiruli[1][1]-rawPiruli[0][1],pedLen=Math.hypot(pedDx,pedDz);
const pedP=(d)=>[rawPiruli[0][0]+d*pedDx/pedLen,rawPiruli[0][1]+d*pedDz/pedLen];
const pa=pedP(-3.10),pb=pedP(pedLen+3.46),pedY=Math.max(heightAt(...pa),heightAt(...pb))+.44;
const piruliDecks=[
 {id:'piruliWalk',a:pa,b:rawPiruli[0],width:3.40,ya:heightAt(...pa)+.055,yb:pedY},
 {id:'piruliWalk',a:rawPiruli[0],b:rawPiruli[1],width:3.40,ya:pedY,yb:pedY},
 {id:'piruliWalk',a:rawPiruli[1],b:pb,width:3.40,ya:pedY,yb:heightAt(...pb)+.055}
];
const hAp=[hallStart[0]-hallDX/hallLength*2.35,hallStart[1]-hallDZ/hallLength*2.35];
const coreDecks=[
 ...piruliDecks,
 {id:'hallSouth',a:hAp,b:hallStart,width:2.55,ya:heightAt(...hAp)+.04,yb:heightAt(...hallStart)+.09,join:true},
 {id:'hallSouth',a:hallStart,b:hallEnd,width:2.55,ya:heightAt(...hallStart)+.09,yb:-1.45},
 {id:'hallFront',a:[-5.83,1.23],b:[-15.64,25.92],width:5.48,ya:heightAt(-5.83,1.23)+.055,yb:-.85},
 {id:'hallStair',a:coreFeatures.hallSteps[0],b:coreFeatures.hallSteps.at(-1),width:4.85,ya:heightAt(...coreFeatures.hallSteps[0])+.055,yb:-2.30,steps:9},
 ...rampSegments
];
function coreDeckProjection(deck,x,z){
 const dx=deck.b[0]-deck.a[0],dz=deck.b[1]-deck.a[1],L=Math.hypot(dx,dz);
 const u=((x-deck.a[0])*dx+(z-deck.a[1])*dz)/L,lat=((z-deck.a[1])*dx-(x-deck.a[0])*dz)/L,t=Math.max(0,Math.min(1,u/L));
 const f=deck.steps?Math.floor(t*deck.steps+.0001)/deck.steps:t;
 return {u,lat,nx:dz/L,nz:-dx/L,L,y:deck.ya+(deck.yb-deck.ya)*f};
}
function coreFootLevel(x,z,layer,currentY,radius){
 if(radius>=.55||x<-174||x>45||z<-169||z>85)return null;
 const fund=fundLevel(x,z,layer,currentY,radius);if(fund)return fund;
 let groundExit=null;
 for(const d of coreDecks){
  const k=coreDeckProjection(d,x,z),touch=Math.abs(k.lat)<d.width*.5-radius*.48;
  if(!touch)continue;
  if(layer===d.id){
   if(k.u>=-.20&&k.u<=k.L+.17&&Math.abs(currentY-k.y)<.64)return {layer:d.id,y:k.y,hit:null};
   if((k.u>k.L&&Math.abs(currentY-heightAt(x,z))<.55)||(k.u<0&&Math.abs(currentY-heightAt(x,z))<.65))
    groundExit={layer:'ground',y:heightAt(x,z),hit:null};
  }else if(layer==='ground'&&k.u>=0&&k.u<=k.L){
   const oldDifference=Math.abs(currentY-k.y);
   if(oldDifference<(k.u<2.1||k.u>k.L-1.6?.57:.23))return {layer:d.id,y:k.y,hit:null};
  }
 }
 return groundExit;
}
/* Bellavista: use one walkable height function for both the mesh and the controls. */
const bellaBridge=(()=>{
 const q=D.bella?.bridge;if(!q||q.length<2)return null;
 const a=q[0],b=q.at(-1),dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L;
 function axis(t,side=0){return [a[0]+t*dx+side*uz,a[1]+t*dz-side*ux];}
 const H0=heightAt(...a),H1=heightAt(...b);
 const sy=(p,t)=>{const u=Math.max(0,Math.min(1,t)),s=u*u*(3-2*u);
  const mid=Math.min(1,Math.max(0,Math.min(u,1-u)*7)),base=H0+(H1-H0)*s;
  return (1-.08*mid)*base+.08*mid*heightAt(...p)+(.065+mid*.28);
 };
 function height(t){
  const u=Math.max(0,Math.min(1,t)),core=sy(axis(u),u),m=Math.min(1,u*7,(1-u)*7);
  const c=[-1.325,-.65,0,.65,1.325].map(k=>heightAt(...axis(u,k)));
  // A continuous panel must clear the highest part of its cross-section, not just the centreline.
  return Math.max(core,Math.max(...c)+.10+.08*m);
 }
 function navigation(x,z,layer,currentY,radius){
  if(x<1649||x>1691||z<24||z>53)return null;
  const u=(x-a[0])*ux+(z-a[1])*uz,v=(z-a[1])*ux-(x-a[0])*uz, y=height(u/L),g=heightAt(x,z);
  if(layer==='bellaWalk'){
   if(Math.abs(v)>1.325-radius*.55)return null;
   if(u>=-.18&&u<=L+.18&&Math.abs(currentY-y)<.52)return {layer:'bellaWalk',y,hit:null};
   if((u<.00||u>L)&&Math.abs(currentY-g)<.56)return {layer:'ground',y:g,hit:null};
   return null;
  }
  if(layer==='ground'&&Math.abs(v)<1.325-radius*.55&&u>=-.05&&u<=L+.05&&(u<1.6||u>L-1.6)&&Math.abs(currentY-y)<.50)
   return {layer:'bellaWalk',y,hit:null};
  return null;
 }
 return {a,b,L,ux,uz,height,axis,navigation};
})();
