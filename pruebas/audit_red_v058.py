"""Static centreline/DEM audit; not a runtime or lane-width survey."""
import argparse,base64,collections,json,math
from pathlib import Path
p=argparse.ArgumentParser(description=__doc__);p.add_argument('project',type=Path);p.add_argument('-o',type=Path)
a=p.parse_args()
def data(n):return json.loads((a.project/'data'/f'{n}.json').read_text())
s,e,h,m=[data(n) for n in ('sector','expansion','relief','elevation')]
def unpack():
 q=[];v=k=previous=above=0
 for b in base64.b64decode(m['h']):
  v|=(b&127)<<k;k+=7
  if b&128:continue
  if not len(q)%m['cols']:previous=above
  previous+=(v>>1)^-(v&1)
  if not len(q)%m['cols']:above=previous
  q.append(previous);v=k=0
 assert len(q)==m['cols']*m['rows']
 return q
mdt=unpack()
def grid(d,q,quant,x,z):
 u=min(d['cols']-1.00001,max(0,(x-d['x0'])/d['step']))
 v=min(d['rows']-1.00001,max(0,(z-d['z0'])/d['step']))
 i,j=int(u),int(v);u-=i;v-=j
 k=j*d['cols']+i; A,B,C,D=q[k],q[k+1],q[k+d['cols']+1],q[k+d['cols']]
 return (A+u*(B-A)+v*(D-A) if u+v<1 else C+(1-u)*(D-C)+(1-v)*(B-C))*quant
core=[h['x0'],h['z0'],h['x0']+(h['cols']-1)*h['step'],h['z0']+(h['rows']-1)*h['step']]
def inside(x,z,b):return b[0]<=x<=b[2] and b[1]<=z<=b[3]
def elevation(x,z):
 X=min(core[2],max(x,core[0]));Z=min(core[3],max(z,core[1]))
 hh=grid(h,h['data'],.01,X,Z)
 if x==X and z==Z:return hh
 f=min(1,math.hypot(X-x,Z-z)/95)
 return grid(m,mdt,m['quantM'],x,z)+(1-f*f*(3-2*f))*(hh-grid(m,mdt,m['quantM'],X,Z))
kind={t:'principal' for t in ('trunk','motorway','primary','secondary','trunk_link','motorway_link','primary_link','secondary_link')}
kind.update({t:'local' for t in ('tertiary','tertiary_link','residential','unclassified','living_street','service')})
kind.update({t:'peatón/bici' for t in ('footway','path','pedestrian','steps','cycleway')});kind['track']='pista'
seen=set(); counts=collections.defaultdict(collections.Counter); flags=[]; every=0; loops=0
for dataset,tab in [('sector',s),('expansion',e)]:
 for i,(q,w,t,label,*_) in enumerate(tab['r']):
  if t not in kind:continue
  name=label or '(sin nombre)'; wid=tab['rTags'][i][0] if dataset=='expansion' else None
  grp=counts[kind[t]]
  enriched=0;worst=0;loc=None;samples=0
  for A,B in zip(q,q[1:]):
   every+=1;k=tuple(sorted((tuple(A),tuple(B))))
   L=math.dist(A,B)
   if L<.01:loops+=1;continue
   if k in seen:continue
   seen.add(k);enriched+=1;grp['m']+=L
   n=max(1,math.ceil(L/12))
   for j in range(n):
    v=j/n;u=(j+1)/n
    x,z=(A[d]+(B[d]-A[d])*v for d in range(2))
    X,Z=(A[d]+(B[d]-A[d])*u for d in range(2))
    metric=L/n
    if not inside((x+X)/2,(z+Z)/2,e['bounds']):grp['m_eje_fuera_extent_aprox']+=metric;continue
    grp['m_eje_dentro_extent_aprox']+=metric
    if kind[t] not in ('principal','local') or metric<2:continue
    samples+=1
    pct=100*abs(elevation(X,Z)-elevation(x,z))/metric
    if pct>worst:worst=pct;loc=[round((x+X)/2,2),round((z+Z)/2,2)]; span=metric
    if pct>=18:grp['m_alerta_dem_18_pct']+=metric
  if enriched:
   grp['ejes_con_tramo_nuevo']+=1;grp['segmentos']+=enriched;grp['muestras_pendiente']+=samples
   if worst>=18:flags.append({'grupo':kind[t],'via':name,'clase':t,'dataset':dataset,'row':i,'osm':wid,'max_dem_pct':round(worst,2),'x_z':loc,'intervalo_m':round(span,2)})
def rounded(v):return round(v,2) if isinstance(v,float) else v
out={'metodo':'Deduplicación por extremos idénticos; dobles calzadas se suman por separado. Sin inferencia de colisiones, firme visible ni conexiones funcionales. Pendiente del IGN BASE, no de la capa conducida: puentes, túneles, enlaces y correcciones locales pueden explicar alertas. Extensión aproximada por subtramo, no censal.',
 'tramos_directos_entrada':every,'tramos_directos_unicos':len(seen),'degenerados_en_entrada':loops,
 'total_km_red_motorizada_ejes':round(sum(counts[k]['m'] for k in ('principal','local'))/1000,3),
 'total_km_red_motorizada_ejes_dentro_extent_aprox':round(sum(counts[k]['m_eje_dentro_extent_aprox'] for k in ('principal','local'))/1000,3),
 'grupos':{k:{kk:rounded(vv) for kk,vv in v.items()} for k,v in sorted(counts.items())},
 'alertas_dem_ejes':len(flags),'alertas_dem_top':sorted(flags,key=lambda x:-x['max_dem_pct'])[:40]}
st=json.dumps(out,ensure_ascii=False,indent=2)+'\n'
if a.o:a.o.write_text(st,encoding='utf-8')
else:print(st,end='')
