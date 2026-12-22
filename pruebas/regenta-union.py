"""Compare the OSM footprint union in local metre coordinates. Requires shapely."""
from pathlib import Path
import json
from shapely.geometry import Polygon
from shapely.ops import unary_union

rows={r[3]:r for r in json.loads((Path(__file__).parent.parent/'data/expansion.json').read_text())['b']}
ids=['594718'+str(n) for n in (511,512,513,514,515,516,518,519,520,521)]
outline=Polygon(rows['101623432'][0])
parts=[Polygon(rows[i][0]) for i in ids]
assert outline.is_valid and all(p.is_valid for p in parts)
union=unary_union(parts)
delta=outline.symmetric_difference(union).area
overlap=sum(p.area for p in parts)-union.area
assert delta<1e-6 and abs(overlap)<1e-6
print(json.dumps({'outline':'101623432','parts':ids,'sqm':round(union.area,3),'differenceSqm':delta,'overlapSqm':overlap}))
