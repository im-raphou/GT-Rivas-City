"""Comparison of actual browser captures. No frame-rate claim."""
import json,sys
from pathlib import Path
from PIL import Image,ImageChops
left,right=map(Path,sys.argv[1:3])
a,b=map(lambda p:json.loads(p.read_text()),(left,right))
assert a['mobile']==b['mobile']
for name in ['matrixHashes','others','colliders','atlas','contact']:
 assert a['proof'][name]==b['proof'][name], name
totals={}
for col,s in a['proof']['stats'].items():
 t=b['proof']['stats'][col]
 assert s['source']==t['source']
 assert all(x['color']==int(col) for x in t['batches'])
 assert sum(x['count'] for x in t['batches'])==s['source']
 assert all(x['cast'] and x['receive'] and x['frustum'] and x['error']<.01 and x['shape']=='BoxGeometry' for x in t['batches'])
 if len(t['batches'])>1:
  totals[col]={'instances':s['source'],'batches':len(t['batches']),'diameterBefore':s['batches'][0]['radius']*2,'diameterMaxAfter':max(x['radius'] for x in t['batches'])*2}
res={}
for k,u in a['counts'].items():
 v=b['counts'][k]
 res[k]={name:{'callsBefore':u[name]['calls'],'callsAfter':v[name]['calls'],'trianglesBefore':u[name]['triangles'],'trianglesAfter':v[name]['triangles'],'facadeTrianglesBefore':u[name]['details'],'facadeTrianglesAfter':v[name]['details']} for name in ['main','shadow']}
 if len(sys.argv)>4:
  x=Image.open(sys.argv[3]+k+'.png').convert('RGB');y=Image.open(sys.argv[4]+k+'.png').convert('RGB');assert x.size==y.size
  dif=ImageChops.difference(x,y); hist=dif.histogram();count=sum(any(px) for px in dif.getdata()); maxdiff=max(i%256 for i,n in enumerate(hist) if n)
  res[k]['image']={'pixels':x.width*x.height,'different':count,'ratio':count/(x.width*x.height),'maxChannelDifference':maxdiff,'meanAbsChannelDifference':sum((i%256)*n for i,n in enumerate(hist))/(x.width*x.height*3)}
print(json.dumps({'identicalMeshesExceptGrouping':True,'colliders':b['proof']['colliders'],'batches':totals,'cameras':res},indent=2))
