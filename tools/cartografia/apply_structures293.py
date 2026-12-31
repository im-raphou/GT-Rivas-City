"""Three strongly matched residential exterior structures in Rivas Futura.
Three complete Catastro parent outlines replace approximate OSM polygons;
The fourth candidate was excluded after a failed wall sample.
Above-ground levels documented, metre heights representative (no recent MDS).
No interior/access/private data. Only intended three collision outlines change.
"""
from pathlib import Path
import json,sys,shutil,re,math
R,F=map(Path,sys.argv[1:]);data=json.loads((F/'structures293_candidate.json').read_text());recs=data['records'];assert len(recs)==3
p=R/'data/sector.json';d=json.loads(p.read_text());rows={row[3]:row for row in d['b']};assert all(r['source']=='sector'for r in recs)
for r in recs:
 row=rows[r['id']];assert row[0]==r['old'];assert r['id']not in d.get('roofTiers',{})and r['id']not in d.get('coreFacade',{});row[0]=r['q']
p.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
p=R/'src/places/alturas_bordes_data.js';s=p.read_text();i=s.index('const coreEdgeFit=')+len('const coreEdgeFit=');a,n=json.JSONDecoder().raw_decode(s[i:]);pal={}
for r in recs:
 id=r['id'];assert id not in a;parts=r['parts'];a[id]={'group':r['frame'],'areaGroup':r['frame'],'edgeBatch':293,'edgeMethod':'direct-public-contour'if r['mode']=='direct'else'nearest-level-preserved-outline','profile':'apartments','tone':'original','parts':[[lv,rr[0]]for lv,rr in parts],'holes':{str(j):rr[1:]for j,(_,rr)in enumerate(parts)if len(rr)>1}}
 pal[id]=sum(round(.85*x+.15*y)<<(8*(2-i))for i,(x,y)in enumerate(zip(r['roofRGB'],[190,185,173])))
p.write_text(s[:i]+json.dumps(a,separators=(',',':'))+s[i+n:]);p=R/'src/places/facades.js';s=p.read_text();i=s.index('const usosCore292=');s=s[:i]+'const roofPalette293='+json.dumps(pal,separators=(',',':'))+';\n'+s[i:];mapping={r['id']:f"{math.floor(r['old'][0][0]/365)}:{math.floor(r['old'][0][1]/365)}"for r in recs};old="const sectionName=([q])=>Math.floor(q[0][0]/365)+':'+Math.floor(q[0][1]/365);";assert old in s;s=s.replace(old,'const section293='+json.dumps(mapping,separators=(',',':'))+';\n'+"const sectionName=([q,h,k,id])=>section293[id]??(Math.floor(q[0][0]/365)+':'+Math.floor(q[0][1]/365));",1);s=s.replace('const rc=rgba((west?.edgeBatch===284?', 'const rc=rgba((roofPalette293[id]!==undefined?roofPalette293[id]:west?.edgeBatch===284?',1);s=s.replace('west?.edgeBatch===292), holes','west?.edgeBatch===292||west?.edgeBatch===293), holes',1);assert 'edgeBatch===293), holes'in s;p.write_text(s)
# Preserve the old regression cohort, test new bodies explicitly as batch293.
p=R/'pruebas/regresion-contornos-v287.cjs';s=p.read_text().replace('coreEdgeFit[id].edgeBatch!==292)', 'coreEdgeFit[id].edgeBatch!==292&&coreEdgeFit[id].edgeBatch!==293)');p.write_text(s)
(R/'inventario/CONTORNOS-FUTURA-v293.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
p=R/'README.md';s=p.read_text().replace('privada 0.292','privada 0.293',1).replace('Últimas tandas: ','Últimas tandas: [bloques de Futura](historial/CONTORNOS-FUTURA-v293.md), ',1);p.write_text(s)
(R/'historial/CONTORNOS-FUTURA-v293.md').write_text('''# Bloques residenciales escalonados · Rivas Futura · 0.293\nTres huellas de edificio matriz con correspondencia residencial de Catastro INSPIRE BU y ortofoto PNOA. Tres contornos de Catastro sustituyen las antiguas huellas OSM aproximadas, redondeados al centímetro exacto exigido por GEO1 (diferencia 0,33–0,48 m² por edificio y ajuste de sus partes al mismo contorno); su geometría de cubierta por niveles cubre la huella y no invade calzada ni huellas ajenas en la comprobación estática. Se excluyó una cuarta huella de la tanda tras una anomalía en la comprobación de pared. Los niveles de volumen se toman de Catastro; las alturas en metros son representativas, no una medición de fachada, ya que el MDSn histórico da cero en estos bloques posteriores. Acabados de cubierta de tonos representativos del PNOA, no se distribuyen imágenes originales. Sin titulares, datos privados, balcones exactos, accesos, seguridad ni interiores. Sólo las tres huellas directas tienen cambio intencional de colisión, pendiente comprobación en ejecución.\n\nFuentes: [Catastro INSPIRE BU](https://www.catastro.hacienda.gob.es/INSPIRE/Buildings/28/28123-RIVAS%20VACIAMADRID/A.ES.SDGC.BU.28123.zip), [IGN PNOA](https://pnoa.ign.es/) CC BY 4.0, [OpenStreetMap](https://www.openstreetmap.org/copyright) ODbL 1.0.\n\nPendiente comprobaciones reales en navegador.\n''')
for n in ('candidates293.py','sample_multi293.py','align_multi293.py','direct293.py','snap293.py','apply_structures293.py'):shutil.copy(F/n,R/'tools/cartografia'/n)
