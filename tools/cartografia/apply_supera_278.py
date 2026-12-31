"""Public sports centre exterior representation; preserve original shape and height.
Photo-confirmed dark glazing/louvres and approximate visible roof module strip.
No doors, route details, interiors or operational information."""
import sys,json
from pathlib import Path
R,F=map(Path,sys.argv[1:])
d=json.loads((F/'supera278_design.json').read_text())
e,n,ex,nx,ez,nz=json.loads((R/'data/relief.json').read_text())['georef'];det=ex*nz-ez*nx
j,k=map(int,d['frame'].split('-'));l,t=j-30,k+630;L,T=d['crop']
q=[]
for a,b in d['solar']:
 x=l+(L+a)/2-e; z=t-(T+b)/2-n;q.append([round((x*nz-ez*z)/det,4),round((ex*z-x*nx)/det,4)])
d['roofStripLocal']=q
(R/'inventario/SUPERA-APARIENCIA-v278.json').write_text(json.dumps(d,ensure_ascii=False,indent=2))
p=R/'src/places/expanded_buildings.js';s=p.read_text()
s=s.replace("if(type>9.5){","""if(type>12.5){
    // Public sports annex: preserve actual model envelope, neutral metal
    // cladding rather than repeated residential windows.
    float seam=1.-smoothstep(.008,.045,abs(f.x-.5));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.34,.35),seam*.20);
    mixWin=0.;
   }else if(type>11.5){
    // The municipal public exterior photo shows light lower panels and
    // a dark upper screen of horizontal louvres over glazing. No doors.
    float upper=smoothstep(.86,1.08,grids.y);
    float slat=1.-smoothstep(.10,.23,abs(fract(grids.y*16.)-.5));
    float louvreAA=1.-smoothstep(.17,.55,fwidth(grids.y*16.));
    float mull=1.-smoothstep(.04,.09,min(f.x,1.-f.x));
    vec3 screen=mix(vec3(.13,.185,.21),vec3(.055,.078,.09),slat*louvreAA*.85);
    screen=mix(screen,vec3(.055,.075,.09),mull*.85);
    diffuseColor.rgb=mix(diffuseColor.rgb,screen,upper);
    mixWin=0.;
   }else if(type>9.5){""",1)
s=s.replace("wall.customProgramCacheKey=()=> 'rivas-outskirts-v92';","wall.customProgramCacheKey=()=> 'rivas-outskirts-v278';")
s=s.replace("const visualHouse243=exteriorHouse243.has(id),connector=connector243[id];","const visualHouse243=exteriorHouse243.has(id),connector=connector243[id],supera278=id==='957263311',superaStand278=id==='1110421055';")
s=s.replace("const color=new T.Color(connector?0xbdb7a8:","const color=new T.Color(supera278?0xc2c5bd:superaStand278?0xa9afb0:connector?0xbdb7a8:")
s=s.replace("const textureGroup=connector?0:","const textureGroup=supera278?12:superaStand278?13:connector?0:")
s=s.replace("const cRoof=new T.Color(connector?0xbcb8ae:","const cRoof=new T.Color(supera278?0xc2c5c6:superaStand278?0xb5b7b3:connector?0xbcb8ae:")
s=s.replace("haveWindows=!connector&&!venueHut","haveWindows=!superaStand278&&!connector&&!venueHut")
a="  if(voids)lunaVoids.push(buildLunaVoids(A,id,q,voids,Y,storeys,emit,color));"
b="""  if(supera278&&!fit&&!voids){
   // Dark repeated roof modules visually traced on PNOA, constrained to
   // original roof polygon. Approximate rows, not a panel census.
   const Q=ROOFSTRIP278,at=(u,v)=>[0,1].map(k=>mixR(mixR(Q[0][k],Q[1][k],u),mixR(Q[3][k],Q[2][k],u),v));
   const cols=24,rows=5;
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const a=at((i+.06)/cols,(j+.08)/rows),b=at((i+.94)/cols,(j+.08)/rows),c=at((i+.94)/cols,(j+.92)/rows),d=at((i+.06)/cols,(j+.92)/rows);
    if([a,b,c,d].every(p=>puebloInner(p[0],p[1],q)))putRoof(A,[a,b,c,d],Y+.035,new T.Color((i+j)%3===0?0x52636c:0x435760),null);
   }
  }
"""
s=s.replace(a,a+'\n'+b.replace('ROOFSTRIP278',json.dumps(q,separators=(',',':'))))
assert "supera278?id" not in s and "supera278?id" not in s
assert 'const textureGroup=supera278?12' in s and '<12.5' not in s
assert s.count("const Q="+json.dumps(q,separators=(',',':')))==1
p.write_text(s)
