"""Append visual-guarded CP parcel geometry; preserve all prior plots and
shared divisions, add only candidate common boundaries and palette tones."""
import sys,json
from pathlib import Path
src=Path(sys.argv[1]);ref=Path(sys.argv[2]);version=str(sys.argv[3])
g=json.loads((ref/'CP-sector-final-guardas-257.json').read_text())
colors=json.loads((ref/'colors-257.json').read_text())
assert len(g['plots'])==len(colors)==141
edges=[v for v in g['edges']if v[0]]
assert len(edges)==232
assert json.loads((ref/'edge-plant-conflicts.json').read_text())==[]
p=src/'data/urban_plots.json';d=json.loads(p.read_text())
assert len(d['plots'])==8453 and len(d['edges'])==27641
d['plots'].extend(g['plots']);d['edges'].extend(edges)
p.write_text(json.dumps(d,separators=(',',':')))
p=src/'src/places/parcelas_almendros.js';s=p.read_text()
a='const clas254PlotStart=8296;';b=f'const clas{version}PlotStart=8453;\n const clas{version}PlotColors={json.dumps(colors,separators=(",",":"))};\n '+a
assert s.count(a)==1;s=s.replace(a,b)
a='northPlotPalettes[clas254PlotColors';b=f'northPlotPalettes[clas{version}PlotColors[i-clas{version}PlotStart]??clas254PlotColors'
assert s.count(a)==1;s=s.replace(a,b);p.write_text(s)
