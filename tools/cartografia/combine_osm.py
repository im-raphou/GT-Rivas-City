from pathlib import Path
import xml.etree.ElementTree as T
old=Path('osmtiles');r=T.Element('osm',version='0.6');seen=set()
for k in ('1','2','3','4','5','6a','6b','6c'):
 p=old/(str(k)+'.osm');print(p,p.stat().st_size)
 for o in T.parse(p).getroot():
  if o.tag not in ('node','way','relation'):continue
  key=(o.tag,o.get('id'))
  if key not in seen:seen.add(key);r.append(o)
T.ElementTree(r).write('plaza.osm',encoding='utf-8',xml_declaration=True)
print(len(seen))
