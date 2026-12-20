"""Suggest, but do not modify, generic envelopes covered exactly by level-tagged parts.
Uses Shapely 2. Run from repository root with the original expansion.json.
A geometric match needs manual confirmation that it is not intended as a podium.
"""
import json
from pathlib import Path
from shapely.geometry import Polygon
from shapely.ops import unary_union
from shapely.strtree import STRtree

rows=json.loads(Path('data/expansion.json').read_text())['b']
parts=[]
for q,h,kind,id,profile,floors,*_ in rows:
    if kind or profile!='apartments' or not floors or h<10:continue
    p=Polygon(q)
    if p.is_valid and p.area>10:parts.append((id,h,p))
index=STRtree([p[2] for p in parts])
found=[]
for q,h,kind,id,profile,floors,*_ in rows:
    if kind or profile not in ('apartments','house') or floors or h>9.5 or len(q)<8:continue
    p=Polygon(q)
    if not p.is_valid or p.area<150:continue
    candidate=[parts[int(i)] for i in index.query(p) if p.covers(parts[int(i)][2]) and parts[int(i)][1]>h+.35]
    if len(candidate)<2:continue
    u=unary_union([i[2] for i in candidate])
    residue=p.difference(u).area
    # centimetre-coordinate rounding may place the nominally equivalent
    # outer edge a few cm away; accept no material unmodelled area here.
    overlap=sum(a[2].area for a in candidate)-u.area
    if residue<.07 and abs(overlap)<.02:
        found.append({'outline':id,'outlineSqm':round(p.area,4),'parts':[i[0] for i in candidate],
                      'residueSqm':round(residue,7),'overlapSqm':round(overlap,7),
                      'centre':[round(p.centroid.x,2),round(p.centroid.y,2)]})
print(json.dumps(sorted(found,key=lambda r:float(r['outline'])),indent=2))
