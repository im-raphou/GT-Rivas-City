"""Appearance-only selected retail/commercial/industrial shell finish.
Do not alter footprint, height, collision, original type, access or route."""
from pathlib import Path
import json,sys
R=Path(sys.argv[1]);F=Path(__file__).parent;rows=json.load(open(F/'warehouse312-selected.json'))
p=R/'src/places/expanded_buildings.js';s=p.read_text()
a="const expansionBuildings=(()=>{";assert s.count(a)==1
meta={r['id']:{'wall':r['wall'],'roof':r['roof'],'style':r['style']}for r in rows}
s=s.replace(a,a+'\n const expansionRetail312='+json.dumps(meta,separators=(',',':'))+';')
a='   if(type>13.5){';assert s.count(a)==1
b="""   if(type>18.5){
    // Representative neutral retail cladding. No door positions inferred.
    float slab=1.-smoothstep(.014,.036,min(f.x,1.-f.x));
    float ledge=smoothstep(.15,.23,grids.y)*(1.-smoothstep(.63,.72,grids.y));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.29,.32,.32),ledge*.24);
    diffuseColor.rgb*=1.-.10*slab*aa;mixWin=0.;
   }else if(type>17.5){
    // Large industrial/commercial shells: neutral metal panel rhythm.
    float flutes=1.-smoothstep(.08,.22,abs(fract(grids.x*21.)-.5));
    float smoothFlute=1.-smoothstep(.15,.60,fwidth(grids.x*21.));
    float joint=1.-smoothstep(.014,.042,min(f.x,1.-f.x));
    diffuseColor.rgb*=1.-.11*flutes*smoothFlute-.08*joint*aa;mixWin=0.;
   }else if(type>16.5){
    // Gabriela Mistral: yellow fascia and cool light lower walls from
    // public exterior reference. No logo artwork or door locations.
    float upper=smoothstep(1.05,1.14,grids.y);
    float seam=1.-smoothstep(.014,.045,min(f.x,1.-f.x));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.73,.48,.055),upper*.84);
    diffuseColor.rgb*=1.-.09*seam*aa;mixWin=0.;
   }else if(type>15.5){
    // Covibar II: cream exterior and red horizontal storefront accents.
    float bandred=smoothstep(.72,.79,grids.y)*(1.-smoothstep(.93,1.0,grids.y));
    float seam=1.-smoothstep(.012,.036,min(f.x,1.-f.x));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.52,.055,.052),bandred*.88);
    diffuseColor.rgb*=1.-.08*seam*aa;mixWin=0.;
   }else if(type>14.5){
    // Lolo Rico: light lower plinth and vertically ribbed silver upper.
    float upper=smoothstep(.96,1.03,grids.y);
    float flutes=1.-smoothstep(.08,.22,abs(fract(grids.x*24.)-.5));
    float crisp=1.-smoothstep(.14,.55,fwidth(grids.x*24.));
    diffuseColor.rgb=mix(vec3(.81,.79,.72),diffuseColor.rgb,upper);
    diffuseColor.rgb*=1.-.14*upper*flutes*crisp;mixWin=0.;
   }else if(type>13.5){"""
s=s.replace(a,b)
s=s.replace("wall.customProgramCacheKey=()=> 'rivas-outskirts-v278';","wall.customProgramCacheKey=()=> 'rivas-outskirts-v312';")
a="  const fitProfile=residentialEastData[id]?.profile??profile;";assert s.count(a)==1;s=s.replace(a,a+"\n  const retail312=expansionRetail312[id];")
# Preserve byte-for-byte calculations outside the selected source IDs.
a="const color=new T.Color(use283?";assert s.count(a)==1;s=s.replace(a,"const color=new T.Color(retail312?retail312.wall:use283?")
a="const textureGroup=use283?14:";assert s.count(a)==1;s=s.replace(a,"const textureGroup=retail312?retail312.style:use283?14:")
a="const cRoof=new T.Color(use283?";assert s.count(a)==1;s=s.replace(a,"const cRoof=new T.Color(retail312?retail312.roof:use283?")
a="haveWindows=!superaStand278";assert s.count(a)==1;s=s.replace(a,"haveWindows=!retail312&&!superaStand278")
p.write_text(s)
# Public names as descriptive map labels, not physical entrance labels.
p=R/'data/expansion.json';d=json.load(open(p))
for r in rows:
 if r['label']:
  assert not any(a[0]==r['label']for a in d['poi'])
  d['poi'].append([r['label'],[round(x,2)for x in r['center']]])
p.write_text(json.dumps(d,separators=(',',':'),ensure_ascii=False))
(R/'inventario/COMERCIOS-EXPANSION-v312.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
