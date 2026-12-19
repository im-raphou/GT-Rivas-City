"""Public OSM polygon, IGN 25m -> 50m local relief overview."""
import base64,gzip,io,json,math,sys
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request,urlopen
from PIL import Image
import numpy as np
root=Path(sys.argv[1]) if len(sys.argv)>1 else Path('.')
def fetch(u,params):
 with urlopen(Request(u+'?'+urlencode(params),headers={'User-Agent':'Rivas geographic game prototype/1.0'}),timeout=45) as r:return r.read()
base='https://servicios.idee.es/wcs-inspire/mdt';cover='Elevacion25830_25';bbox=[450000,4459400,460450,4474050]
b=fetch(base,[('SERVICE','WCS'),('VERSION','2.0.1'),('REQUEST','GetCoverage'),('COVERAGEID',cover),('format','image/tiff'),('SUBSET',f'x({bbox[0]},{bbox[2]})'),('SUBSET',f'y({bbox[1]},{bbox[3]})')])
im=Image.open(io.BytesIO(b));data=np.asarray(im);tie=im.tag_v2[33922];sp=im.tag_v2[33550]
assert data.shape==(586,418) and sp[:2]==(25.,25.)
osm=json.loads(fetch('https://nominatim.openstreetmap.org/lookup',{'osm_ids':'R343293','polygon_geojson':1,'format':'jsonv2'}))[0]
p=osm['geojson'];assert int(osm['osm_id'])==343293 and p['type']=='Polygon'
D=json.loads((root/'relief.json').read_text());e,n,ex,nx,ez,nz=D['georef'];lon,lat=-3.547585,40.35533355
kx=111320*math.cos(math.radians(lat));kz=111132
rings=[[[round((a-lon)*kx),round((lat-b)*kz)] for a,b in ring] for ring in p['coordinates']]
x0,z0,s,C,R=-3250,-6250,50,199,279
rr,cc=np.indices((R,C));x=x0+s*cc;z=z0+s*rr
u=(e+ex*x+ez*z-tie[3])/25-.5;v=(tie[4]-n-nx*x-nz*z)/25-.5
i=np.floor(u).astype(int);j=np.floor(v).astype(int);u-=i;v-=j
assert i.min()>=0 and j.min()>=0 and i.max()<data.shape[1]-1 and j.max()<data.shape[0]-1
h=(1-u)*(1-v)*data[j,i]+u*(1-v)*data[j,i+1]+(1-u)*v*data[j+1,i]+u*v*data[j+1,i+1]
mask=np.zeros((R,C),dtype=bool)
for ring in rings:
 for (a,b),(c,d) in zip(ring,ring[1:]):
  if b!=d:mask^=((b>z)!=(d>z))&(x<(c-a)*(z-b)/(d-b)+a)
q=np.rint(h*10).astype(np.int32);prev=np.zeros_like(q);prev[:,1:]=q[:,:-1];prev[1:,0]=q[:-1,0]
packing=bytearray()
for v in (q-prev).flat:
 v=int(v);v=2*v if v>=0 else -2*v-1
 while v>=128:packing.append((v&127)|128);v>>=7
 packing.append(v)
b64=lambda b:base64.b64encode(b).decode()
out=dict(schema='rivas-citywide/1',originLonLat=[lon,lat],georef=D['georef'],x0=x0,z0=z0,step=s,cols=C,rows=R,bounds=[x0,z0,x0+s*(C-1),z0+s*(R-1)],quantM=.1,h=b64(packing),mask=b64(np.packbits(mask.ravel(),bitorder='little')),rings=rings,rangeM=[float(h[mask].min()),float(h[mask].max())],maskedSamples=int(mask.sum()),sources=dict(terrain=base,coverage=cover,nativeStepM=25,utmEPSG=25830,boundary='https://www.openstreetmap.org/relation/343293',boundaryCredit='© OpenStreetMap contributors, ODbL; engineering boundary, not legal registry'))
blob=json.dumps(out,separators=(',',':'),ensure_ascii=False).encode();assert len(gzip.compress(blob))<150_000 and 24000<mask.sum()<30000
(root/'citywide.json').write_bytes(blob)
print('grid',C,R,'inside',mask.sum(),'sample area km²',mask.sum()*s*s/1e6,'elev',out['rangeM'],'bytes',len(blob),'gzip',len(gzip.compress(blob)))
