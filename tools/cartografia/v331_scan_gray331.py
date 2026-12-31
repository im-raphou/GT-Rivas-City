"""Conservative representative rooftop material candidates for Covibar /
adjacent urban areas, from IGN PNOA. No imagery is shipped; only vector ID
and aggregate color samples. Existing explicit model overrides excluded.
"""
import json,sys,math,re,statistics,collections
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
from shapely.geometry import Polygon,LineString
R=Path(sys.argv[1]);F=Path(__file__).parent
D=json.load(open(R/'data/sector.json'));E=json.load(open(R/'data/expansion.json'));e,n,ex,nx,ez,nz=json.load(open(R/'data/relief.json'))['georef']
refs=set()
for p in (R/'src').rglob('*.js'):refs.update(re.findall(r'(?<!\d)\d{7,11}(?!\d)',p.read_text()))
known_palette=set()
for p in (R/'src/places').glob('*.js'):
 for m in re.finditer(r'const roofPalette(?:221Data|293|314|319|320)=({[^;]+});',p.read_text()):known_palette.update(json.loads(m.group(1)))
lon,lat=D['origin'];scale=111320*math.cos(math.radians(lat));boundary=json.load(open(R/'data/municipal_boundary_209.geojson'))['features'][0]['geometry']['coordinates'];local=lambda p:((p[0]-lon)*scale,(lat-p[1])*111132)
municipal=Polygon([local(p)for p in boundary[0]],[[local(p)for p in q]for q in boundary[1:]])
roads=[(LineString(q),name)for ds in (D,E)for q,w,k,name,*_ in ds['r']if len(q)>1 and name]
frames={};count=collections.Counter()
for f in sorted((F/'ortos').glob('*.jpg')):
    x,y=map(int,f.stem.split('-'));im=Image.open(f).convert('RGB');assert im.size==(1320,1320);frames[f.stem]=(x-30,y+630,im)
out=[]
coreIdCounts=collections.Counter(b[3]for b in D['b']+E['b'])
for source,b in [('expansion',b)for b in E['b']]:
    q,h,kind,id,profile,levels,*rest=b
    if kind or profile not in ('apartments','house') or coreIdCounts[id]!=1 or id in ('577599920','669298562','1081621094') or id in refs or id in known_palette or id in D['coreFacade'] or id in D['roofTiers'] or (rest and rest[0]):continue
    g=Polygon(q)
    if not g.is_valid or g.area<35 or not municipal.covers(g):continue
    if h<2.8 or h>30:continue
    pworld=[(e+x*ex+z*ez,n+x*nx+z*nz)for x,z in q]
    eligible=[]
    for f,(L,T,im)in frames.items():
        p=[((x-L)*2,(T-y)*2)for x,y in pworld];margin=min(min(x,y,1320-x,1320-y)for x,y in p)
        if margin>=6:eligible.append((margin,f,p))
    if not eligible:continue
    margin,frame,p=max(eligible,key=lambda a:a[0]);im=frames[frame][2]
    x0=math.floor(min(x for x,y in p));y0=math.floor(min(y for x,y in p));x1=math.ceil(max(x for x,y in p));y1=math.ceil(max(y for x,y in p))
    m=Image.new('L',(x1-x0+1,y1-y0+1));ImageDraw.Draw(m).polygon([(x-x0,y-y0)for x,y in p],fill=255);m=m.filter(ImageFilter.MinFilter(5))
    crop=np.asarray(im.crop((x0,y0,x1+1,y1+1)),dtype=np.int16);mask=np.asarray(m)>0
    vals=crop[::2,::2][mask[::2,::2]]
    if len(vals)<20:count['insufficient samples']+=1;continue
    rr,gg,bb=vals.T;lum=vals.mean(axis=1);spread=vals.max(axis=1)-vals.min(axis=1)
    pale=(lum>=150)&(lum<=245)&(spread<=48)&(rr>=gg-10)&(gg>=bb-10)
    clay=(lum>=62)&(lum<=233)&(rr-gg>10)&(rr-bb>25)&(gg-bb>3)
    gray=(lum>=88)&(lum<=171)&(spread<=21)&(abs(rr-gg)<=12)&(abs(gg-bb)<=13)
    classes={'gray':gray,'pale':pale,'clay':clay}
    name,sel=max(classes.items(),key=lambda x:x[1].mean())
    fraction=float(sel.mean())
    if fraction<(.86 if name=='gray' else .80):count['uncertain dominant class']+=1;continue
    chosen=vals[sel];med=np.median(chosen,axis=0);q25,q75=np.percentile(chosen,[25,75],axis=0)
    if max(q75-q25)>(28 if name=='gray' else 45):count['mixed surface/shadow']+=1;continue
    neutral=[139,139,138]if name=='gray'else([202,197,186]if name=='pale'else[161,110,84])
    rgb=[int(round(.58*v+.42*n))for v,n in zip(med,neutral)]
    street=min(roads,key=lambda a:a[0].distance(g.centroid))[1]
    out.append({'id':id,'q':q,'sourceModel':source,'priorExplicitReference':id in refs,'sourceFrame':frame,'street':street,'profile':profile,'class':name,'height':h,'area':round(g.area,2),'samples':len(vals),'dominance':round(fraction,3),'medianRGB':[int(round(v))for v in med],'iqr':[round(float(v),2)for v in q75-q25],'representativeRGB':rgb,'proposedColor':rgb[0]*65536+rgb[1]*256+rgb[2]})
d={'records':out,'excludedCounts':dict(count),'source':'IGN PNOA latest WMS reference, CC BY 4.0, multi-frame source; vector aggregate median colors only, actual building geometry unmodified. Dominance >=86% neutral gray or >=80% pale/clay, interior erosion 1m (as v314), no existing explicit palette, structural refs eligible only if actual runtime generic fallback verified. No image pixels shipped.'}
(F/'tones331-ready.json').write_text(json.dumps(d,ensure_ascii=False,separators=(',',':'))+'\n')
print('selected',len(out),collections.Counter(x['class']for x in out),collections.Counter(x['sourceFrame']for x in out),'reject',count,'streets',collections.Counter(x['street']for x in out).most_common(12))
for f,(L,T,im)in frames.items():
    img=im.copy();draw=ImageDraw.Draw(img)
    for r in out:
        if r['sourceFrame']!=f:continue
        p=[((e+x*ex+z*ez-L)*2,(T-n-x*nx-z*nz)*2)for x,z in r['q']]
        draw.line(p+[p[0]],fill='#55eaff' if r['class']=='gray' else ('#fbdf72' if r['class']=='pale' else '#ff7839'),width=3)
    img.thumbnail((950,950));img.save(F/f'preview-{f}.jpg',quality=90)
