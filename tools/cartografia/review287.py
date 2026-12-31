import json,sys,numpy as np
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
R,F=map(Path,sys.argv[1:]);d=json.load(open(F/'design_input287.json'));e,n,ex,nx,ez,nz=json.load(open(R/'data/relief.json'))['georef'];sheet=Image.new('RGB',(960,760),(25,32,31));txt=ImageDraw.Draw(sheet)
for i,r in enumerate(d):
 a,b=map(int,r['frame'].split('-'));im=Image.open(F/'ortos'/f"{r['frame']}.jpg").convert('RGB');px=lambda q:[(2*(e+x*ex+z*ez-a+30),2*(b+630-(n+x*nx+z*nz)))for x,z in q];q=px(r['q']);l,t,rr,bb=min(x for x,y in q),min(y for x,y in q),max(x for x,y in q),max(y for x,y in q);pad=40;l,t,rr,bb=map(int,(l-pad,t-pad,rr+pad,bb+pad));mask=Image.new('L',im.size);ImageDraw.Draw(mask).polygon(q,fill=255);vals=np.array(im)[np.array(mask.filter(ImageFilter.MinFilter(5)))>0];r['medianRGB']=np.median(vals,axis=0).astype(int).tolist()if len(vals)else None;r['roofSamples']=len(vals)
 ImageDraw.Draw(im).line(q+[q[0]],fill='yellow',width=3);im=im.crop((l,t,rr,bb));im.thumbnail((228,315));x=i%4*240;y=i//4*380;sheet.paste(im,(x+(240-im.width)//2,y+40));txt.text((x+8,y+5),f"{r['id']}  {r['use']}",fill='white');txt.text((x+8,y+20),f"{r['oldProfile']} -> {r['profile']}  {r['oldHeight']} m",fill='white');
(F/'design287.json').write_text(json.dumps(d,separators=(',',':')));sheet.save(F/'review287.jpg',quality=92)
