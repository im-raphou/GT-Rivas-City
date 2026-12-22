from pathlib import Path
from playwright.sync_api import sync_playwright
import json
import os
import tempfile
root=Path(__file__).resolve().parents[1]
html=(root/'Rivas_Sector01_v36.html').read_text(encoding='utf-8')
mark='window.metroPuebloInfo=()=>puebloMetroSite.stats();'
add="""window.puebloTest=()=>{
 const answer={};
 for(const [key,points] of Object.entries(puebloMetroSite.plans)){
  let prev=points[0],y=heightAt(...prev),layer='ground',first=[],blocked=0,steps=[];
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],n=Math.ceil(projected(a,b)/.19);
   for(let j=1;j<=n;j++){
    const p=fundMix(a,b,j/n),v=navigation(p[0],p[1],layer,y,.32,prev);
    if(v){y=v.y;layer=v.layer;}else{blocked++;if(first.length<4)first.push([i,j,p,y,layer]);}
    prev=p;
   }
   steps.push([i,layer,y]);
  }
  answer[key]={steps,first,blocked,layer};
 }
 return {answer,reference:puebloMetroSite.stats(),rail:metroSurface.audit(),status:rivasStatus(),trackAtDoor:metroSurface.sampleAt(0,...puebloMetroSite.door)};
};
window.puebloTrainTest=()=>{
 const zones=[0,1].map(i=>metroSurface.sampleAt(i,...puebloMetroSite.door).arcM);
 const hits=[new Set(),new Set()], stops=[[],[]], departures=[false,false], prev=[null,null], maxBrake=[0,0];
 for(let n=0;n<5300;n++){
   metroSurface.update(.075);
   metroSurface.stat().trains.forEach((f,i)=>{
     if(prev[i]!==null)maxBrake[i]=Math.max(maxBrake[i],(prev[i]-f.speedMS)/.075);
     prev[i]=f.speedMS;
     if(f.dwellSeconds>0)stops[i].push([f.arcM,f.stopArcM,f.speedMS,f.visible]);
     if(stops[i].length&&f.dwellSeconds===0&&f.speedMS>8)departures[i]=true;
     if(f.visible&&Math.abs(f.arcM-zones[i])<=60)hits[i].add(f.arcM<zones[i]-9?'before':f.arcM>zones[i]+9?'after':'at');
   });
 }
 return {hits:hits.map(x=>[...x]), stops:stops.map(q=>({samples:q.length,bad:q.filter(([x,y,v,c])=>x!==y||v!==0||c!==3).length})), departures,maxBrake};
};
window.puebloStopShot=(key)=>{
 const a=puebloMetroSite.platformPoint(key,-12,.70), b=puebloMetroSite.platformPoint(key,26,.42), q=metroSurface.sampleAt(key,...a);
 setPhoto(true);photo.position.set(a[0],q.y+2.72,a[1]);photo.lookAt(b[0],q.y+2.72,b[1]);
 const f=new T.Vector3();photo.getWorldDirection(f);cameraYaw=Math.atan2(-f.x,-f.z);cameraPitch=Math.asin(clampN(f.y,-1,1));cameraLens=1;refreshPhotoLens();document.body.classList.add('cinema');
};"""
assert html.count(mark)==1
qa_tmp=tempfile.TemporaryDirectory(prefix='rivas-metro-qa-')
p=Path(qa_tmp.name)/'qa.html';p.write_text(html.replace(mark,mark+'\n'+add),encoding='utf-8')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader','--single-process'])
 page=b.new_page(viewport={'width':960,'height':590})
 errs=[]; reqs=[]
 page.on('pageerror',lambda e: errs.append(str(e)))
 page.on('console',lambda e: errs.append(e.text) if e.type=='error' else None)
 page.on('request',lambda r:reqs.append(r.url) if r.url.startswith(('http://','https://')) else None)
 page.goto(p.as_uri());page.locator('#enter').click(timeout=35000)
 page.wait_for_function('typeof window.puebloTest==="function"',timeout=25000)
 if not page.locator('#metroPueblo').is_visible():page.locator('#moreControls').click()
 page.locator('#metroPueblo').click()
 out=page.evaluate('puebloTest()');print(json.dumps({k:v for k,v in out.items() if k!='status'}),flush=True)
 assert out['status']['facility']=='metroPueblo',out['status']['facility']
 assert out['answer']['arganda']['blocked']==out['answer']['puerta']['blocked']==0,out['answer']
 moving=page.evaluate('puebloTrainTest()');print('through station:',moving,flush=True)
 assert all(set(h)=={'before','at','after'} for h in moving['hits']),moving
 assert all(145<=s['samples']<=148 and s['bad']==0 for s in moving['stops']),moving
 assert all(moving['departures']) and max(moving['maxBrake'])<2.1,moving
 print('browser errors/network',errs,reqs,flush=True)
 assert not errs and not reqs,(errs,reqs)
 if '--screens' in __import__('sys').argv:
  page.evaluate("document.body.classList.add('cinema')")
  page.screenshot(path=str(root/'metro-pueblo-exterior-qa.jpg'),quality=85,timeout=60000)
  page.evaluate('puebloStopShot(0)');page.screenshot(path=str(root/'metro-pueblo-anden-qa.jpg'),quality=85,timeout=60000)
 b.close()
