import json,sys,math
from pathlib import Path
R,F=map(Path,sys.argv[1:]);d=json.load(open(F/'tones314-ready.json'));base=json.load(open(F/'base314-pc.log'))['q']['target'];out=[];reject=[]
def srgb(v):
 return 12.92*v if v<=.0031308 else 1.055*(v**(1/2.4))-.055
def linear(v):
 v=v/255;return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
for r in d['records']:
 b=base.get(r['id']);
 if not b or not b['generic'] or b['degenerate'] or b['rays']!=b['triangles'] or not b['vertices']:
  reject.append((r['id'],'not generic single roof with valid rays'));continue
 after=[linear(v)*b['scale']for v in r['representativeRGB']];before=[255*srgb(v)for v in b['first']];after8=[255*srgb(v)for v in after];delta=math.sqrt(sum((a-b)**2for a,b in zip(before,after8)))
 if delta<12:reject.append((r['id'],'already similar',round(delta,3)));continue
 out.append({**r,'beforeSRGB':[round(x,2)for x in before],'afterSRGB':[round(x,2)for x in after8],'colorDistance':round(delta,2)})
print('accepted',len(out),'rejected',reject);assert out
(R/'inventario/CUBIERTAS-TEJA-v314.json').write_text(json.dumps({'records':out,'excluded':reject,'source':'IGN PNOA CC BY 4.0; strict v221 material classification, representative material only'},ensure_ascii=False,separators=(',',':')))
p=R/'src/places/facades.js';s=p.read_text();a='const coreRingWallAudit=[];';assert s.count(a)==1;palette={r['id']:r['proposedColor']for r in out};s=s.replace(a,'const roofPalette314='+json.dumps(palette,separators=(',',':'))+';\n'+a);a='??roofPalette221Data[id]??roofHue';assert s.count(a)==1;s=s.replace(a,'??roofPalette314[id]??roofPalette221Data[id]??roofHue');p.write_text(s)
