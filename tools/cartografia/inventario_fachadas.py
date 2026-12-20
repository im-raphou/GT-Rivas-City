"""Generate reproducible building/work-sector inventory from the bundled OSM snapshot and optionally Catastro BU."""
import argparse, csv, html, json, math, zipfile
from collections import Counter, defaultdict
from pathlib import Path
from xml.etree import ElementTree as ET
ROOT=Path(__file__).resolve().parents[2]
def load(k): return json.loads((ROOT/'data'/f'{k}.json').read_text())
d=load('sector'); e=load('expansion'); relief=load('relief'); extent=e['bounds']
S=[
 ('01','Plaza · Ayuntamiento · Lorca',0,0,'#e07859'),
 ('02','Los Artos · César Manrique · Cerro',500,-40,'#edb75d'),
 ('03','Covibar · Urbanizaciones',75,-1230,'#63bbaa'),
 ('04','La Luna · norte',965,-2690,'#76a3d8'),
 ('05','La Partija · Santa Marta',1335,-1520,'#8dc6ea'),
 ('06','Santa Mónica · El Tejar',990,-690,'#d099b3'),
 ('07','Las Canteras · Los Montecillos',2210,260,'#9b95d9'),
 ('08','Bellavista · Santa Ana · polígonos oeste',50,830,'#8ebf70'),
 ('09','Rivas Futura · H2O',1860,1580,'#b7ab69'),
 ('10','Pueblo · Casco Antiguo',2530,3179,'#73bc89'),
 ('11','Miguel Ríos · Levante · Lagos',3100,2250,'#80a2a3'),
 ('12','Periferia fuera del mapa jugable',0,0,'#687980'),
]
def sector(x,z):
 l,t,r,b=extent
 if not (l<=x<=r and t<=z<=b):return '12'
 l,t,r,b=d['coreSurvey']['rect']
 if l<=x<=r and t<=z<=b:return '01'
 return min(S[1:-1],key=lambda s:(x-s[2])**2+(z-s[3])**2)[0]
def center(q):
 # Closing vertex omitted in the model; signed centroid, with degenerate fallback.
 parts=[(a,b,a[0]*b[1]-b[0]*a[1]) for a,b in zip(q,q[1:]+q[:1])]
 sum2=sum(c for _,_,c in parts)
 if abs(sum2)<1e-8:return (sum(x for x,z in q)/len(q),sum(z for x,z in q)/len(q))
 return (sum((a[0]+b[0])*c for a,b,c in parts)/(3*sum2),sum((a[1]+b[1])*c for a,b,c in parts)/(3*sum2))
def area(q): return abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(q,q[1:]+q[:1])))/2
def local(e,n):
 e0,n0,ex,nx,ez,nz=relief['georef'];u=e-e0;v=n-n0;det=ex*nz-ez*nx
 return ((u*nz-ez*v)/det,(ex*v-u*nx)/det)
def osm():
 groups=defaultdict(list)
 for row in d['b']+e['b']: groups[row[3]].append(row)
 records=[]
 for ref,rows in groups.items():
  q,h,kind,_,profile,floors,*_=max(rows,key=lambda a:area(a[0]))
  x,z=center(q)
  records.append((ref,sector(x,z),x,z,profile,kind,floors,len(rows)))
 return records
def official(path):
 with zipfile.ZipFile(path) as a:
  candidates=[n for n in a.namelist() if n.lower().endswith('.gml') and 'buildingpart' not in n.lower() and 'otherconstruction' not in n.lower()]
  if len(candidates)!=1: raise ValueError(f'No se distingue el GML de edificios: {candidates}')
  meta={'gml':candidates[0],'zip_date':list(a.getinfo(candidates[0]).date_time),'records':0,'missing_geometry':0}
  rec={}
  with a.open(candidates[0]) as gml:
   for _,el in ET.iterparse(gml,events=('end',)):
    if el.tag.rsplit('}',1)[-1]!='Building':continue
    meta['records']+=1
    ref=el.attrib.get('{http://www.opengis.net/gml/3.2}id','') or el.findtext('.//{*}localId')
    q=[]
    for p in el.findall('.//{*}posList'):
     a0=list(map(float,(p.text or '').split()));dim=int(p.attrib.get('srsDimension','2'))
     if dim==2 and len(a0)>=8:
      ring=list(zip(a0[::2],a0[1::2]))
      if not q or area(ring)>area(q):q=ring
    if not ref or not q:
     meta['missing_geometry']+=1
    else:
     E,N=center(q);x,z=local(E,N);rec[ref]=(ref,sector(x,z),x,z)
    el.clear()
 return list(rec.values()),meta
def catalog(path=None):
 model=osm()
 cats,meta=official(path) if path else ([],None)
 result=ROOT/'inventario';result.mkdir(exist_ok=True)
 counts=Counter(r[1] for r in model if r[4]!='canopy')
 canopies=Counter(r[1] for r in model if r[4]=='canopy')
 officialCounts=Counter(r[1] for r in cats)
 shops=Counter(sector(*r[4]) for r in load('mapped_shops') if r[2]=='shop' and isinstance(r[4],list) and len(r[4])==2)
 benches=Counter(sector(*row[0]) for row in d['coreDetails']['benches'])
 trees=Counter(sector(*row[0]) for row in d['coreDetails']['treeInfo'])
 zones=[dict(id=k,sector=name,ancla=[x,z],color=color,edificiosModelo=counts[k],cubiertasModelo=canopies[k],registrosCatastro=officialCounts[k] if meta else None,mapaTiendas=shops[k],bancosFuente=benches[k],arbolesFuente=trees[k]) for k,name,x,z,color in S]
 info={'metodologia':'Un identificador de edificio del modelo cuenta una vez; las cubiertas se separan; la huella de mayor área asigna el sector. Los sectores son de producción, no fronteras administrativas.', 'modeloEdificios':sum(counts.values()),'modeloCubiertas':sum(canopies.values()),'modeloPiezas':len(d['b'])+len(e['b']),'catastro':{'edificiosGeorreferenciados':len(cats),**meta} if meta else None,'sectores':zones}
 (result/'sectores.json').write_text(json.dumps(info,ensure_ascii=False,indent=2)+'\n')
 def write(name,heads,rows):
  with (result/name).open('w',encoding='utf-8-sig',newline='') as f:
   w=csv.writer(f,delimiter=';');w.writerow(heads);w.writerows(rows)
 write('Sectores.csv',['ID','Sector','Edificios del modelo','Cubiertas aparte','Edificios Catastro','Tiendas ya mapeadas','Bancos fuente','Árboles fuente'],[(v['id'],v['sector'],v['edificiosModelo'],v['cubiertasModelo'],v['registrosCatastro'],v['mapaTiendas'],v['bancosFuente'],v['arbolesFuente']) for v in zones])
 write('Inventario_edificios_modelo.csv',['ID OSM','Sector','X juego (m)','Z juego (m)','Tipo modelo','Clase especial','Plantas en datos','Piezas'],[(i,k,round(x,2),round(z,2),t,q,f,n) for i,k,x,z,t,q,f,n in sorted(model,key=lambda r:(r[1],int(r[0])))])
 if cats:
  # Public reference IDs deliberately not copied into the delivery; aggregate by work sector.
  assert sum(officialCounts.values())==len(cats)
 svg=['<svg xmlns="http://www.w3.org/2000/svg" width="1060" height="920" viewBox="0 0 1060 920"><rect width="1060" height="920" fill="#121d1b"/>']
 def label(x,y,t,size=16,col='#efecd9',weight='400'): return f'<text x="{x}" y="{y}" font-family="system-ui,sans-serif" font-size="{size}" fill="{col}" font-weight="{weight}">{html.escape(t)}</text>'
 svg.extend([label(32,45,'GT: RIVAS CITY / INVENTARIO',29,weight='750'),label(32,72,('Sectores de producción · '+f'{sum(counts.values()):,}'.replace(',','.')+' edificios en el modelo · Norte arriba'),14,'#adc0b3')])
 cols={v['id']:v['color'] for v in zones}
 rings=load('citywide')['rings']
 l,t,r,b=(min(p[0] for q in rings for p in q),min(p[1] for q in rings for p in q),max(p[0] for q in rings for p in q),max(p[1] for q in rings for p in q))
 k=min(620/(r-l),771/(b-t))
 sx=lambda x:346+(x-(r+l)*.5)*k
 sz=lambda z:484+(z-(b+t)*.5)*k
 for ring in rings:
  xy=' '.join(f'{sx(x):.1f},{sz(z):.1f}' for x,z in ring)
  svg.append(f'<polygon points="{xy}" fill="#243831" stroke="#69877a" stroke-width=".8" opacity=".8"/>')
 # Clip geographic context to frame; model dots normally inside.
 svg.insert(3,'<defs><clipPath id="frame"><rect x="25" y="95" width="640" height="790"/></clipPath></defs><g clip-path="url(#frame)">')
 for code in cols:
  coords=' '.join(f'M{sx(x):.1f},{sz(z):.1f}h.08' for i,k,x,z,t,*_ in model if k==code and t!='canopy')
  if coords:svg.append(f'<path d="{coords}" fill="none" stroke="{cols[code]}" stroke-linecap="round" stroke-width="1.45" opacity=".78"/>')
 svg.append('</g>')
 svg.extend([label(715,111,'SECTORES DE TRABAJO',19,weight='700'),label(715,136,'Edificios identificados en el modelo',13,'#adc0b3')])
 for row,v in enumerate(zones):
  y=171+row*54;k=v['id']
  svg.extend([f'<rect x="701" y="{y-13}" width="7" height="17" rx="3" fill="{cols[k]}"/>',label(716,y,k+'  '+v['sector'],14,weight='690'),label(716,y+20,f"{v['edificiosModelo']:,} modelo".replace(',','.')+(f" · {v['registrosCatastro']:,} Catastro".replace(',','.') if meta else ''),13,'#adc0b3')])
 svg.extend([label(32,907,'Cartografía del prototipo: © OpenStreetMap contributors, ODbL. Límites de trabajo no oficiales.',12,'#adc0b3'),'</svg>'])
 (result/'Mapa_sectores.svg').write_text(''.join(svg))
 print(json.dumps(info,ensure_ascii=False))
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('--catastro',type=Path);args=p.parse_args();catalog(args.catastro)
