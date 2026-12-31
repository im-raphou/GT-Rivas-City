"""Two public cadastral residential exterior terrace massing corrections.
No interior, precise elevations, owners, address data or access information.
Only two intended planimetric collision outlines and their body geometry change.
"""
from pathlib import Path
import json,sys,shutil,re,math
R,F=map(Path,sys.argv[1:]);data=json.loads((F/'structures296_candidate.json').read_text());recs=data['records'];assert len(recs)==2
p=R/'data/sector.json';d=json.loads(p.read_text());rows={row[3]:row for row in d['b']};assert all(x['source']=='sector'for x in recs)
for r in recs:
 row=rows[r['id']];assert row[0]==r['old'];assert r['id']not in d.get('roofTiers',{})and r['id']not in d.get('coreFacade',{});row[0]=r['q']
p.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
p=R/'src/places/alturas_bordes_data.js';s=p.read_text();i=s.index('const coreEdgeFit=')+len('const coreEdgeFit=');a,n=json.JSONDecoder().raw_decode(s[i:]);pal={}
for r in recs:
 id=r['id'];assert id not in a;parts=r['parts'];a[id]={'group':r['frame'],'areaGroup':r['frame'],'edgeBatch':296,'edgeMethod':'direct-public-contour','profile':'house','tone':'original','parts':[[lv,rr[0]]for lv,rr in parts],'holes':{str(j):rr[1:]for j,(_,rr)in enumerate(parts)if len(rr)>1}}
 pal[id]=sum(round(.85*x+.15*y)<<(8*(2-i))for i,(x,y)in enumerate(zip(r['roofRGB'],[190,185,173])))
p.write_text(s[:i]+json.dumps(a,separators=(',',':'))+s[i+n:]);p=R/'src/places/facades.js';s=p.read_text();i=s.index('const roofPalette293=')+len('const roofPalette293=');a,n=json.JSONDecoder().raw_decode(s[i:]);assert not set(pal)&set(a);a.update(pal);s=s[:i]+json.dumps(a,separators=(',',':'))+s[i+n:]
mapping={r['id']:f"{math.floor(r['old'][0][0]/365)}:{math.floor(r['old'][0][1]/365)}"for r in recs};i=s.index('const section293=')+len('const section293=');a,n=json.JSONDecoder().raw_decode(s[i:]);a.update(mapping);s=s[:i]+json.dumps(a,separators=(',',':'))+s[i+n:];s=s.replace('west?.edgeBatch===293), holes','west?.edgeBatch===293||west?.edgeBatch===296), holes',1);assert 'edgeBatch===296), holes'in s;p.write_text(s)
p=R/'pruebas/regresion-contornos-v287.cjs';s=p.read_text().replace('coreEdgeFit[id].edgeBatch!==293)', 'coreEdgeFit[id].edgeBatch!==293&&coreEdgeFit[id].edgeBatch!==296)');p.write_text(s)
(R/'inventario/CONTORNOS-BARDEM-v296.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
(R/'historial/CONTORNOS-BARDEM-v296.md').write_text('''# Viviendas de altura escalonada · Calle de Juan Antonio Bardem · 0.296\nDos huellas residenciales de Catastro INSPIRE con niveles 1 y 2 documentados, tres cuerpos independientes por vivienda; las huellas anteriores OSM se sustituyen por contornos del Catastro redondeados al centímetro requerido por GEO1 (diferencia 0,14–0,15 m² frente a Catastro); sin nuevas superposiciones de calzada ni huellas ajenas. Ortofoto PNOA confirma la tipología de cubiertas planas; tonos representativos del color observado, no texturas copiadas. Las alturas en metros son representativas porque el MDSn histórico da cero. Se aplaza otra vivienda con cubierta inclinada hasta disponer de mejor evidencia. Sólo dos contornos de colisión son intencionalmente distintos. No se distribuye información de titulares, accesos, direcciones exactas ni interiores.\n\nFuentes: [Catastro INSPIRE BU](https://www.catastro.hacienda.gob.es/INSPIRE/Buildings/28/28123-RIVAS%20VACIAMADRID/A.ES.SDGC.BU.28123.zip), [IGN PNOA](https://pnoa.ign.es/) CC BY 4.0, [OpenStreetMap](https://www.openstreetmap.org/copyright) ODbL 1.0.\n\nPendiente comprobaciones reales en navegador.\n''')
for n in ('candidates296.py','direct296.py','direct_group296.py','sample296.py','prepare296.py','snap296.py','verify296.py','apply296.py'):shutil.copy(F/n,R/'tools/cartografia'/n)
