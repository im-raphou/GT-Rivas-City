from pathlib import Path
import json,sys
r=Path(sys.argv[1]);f=Path(__file__).parent;data=json.load(open(f/'diamonds307.json'))
# Keep all former renderer branches untouched. Only the explicit new tag
# obtains the four surface materials and broader mapped road guard.
p=r/'src/game/covibar_entorno.js';s=p.read_text();a="const cycle198=tag.startsWith('ciclo198-'),sureste226=tag==='sureste226-',football277=tag.startsWith('futbol277-');"
assert s.count(a)==1;s=s.replace(a,a[:-1]+",diamond307=tag==='cerro-diamantes307-';")
a="||cycle198||sureste226||football277;";assert s.count(a)==1;s=s.replace(a,"||cycle198||sureste226||football277||diamond307;")
a="if(football277){specs.courtGreen=[0x3f6944,.071,'asphalt'];specs.courtMark=[0xe7e9dc,.091,null];}";assert s.count(a)==1;s=s.replace(a,a+"\n if(diamond307){specs.diamondTurf=[0x4d704c,.057,'granular'];specs.diamondClay=[0xbba27c,.057,'granular'];specs.diamondRed=[0xa95444,.057,'granular'];specs.diamondSand=[0xc4af84,.057,'granular'];}")
p.write_text(s)
(r/'src/game/diamonds307_data.js').write_text('/* IGN PNOA, manually traced representative exterior sports surfaces, CC BY 4.0. */\nconst diamonds307Data='+json.dumps({k:v for k,v in data.items() if k not in ('pixelTraces',)},separators=(',',':'),ensure_ascii=False)+';\n')
(r/'inventario/DIAMANTES-PNOA-v307.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
p=r/'src/game/orden.txt';s=p.read_text();a='commerces299.js\n';assert s.count(a)==1;s=s.replace(a,a+'diamonds307_data.js\ndiamonds307.js\n');p.write_text(s)
(r/'src/game/diamonds307.js').write_text((f/'diamonds307.js').read_text())
