"""Remove a verified duplicate wall where two cadastral boundaries nearly coincide.
Preserve all old edges and all ground polygons; higher shared division takes precedence.
"""
import json,sys,math
from pathlib import Path
from osgeo import ogr
base=json.loads(Path(sys.argv[1]).read_text())
cur=json.loads(Path(sys.argv[2]).read_text())
assert cur['edges'][:len(base['edges'])]==base['edges']
shared=[1,1340.088,-1048.76,1332.616,-1061.469]
outer=[0,1324.468,-1075.327,1340.088,-1048.76]
assert cur['edges'].count(shared)==cur['edges'].count(outer)==1
i=cur['edges'].index(outer);assert i>=len(base['edges'])
def line(e):
 g=ogr.Geometry(ogr.wkbLineString);g.AddPoint_2D(e[1],e[2]);g.AddPoint_2D(e[3],e[4]);return g
g=line(outer);h=line(shared)
# These boundaries differ by centimetres, but their rendered widths overlap.
# Preserve the long unique portion and remove the overlap at the junction.
r=g.Difference(h.Buffer(.12,8));assert r.GetGeometryName()=='LINESTRING'
pts=r.GetPoints();assert len(pts)==2 and r.Length()>15 and g.Length()-r.Length()>14
new=[0,*[round(v,3) for p in pts for v in p[:2]]]
cur['edges'][i]=new
Path(sys.argv[2]).write_text(json.dumps(cur,separators=(',',':'))+'\n')
audit=json.loads(Path(sys.argv[3]).read_text());audit['outerMeters']=round(audit['outerMeters']-g.Length()+math.hypot(new[3]-new[1],new[4]-new[2]),2);audit['trimmedDuplicate']={'before':outer,'after':new,'shared':shared,'removedMeters':round(g.Length()-r.Length(),3)}
Path(sys.argv[3]).write_text(json.dumps(audit,indent=2)+'\n')
print(audit['trimmedDuplicate'])
