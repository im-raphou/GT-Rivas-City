"""Install visually screened candidate garden vegetation as a separately audited layer."""
from pathlib import Path
import json,sys
R=Path(sys.argv[1]);F=Path(sys.argv[2])
d=json.load(open(F/'jardines/candidate.json'));p=R/'src/game/jardines267_data.js'
assert not p.exists()
p.write_text('/* PNOA-derived representative foliage on verified parcel ground; no species claims. */\nconst jardines267Data='+json.dumps(d['points'],separators=(',',':'))+';\n')
p=R/'src/game/orden.txt';s=p.read_text();assert s.count('jardines253_data.js')==1;p.write_text(s.replace('jardines253_data.js','jardines253_data.js\njardines267_data.js'))
p=R/'src/game/jardines227.js';s=p.read_text();assert 'const jardines267='not in s
p.write_text(s+'\nconst jardines267=buildJardines227(jardines267Data,[...jardines227.items,...jardines250.items,...jardines251.items,...jardines253.items],true,"v267",360,10177);\n')
# Use prior verified envelope 10177, not new .266 ground for source points.
q=R/'pruebas/jardines-v267.cjs';s=(R/'pruebas/jardines-v253.cjs').read_text()
s=s.replace('const base=[jardines227,jardines250,jardines251][which]','const base=[jardines227,jardines250,jardines251,jardines253][which]').replace('const O=jardines253,','const O=jardines267,').replace('...jardines251.items].some','...jardines251.items,...jardines253.items].some').replace('for(const which of [0,1,2])','for(const which of [0,1,2,3])').replace('jardines253_data.js','jardines267_data.js').replace("const jardines253Data=","const jardines267Data=").replace("['455400-4467000']","['454800-4469400','454800-4468200','453600-4468200']")
start=s.index('assert.equal(baseline[0].colliders,')
end=s.index('\n }finally',start)
s=s[:start]+'''const prior=[["7a4b7ef3adb9ef40ba89ac39ed389c3d069d67c55e3b05f4f9cca573c34bac21",2845],["14301f0a7418c2a81a192f754c687bbd1462bd6c6cfbc49de15a2dfb058a430b",251],["6daf7080007ec762466122c9be083b2d259208460f54a4bdd8d6a858e490af97",624],["97bfc6ae6ec3ee5edbc4e1147856a338673436cb46c76341be6a68936ece0038",156]];
  for(let i=0;i<4;i++){assert.equal(baseline[i].instanceDigest,prior[i][0]);assert.equal(baseline[i].plants,prior[i][1]);assert.equal(baseline[i].colliders,'b02598f4efef768bc9e28b8ca0a85ce938a8b86a8775ec1e3d40c3edd8c16882');}'''+s[end:]
q.write_text(s)
(R/'inventario/VEGETACION-CANDIDATOS-v267.json').write_text(json.dumps({'frames':d['frames'],'rejected':d['rejected'],'count':sum(len(v)for v in d['points'].values())},indent=2))
