"""Refine the three commercial candidates after identifying public-facing photo/reference evidence.
Keep all building geometry and collision unchanged; no copied photos, no access.
"""
from pathlib import Path
import json,sys
R=Path(sys.argv[1]);p=R/'src/places/facades.js';s=p.read_text()
a="float xf=x/max(.01,L)*cols, yf=max(0.,y/max(.01,H-.27)*floors);";assert a in s
s=s.replace(a,"float xf=x/max(.01,L)*cols, yf=max(0.,y/max(.01,H-.27)*((fam>=12.&&fam<=14.)?3.:floors));",1)
a="if(fam==11.){";assert a in s
b="""if(fam==12.){
  // Plaza Mayor courtyard-facing exterior: three visual bands, white
  // masonry, recessed-looking shadow and glass balustrade indication.
  // Existing solid envelope is retained; no actual passage geometry.
  vec2 b=vec2(x/.27,y/.074);b.x+=mod(floor(b.y),2.)*.5;
  float mortar=smoothstep(.43,.49,max(abs(fract(b.x)-.5),abs(fract(b.y)-.5)));
  brick=-.055*mortar*micro;coat=.98+n*.09*micro;
  float pier=band(fract(x/5.3),.015,.09,aa)+band(fract(x/5.3),.91,.985,aa);
  float bayShadow=band(f.y,.18,.84,aa)*(1.-min(1.,pier));
  float rail=step(.5,bay.y)*band(f.y,.14,.31,aa)*(1.-min(1.,pier));
  panel=.48*bayShadow*(1.-rail)+.13*band(f.y,.03,.13,aa);
  glass=.45*rail;frame=.32*rail*band(fract(x/1.35),.02,.08,aa);
  door=0.;sill=0.;
 }else if(fam==13.){
  // White brick and representative nonresidential glazing on external wings.
  vec2 b=vec2(x/.27,y/.074);b.x+=mod(floor(b.y),2.)*.5;
  brick=-.06*smoothstep(.43,.49,max(abs(fract(b.x)-.5),abs(fract(b.y)-.5)))*micro;
  coat=.98+n*.09*micro;
  glass=rr(f,vec4(.13,.25,.87,.76),aa)*step(2.5,L);
  frame=rr(f,vec4(.09,.20,.91,.80),aa)*step(2.5,L);
  panel=.13*band(f.y,.03,.11,aa);door=0.;sill=0.;
 }else if(fam==14.){
  // Golden quartzite accents and stair-tower-like vertical glazing,
  // inspired by the documented exterior materials, not exact stone tiles.
  float gold=band(x/max(.01,L),.04,.42,aa);
  vec2 stone=vec2(x/.92,y/.77);float sr=randF(floor(stone)+seed);
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.43,.24,.10),vec3(.69,.46,.23),sr),gold*.88);
  brick=0.;coat=.96+n*.08*micro;
  glass=band(x/max(.01,L),.56,.84,aa)*band(f.y,.12,.87,aa);
  frame=band(x/max(.01,L),.53,.87,aa)*band(f.y,.09,.91,aa);
  panel=.11*gold*smoothstep(.44,.49,max(abs(fract(stone.x)-.5),abs(fract(stone.y)-.5)));
  door=0.;sill=0.;
 }else if(fam==15.){
  // Representative shop glazing rather than repeated residential windows.
  brick=0.;coat=.97+n*.07*micro;glass=rr(f,vec4(.10,.18,.90,.70),aa)*step(2.5,L);
  frame=rr(f,vec4(.06,.14,.94,.75),aa)*step(2.5,L);
  panel=.14*band(f.y,.79,.92,aa);door=0.;sill=0.;
 }else if(fam==11.){"""
s=s.replace(a,b,1)
a="front:use283?22:(santaAna281||vivero280)?16:";assert a in s
s=s.replace(a,"front:use283?(id==='658257721'?([1,3].includes(e.i)?24:[0,2,8,17,23].includes(e.i)?28:26):id==='667746336'?30:22):(santaAna281||vivero280)?16:",1)
# White masonry palette and warm accent documented by public developer.
s=s.replace('"658257721":[12630954,12433829]','"658257721":[14277074,12433829]') if '"658257721":[12630954,12433829]' in s else s
# Explicitly update value from actual dictionary to avoid fragile decimal text.
import re
s=re.sub(r'("658257721":\[)\d+(,\d+\])',r'\g<1>'+str(0xd9d7d2)+r'\2',s,count=1)
p.write_text(s)
p=R/'src/places/expanded_buildings.js';s=p.read_text()
a="if(type>12.5){";assert a in s
s=s.replace(a,"""if(type>13.5){
    // Multi-local retail exterior, representative bands, no doors or named tenants.
    vec2 k0=vec2(.07,.18),k1=vec2(.93,.73);
    vec2 opening=smoothstep(k0-dv,k0+dv,f)*(1.-smoothstep(k1-dv,k1+dv,f));
    mixWin=opening.x*opening.y*hasWindows*aa;
    tint=mix(vec3(.092,.16,.17),vec3(.23,.30,.29),r*.3);
    diffuseColor.rgb*=1.-.17*aa*(1.-smoothstep(.06,.11,min(f.y,1.-f.y)));
   }else if(type>12.5){""",1)
a='const textureGroup=use283?13:';assert a in s;s=s.replace(a,'const textureGroup=use283?14:',1)
a='haveWindows=!use283&&!superaStand278';assert a in s;s=s.replace(a,'haveWindows=!superaStand278',1)
p.write_text(s)
# Update metadata with actual source support and conservative appearance limitations.
p=R/'inventario/USOS-NORESIDENCIALES-v283.json';d=json.loads(p.read_text())
for r in d:
 if r['id']=='658257721':
  r['wallTone']=0xd9d7d2;r['name']='Centro Comercial Plaza Mayor';r['street']='Avenida de la Técnica';r['sources']=['https://www.rivasciudad.es/noticias/empleo-y-formacion/2015/01/25/3-premios-de-3-300-euros-concurso-emprendedor/862600039449/','https://larvin.es/locales/rivas-vaciamadrid/locales-rivas-vaciamadrid-centro-comercial-plaza-mayor/','https://larvin.es/wp-content/uploads/2013/09/DSC9956-1024x678.jpg','https://larvin.es/wp-content/uploads/2013/09/DSC9975-1024x678.jpg'];r['note']='White brick, golden quartzite accents, and three visual facade bands based on developer exterior photos/description. Existing 4-level envelope and geometry unchanged, no actual courtyard access or exact openings.'
 elif r['id']=='667746336':
  r['name']='Burger King';r['street']='Avenida de la Técnica';r['note']='Public mapped exact business association, existing sign retained. Representative commercial glazing and roof tone, no exact openings or branding reproduction.'
 elif r['id']=='445796658':
  r['street']='Avenida de Levante';r['sources']=['https://todoenrivas.rivasciudad.es/es/shops/el-capricho'];r['note']='Public commercial activity at this street number confirmed; representative neutral glazing, no exact shop positions or openings.'
p.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
