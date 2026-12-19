from pathlib import Path
import collections,json,math,xml.etree.ElementTree as ET
p=Path('sector.json')
d=json.loads(p.read_text());root=ET.parse('plaza.osm').getroot()
tags={e.get('id'):{t.get('k'):t.get('v') for t in e.findall('tag')} for e in root if e.tag in ('way','relation')}
count=collections.Counter()
for b in d['b']:
 q,h,s,i=b[:4];t=tags.get(i,{});bld=t.get('building','yes')
 area=abs(sum(x*q[(j+1)%len(q)][1]-z*q[(j+1)%len(q)][0] for j,(x,z) in enumerate(q)))*.5
 if i=='266310739': typ='mall';b[2]='mall'
 elif s:typ=s
 elif bld in ('roof','carport','roof;yes','grandstand'):typ='canopy'
 elif bld in ('industrial','service') or t.get('amenity') in ('car_wash','fuel','animal_shelter'):typ='shed'
 elif bld in ('school','kindergarten','church','public','office') or t.get('amenity') in ('theatre','music_school','post_office'):typ='institution'
 elif bld in ('retail','commercial') or t.get('shop'):typ='shops'
 elif bld=='apartments' or h>8.5 or area>235:typ='apartments'
 else:typ='house'
 try:levels=int(t['building:levels'].split(';')[0])
 except (KeyError,ValueError):levels=0
 if typ=='house' and levels==0: b[1]=max(3.2,min(h,6.6 if area>75 else 3.9))
 b[4:]=[typ,levels,t.get('roof:shape','')]
 count[typ]+=1
p.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
print(count)
