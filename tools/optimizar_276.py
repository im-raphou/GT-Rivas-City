"""Equivalent broad-phase and redundant curb query elimination."""
from pathlib import Path
import sys
R=Path(sys.argv[1])
p=R/'src/terrain/curb_profile.js';s=p.read_text()
s=s.replace("const map=new Map(),roads=new Map(),crossMap=new Map(),cell=16;","const map=new Map(),roads=new Map(),crossMap=new Map(),cell=16,EMPTY=[];")
s=s.replace("const key=(x,z)=>Math.floor(x/cell)+':'+Math.floor(z/cell);","// Injective numeric keys for bounded integer cells, original string fallback.\n const cellKey=(a,b)=>a>=-1048576&&a<1048576&&b>=-524288&&b<524288?a*1048576+b:a+':'+b;\n const key=(x,z)=>cellKey(Math.floor(x/cell),Math.floor(z/cell));")
s=s.replace("const n=j+':'+k,arr=store.get(n)||[];","const n=cellKey(j,k),arr=store.get(n)||[];")
s=s.replace("function hit(a,x,z){const [A,B,C,D,L]=a,f=Math.max(0,Math.min(1,((x-A)*C+(z-B)*D)/L));return Math.hypot(x-A-C*f,z-B-D*f);}","""function hit(a,x,z){const A=a[0],B=a[1],C=a[2],D=a[3],L=a[4],f=Math.max(0,Math.min(1,((x-A)*C+(z-B)*D)/L));return Math.hypot(x-A-C*f,z-B-D*f);}
 // For a boolean distance test, avoid the square root only when the
 // squared values have a wide floating-point separation. Use the exact
 // original hypot comparison at boundaries, infinities and tiny values.
 function hitBelow(a,x,z,lim){
  if(!(lim>0))return false;
  const A=a[0],B=a[1],C=a[2],D=a[3],L=a[4],f=Math.max(0,Math.min(1,((x-A)*C+(z-B)*D)/L));
  const dx=x-A-C*f,dz=z-B-D*f,s=dx*dx+dz*dz,r=lim*lim,m=Math.max(s,r,1);
  if(Number.isFinite(m)&&Math.abs(s-r)>m*2e-12)return s<r;
  return Math.hypot(dx,dz)<lim;
 }""")
s=s.replace("for(const [a,c] of crossMap.get(key(x,z))||[])","for(const [a,c] of crossMap.get(key(x,z))||EMPTY)")
s=s.replace("for(const t of roads.get(key(x,z))||[])","for(const t of roads.get(key(x,z))||EMPTY)")
s=s.replace("if(hit(t,x,z)<t[5]-.24&&","if(hitBelow(t,x,z,t[5]-.24)&&")
s=s.replace(""" function rise(x,z){
  if(carriageway(x,z))return 0;
  const list=map.get(key(x,z));
  if(!list?.length)return 0;
  if(!list.some(t=>hit(t,x,z)<t[5]-.035))return 0;
  return heightNearCrossing(x,z);
 }
 function surfaceBlocked(x,z){
  if(carriageway(x,z))return true;
  const list=map.get(key(x,z));
  if(!list?.length)return false;
  for(const t of list)if(hit(t,x,z)<t[5]-.035)return true;
  return false;
 }""",""" function sidewalkBlocked(x,z){
  const list=map.get(key(x,z));if(!list?.length)return false;
  for(const t of list)if(hitBelow(t,x,z,t[5]-.035))return true;
  return false;
 }
 function rise(x,z){
  if(carriageway(x,z)||!sidewalkBlocked(x,z))return 0;
  return heightNearCrossing(x,z);
 }
 function surfaceBlocked(x,z){return carriageway(x,z)||sidewalkBlocked(x,z);}""")
s=s.replace("return {rise,carriageway,surfaceBlocked,heightNearCrossing,lists,count:","return {rise,carriageway,surfaceBlocked,sidewalkBlocked,heightNearCrossing,lists,count:")
assert 'function sidewalkBlocked' in s and 'hitBelow(t,x,z,t[5]-.24)' in s
p.write_text(s)
# Preserve calls with deliberate road-side exceptions. Replace only direct
# short-circuit predicates which already rule out carriageway.
files=list((R/'src').rglob('*.js'))
for f in files:
 s=f.read_text();new=s.replace('!curbGrid.carriageway(x,z)&&!curbGrid.rise(x,z)','!curbGrid.surfaceBlocked(x,z)').replace('!curbGrid.carriageway(...p)&&!curbGrid.rise(...p)','!curbGrid.surfaceBlocked(...p)').replace('curbGrid.carriageway(...p)||!!curbGrid.rise(...p)','curbGrid.surfaceBlocked(...p)').replace('!curbGrid.carriageway(x,z)&&!curbGrid.surfaceBlocked(x,z)&&!curbGrid.rise(x,z)','!curbGrid.surfaceBlocked(x,z)')
 if f.name=='covibar_entorno.js':
  new=new.replace("(kind==='paving'||!curbGrid.rise(x,z))","(kind==='paving'||!curbGrid.sidewalkBlocked(x,z))")
 if f.name=='jardines227.js':
  new=new.replace('safe(x,z)&&!curbGrid.surfaceBlocked(x,z)&&!edgeGuard','safe(x,z)&&!edgeGuard')
 if new!=s:f.write_text(new)
p=R/'src/game/colisiones-espaciales.js';s=p.read_text()
s=s.replace("""    const [a, b] = q[i],
      [c, d] = q[j];""","""    const a=q[i][0],b=q[i][1],c=q[j][0],d=q[j][1];""")
s=s.replace("const cell = 58,\n  blockIndex = new Map();","const cell = 58,\n  blockIndex = new Map(),EMPTY_BLOCKS=[];\nconst blockKey=(a,b)=>a>=-1048576&&a<1048576&&b>=-524288&&b<524288?a*1048576+b:a+':'+b;")
s=s.replace("const id = x + ':' + z,","const id = blockKey(x,z),")
s=s.replace("blockIndex.get(Math.floor(x / cell) + ':' + Math.floor(z / cell)) || []","blockIndex.get(blockKey(Math.floor(x/cell),Math.floor(z/cell)))||EMPTY_BLOCKS")
s=s.replace("blockIndex.get(Math.floor(x/cell)+':'+Math.floor(z/cell))||[]","blockIndex.get(blockKey(Math.floor(x/cell),Math.floor(z/cell)))||EMPTY_BLOCKS")
assert 'blockKey' in s and "blockIndex.get(Math.floor" not in s
p.write_text(s)
