"""Vector interpretation of visible civic pavements and roof details in PNOA.
Pixel guide corresponds to the orthophoto window 453367,4467198,453646,4467507.
No source photography is included here.
"""
import json
from pathlib import Path
from px import L
p=Path('sector.json');d=json.loads(p.read_text())
pavers={
 'north':[(220,77),(234,60),(280,18),(312,53),(341,79),(361,114),(341,124),(245,83)],
 'west':[(150,248),(174,219),(253,248),(283,268),(313,313),(288,338),(252,369),(185,338),(138,338),(118,305)],
 'garden':[(224,430),(261,398),(304,414),(337,404),(349,428),(341,477),(288,458),(254,485),(221,468)],
 'back':[(142,451),(152,449),(215,479),(211,485),(174,475),(137,458)]
}
roof={
 'large_lights':[(293,108),(298,108),(304,111),(307,113),(317,119),(321,120),(326,122),(329,126),(336,129),(340,131)],
 'small_lights':[(278,147),(283,149),(290,152),(289,156),(336,157),(340,159),(344,160),(349,161),(353,164)],
 'solar':[(339,197),(362,200),(394,215),(427,230)],
 'hvac_mall':[(269,183),(282,198),(377,161),(419,184),(434,177),(461,223),(477,223)],
 'hvac_hall':[(185,371),(190,374),(197,377),(204,378),(212,382)],
 'tower':[(361,103),(369,108),(361,119),(352,115)]
}
d['civicPolys']={k:L(q) for k,q in pavers.items()}
d['civicRoof']={k:L(q) for k,q in roof.items()}
p.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
