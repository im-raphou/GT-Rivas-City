from pathlib import Path
import json,sys
R,F=map(Path,sys.argv[1:]);d=json.loads((F/'vivero_pabellon280.json').read_text())
e,n,ex,nx,ez,nz=json.loads((R/'data/relief.json').read_text())['georef'];det=ex*nz-ez*nx
j,k=map(int,d['frame'].split('-'));l,t=j-30,k+630;L,T=d['crop'];q=[]
for a,b in d['roofStrip']:
 x=l+(L+a)/2-e; z=t-(T+b)/2-n;q.append([round((x*nz-ez*z)/det,4),round((ex*z-x*nx)/det,4)])
d['roofStripLocal']=q
(R/'inventario/VIVERO-PABELLON-v280.json').write_text(json.dumps(d,ensure_ascii=False,indent=2))
p=R/'src/places/facades.js';s=p.read_text()
a="const zoco=id==='90056232',duque=duqueExterior.has(id),";assert a in s
s=s.replace(a,a+"vivero280=id==='1409742668',",1)
a="const wallColor=(zoco?";assert a in s
s=s.replace(a,"const wallColor=(vivero280?0xb7b5aa:zoco?",1)
a="const rc=rgba(singleTone??";assert a in s
s=s.replace(a,"const rc=rgba((vivero280?0xd1d2cb:null)??singleTone??",1)
a="const cfg={...k,L:e.L,front:visualHouse225?";assert a in s
s=s.replace(a,"const cfg={...k,L:e.L,front:vivero280?16:visualHouse225?",1)
a="if(industry&&roofs.length/6>roofStart)target.seams.push";assert a in s
b="""if(vivero280&&!modern205&&!pitched&&!ridge204&&!westRoof&&!alm&&!gh&&!pairRoof&&!zr){
  // Visible repeated dark rooftop modules, within the unchanged mapped roof.
  const Q=VIVEROROOF280,at=(u,v)=>[0,1].map(k=>mixR(mixR(Q[0][k],Q[1][k],u),mixR(Q[3][k],Q[2][k],u),v));
  for(let j=0;j<24;j++)for(let i=0;i<2;i++){
   const A=at((i+.07)/2,(j+.08)/24),B=at((i+.93)/2,(j+.08)/24),C=at((i+.93)/2,(j+.92)/24),D0=at((i+.07)/2,(j+.92)/24);
   if([A,B,C,D0].every(p=>inside(p[0],p[1],q))){
    const c=new T.Color((i+j)%3===0?0x53646d:0x435760);
    for(const tri of [[A,B,C],[A,C,D0]]){
     const [a,b,c0]=tri;if((b[0]-a[0])*(c0[1]-a[1])-(b[1]-a[1])*(c0[0]-a[0])>0)tri.reverse();
     for(const p of tri)roofs.push(p[0],topY+.035,p[1],c.r,c.g,c.b);
    }
   }
  }
 }
 """
s=s.replace(a,b.replace('VIVEROROOF280',json.dumps(q,separators=(',',':')))+a,1)
p.write_text(s)
