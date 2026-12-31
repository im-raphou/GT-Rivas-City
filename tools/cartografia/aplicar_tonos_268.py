"""Apply only visually reviewed expansion roof-body tones, preserving geometry."""
import json,sys
from pathlib import Path
R,F=map(Path,sys.argv[1:]);d=json.load(open(F/'exp-selected268.json'));targets=d['tones']
p=R/'src/places/alturas_este_norte_data.js';s=p.read_text();i=s.index('const residentialEastData=')+len('const residentialEastData=');v,n=json.JSONDecoder().raw_decode(s[i:])
for id,r in targets.items():
 a=v[id];assert a['tone']=='original' and not a.get('preservePalette265')
 for j,t in r.items():p0=a['parts'][int(j)];assert len(p0)==2;p0.append(t)
p.write_text(s[:i]+json.dumps(v,ensure_ascii=False,separators=(',',':'))+s[i+n:])
(R/'inventario/TONOS-CUERPOS-v268.json').write_text(json.dumps(d,separators=(',',':')))
q=R/'pruebas/tonos-cuerpos-v268.cjs';s=(R/'pruebas/tonos-cuerpos-v263.cjs').read_text().replace('base?r.originalRoof:0x59636b','base?r.originalRoof:({grafito:0x59636b,claro:0xb1b1a9,teja:0xa07559,arena:0xb1a58f})[target[r.id][s.index]]').replace('TONOS-GRAFITO-CUERPOS-v263.json','TONOS-CUERPOS-v268.json').replace('assert.equal(t.out.length,31)','assert.equal(t.out.length,Object.values(target).reduce((a,r)=>a+Object.keys(r).length,0))').replace("r.tone===(base?null:'grafito')","r.tone===(base?null:target[r.id][r.index])")
q.write_text(s)
