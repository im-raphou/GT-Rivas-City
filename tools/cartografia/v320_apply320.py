import json,sys,math
from pathlib import Path
R,F=map(Path,sys.argv[1:]);d=json.load(open(F/'candidate-ready320.json'));a=json.load(open(F/'base320-pc.log'));b=json.load(open(F/'base320-mobile.log'))
assert not a['errors']and not b['errors']and not a['network']and not b['network'];assert a['q']['signs']==b['q']['signs']=={}
pc=a['q']['target'];mobile=b['q']['target'];out=[];reject=[]
def srgb(v):return 12.92*v if v<=.0031308 else 1.055*(v**(1/2.4))-.055
def linear(v):v=v/255;return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
for r in d['records']:
 p=pc.get(r['id']);m=mobile.get(r['id'])
 if not p or not m or not p['generic'] or p['style']!=5 or p['sourceQ']!=r['q'] or p['applied']or m['applied']or p['degenerate']or m['degenerate']or p['rays']!=p['triangles']or m['rays']!=m['triangles']or not p['vertices']or p!=m:
  reject.append((r['id'],'not same actual single canopy in both editions'));continue
 before=[255*srgb(v)for v in p['first']];after=[255*srgb(linear(v)*p['scale'])for v in r['representativeRGB']];delta=math.sqrt(sum((x-y)**2 for x,y in zip(before,after)))
 changeRoof=p['fallback'] and delta>=12;sign='edge' in r and r['roadFacing']>.55 and r['roadDistanceM']<90
 if not changeRoof and not sign:reject.append((r['id'],'prior known roof tone or insufficient change; no supported street-facing label'));continue
 out.append({**r,'changeRoof':changeRoof,'sign':sign,'beforeSRGB':[round(x,2)for x in before],'afterSRGB':[round(x,2)for x in after] if changeRoof else [round(x,2)for x in before],'colorDistance':round(delta,2) if changeRoof else 0,'topY':p['topY']})
print('accepted',len(out),'rejected',len(reject),'roof',sum(x['changeRoof']for x in out),'sign',sum(x['sign']for x in out));assert out
(R/'inventario/MARQUESINAS-v320.json').write_text(json.dumps({'records':out,'excluded':reject,'source':d['source']},ensure_ascii=False,separators=(',',':'))+'\n')
p=R/'src/places/facades.js';s=p.read_text();anchor='const coreRingWallAudit=[];';assert s.count(anchor)==1
palette={r['id']:r['proposedColor']for r in out if r['changeRoof']};signs={r['id']:{k:r[k]for k in ['id','label','signStyle','edge']}for r in out if r['sign']}
s=s.replace(anchor,'const roofPalette320='+json.dumps(palette,separators=(',',':'))+';\nconst fuelSign320Data='+json.dumps(signs,separators=(',',':'))+';\n'+(F/'placa320.js').read_text()+'\n'+anchor)
anchor='??roofPalette319[id]??roofHue';assert s.count(anchor)==1;s=s.replace(anchor,'??roofPalette319[id]??roofPalette320[id]??roofHue')
anchor='if(industry&&roofs.length/6>roofStart)target.seams.push({id,start:roofStart,end:roofs.length/6,angle:Math.atan2(longest.dz,longest.dx)+4});';assert s.count(anchor)==1;s=s.replace(anchor,anchor+'\n if(style===5&&fuelSign320Data[id])fuelSign320(fuelSign320Data[id],edges[fuelSign320Data[id].edge],topY);')
p.write_text(s);p=R/'src/app/pagina.html';s=p.read_text();assert s.count('0.319')==2;p.write_text(s.replace('0.319','0.320'))
