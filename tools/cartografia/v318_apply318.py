from pathlib import Path
import json,sys
R=Path(sys.argv[1]);F=Path(__file__).parent
manifest=json.loads((F/'gravel318.json').read_text());assert manifest['area']>300 and manifest['paleFraction']>.8
(R/'src/terrain/gravel318_data.js').write_text('const gravel318Data='+json.dumps(manifest['polygons'],separators=(',',':'))+';\n')
(R/'src/terrain/gravel318.js').write_text((F/'gravel318.js').read_text())
p=R/'src/componentes.json';s=p.read_text();a='    "src/terrain/suelo300.js",\n';assert s.count(a)==1;s=s.replace(a,a+'    "src/terrain/gravel318_data.js",\n    "src/terrain/gravel318.js",\n');p.write_text(s)
p=R/'src/terrain/terrain.js';s=p.read_text()
a="shader.uniforms.soil300Tone={value:new T.Color(0xaa9b7c)};";assert s.count(a)==1
s=s.replace(a,a+"\n shader.uniforms.gravel318Enabled=gravel318.enable;shader.uniforms.gravel318Mask={value:gravel318.texture};shader.uniforms.gravel318Rect={value:gravel318.rect};shader.uniforms.gravel318Tone={value:new T.Color(0xc3bba8)};")
a='uniform vec3 soil300Tone;\\nfloat cutR';b='uniform vec3 soil300Tone; uniform float gravel318Enabled; uniform sampler2D gravel318Mask; uniform vec4 gravel318Rect; uniform vec3 gravel318Tone;\\nfloat cutR';assert s.count(a)==1;s=s.replace(a,b)
a='  diffuseColor.rgb=mix(diffuseColor.rgb,soil300Tone*(1.+dry),sm*.77*soil300Enabled);\n }';assert s.count(a)==1
b=a+'''
 // Mazalmadrit gravel: separate small mask, never replace roads or previous
 // detailed surfaces (source guards and a second shader asphalt guard).
 vec2 gravelUV=(pos-gravel318Rect.xy)/gravel318Rect.zw;
 if(all(greaterThanEqual(gravelUV,vec2(0.)))&&all(lessThanEqual(gravelUV,vec2(1.)))&&asphalt<.5){
  float gm=texture2D(gravel318Mask,vec2(gravelUV.x,1.-gravelUV.y)).r;
  vec2 coarse=pos*4.6;
  float pebbles=(gHash(floor(coarse))-.5)*.11+(n-.5)*.21*dn;
  float fineFade=1.-smoothstep(.15,.65,max(length(dFdx(coarse)),length(dFdy(coarse))));
  diffuseColor.rgb=mix(diffuseColor.rgb,gravel318Tone*(1.+pebbles*fineFade),gm*.92*gravel318Enabled);
 }
'''
s=s.replace(a,b);p.write_text(s)
p=R/'src/app/pagina.html';s=p.read_text();assert s.count('0.317')==2;p.write_text(s.replace('0.317','0.318'))
(R/'inventario/GRAVILLA-MAZALMADRIT-v318.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
