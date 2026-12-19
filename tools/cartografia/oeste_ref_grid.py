from PIL import Image,ImageDraw
import json
D=json.load(open('sector.json'));H=json.load(open('relief.json'));e,n,ex,nx,ez,nz=H['georef']
L,S,R,N=D['orthoExtent']
im=Image.open('pnoa.jpg').convert('RGB');w,h=im.size
def point(x,z):return ((e+ex*x+ez*z-L)/(R-L)*w,(N-n-nx*x-nz*z)/(N-S)*h)
x0,z0,x1,z1=-445,-20,-125,452
pw,ph=round((x1-x0)*2.3),round((z1-z0)*2.3)
p=point(x0,z0);a=point(x0+1/2.3,z0);b=point(x0,z0+1/2.3)
o=im.transform((pw,ph),Image.Transform.AFFINE,(a[0]-p[0],b[0]-p[0],p[0],a[1]-p[1],b[1]-p[1],p[1]),resample=Image.Resampling.BICUBIC)
o.save('../rivas21refs/osm-ign-west-unmarked.jpg');d=ImageDraw.Draw(o)
for x in range(-440,-129,20):
 a=(x-x0)*2.3;d.line([(a,0),(a,ph)],fill='#4e917f',width=1)
 for z in range(-20,451,20):
  b=(z-z0)*2.3;d.text((a,b),f'{x},{z}',fill='white',stroke_width=1,stroke_fill='#303f34')
for z in range(-20,451,20):
 b=(z-z0)*2.3;d.line([(0,b),(pw,b)],fill='#4e917f',width=1)
o.save('../rivas21refs/osm-ign-west-grid.jpg')
