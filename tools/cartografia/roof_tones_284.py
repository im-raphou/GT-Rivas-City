"""Representative roof tones only for adequately sampled lit ortho interiors; no image retained."""
from pathlib import Path
import sys,json,numpy as np
from PIL import Image,ImageDraw,ImageFilter
R,F=map(Path,sys.argv[1:]);p=R/'inventario/COMERCIOS-ALTURAS-v284.json';d=json.load(open(p));e,n,ex,nx,ez,nz=json.load(open(R/'data/relief.json'))['georef'];tones={}
for r in d['records']:
 frame='453000-4467000' if r['source']=='sector' else '456000-4464000';a,b=map(int,frame.split('-'));im=np.array(Image.open(F/'ortos'/f'{frame}.jpg'));base=[189,186,165] if r['source']=='sector' else [192,188,153];tone=[];audit=[]
 for lv,rr in r['parts']:
  m=Image.new('L',(1320,1320));draw=ImageDraw.Draw(m);px=lambda q:[(2*(e+x*ex+z*ez-a+30),2*(b+630-(n+x*nx+z*nz)))for x,z in q];draw.polygon(px(rr[0]),fill=255)
  for h in rr[1:]:draw.polygon(px(h),fill=0)
  vals=im[np.array(m.filter(ImageFilter.MinFilter(3)))>0];med=np.median(vals,axis=0).astype(int).tolist() if len(vals) else None
  valid=bool(len(vals)>=100 and med and np.mean(med)>115)
  # Mix with neutral default to avoid baked-in lighting. Dark or tiny pieces stay neutral.
  rgb=[round(.72*x+.28*y)for x,y in zip(med,base)] if valid else base
  col=rgb[0]*65536+rgb[1]*256+rgb[2];tone.append(col);audit.append(dict(level=lv,samples=len(vals),medianRGB=med,used=valid,representativeRGB=rgb))
 r['roofTones']=tone;r['roofToneAudit']=audit;tones[r['id']]=tone
p.write_text(json.dumps(d,separators=(',',':')))
# Preserve independent palette fallback on all other IDs.
p=R/'src/places/facades.js';s=p.read_text();a='(use283?use283[1]:santaAna281?';assert s.count(a)==1;s=s.replace(a,'(west?.edgeBatch===284?'+json.dumps(tones['658257721'])+'[westPart]:use283?use283[1]:santaAna281?');p.write_text(s)
p=R/'src/places/expanded_buildings.js';s=p.read_text();a='const tierTone=isResidential?';assert s.count(a)==1;s=s.replace(a,'const tierTone=nord.edgeBatch===284?'+json.dumps(tones['445796658'])+'[index]:isResidential?');p.write_text(s)
p=R/'pruebas/regresion-contornos-v284.cjs';s=p.read_text();a='palette[t.tone||r.tone]??r.originalRoof';assert s.count(a)==1;s=s.replace(a,'data.edgeBatch===284?'+json.dumps(tones['445796658'])+'[t.index]:(palette[t.tone||r.tone]??r.originalRoof)');p.write_text(s)
print(tones)
