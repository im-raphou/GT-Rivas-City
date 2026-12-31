from pathlib import Path
import json,sys
r=Path(sys.argv[1]);f=Path(__file__).parent;data=json.load(open(f/'courts310.json'))
p=r/'src/game/covibar_entorno.js';s=p.read_text();a="football277=tag.startsWith('futbol277-'),diamond307=tag==='cerro-diamantes307-';";assert s.count(a)==1;s=s.replace(a,a[:-1]+",courts310=tag.startsWith('pistas310-');")
a='||cycle198||sureste226||football277||diamond307;';assert s.count(a)==1;s=s.replace(a,'||cycle198||sureste226||football277||diamond307||courts310;')
a="(tag!=='chopera168-'&&!sureste226&&!football277)";assert s.count(a)==1;s=s.replace(a,"(tag!=='chopera168-'&&!sureste226&&!football277&&!courts310)")
a="if(diamond307){specs.diamondTurf=[0x4d704c,.057,'granular'];specs.diamondClay=[0xbba27c,.057,'granular'];specs.diamondRed=[0xa95444,.057,'granular'];specs.diamondSand=[0xc4af84,.057,'granular'];}";assert s.count(a)==1
b="""\n if(courts310){
  const site=tag.slice('pistas310-'.length,-1),blue={asturias:0x78949d,bellavista:0x8c9da1,armando:0x4c6984}[site]??0x78949d;
  specs.courtBlue=[blue,.071,'asphalt'];specs.courtGreen=[site==='armando'?0x677e65:0x6b8560,.071,'asphalt'];specs.courtYellow=[0xc3b987,.071,'asphalt'];
  specs.courtMark=[site==='bellavista'?0xcdd4cf:0xe8e6d9,.091,null];specs.compact=[site==='skate'?0xb6b8b2:0xa2a39b,.035,'granular'];
 }""";s=s.replace(a,a+b)
a="if((sureste226||tag==='futbol277-luna-supera279-')&&preciseMark){";assert s.count(a)==1;s=s.replace(a,"if((sureste226||courts310||tag==='futbol277-luna-supera279-')&&preciseMark){")
p.write_text(s)
(r/'src/game/courts310_data.js').write_text('/* Public OSM pitch outlines / IGN PNOA, colors and lines representative. */\nconst courts310Data='+json.dumps(data,separators=(',',':'),ensure_ascii=False)+';\n')
(r/'inventario/PISTAS-BARRIO-v310.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
p=r/'src/game/orden.txt';s=p.read_text();a='diamonds307.js\n';assert s.count(a)==1;s=s.replace(a,a+'courts310_data.js\ncourts310.js\n');p.write_text(s)
(r/'src/game/courts310.js').write_text((f/'courts310.js').read_text())
