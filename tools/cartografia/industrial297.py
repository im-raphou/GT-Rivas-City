import sys,json,collections,math
from pathlib import Path
from PIL import Image,ImageDraw
R=Path(sys.argv[1]);F=Path(sys.argv[2]);sys.path.insert(0,str(R/'tools/cartografia'));import inventario_fachadas as inv
D,E=inv.d,inv.e;rows=D['b']+E['b'];cnt=collections.Counter(r[3]for r in rows);ind={r['id']:r for r in json.load(open(R/'inventario/INDUSTRIAS-OESTE-v165.json'))}
e,n,ex,nx,ez,nz=inv.relief['georef']
def en(p):x,z=p;return e+x*ex+z*ez,n+x*nx+z*nz
frames={p.stem:Image.open(p).convert('RGB') for p in (F/'industrial').glob('*.jpg') if p.stat().st_size>10000}
groups=collections.defaultdict(list);out=[]
for i,r in enumerate(rows):
 q,h,k,id,profile,floors,*_=r
 if id not in ind or cnt[id]!=1 or i>=len(D['b']) or ind[id]['area']<450:continue
 X,Y=en(inv.center(q));frame=f'{math.floor(X/600)*600}-{math.floor(Y/600)*600}'
 if frame not in frames:continue
 E0,N0=map(int,frame.split('-'));p=[((x-E0+30)*4,(N0+630-y)*4)for x,y in map(en,q)];l,t,r0,b=math.floor(min(x for x,y in p))-12,math.floor(min(y for x,y in p))-12,math.ceil(max(x for x,y in p))+12,math.ceil(max(y for x,y in p))+12
 if not (0<=l<r0<=2640 and 0<=t<b<=2640):continue
 idx=len(out);im=frames[frame].crop((l,t,r0,b));raw=im.copy();d=ImageDraw.Draw(im);d.line([(x-l,y-t)for x,y in p+[p[0]]],fill='#00ffff',width=2)
 out.append(dict(i=idx,id=id,q=q,frame=frame,area=ind[id]['area'],bbox=[l,t,r0,b],source='PNOA on industrial inventory 165',pixelPolygon=[[x-l,y-t]for x,y in p]))
 # contact with raw, annotated side by side
 for z,im0 in enumerate([raw,im]):
  im0.thumbnail((210,150));canvas=Image.new('RGB',(220,174),'#202020');canvas.paste(im0,((220-im0.width)//2,20));ImageDraw.Draw(canvas).text((4,4),f'{idx} | {id} | {round(ind[id]["area"])}m2',fill='white');groups[idx//8].append(canvas)
 raw.save(F/'industrial'/f'roof-{idx}.jpg')
for j,v in groups.items():
 canvas=Image.new('RGB',(880,174*math.ceil(len(v)/4)),'#202020')
 for i,im in enumerate(v):canvas.paste(im,((i%4)*220,i//4*174))
 canvas.save(F/f'industrial-sheet-{j}.jpg',quality=90)
(F/'industrial297_candidates.json').write_text(json.dumps(out,separators=(',',':')));print(len(out),list(groups))
