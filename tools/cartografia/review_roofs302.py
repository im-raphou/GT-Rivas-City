import json,sys,math
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
R=Path(sys.argv[1]);F=Path('tmp/ref302');D=json.load(open(R/'data/relief.json'));e,n,ex,nx,ez,nz=D['georef']
rows={r[3]:r for k in ('sector','expansion') for r in json.load(open(R/'data'/f'{k}.json'))['b']}
audit={r['id']:r for r in json.load(open(F/'roof302-residential.json'))}
for r in json.load(open(F/'genericRoofVerified302.json')):audit.setdefault(r['id'],r)
audit=list(audit.values());(F/'roof302-order.json').write_text(json.dumps(audit,ensure_ascii=False,separators=(',',':')))
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12);frames={}
for j in range(0,len(audit),24):
 batch=audit[j:j+24];out=Image.new('RGB',(960,4*178),'#202b27');draw=ImageDraw.Draw(out)
 for k,a in enumerate(batch):
  fr=a['zone'];E,N=map(int,fr.split('-'));im=frames.setdefault(fr,Image.open(F/'ortos'/f'{fr}.jpg').convert('RGB'));p=[((e+x*ex+z*ez-E+30)*2,(N+630-n-x*nx-z*nz)*2) for x,z in rows[a['id']][0]]
  x0,y0,x1,y1=map(round,[min(x for x,y in p),min(y for x,y in p),max(x for x,y in p),max(y for x,y in p)]);cx=(x0+x1)/2;cy=(y0+y1)/2;side=max(x1-x0,y1-y0)+14;box=(round(cx-side/2),round(cy-side/2),round(cx+side/2),round(cy+side/2));c=im.crop(box).resize((146,146),Image.Resampling.NEAREST);d=ImageDraw.Draw(c);q=[((x-box[0])*146/(box[2]-box[0]),(y-box[1])*146/(box[3]-box[1]))for x,y in p];d.line(q+[q[0]],fill='yellow',width=1)
  ox=(k%6)*160+7;oy=k//6*178;out.paste(c,(ox,oy+17));draw.text((ox,oy+1),f"{j+k+1} {a['tone']} {a['confidence']:.2f}",font=font,fill='white')
 out.save(F/f'review-roof-{j//24}.jpg',quality=93)
print('review candidates',len(audit))
