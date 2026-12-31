import json,sys,math
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
R=Path(sys.argv[1]);F=Path('tmp/ref301');D=json.load(open(R/'data/relief.json'));e,n,ex,nx,ez,nz=D['georef']
data=json.JSONDecoder().raw_decode((R/'src/places/alturas_este_norte_data.js').read_text().split('const residentialEastData=',1)[1])[0]
audit=json.load(open(F/'tones268.json'))['audit'];font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
frames={}
for j in range(0,len(audit),24):
 rows=audit[j:j+24];out=Image.new('RGB',(960,4*178),'#202b27');draw=ImageDraw.Draw(out)
 for k,a in enumerate(rows):
  fr=a['frame'];E,N=map(int,fr.split('-'));im=frames.setdefault(fr,Image.open(F/'ortos'/f'{fr}.jpg').convert('RGB'));p=[((e+x*ex+z*ez-E+30)*2,(N+630-n-x*nx-z*nz)*2) for x,z in data[a['id']]['parts'][a['part']][1][0]]
  x0,y0,x1,y1=map(round,[min(x for x,y in p),min(y for x,y in p),max(x for x,y in p),max(y for x,y in p)]);cx=(x0+x1)/2;cy=(y0+y1)/2;side=max(x1-x0,y1-y0)+14;box=(round(cx-side/2),round(cy-side/2),round(cx+side/2),round(cy+side/2));c=im.crop(box).resize((146,146),Image.Resampling.NEAREST);d=ImageDraw.Draw(c);q=[((x-box[0])*146/(box[2]-box[0]),(y-box[1])*146/(box[3]-box[1]))for x,y in p];d.line(q+[q[0]],fill='yellow',width=1)
  ox=(k%6)*160+7;oy=k//6*178;out.paste(c,(ox,oy+17));draw.text((ox,oy+1),f"{j+k+1} {a['tone']} {a['coverage']:.2f}",font=font,fill='white')
 out.save(F/f'review-{j//24}.jpg',quality=93)
