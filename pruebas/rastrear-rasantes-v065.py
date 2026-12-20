"""Find candidate crests on the unchanged map. Runtime acceptance test still required."""
from pathlib import Path
import math,sys,json
sys.argv=['audit','.']
exec((Path('pruebas/audit_red_v058.py').read_text()).split('kind={')[0])
out=[];seen=set();speed=100/3.6
for tab in (s,e):
 for q,w,kind,label,*_ in tab['r']:
  if not label or kind not in ('residential','tertiary','secondary','unclassified','primary') or w<5:continue
  for a,b in zip(q,q[1:]):
   L=math.dist(a,b)
   if L<38:continue
   for A,B in [(a,b),(b,a)]:
    dx=(B[0]-A[0])/L;dz=(B[1]-A[1])/L
    for step in range(13,math.floor(L-17),2):
     x,z=A[0]+step*dx,A[1]+step*dz
     height=lambda d:elevation(x+dx*d,z+dz*d)
     S=lambda d:(height(d-1.10)+height(d+1.10))*.5
     C=S(0); p=(C-S(-1.6))/1.6; n=(S(1.6)-C)/1.6; plane=(height(.8)-height(-.8))/1.6
     grade=max(plane-.10,min(plane+.13,p))
     g=(n-p)/1.6
     if g*speed*speed>-9.81*1.13 or abs(height(0)-C)>.28:continue
     f=lambda d:C+grade*d-.5*9.81*(d/speed)**2-S(d)
     if f(1.55)<.022 or f(4.1)<.083:continue
     far=max(f(d) for d in range(4,min(39,math.floor(L-step-2))))
     key=(round(x/4),round(z/4),round(dx),round(dz))
     if key in seen:continue
     seen.add(key)
     out.append(dict(label=label,x=x,z=z,dx=dx,dz=dz,far=far,grade=grade, curvature=g, before=step,after=L-step))
out.sort(key=lambda x:(-x['far']))
Path('pruebas/RASANTES-CANDIDATAS-v065.json').write_text(json.dumps(out[:100],ensure_ascii=False,indent=2))
for r in out[:26]:print(r)
