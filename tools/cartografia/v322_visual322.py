import json,math,hashlib
from pathlib import Path
from PIL import Image,ImageDraw
F=Path(__file__).parent;R=F.parent/'rivas-v320/GT-Rivas-City';d=json.load(open(F/'uniform322.json'));H=json.load(open(R/'data/relief.json'));e,n,ex,nx,ez,nz=H['georef'];D=json.load(open(R/'data/sector.json'));rows={x[3]:x for x in D['b']};board=Image.new('RGB',(1000,460*len(d['steppedRecords'])),(15,27,22));draw=ImageDraw.Draw(board);proof=[]
for i,(id,r) in enumerate(d['steppedRecords'].items()):
 a=next(x for x in d['steppedCandidates']if x['id']==id);E,N=map(int,a['frame'].split('-'));p=F/'ortos'/f'{E}-{N}.jpg';im=Image.open(p).convert('RGB');px=lambda q:((e+q[0]*ex+q[1]*ez-E+30)*2,(N+630-n-q[0]*nx-q[1]*nz)*2)
 q=rows[id][0];pts=[px(v)for v in q];l,t,b,r2=map(int,[min(v[0]for v in pts)-20,min(v[1]for v in pts)-20,max(v[0]for v in pts)+20,max(v[1]for v in pts)+20]);crop=im.crop((l,t,b,r2));marked=crop.copy();md=ImageDraw.Draw(marked);trans=lambda q: [(p[0]-l,p[1]-t)for p in map(px,q)];palette={1:'#ffeeaa',2:'#dbe592',3:'#88db7a',4:'#00c4ad',5:'#40b6ff',6:'#ffb33a',7:'#ff7777',8:'#7c90ec',9:'#bc6ffa'}
 for lv,q in r['parts']:
  pp=trans(q);md.line(pp+[pp[0]],fill=palette.get(lv,'white'),width=2)
  x=sum(v[0]for v in pp)/len(pp);y=sum(v[1]for v in pp)/len(pp);md.text((x,y),str(lv),fill='white',stroke_fill='black',stroke_width=1)
 for j,img in enumerate([crop,marked]):
  # Nearest enlargement for review only; never ship raw image.
  scale=min(490/img.width,420/img.height);img=img.resize((round(img.width*scale),round(img.height*scale)),Image.Resampling.NEAREST);board.paste(img,(j*500,i*460+26));draw.text((j*500+5,i*460+5),id+' '+('ortofoto' if not j else 'cuerpos DGC'),fill='white')
 proof.append({'id':id,'frame':p.name,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
board.save(F/'visual322.jpg',quality=95);(F/'ortho-proof322.json').write_text(json.dumps(proof,indent=2))
