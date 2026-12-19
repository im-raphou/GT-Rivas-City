/* Offline waypoint routing using connected shared OpenStreetMap vertices. */
const RivasWaypoints=(()=>{
 const noDrive=new Set(['footway','steps','path','cycleway','pedestrian','bridleway','corridor','platform','construction','proposed']);
 const noWalk=new Set(['motorway','motorway_link','construction','proposed']);
 const valid=p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1]);
 const xy=p=>[p[0],p[1]],key=p=>Math.round(p[0]*100)+','+Math.round(p[1]*100);
 const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const dedupe=ps=>ps.filter((p,i)=>!i||len(ps[i-1],p)>1e-6);
 function build(ways,mode){
  const excluded=mode==='drive'?noDrive:noWalk,seen=new Map(),nodes=[],edges=[],adj=[],unique=new Set();
  function node(p){const k=key(p);if(!seen.has(k)){seen.set(k,nodes.length);nodes.push(p);adj.push([]);}return seen.get(k);}
  for(const w of ways){
   if(!Array.isArray(w)||!Array.isArray(w[0])||excluded.has(w[2]))continue;
   let prior=-1;
   for(const p of w[0]){
    if(!valid(p)){prior=-1;continue;}
    const at=node(xy(p));
    if(prior>=0&&prior!==at){
     const k=Math.min(prior,at)+':'+Math.max(prior,at);
     if(!unique.has(k)){unique.add(k);const d=len(nodes[prior],nodes[at]);if(d>1e-7){adj[prior].push({to:at,d});adj[at].push({to:prior,d});edges.push({a:prior,b:at,d});}}
    }
    prior=at;
   }
  }
  const component=new Int32Array(nodes.length).fill(-1);let id=0;
  for(let i=0;i<nodes.length;i++){
   if(component[i]>=0)continue;const todo=[i];component[i]=id;
   while(todo.length)for(const e of adj[todo.pop()])if(component[e.to]<0){component[e.to]=id;todo.push(e.to);}
   id++;
  }
  return {nodes,edges,adj,component};
 }
 function snap(p,g){
  let best=null,dd=Infinity;
  for(const e of g.edges){
   const a=g.nodes[e.a],b=g.nodes[e.b],dx=b[0]-a[0],dz=b[1]-a[1];
   const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(e.d*e.d)));
   const x=a[0]+t*dx,z=a[1]+t*dz,d=(p[0]-x)**2+(p[1]-z)**2;
   if(d<dd-1e-8){dd=d;best={edge:e,t,p:[x,z]};}
  }
  if(best)best.off=Math.sqrt(dd);return best;
 }
 class Heap{
  constructor(){this.items=[];}
  static before(a,b){return a.f<b.f||(a.f===b.f&&a.i<b.i);}
  push(item){const q=this.items;let i=q.length;q.push(item);while(i>0){const p=(i-1)>>1;if(!Heap.before(item,q[p]))break;q[i]=q[p];i=p;}q[i]=item;}
  pop(){const q=this.items,first=q[0],last=q.pop();if(q.length){let i=0;while(i*2+1<q.length){let c=i*2+1;if(c+1<q.length&&Heap.before(q[c+1],q[c]))c++;if(!Heap.before(q[c],last))break;q[i]=q[c];i=c;}q[i]=last;}return first;}
 }
 function solve(from,to,g){
  const f=from.edge,t=to.edge;
  if(f===t)return {road:dedupe([from.p,to.p]),meters:Math.abs(from.t-to.t)*f.d};
  if(g.component[f.a]!==g.component[t.a])return null;
  const h=new Heap(),cost=new Float64Array(g.nodes.length).fill(Infinity),prev=new Int32Array(g.nodes.length).fill(-1);
  function add(i,n,via){if(n>=cost[i]-1e-9)return;cost[i]=n;prev[i]=via;h.push({i,g:n,f:n+len(g.nodes[i],to.p)});}
  add(f.a,from.t*f.d,-1);add(f.b,(1-from.t)*f.d,-1);
  let best=Infinity,goal=-1;
  while(h.items.length){
   const k=h.pop();if(k.f>=best-1e-9)break;if(k.g!==cost[k.i])continue;
   if(k.i===t.a||k.i===t.b){const n=k.g+(k.i===t.a?to.t:1-to.t)*t.d;if(n<best){best=n;goal=k.i;}}
   for(const e of g.adj[k.i])add(e.to,k.g+e.d,k.i);
  }
  if(goal<0)return null;
  const road=[to.p];for(let i=goal;i>=0;i=prev[i])road.push(xy(g.nodes[i]));road.push(from.p);
  return {road:dedupe(road.reverse()),meters:best};
 }
 function create(ways){
  const data=Array.isArray(ways)?ways:[],graphs={};
  function route(start,finish,options={}){
   if(!valid(start)||!valid(finish))return null;
   const mode=options.mode==='drive'?'drive':'walk';
   const limit=Number.isFinite(options.maxSnap)?Math.max(0,options.maxSnap):(mode==='drive'?65:55);
   const a=xy(start),b=xy(finish);
   const direct=reason=>({kind:'direct',reason,points:dedupe([a,b]),road:[],connectors:[],distance:len(a,b),roadDistance:0});
   const g=graphs[mode]||(graphs[mode]=build(data,mode));
   if(!g.edges.length)return direct('no-roads');
   const from=snap(a,g),to=snap(b,g);
   if(from.off>limit||to.off>limit)return direct('off-network');
   const res=solve(from,to,g);if(!res)return direct('disconnected');
   const connectors=[];
   if(from.off>.001)connectors.push([a,from.p]);if(to.off>.001)connectors.push([to.p,b]);
   return {kind:'road',reason:null,road:res.road,connectors,points:dedupe([a,...res.road,b]),distance:from.off+res.meters+to.off,roadDistance:res.meters};
  }
  return {route};
 }
 return {create};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=RivasWaypoints;
