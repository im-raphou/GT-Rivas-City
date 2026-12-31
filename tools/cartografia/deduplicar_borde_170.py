"""Trim a confirmed near-collinear duplicate boundary (CP v170; no other edges)."""
import json,sys,math
from pathlib import Path
src,dst=map(Path,sys.argv[1:]);data=json.loads(src.read_text());e=data['edges']
outer=[0,1818.11,-1770.343,1789.032,-1766.922]
shared=[1,1789.032,-1766.922,1795.989,-1767.741]
assert e.count(outer)==e.count(shared)==1 and e.index(outer)>=6404 and e.index(shared)>=6404
_,a,b,c,d=outer;_,x,z,u,v=shared
assert (c,d)==(x,z)
dist=abs((c-a)*(v-b)-(d-b)*(u-a))/math.hypot(c-a,d-b)
assert dist<.003
# Shared division is physically the higher edge. Retain the outer fence only
# past the shared endpoint, avoiding two coincident walls of different height.
e[e.index(outer)]=[0,a,b,u,v]
dst.write_text(json.dumps(data,separators=(',',':'))+'\n')
print(f'Removed {math.hypot(u-x,v-z):.2f} m duplicated outer fence.')
