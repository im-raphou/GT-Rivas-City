"""Conservative exterior use and roof details for four independently reviewed
building-part matches. Keep original envelope except one coarse MDS height.
No specific tenants, signs, access or exact solar-module count claimed."""
from pathlib import Path
import json,sys,numpy as np
R,F=map(Path,sys.argv[1:]);d=json.load(open(F/'mds286.json'));pal=json.JSONDecoder().raw_decode((R/'src/places/tonos_cubiertas_221_data.js').read_text().split('const roofPalette221Data=',1)[1])[0]
selected={'1514035533','661052352','100391838','960679385'};records=[];use={}
for r in d:
 if r['id'] not in selected:continue
 id=r['id'];rgb=r['medianRGB'];assert r['roofSamples']>=100
 # neutral/illustrative walls, lit roof colors representative, preserve older palette
 oldRoof=pal.get(id);roof=oldRoof if oldRoof is not None else sum(round(.78*x+.22*y)<<(8*(2-i))for i,(x,y)in enumerate(zip(rgb,[190,185,173])))
 wall=0xa39e94 if id=='100391838'else 0xc3bdb3;family=32 if id=='100391838'else 30
 # Valid coarse observed 9m roof only; 1 cadastral storey is not an enforced metric height.
 h=9 if id=='100391838'and r['mds'] and r['mds']['valid'] else None
 if id=='100391838':assert h==9
 names={'1514035533':('Popeyes','Calle del Parque Rivas'),'661052352':('Santa Mónica Floristas','Calle del Aloe'),'100391838':('Action','Calle de María Montessori'),'960679385':('Lidl','Calle de Marie Curie')};name,street=names[id];r.update(publicName=name,nearestNamedStreet=street,publicSource='https://www.openstreetmap.org/way/'+id,wallTone=wall,roofTone=roof,family=family,heightOverride=h,visualLevels=1,preserveRoofPalette=oldRoof is not None,note='Public OSM retail use, exterior family and roof tone representative. One mapped level is not a metric height; existing geometry kept except validated coarse roof height of Action. No exact doors, signs or tenant placement claims. Catastro parent office use does not supersede currently mapped retail at Action.')
 use[id]=[wall,roof,family,h,1];records.append(r)
assert len(records)==4
# Pixel rectangle of visible array, manually traced from the 4x reference crop.
# Map back to WMS geo transform and local game coordinates. Grid illustrative.
r=next(r for r in records if r['id']=='960679385');e,n,ex,nx,ez,nz=json.load(open(R/'data/relief.json'))['georef'];a,b=map(int,r['frame'].split('-'))
def world(x,y):
 u=954+x/4;v=550+y/4;E=a-30+u/2;N=b+630-v/2
 p=np.linalg.solve([[ex,ez],[nx,nz]],[E-e,N-n]);return [round(float(p[0]),4),round(float(p[1]),4)]
Q=[world(*p) for p in [(168,195),(268,155),(419,495),(315,535)]];cap=[world(*p) for p in [(224,150),(258,135),(267,154),(232,169)]]
solar={'id':r['id'],'main':Q,'cap':cap,'rows':16,'columns':8,'capColumns':3,'note':'Representative module grid over visibly traced outer array, no exact module count or independent survey of panel elevations.'};r['solar']=solar
p=R/'src/places/facades.js';s=p.read_text();i=s.index('const usosCore283=');s=s[:i]+'const usosCore286='+json.dumps(use,separators=(',',':'))+';\nconst solar286Audit=[];\n'+s[i:];s=s.replace('use283=usosCore283[id],','use283=usosCore283[id],use286=usosCore286[id],',1)
s=s.replace('const h=lidarHeight?.[0]??','const h=use286?.[3]??lidarHeight?.[0]??',1)
s=s.replace('k.floors=zoco?2:','k.floors=use286?use286[4]:zoco?2:',1)
s=s.replace('const wallColor=(use283?','const wallColor=(use286?use286[0]:use283?',1)
s=s.replace('??use283?use283[1]', '??use283?use283[1]') if False else s
s=s.replace('][westPart]:use283?use283[1]','][westPart]:use286?use286[1]:use283?use283[1]',1)
assert 'use286?use286[1]'in s
s=s.replace('front:use283?','front:use286?use286[2]:use283?',1)
# Retail facade family, no exact window layout. One wide band of commercial glazing.
s=s.replace('}else if(fam==11.){','''}else if(fam==16.){
  brick=0.;coat=.96+n*.05*micro;
  float module=fract(x/3.2),mullion=band(module,.03,.075,aa)+band(module,.925,.97,aa);
  glass=band(f.y,.25,.62,aa)*(1.-min(1.,mullion));
  frame=.65*band(f.y,.20,.68,aa)*min(1.,mullion+.14);
  panel=.15*band(f.y,.05,.12,aa)+.09*band(f.y,.86,.95,aa);door=0.;sill=0.;
 }else if(fam==11.){''',1)
# Roof panels batch into same roof mesh, guarded within footprint. No collision/interaction.
a=' if(vivero280&&!modern205';assert a in s
s=s.replace(a,''' if(id==='960679385'&&!modern205&&!pitched&&!ridge204&&!westRoof&&!alm&&!gh&&!pairRoof&&!zr){
  const spec=SOLARSPEC;
  for(const [Q,rows,cols]of [[spec.main,spec.rows,spec.columns],[spec.cap,1,spec.capColumns]]){
   const at=(u,v)=>[0,1].map(k=>mixR(mixR(Q[0][k],Q[1][k],u),mixR(Q[3][k],Q[2][k],u),v));
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const A=at((i+.065)/cols,(j+.08)/rows),B=at((i+.935)/cols,(j+.08)/rows),C=at((i+.935)/cols,(j+.92)/rows),D0=at((i+.065)/cols,(j+.92)/rows),quad=[A,B,C,D0];
    if(!quad.every(p=>inside(p[0],p[1],q)))continue;
    const color=new T.Color((i+j)%3===0?0x4c5c65:0x364b59),y=topY+.075;
    for(const tri of [[A,B,C],[A,C,D0]]){const [a,b,c]=tri;if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0)tri.reverse();for(const p of tri)roofs.push(p[0],y,p[1],color.r,color.g,color.b);}
    if(globalThis.__RIVAS_QA===true)solar286Audit.push({id,q:quad,y,base:topY,color:color.toArray()});
   }
  }
 }
 if(vivero280&&!modern205'''.replace('SOLARSPEC',json.dumps(solar,separators=(',',':'))),1)
p.write_text(s)
(R/'inventario/USOS-PARTES-v286.json').write_text(json.dumps({'records':records,'excluded':[{**r,'reason':{'658571807':'OSM car wash canopy ambiguity; decline solid mass reinterpretation','681384178':'OSM house vs industrial parent use; do not infer industrial use of private house','670338390':'small roof part ambiguous','670992712':'small roof part ambiguous'}[r['id']]} for r in d if r['id'] not in selected]},separators=(',',':')))
