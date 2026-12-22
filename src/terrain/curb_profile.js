/* Urban curb profile: explicit mapped sidewalks plus parallel mapped pedestrian lines.
   A width/15cm curb is an interpretation, not surveyed engineering. */
const curbGrid=(()=>{
 const map=new Map(),roads=new Map(),crossMap=new Map(),cell=16;
 const lists=[], explicit=D.coreDetails.sidewalks||[];
 const supported=new Set(['residential','tertiary','secondary','unclassified','living_street','primary']);
 const city=D.bounds;
 const key=(x,z)=>Math.floor(x/cell)+':'+Math.floor(z/cell);
 function index(store,a,b,width,val){
  for(let j=Math.floor((Math.min(a[0],b[0])-width)/cell);j<=Math.floor((Math.max(a[0],b[0])+width)/cell);j++)
   for(let k=Math.floor((Math.min(a[1],b[1])-width)/cell);k<=Math.floor((Math.max(a[1],b[1])+width)/cell);k++){
    const n=j+':'+k,arr=store.get(n)||[];arr.push(val);store.set(n,arr);
   }
 }
 function hit(a,x,z){const [A,B,C,D,L]=a,f=Math.max(0,Math.min(1,((x-A)*C+(z-B)*D)/L));return Math.hypot(x-A-C*f,z-B-D*f);}
 function seg(a,b,w){const dx=b[0]-a[0],dz=b[1]-a[1];return [a[0],a[1],dx,dz,dx*dx+dz*dz,w];}
 function add(row){
  const [q,s,w,derived]=row;lists.push(row);
  for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],v=seg(a,b,w*.5);if(v[4]>.03)index(map,a,b,w*.52,v);}
 }
 for(const [q,s,t] of explicit)add([q,s,t==='yes'?2.30:1.55,false]);
 add([suizaSurvey.walk,'paving_stones',suizaSurvey.width,'suiza-draped']);
 for(const q of covibarEntornoData.curbs)add([q,'paving_stones',1.64,'covibar-draped']);
 for(const q of covibarNorthStreetData.curbs)add([q,'paving_stones',1.64,'covibar-norte-draped']);
 const inferredCross=[];
 for(const [q,w,t] of D.r){
  if(!supported.has(t)&&t!=='service')continue;
  for(let i=1;i<q.length;i++){
   const a=q[i-1],b=q[i],v=seg(a,b,w*.5);
   if(v[4]>.05)index(roads,a,b,Math.max(9,w*.5+4),v);
  }
 }
 for(const [q,w,t] of D.r){
  if(t!=='footway'||q.length<2)continue;
  let chain=[];
  const flush=()=>{if(chain.length>=2)add([chain,'paving_stones',1.64,true]);chain=[];};
  for(let i=1;i<q.length;i++){
   const a=q[i-1],b=q[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
   if(L<.70||L>165){flush();continue;}
   const leg=Math.ceil(L/4.2),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
   for(let j=0;j<leg;j++){
    const u=j/leg,v=(j+1)/leg,from=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],to=[a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v],
          x=(from[0]+to[0])*.5,z=(from[1]+to[1])*.5;
    if(x<city[0]+1||x>city[2]-1||z<city[1]+1||z>city[3]-1){flush();continue;}
    const r=roads.get(key(x,z))||[];
    const corridor=r.filter(t=>hit(t,x,z)<t[5]+2.7&&hit(t,x,z)>Math.max(1.42,t[5]-.25)&&
       Math.abs((dx*t[2]+dz*t[3])/Math.sqrt(t[4]))>.86);
    const crowded=r.some(t=>hit(t,x,z)<t[5]-.27&&Math.abs((dx*t[2]+dz*t[3])/Math.sqrt(t[4]))<.68);
    if(crowded){inferredCross.push([x,z]);flush();continue;}
    if(!corridor.length||(map.get(key(x,z))||[]).some(t=>hit(t,x,z)<t[5]+.22)){flush();continue;}
    if(chain.length===0)chain=[from,to];
    else if(Math.hypot(chain.at(-1)[0]-from[0],chain.at(-1)[1]-from[1])<.05)chain.push(to);
    else{flush();chain=[from,to];}
   }
  }
  flush();
 }
 const crossings=[...(D.coreDetails.crossings||[]).flatMap(q=>[q[0],q.at(-1)]),...inferredCross];
 for(const p of crossings)index(crossMap,p,p,2.4,p);
 function heightNearCrossing(x,z){
  let b=.152;
  for(const [a,c] of crossMap.get(key(x,z))||[]){
   const r=Math.hypot(x-a,z-c);b=Math.min(b,.025+.127*Math.max(0,Math.min(1,(r-.70)/1.44)));
  }
  return b;
 }
 function carriageway(x,z,dx=0,dz=0){
  if(bohemiosAprons.has(x,z))return true;
  const L=Math.hypot(dx,dz);
  return (roads.get(key(x,z))||[]).some(t=>hit(t,x,z)<t[5]-.24&&
   (L<.001||Math.abs((dx*t[2]+dz*t[3])/(L*Math.sqrt(t[4])))<.74));
 }
 function rise(x,z){
  if(carriageway(x,z))return 0;
  const list=map.get(key(x,z));
  if(!list?.length)return 0;
  if(!list.some(t=>hit(t,x,z)<t[5]-.035))return 0;
  return heightNearCrossing(x,z);
 }
 return {rise,carriageway,heightNearCrossing,lists,count:map.size,explicit:explicit.length,derived:lists.length-explicit.length,lowered:crossings.length};
})();
