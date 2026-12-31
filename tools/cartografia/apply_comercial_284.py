from pathlib import Path
import sys,json
R,F=map(Path,sys.argv[1:]);records=json.load(open(F/'comercial284_full.json'));guards={r['id']:r for r in json.load(open(F/'guard284.json'))}
chosen={r['id']:r for r in records if r['id'] in ['658257721','445796658']};assert len(chosen)==2
for id,r in chosen.items():
 g=guards[id];assert not any(g[k] for k in ['other','roads','plots','plantHits']) and g['missing']<.01 and abs(g['overlap'])<.01 and len(g['levels'])>=2 and len(r['parent'])==1 and len(r['parent'][0])==1
 assert r['coverage']>=.94 and r['reverse']>=.94
 r['qExact']=r['parent'][0][0];r['q']=[[round(x,2),round(z,2)]for x,z in r['qExact']];r['source']='sector' if id=='658257721' else 'expansion';r['parts']=r['fullParts'];r['old']=r['old'][0];r['guard']=g;r.pop('parent');r.pop('fullParts')
for src,fn,var in [('sector','src/places/alturas_bordes_data.js','coreEdgeFit'),('expansion','src/places/alturas_este_norte_data.js','residentialEastData')]:
 p=R/fn;s=p.read_text();i=s.index('const '+var+'=')+len('const '+var+'=');d,n=json.JSONDecoder().raw_decode(s[i:]);data=R/f'data/{src}.json';a=json.load(open(data));seen=set()
 for row in a['b']:
  id=row[3];r=chosen.get(id)
  if not r or r['source']!=src:continue
  assert row[0]==r['old'] and id not in d and id not in seen;seen.add(id);row[0]=r['q'];row[4]='shops'
  v={'group':'453000-4467000' if src=='sector' else '456000-4464000','areaGroup':'453000-4467000' if src=='sector' else '456000-4464000','edgeBatch':284,'edgeMethod':'authoritative-contour-replacement','profile':'shops','tone':'original','parts':[[lv,rr[0] if src=='sector' else rr]for lv,rr in r['parts']]}
  if src=='sector':v['holes']={str(j):rr[1:]for j,(_,rr)in enumerate(r['parts'])if len(rr)>1}
  d[id]=v
 assert len(seen)==1
 p.write_text(s[:i]+json.dumps(d,separators=(',',':'))+s[i+n:]);data.write_text(json.dumps(a,separators=(',',':')))
p=R/'src/places/facades.js';s=p.read_text();assert s.count('west?.edgeBatch===271)')==1;s=s.replace('west?.edgeBatch===271)','west?.edgeBatch===271||west?.edgeBatch===284)')
# Match old facade references to new exterior faces by their geometric orientation and nearest line.
# Where an exposed tier step has no original outer facade match, render blank cladding.
old=chosen['658257721']['old'];a='const cfg={...k,L:len,front:ringIndex||Number.isFinite(neighbor)||len<2.1?16:2*fam,h:topY-k.cy,floors:k.floors};';assert s.count(a)==1
s=s.replace(a,'''let commercialFront=26;
     if(west.edgeBatch===284&&id==='658257721'){
      const old=PLAZAOLD;
      let best=Infinity,which=-1;
      for(let ei=0;ei<old.length;ei++){
       const a=old[ei],b=old[(ei+1)%old.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);
       if(L<.1||Math.abs((dx*nx+dz*nz)/L)>.25)continue;
       const u=Math.max(0,Math.min(1,((M[0]-a[0])*dx+(M[1]-a[1])*dz)/(L*L))),dist=Math.hypot(M[0]-a[0]-dx*u,M[1]-a[1]-dz*u);
       if(dist<best){best=dist;which=ei;}
      }
      if(best<2.5)commercialFront=[1,3].includes(which)?24:[0,2,8,17,23].includes(which)?28:26;
     }
     const cfg={...k,L:len,front:ringIndex||Number.isFinite(neighbor)||len<2.1?16:west.edgeBatch===284?commercialFront:2*fam,h:topY-k.cy,floors:k.floors};'''.replace('PLAZAOLD',json.dumps(old,separators=(',',':'))))
s=s.replace('((fam>=12.&&fam<=14.)?3.:floors)','floors').replace('Plaza Mayor courtyard-facing exterior: three visual bands, white','Plaza Mayor courtyard-facing exterior: visual floor bands, white').replace('// Existing solid envelope is retained; no actual passage geometry.','// Cadastral roof levels; no actual passage geometry.')
p.write_text(s)
p=R/'src/places/expanded_buildings.js';s=p.read_text();s=s.replace('const expansionBuildings=(()=>{','const expansionBuildings=(()=>{\n const usosExpansion283={"445796658":[12368042,12630953]};');s=s.replace('use283=({"445796658":[12368042,12630953]})[id]','use283=usosExpansion283[id]');a='blank?8:isResidential?(nord.profile===\'house\'?5.5:floors>=3?2.5+(seed%2):5.5):5.5';assert s.count(a)==1;s=s.replace(a,"blank?8:use283?14.5:isResidential?(nord.profile==='house'?5.5:floors>=3?2.5+(seed%2):5.5):5.5");p.write_text(s)
(R/'inventario/COMERCIOS-ALTURAS-v284.json').write_text(json.dumps({'records':list(chosen.values()),'excluded':[guards['667746336']]},separators=(',',':')))
