from pathlib import Path
import json,re,sys
R=Path(sys.argv[1]);F=Path(sys.argv[2]);base=sys.argv[3];d=json.load(open(F/'VIALES-MANUEL-AZANA-v330.json'))
p=R/'src/roads/urban_roads.js';s=p.read_text();m=re.search(r'const drapeKeys=new Set\((\[[^]]+\])\);',s);assert m
old=json.loads(m.group(1));assert len(old)==len(set(old));assert not set(d['keys'])&set(old)
keys=sorted(old+d['keys']);s=s[:m.start(1)]+json.dumps(keys,separators=(',',':'))+s[m.end(1):];p.write_text(s)
p=R/'src/app/pagina.html';s=p.read_text();assert s.count('0.'+base)==2;p.write_text(s.replace('0.'+base,'0.330'))
