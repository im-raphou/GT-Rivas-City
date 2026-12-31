from pathlib import Path
import sys
R,F=map(Path,sys.argv[1:]);p=R/'src/places/facades.js';s=p.read_text()
a="vivero280=id==='1409742668',";assert a in s;s=s.replace(a,a+"santaAna281=id==='670604751',")
a="const wallColor=(vivero280?0xb7b5aa:zoco?";assert a in s;s=s.replace(a,"const wallColor=(santaAna281?0xc0baaf:vivero280?0xb7b5aa:zoco?")
a="const rc=rgba((vivero280?0xd1d2cb:null)";assert a in s;s=s.replace(a,"const rc=rgba((santaAna281?0xd9d8d0:vivero280?0xd1d2cb:null)")
a="front:vivero280?16:visualHouse225?";assert a in s;s=s.replace(a,"front:(santaAna281||vivero280)?16:visualHouse225?")
p.write_text(s)
