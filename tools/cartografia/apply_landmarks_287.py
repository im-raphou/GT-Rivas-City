"""Public exterior commercial candidate: documented facade and height tiers,
roof panels traced from ortho, indicative other store materials. No interior
or access layout; no official brand raster assets copied."""
from pathlib import Path
import json,sys,numpy as np
R,F=map(Path,sys.argv[1:]);d=json.load(open(F/'mds287.json'));h=next(r for r in json.load(open(F/'hotel287_full.json'))if r['id']=='416810061');parts=h['parts'];assert len(parts)==6
p=R/'src/places/alturas_bordes_data.js';s=p.read_text();i=s.index('const coreEdgeFit=')+len('const coreEdgeFit=');a,n=json.JSONDecoder().raw_decode(s[i:]);assert h['id'] not in a
rec={'group':'454200-4465200','areaGroup':'454200-4465200','edgeBatch':287,'edgeMethod':'part-clipping-preserved-outline','profile':'apartments','tone':'original','parts':[[lv,rr[0]]for lv,rr in parts],'holes':{str(j):rr[1:]for j,(_,rr)in enumerate(parts)if len(rr)>1}}
a[h['id']]=rec;p.write_text(s[:i]+json.dumps(a,separators=(',',':'))+s[i+n:])
# Do not alter existing footprint/blocks. MDS major body median18 and upper21
# from interior samples (upper only eight, corroborated Catastro + higher roof).
# Low slivers are approximate subordinate cadastral volumes; retain source levels.
for r in d:
 r['publicSource']='https://www.openstreetmap.org/way/'+r['id'];r['note']='Representative external material, no exact signage/doors or interiors.'
 if r['id']=='416810061':
  r['hotelEvidence']={'source':'https://www.sercotelhoteles.com/es/hotel-ab-rivas','photoSources':['https://sctcmsprocdn.azureedge.net/styles/content_image/azure/images/2023-01/sercotel-ab-rivas_fachada_4989.jpeg.webp?itok=sTOcXvie','https://sctcmsprocdn.azureedge.net/styles/single_column_gallery/azure/2022-12/sercotel-ab-rivas_fachada_4988.jpeg.webp?itok=wVopyoX1'],'street':'Avenida Francisco de Quevedo, 2','parts':parts,'observedMDSMain':{'median':18,'p10':17,'p90':19,'samples':49},'observedMDSUpper':{'median':21,'p10':20.7,'p90':21,'samples':8},'representativeHeightByLevel':{'1':3.5,'5':18,'6':21},'note':'Documented exterior 4 upper window bands above glazed ground floor; 5/6 gross roof-part Catastro levels, not guest-floor count. Height metric approximate; upper sample coarse and smaller.'}
# Keep old explicit physical sizes; McDonalds MDS4m close old3.6; JYSK sloped old height uncertain, separate later.
# Generic material groups, based visible representative roof color.
use={}
for r in d:
 id=r['id'];rgb=r['medianRGB'];roof=sum(round(.78*x+.22*y)<<(8*(2-i))for i,(x,y)in enumerate(zip(rgb,[190,185,173])))
 wall=0xdedbd4 if id=='416810061'else 0xb7b8b2 if id in ('412013101','189184502')else 0xc3bdb3
 family=34 if id=='416810061'else 22 if id in ('412013101','189184502')else 30
 use[id]=[wall,roof,family,None if id=='416810061'else 1]
# Four visible photo-traced module arrays on Ahorramas, grid representative only.
r=next(r for r in d if r['id']=='583370564');e,n,ex,nx,ez,nz=json.load(open(R/'data/relief.json'))['georef'];A,B=map(int,r['frame'].split('-'))
def world(x,y):
 u=262+x/4;v=965+y/4;E=A-30+u/2;N=B+630-v/2;return [round(float(z),4)for z in np.linalg.solve([[ex,ez],[nx,nz]],[E-e,N-n])]
arrays=[{'q':[world(*p)for p in q],'rows':rows,'cols':cols,'groupRows':grp}for q,rows,cols,grp in [([(126,226),(185,192),(298,375),(238,413)],15,6,3), ([(199,179),(268,143),(375,335),(307,371)],15,6,3), ([(117,258),(130,251),(207,376),(193,383)],12,1,1), ([(278,155),(291,148),(367,278),(355,285)],12,1,1)]]
solar={'id':r['id'],'arrays':arrays,'note':'Representative modules grouped into the four visible roof arrays, not exact module count.'};r['solar']=solar
p=R/'src/places/facades.js';s=p.read_text();i=s.index('const usosCore286=');s=s[:i]+'const usosCore287='+json.dumps(use,separators=(',',':'))+';\nconst solar287Audit=[];\n'+s[i:];s=s.replace('use286=usosCore286[id],','use286=usosCore286[id],use287=usosCore287[id],',1)
s=s.replace('const h=use286?.[3]??','const h=(id===\'416810061\'&&west?.edgeBatch===287?({1:3.5,5:18,6:21}[cadFloors]):null)??use286?.[3]??',1)
s=s.replace('k.floors=use286?use286[4]:','k.floors=use287?.[3]??(use286?use286[4]:',1)
# close nullish grouping at end of assignment line
start=s.index('k.floors=use287');end=s.index(';',start);s=s[:end]+')'+s[end:]
s=s.replace('const wallColor=(use286?','const wallColor=(use287?use287[0]:use286?',1)
s=s.replace('][westPart]:use286?use286[1]','][westPart]:use287?use287[1]:use286?use286[1]',1)
s=s.replace('front:use286?use286[2]:','front:use287?use287[2]:use286?use286[2]:',1)
s=s.replace('west?.edgeBatch===284), holes','west?.edgeBatch===284||west?.edgeBatch===287), holes',1)
# In exact ring wall generation override vertical shared-edge adjacency heights for hotel.
a='const neighbor=ringsByPart.filter(n=>n.p!==q&&inBody(M[0]+nx*.018,M[1]+nz*.018,n)).reduce((y,n)=>Math.max(y,k.cy+n.n*levelHeight+.47),-Infinity);';assert s.count(a)==1
s=s.replace(a,a.replace('k.cy+n.n*levelHeight+.47','k.cy+(west.edgeBatch===287?({1:3.5,5:18,6:21}[n.n]):n.n*levelHeight+.47)'))
a='const cfg={...k,L:len,front:ringIndex||Number.isFinite(neighbor)||len<2.1?16:west.edgeBatch===284?commercialFront:2*fam,h:topY-k.cy,floors:k.floors};';assert s.count(a)==1
s=s.replace(a,'''const hotelFront=ringIndex||Number.isFinite(neighbor)||cadFloors===1?38:Math.abs((dx*.4016+dz*.9158)/L)>.80?34:36;
     const cfg={...k,L:len,front:west.edgeBatch===287?hotelFront:ringIndex||Number.isFinite(neighbor)||len<2.1?16:west.edgeBatch===284?commercialFront:2*fam,h:topY-k.cy,floors:k.floors};''')
s=s.replace('}else if(fam==16.){','''}else if(fam>=17.&&fam<=19.){
  // Hotel exterior reference: white horizontal cladding, four upper glazed
  // bands; dark glazed base; blind short ends. No door/room reconstruction.
  float module=fract(x/2.5),vert=band(module,.018,.045,aa)+band(module,.955,.982,aa);
  float lower=1.-step(3.35,y),upperY=(y-3.35)/3.65,bandY=fract(upperY);
  float upper=step(0.,upperY)*(1.-step(4.,upperY))*band(bandY,.28,.61,aa);
  brick=-.055*band(fract(y/.65),.015,.045,aa)*micro;coat=.99+n*.035*micro;
  if(fam==17.){glass=mix(upper,band(y,.75,2.65,.04),lower)*(1.-min(1.,vert));frame=.65*glass*min(1.,vert+.12);}
  if(fam==17.||fam==18.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.34,.31),lower*.72);
  door=0.;sill=0.;panel=.10*band(y,3.05,3.35,.04);
 }else if(fam==16.){''',1)
# Existing flat Ahorramas roof: solar representative only, no changed envelope.
a=" if(id==='960679385'&&!modern205";assert a in s
s=s.replace(a,''' if(id==='583370564'&&!modern205&&!pitched&&!ridge204&&!westRoof&&!alm&&!gh&&!pairRoof&&!zr){
  const spec=SOLARSPEC;
  for(const a of spec.arrays){const Q=a.q,rows=a.rows,cols=a.cols,at=(u,v)=>[0,1].map(k=>mixR(mixR(Q[0][k],Q[1][k],u),mixR(Q[3][k],Q[2][k],u),v));
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const gap0=j%a.groupRows===0?.12:.045,gap1=(j+1)%a.groupRows===0?.12:.045;
    const quad=[at((i+.065)/cols,(j+gap0)/rows),at((i+.935)/cols,(j+gap0)/rows),at((i+.935)/cols,(j+1-gap1)/rows),at((i+.065)/cols,(j+1-gap1)/rows)];
    if(!quad.every(p=>inside(...p,q)))continue;
    const color=new T.Color((i+j)%3===0?0x4c5c65:0x364b59),y=topY+.075;
    for(const tri of [[quad[0],quad[1],quad[2]],[quad[0],quad[2],quad[3]]]){const [a,b,c]=tri;if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0)tri.reverse();for(const p of tri)roofs.push(p[0],y,p[1],color.r,color.g,color.b);}
    if(globalThis.__RIVAS_QA===true)solar287Audit.push({id,q:quad,y,base:topY,color:color.toArray()});
   }
  }
 }
 if(id==='960679385'&&!modern205'''.replace('SOLARSPEC',json.dumps(solar,separators=(',',':'))),1)
p.write_text(s)
(R/'inventario/COMERCIOS-HOTEL-v287.json').write_text(json.dumps({'records':d,'hotel':rec},separators=(',',':')))
