import json,math,statistics
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
R=Path('tmp/rivas-v306/GT-Rivas-City');F=Path('tmp/ref307');g=json.load(open(R/'data/relief.json'));e,n,ex,nx,ez,nz=g['georef'];D=json.load(open(R/'data/sector.json'));rows={r[3]:r for r in D['b']};a=json.load(open(F/'industrial309.json'))
out=Image.new('RGB',(1000,((len(a)+3)//4)*250),'white');d=ImageDraw.Draw(out)
for i,r in enumerate(a):
 E,N=map(int,r['frame'].split('-'));p=F/'ortos'/f"{r['frame']}.jpg";im=Image.open(p).convert('RGB');q=[((e+x*ex+z*ez-E+30)*2,(N+630-(n+x*nx+z*nz))*2) for x,z in rows[r['id']][0]];bb=(max(0,math.floor(min(x for x,y in q))-35),max(0,math.floor(min(y for x,y in q))-35),min(1320,math.ceil(max(x for x,y in q))+35),min(1320,math.ceil(max(y for x,y in q))+35));crop=im.crop(bb);m=Image.new('L',crop.size);dd=ImageDraw.Draw(m);dd.polygon([(x-bb[0],y-bb[1])for x,y in q],fill=255);m=m.filter(ImageFilter.MinFilter(3));vals=[x for x,v in zip(crop.getdata(),m.getdata())if v and sum(x)/3>45];med=[round(statistics.median(x[i]for x in vals))for i in range(3)] if vals else None;r['roofMedianRGB']=med;r['roofSamples']=len(vals)
 dd=ImageDraw.Draw(crop);rr=[(x-bb[0],y-bb[1])for x,y in q];dd.line(rr+[rr[0]],fill='yellow',width=2);crop.thumbnail((240,205));col=i%4;row=i//4;out.paste(crop,(col*250+5,row*250+35));d.text((col*250+5,row*250+5),f"{r['id']}  {med} ({len(vals)})",fill='black')
out.save(F/'industrial309-sheet.jpg');(F/'industrial309-reviewed.json').write_text(json.dumps(a,ensure_ascii=False,separators=(',',':')))
