import sys,zipfile,os
from pathlib import Path
src,prev,dest=map(Path,sys.argv[1:4]);v=sys.argv[4]
prefix='GT-Rivas-City/'
with zipfile.ZipFile(prev) as z:paths={p[len(prefix):] for p in z.namelist() if p.startswith(prefix) and not p.endswith('/')}
for p in src.rglob('*'):
 if not p.is_file():continue
 s=str(p.relative_to(src))
 if (f'v{v}' in p.name or f'_{v}.py' in p.name) and '__pycache__' not in s:paths.add(s)
paths.update(sys.argv[5:])
assert all((src/p).is_file() for p in paths),[p for p in paths if not (src/p).is_file()]
assert all(not any(x in p.lower() for x in ('node_modules','ref234','__pycache__')) for p in paths)
dest.parent.mkdir(parents=True,exist_ok=True)
t=dest.with_suffix('.tmp')
with zipfile.ZipFile(t,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 for p in sorted(paths):z.write(src/p,prefix+p)
with zipfile.ZipFile(t) as z:assert z.testzip() is None and len(z.namelist())==len(paths)
os.replace(t,dest)
print(len(paths),dest.stat().st_size)
