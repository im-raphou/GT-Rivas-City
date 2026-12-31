"""Public exterior only, OSM original outline and Catastro part levels; PNOA/MDS
for representative roof appearance and principal volume. No brand art, interior,
precise entrance, room layout, or security detail."""
from pathlib import Path
import json,sys,shutil
R,F=map(Path,sys.argv[1:]);h=json.loads((F/'hotel292_candidate.json').read_text());id=h['id'];assert id=='658257722';parts=h['parts']
p=R/'src/places/alturas_bordes_data.js';s=p.read_text();i=s.index('const coreEdgeFit=')+len('const coreEdgeFit=');a,n=json.JSONDecoder().raw_decode(s[i:]);assert id not in a
rec={'group':'453000-4467000','areaGroup':'453000-4467000','edgeBatch':292,'edgeMethod':'part-clipping-preserved-outline','profile':'apartments','tone':'original','parts':[[lv,rr[0]]for lv,rr in parts],'holes':{str(j):rr[1:]for j,(_,rr)in enumerate(parts)if len(rr)>1}}
a[id]=rec;p.write_text(s[:i]+json.dumps(a,separators=(',',':'))+s[i+n:]);h['model']=rec
p=R/'src/places/facades.js';s=p.read_text();i=s.index('const usosCore287=');roof=sum(round(.84*x+.16*y)<<(8*(2-i))for i,(x,y)in enumerate(zip(h['roofMedianRGB'],[190,185,173])))
s=s[:i]+'const usosCore292='+json.dumps({id:[0xd1c2a8,roof]},separators=(',',':'))+';\n'+s[i:]
# This hotel has a legacy two-tier aerial approximation; the six Catastro
# parts and reconciled original outline supersede that old tier list only.
s=s.replace('tier=casasRomanasSurvey[id]?.tiers||D.roofTiers?.[id]', 'tier=(coreEdgeFit[id]?.edgeBatch===292?coreEdgeFit[id].parts.map(([f,p])=>[p,f]):null)||casasRomanasSurvey[id]?.tiers||D.roofTiers?.[id]',1)
s=s.replace('use287=usosCore287[id],','use287=usosCore287[id],use292=usosCore292[id],',1)
s=s.replace("const h=(id==='416810061'", "const h=(id==='658257722'&&west?.edgeBatch===292?({1:3.5,2:7,3:10,4:13}[cadFloors]):null)??(id==='416810061'",1)
s=s.replace('const wallColor=(use287?','const wallColor=(use292?use292[0]:use287?',1)
s=s.replace('][westPart]:use287?use287[1]','][westPart]:use292?use292[1]:use287?use287[1]',1)
s=s.replace('west?.edgeBatch===287), holes','west?.edgeBatch===287||west?.edgeBatch===292), holes',1)
a='west.edgeBatch===287?({1:3.5,5:18,6:21}[n.n]):n.n*levelHeight+.47';assert a in s;s=s.replace(a,'west.edgeBatch===292?({1:3.5,2:7,3:10,4:13}[n.n]):'+a,1)
a='const cfg={...k,L:len,front:west.edgeBatch===287?hotelFront:';assert a in s;s=s.replace(a,'''const hotel292Front=ringIndex||len<2.1?46:cadFloors===4?(Math.abs((dx*.754-dz*.657)/L)>.45?42:46):Number.isFinite(neighbor)?46:cadFloors===3?(Math.abs((dx*.754-dz*.657)/L)>.75?40:46):44;
     const cfg={...k,L:len,front:west.edgeBatch===292?hotel292Front:west.edgeBatch===287?hotelFront:''',1)
a=' }else if(fam==16.){';assert a in s;s=s.replace(a,''' }else if(fam>=20.&&fam<=23.){
  // Public photo: beige horizontal stone joints, two upper rows of separated
  // windows, vertical glass band on taller volume; no door or interior layout.
  brick=-.07*band(fract(y/.55),.015,.045,aa)*micro;coat=.99+n*.045*micro;
  float module=fract(x/3.12),windowX=band(module,.18,.80,aa),upperY=(y-3.1)/3.2;
  float upper=step(0.,upperY)*(1.-step(2.,upperY))*band(fract(upperY),.30,.69,aa);
  if(fam==20.){glass=windowX*(upper+.40*band(y,.75,2.25,.04));frame=.55*glass*band(module,.46,.54,aa);}
  if(fam==21.){glass=band(x/max(.01,L),.13,.30,aa)*band(fract(y/3.15),.12,.83,aa);frame=.45*glass;}
  if(fam==22.){glass=.65*windowX*band(y,1.12,2.38,.04);frame=.42*glass;}
  door=0.;sill=0.;panel=.10*band(y,H-.25,H-.10,.04);
 }else if(fam==16.){''',1)
assert 'use292?use292[1]'in s and 'edgeBatch===292), holes'in s
# The legacy aerial hotel used two separate collision tiers. Preserve their exact order and coordinates.
a='const o=datumOf(refQ);blocks.push({q:refQ,l:o.l,r:o.r,t:o.t,b:o.b});\n   westCoreColliders.add(id);'
b="if(west.edgeBatch===292){for(const [legacyQ]of D.roofTiers[id]){const o=datumOf(legacyQ);blocks.push({q:legacyQ,l:o.l,r:o.r,t:o.t,b:o.b});}}else{const o=datumOf(refQ);blocks.push({q:refQ,l:o.l,r:o.r,t:o.t,b:o.b});}\n   westCoreColliders.add(id);"
assert a in s;s=s.replace(a,b,1)
p.write_text(s)
# Exclude the deliberately new target only from the old generic group; the
# same unchanged roof/wall validation function is invoked explicitly for batch292.
p=R/'pruebas/regresion-contornos-v287.cjs';s=p.read_text();s=s.replace('coreEdgeFit[id].edgeBatch!==287)', 'coreEdgeFit[id].edgeBatch!==287&&coreEdgeFit[id].edgeBatch!==292)');p.write_text(s)
(R/'inventario/HOTEL-TECNICA-v292.json').write_text(json.dumps(h,ensure_ascii=False,indent=2)+'\n')
p=R/'README.md';s=p.read_text().replace('privada 0.291','privada 0.292',1).replace('Últimas tandas: ','Últimas tandas: [hotel Avenida de la Técnica](historial/HOTEL-TECNICA-v292.md), ',1);p.write_text(s)
(R/'historial/HOTEL-TECNICA-v292.md').write_text('''# Hotel de Avenida de la Técnica · 0.292\nHoliday Inn Express Madrid-Rivas, exterior. Huella OSM anterior conservada, seis partes catastrales recortadas, siete cuerpos resultantes tras alinear 33,85 m² de bordes estrechos de OSM con volúmenes adyacentes. El cuerpo principal de 3 niveles tiene mediana MDSn de 10 m (132 muestras, p10–p90 de 9–10 m). Cuerpo bajo y torre son aproximaciones 3,5/7/13 m según niveles de volumen y foto; no son mediciones de plantas de huéspedes. Revestimiento beige horizontal, ventanas separadas y franja vertical acristalada representativas del exterior. Sin reproducción de marca gráfica, accesos, seguridad ni interiores.\n\nFuentes: [Catastro INSPIRE BU](https://www.catastro.hacienda.gob.es/INSPIRE/Buildings/28/28123-RIVAS%20VACIAMADRID/A.ES.SDGC.BU.28123.zip), [IGN PNOA y MDSn](https://wcs-mds.idee.es/mds), [OSM](https://www.openstreetmap.org/way/658257722), [galería exterior IHG](https://www.ihg.com/holidayinnexpress/hotels/es/es/madrid/tojrv/hoteldetail/gallery). Sin redistribución de ortofotos, imágenes del hotel o archivos brutos de Catastro.\n\nPendiente comprobación en navegador.\n''')
for n in ('hotel292_full.py','sample_hotel292.py','prepare_hotel292_data.py','apply_hotel292.py'):shutil.copy(F/n,R/'tools/cartografia'/n)
