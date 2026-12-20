"""Generate sector 01 frontage follow-up sheets, retaining distinct data/evidence states."""
import csv, json
from pathlib import Path
from collections import Counter
ROOT=Path(__file__).resolve().parents[2]
inv=ROOT/'inventario'
d=json.loads((ROOT/'data/sector.json').read_text())
c=json.loads((ROOT/'data/core_cadastre.json').read_text())
buildings={}
for row in d['b']: buildings.setdefault(row[3],row)
notes={
 '669085033':('Venus 3','Fachada visible modelada','https://www.idealista.com/maps/rivas-vaciamadrid-madrid/calle-venus/3/','Resto del bloque y caras ocultas sin verificar'),
 '669292048':('Apolo 3','Fachada visible modelada','https://www.idealista.com/maps/rivas-vaciamadrid-madrid/calle-apolo/3/','Volúmenes y huecos dimensionados por estimación; las otras caras son esquemáticas'),
 '669085034':('Minerva 1','Fachada visible modelada','https://www.idealista.com/maps/rivas-vaciamadrid-madrid/calle-minerva/1/','Ficha de portal indica 2 plantas, cartografía de huella 4; discrepancia de alcance por portal/edificio; se conserva altura cartográfica'),
 '669085032':('Afrodita 2','Volumen preliminar','https://www.openstreetmap.org/way/669085032','Silueta según tipología del barrio; pendientes foto de edificio y vanos medidos'),
 '669292047':('Apolo 2','Volumen preliminar','https://www.openstreetmap.org/way/669292047','Silueta según tipología del barrio; pendientes foto de edificio y vanos medidos'),
 '669292050':('Selene 5','Volumen preliminar','https://www.openstreetmap.org/way/669292050','Silueta según tipología del barrio; pendientes foto de edificio y vanos medidos'),
 '669292064':('Orfeo 7','Volumen preliminar','https://www.openstreetmap.org/way/669292064','Silueta según tipología del barrio; pendientes foto de edificio y vanos medidos'),
 '9314566':('Federico García Lorca','Hito con fachada contrastada','https://www.rivasciudad.es/wp-content/uploads/2020/01/FOLLETO-2024-2025-1er-TRIMESTRE.pdf','No equivale a todo el edificio comprobado'),
 '266311885':('Servicios Administrativos','Hito con fachada contrastada','https://www.rivasciudad.es/equipamiento/concejalia-de-innovacion-y-modernizacion/','Altura, módulos y reverso no medidos'),
 '658268332':('Alcaldía','Hito con fachada contrastada','https://www.telemadrid.es/noticias/madrid/Rivas-convoca-a-5000-mayores-para-que-opinen-sobre-los-planes-municipales-0-2658934130--20240408072857.html','Fachadas restantes sin cotejar'),
 '266311886':('Pilar Bardem','Hito con fachada contrastada','https://www.rivasciudad.es/wp-content/uploads/2026/03/RDRC-Abril-2026.pdf#page=67','Contraste de la taquilla, no de todo el auditorio'),
}
with (inv/'Inventario_edificios_modelo.csv').open(encoding='utf-8-sig',newline='') as f:
 rows=[r for r in csv.DictReader(f,delimiter=';') if r['Sector']=='01' and r['Tipo modelo']!='canopy']
out=[];zones=Counter()
for r in rows:
 ref=r['ID OSM'];x=float(r['X juego (m)']);z=float(r['Z juego (m)']); b=buildings.get(ref)
 # A compact pilot cluster of individually identified records, followed by
 # a regular work grid. This never implies an official cadastral boundary.
 if ref in {'669085033','669292048','669085034','669085032','669292047','669292050','669292064'}:manzana='PI-01 · Pablo Iglesias'
 else: manzana=f'S01-{int((x+440)//150)+1:02d}-{int((z+450)//150)+1:02d}'
 label,status,src,limit=notes.get(ref,('','Pendiente cotejar fachada','','Sólo base del mapa; no está terminada'))
 zones[manzana]+=1
 out.append([manzana,ref,label,r['Tipo modelo'],x,z,b[5] if b and b[5] else '',c.get(ref,''),status,src,limit])
assert len(out)==447 and len({r[1] for r in out})==447
with (inv/'Fichas_edificios_Sector_01.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f,delimiter=';');w.writerow(['Unidad de trabajo (no oficial)','ID OSM','Edificio','Tipo modelo','X juego (m)','Z juego (m)','Plantas OSM','Plantas cruce existente Catastro','Estado fachada','Referencia','Pendiente / límites'])
 w.writerows(sorted(out,key=lambda r:(r[0],r[2]=='',r[2],int(r[1]))))
print(json.dumps({'edificios':len(out),'fachadasResidencialesVisiblesModeladas':sum(r[8]=='Fachada visible modelada' for r in out),'celdasDeTrabajo':len(zones),'piloto':zones['PI-01 · Pablo Iglesias'],'plantasConCruceCatastralExistente':sum(bool(r[7]) for r in out),'rondas':dict(sorted(zones.items()))},ensure_ascii=False))
