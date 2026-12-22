"""Public PNOA roof-family masks. No pixels or parcel data exported.
The tracing frame is 1019x1300; BBOX EPSG:25830 is 456235,4464160,456525,4464530.
Selection is conservative: terrace-width footprints inside traced rows.
"""
from pathlib import Path
import math,json
root=Path(__file__).resolve().parents[2]
e,n,ex,nx,ez,nz=json.loads((root/'data/citywide.json').read_text())['georef']
rows={
 'levante-oeste':([[63,337],[202,278],[232,341],[92,403]],[-.38,-.92],'terracotta'),
 'levante-centro':([[227,268],[378,209],[405,275],[250,334]],[-.38,-.92],'terracotta'),
 'levante-este':([[388,188],[555,128],[573,195],[411,254]],[-.38,-.92],'terracotta'),
 'espana-interior':([[254,347],[411,288],[439,356],[279,410]],[-.38,-.92],'sand'),
 'espana-fila':([[425,246],[474,229],[560,451],[505,479]],[-.91,.37],'sand'),
 'grecia-fila':([[514,220],[578,198],[665,428],[608,453]],[.92,-.39],'sand'),
 'francia-norte':([[274,864],[446,796],[465,860],[294,927]],[-.36,-.93],'terracotta'),
 'francia-sur':([[419,1179],[573,1115],[594,1180],[441,1242]],[.37,.93],'sand'),
 'miralrio-interior':([[550,1027],[712,969],[730,1025],[565,1086]],[.38,.92],'terracotta'),
 'miralrio-sur':([[611,1093],[731,1044],[746,1093],[634,1147]],[.38,.92],'sand'),
 'miralrio-este':([[758,1006],[914,944],[937,1003],[780,1068]],[.38,.92],'sand')
}
def in_poly(p,r):
 x,y=p;return sum((a[1]>y)!=(b[1]>y) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0] for a,b in zip(r,r[1:]+r[:1]))%2
def pix(pt):
 x,z=pt;return ((e+x*ex+z*ez-456235)*1019/290,(4464530-n-x*nx-z*nz)*1300/370)
def edge(a,b):
 return math.hypot(a[0]-b[0],a[1]-b[1])
out={}
groups={i:[] for i in rows}
for q,h,kind,id,profile,floors,*_ in json.loads((root/'data/expansion.json').read_text())['b']:
 if not 4<=len(q)<=10 or kind or profile!='house':continue
 raw=list(map(pix,q));center=[sum(p[i] for p in raw)/len(raw) for i in range(2)]
 for fam,(region,f,tone) in rows.items():
  if not in_poly(center,region) or sum(in_poly(p,region) for p in raw)<max(3,len(q)-2):continue
  # The photo-derived frontage may be recessed, not a single straight side.
  F=[(x*f[0]+y*f[1])*290/1019 for x,y in raw]
  U=[(-x*f[1]+y*f[0])*290/1019 for x,y in raw]
  depth=max(F)-min(F);width=max(U)-min(U)
  if not (4.8<=width<=9.7 and 6.2<=depth<=17.6):continue
  area=abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(q,q[1:]+q[:1])))*.5
  if area<width*depth*.61:continue
  out[id]=[fam,[round(f[0]*ex-f[1]*nx,4),round(f[0]*ez-f[1]*nz,4)],tone]
  groups[fam].append(id);break
(root/'src/places/levante_cubiertas_data.js').write_text('/* Traced rooftop families; OSM footprint identifiers. */\nconst levanteRoofFamilies='+json.dumps(out,separators=(',',':'),sort_keys=True)+';\n')
(root/'inventario/LEVANTE-CUBIERTAS-v092.json').write_text(json.dumps(groups,indent=2)+'\n')
if __name__=='__main__':print(len(out),{i:len(v) for i,v in groups.items()})
