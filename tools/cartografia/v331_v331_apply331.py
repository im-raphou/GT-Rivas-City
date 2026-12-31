import json,sys,math
from pathlib import Path
R,F=map(Path,sys.argv[1:3]);base=sys.argv[3];d=json.load(open(F/'tones331-ready.json'))
a=json.load(open(F/'base331-pc.log'));b=json.load(open(F/'base331-mobile.log'))
assert not a['errors']and not b['errors']and not a['network']and not b['network']
pc=a['q']['target'];mobile=b['q']['target'];out=[];reject=[]
def srgb(v):return 12.92*v if v<=.0031308 else 1.055*(v**(1/2.4))-.055
def linear(v):v=v/255;return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
for r in d['records']:
 p=pc.get(r['id']);m=mobile.get(r['id'])
 if not p or not m or not p['generic']or not m['generic']or not p['fallback']or not m['fallback']or p['applied']or m['applied']or p['degenerate']or m['degenerate']or p['rays']!=p['triangles']or m['rays']!=m['triangles']or not p['vertices']or p!=m:
  reject.append((r['id'],'not same actual single generic fallback roof in both editions'));continue
 before=[255*srgb(v)for v in p['first']];after=[255*srgb(linear(v)*p['scale'])for v in r['representativeRGB']];delta=math.sqrt(sum((x-y)**2 for x,y in zip(before,after)))
 if delta<12:reject.append((r['id'],'already similar',round(delta,3)));continue
 out.append({**r,'beforeSRGB':[round(x,2)for x in before],'afterSRGB':[round(x,2)for x in after],'colorDistance':round(delta,2)})
print('accepted',len(out),'rejected',len(reject));assert out
(R/'inventario/CUBIERTAS-TONOS-v331.json').write_text(json.dumps({'records':out,'excluded':reject,'source':d['source']},ensure_ascii=False,separators=(',',':'))+'\n')
p=R/'src/places/expanded_buildings.js';s=p.read_text();a='const expansionBuildings=(()=>{';assert s.count(a)==1;palette={r['id']:r['proposedColor']for r in out};s=s.replace(a,'const roofPalette331='+json.dumps(palette,separators=(',',':'))+';\n'+a)
a="roofPalette221Data[id]??roofPalette325[id]??(nearPueblo||fitProfile==='house'?0xa0715e:0xa09383)";assert s.count(a)==1;s=s.replace(a,"roofPalette221Data[id]??roofPalette325[id]??roofPalette331[id]??(nearPueblo||fitProfile==='house'?0xa0715e:0xa09383)");p.write_text(s)
p=R/'src/app/pagina.html';s=p.read_text();assert s.count('0.'+base)==2;p.write_text(s.replace('0.'+base,'0.331'))
