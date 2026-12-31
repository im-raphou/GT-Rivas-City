"""Install a reviewed per-source sidewalk clipping patch.
Only precomputed triangles from exact source provenance may replace original
visual sidewalks; physical curb/road/terrain are not modified. Runtime guards
confirm original vertices and source keys before changing anything.
"""
from pathlib import Path
import json,sys
R,F=map(Path,sys.argv[1:]);d=json.load(open(F/'boras-clip315.json'));rows=d['patches'];assert rows and d['verifiedSourceProvenance']
p=R/'src/places/core_street.js';s=p.read_text();a='const bins=new Map(), ax=(x,z)=>Math.floor(x/180)+\':\'+Math.floor(z/180), props=new Map();';assert s.count(a)==1
s=s.replace(a,a+'''\n const boras315Data='''+json.dumps(rows,separators=(',',':'),ensure_ascii=False)+''';
 const boras315Key=(a,b,j,n,w,type,side)=>[...a,...b].map(x=>x.toFixed(7)).join(',')+'|'+[j,n,w,type,side].join('|');
 const boras315Map=new Map(boras315Data.map(r=>[r.key,r])),boras315Audit=[];
 if(boras315Map.size!==boras315Data.length)throw Error('Boras315 duplicate source');
 function add315(color,origin,triangles){const key=color+':'+ax(origin[0],origin[2]);let r=bins.get(key);if(!r){r={a:[],color};bins.set(key,r);}const start=r.a.length/3;for(const t of triangles)for(const p of t)r.a.push(...p);return {key,start,vertices:r.a.length/3-start};}
 function stashBoras315(color,q,a,b,j,n,w,type,side=''){
  // Far from the reviewed local public road, zero changes.
  const hit=Math.abs(q[0][0]-419.3095)<40&&Math.abs(q[0][2]+1368.3183)<40?boras315Map.get(boras315Key(a,b,j,n,w,type,side)):null;
  if(!hit){stash(color,q);return;}
  if(hit.color!==color||hit.orig.length!==q.length||q.some((v,i)=>v.some((x,k)=>Math.abs(x-hit.orig[i][k])>1e-6)))throw Error('Boras315 source geometry mismatch');
  const out=add315(color,q[0],hit.tris);const newWalls=[];
  for(const [a,b] of hit.newWalls||[]){const c=[b[0],heightAt(b[0],b[2])+.016,b[2]],d=[a[0],heightAt(a[0],a[2])+.016,a[2]];if(a[1]-d[1]>.005||b[1]-c[1]>.005)newWalls.push([a,b,c],[a,c,d]);}
  const sideOut=newWalls.length?add315(colors.curb,q[0],newWalls):null;
  boras315Audit.push({id:hit.key,type,side,orig:q,out,sideOut,newWalls:newWalls.length});
 }
''')
a='const ex=-dz/len,ez=dx/len,n=Math.ceil(len/.94);';assert s.count(a)==1;s=s.replace(a,a+'\n   const local315=Math.min(a[0],b[0])<459.31&&Math.max(a[0],b[0])>379.31&&Math.min(a[1],b[1])<-1328.31&&Math.max(a[1],b[1])>-1408.32;')
a='stash(c,[p(j-1,-w/2,.081),p(j,-w/2,.081),p(j,w/2,.081),p(j-1,w/2,.081)]);';assert s.count(a)==1;s=s.replace(a,'if(local315)stashBoras315(c,[p(j-1,-w/2,.081),p(j,-w/2,.081),p(j,w/2,.081),p(j-1,w/2,.081)],a,b,j,n,w,"top");else '+a)
a='stash(colors.curb,[p(j-1,k*w,.082),p(j,k*w,.082),p(j,k*w,.016),p(j-1,k*w,.016)]);';assert s.count(a)==1;s=s.replace(a,'if(local315)stashBoras315(colors.curb,[p(j-1,k*w,.082),p(j,k*w,.082),p(j,k*w,.016),p(j-1,k*w,.016)],a,b,j,n,w,"wall",k);else '+a)
a="return {plazaPaving,crossingOffsets,mappedFurniture,pabloWalk,sidewalks:curbGrid.lists.length,";assert s.count(a)==1;s=s.replace(a,"if(boras315Audit.length!==boras315Data.length)throw Error('Boras315 source patches not all applied');\n return {boras315Audit,plazaPaving,crossingOffsets,mappedFurniture,pabloWalk,sidewalks:curbGrid.lists.length,")
p.write_text(s);(R/'inventario/BORAS-ACERAS-v315.json').write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
print('applied',len(rows))
