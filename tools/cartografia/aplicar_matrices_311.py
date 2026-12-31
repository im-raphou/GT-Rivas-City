from pathlib import Path
import sys,shutil
R=Path(sys.argv[1]);F=Path(__file__).parent
P=R/'src/game/orden.txt';s=P.read_text();line='terrain_render_tiles.js\n';assert s.count(line)==1
P.write_text(s.replace(line,line+'matrices-estaticas.js\n'))
shutil.copy2(F/'matrices-estaticas.js',R/'src/game/matrices-estaticas.js')
