from pathlib import Path
import sys
r=Path(sys.argv[1]);f=Path(__file__).parent
p=r/'src/places/facades.js';s=p.read_text()
a='const drawnBuildings=D.b.flatMap(row=>{'
assert s.count(a)==1;s=s.replace(a,(f/'rocodromo317.js').read_text()+'\n'+a)
a=' foot-=.60;\n const colors=palettes[style],roofTint=aerialDatum?.[1],inCore=!!aerialDatum;'
b=''' foot-=.60;
 if(rock317.ids[id]&&!refQ&&!cadFloors&&!zr&&!casas&&!ghTier&&!alm&&!west&&!industry&&!single&&!lidarHeight&&!kind&&!aerialDatum){
  rock317.emit(id,q,k,foot,h,dir);
  blocks.push({q,l:k.l,r:k.r,t:k.t,b:k.b});continue;
 }
 const colors=palettes[style],roofTint=aerialDatum?.[1],inCore=!!aerialDatum;'''
assert s.count(a)==1;s=s.replace(a,b)
a=' const wallColor=(use292?'
assert s.count(a)==1
s=s.replace(a," const residential317=id==='577599920'&&!refQ&&!cadFloors&&!zr&&!casas&&!ghTier&&!alm&&!west&&!industry&&!single&&!lidarHeight&&!kind&&!aerialDatum&&!use292&&!use287&&!use286&&!use283&&q.length===27&&Math.abs(h-12.9)<.005?{wall:0xd9a185,roof:0xe1dacc}:null;\n const wallColor=residential317?.wall??(use292?")
a=' const rc=rgba((roofPalette293[id]'
assert s.count(a)==1;s=s.replace(a,' const rc=rgba(residential317?.roof??(roofPalette293[id]')
p.write_text(s)
p=r/'src/places/facades.js';s=p.read_text();a='function vertexMesh(src,stride,attrs,m){'
assert s.count(a)==1
p.write_text(s.replace(a,"if(rock317.records.length===2&&!D.poi.some(([n])=>n==='Rocódromo de Mazalmadrit'))D.poi.push(['Rocódromo de Mazalmadrit',[1589.723169595707,-243.069917292846]]);\n"+a))
