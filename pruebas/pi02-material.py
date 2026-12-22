from pathlib import Path
from base64 import b64decode
from playwright.sync_api import sync_playwright
here=Path(__file__).parent
root=here.parent
runs=[(False,root/'Rivas_Sector01_v36.html'),(True,root/'Rivas_Sector01_v36_Movil.html')]
for mobile,source in runs:
 s=source.read_text().replace('requestAnimationFrame(frame);','/* manual QA tick */',1)
 end='window.rivasStatus ='
 assert end in s
 s=s.replace(end,'''window.testPi02=([x,z,elev,tx,tz,fov])=>{
  lighting(1);scene.fog.density=.00076;
  const eye=heightAt(x,z),g=heightAt(tx,tz);
  cam.fov=fov;cam.updateProjectionMatrix();cam.position.set(x,eye+elev,z);
  cam.lookAt(tx,g+Math.min(elev,2),tz);sky.position.copy(cam.position);
  sun.target.position.set(tx,g,tz);sun.position.set(tx-250,g+320,tz-180);
  sun.target.updateMatrixWorld();sun.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;
  renderer.render(scene,cam);
  const c=pi02Passage,centres=c.centres;
  const bad=centres.filter(([x,z])=>curbGrid.carriageway(x,z)||curbGrid.rise(x,z)||!clear(x,z));
  const navigability=centres.filter((p,i)=>i%5===0&&navigation(...p,'ground',heightAt(...p),.32)?.layer!=='ground');
  return {area:c.paintedArea,maxLift:c.maxLift,tris:c.triangles,centres:centres.length,discarded:c.discarded,bad:bad.length,navigability:navigability.length,
      image:renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1]};
 };
 window.rivasStatus =''',1)
 file=here/('pi02_mobile_test.html' if mobile else 'pi02_desktop_test.html')
 file.write_text(s)
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'])
  p=b.new_page(viewport={'width':844,'height':390} if mobile else {'width':1200,'height':760},has_touch=mobile,is_mobile=mobile)
  errors=[];network=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
  p.on('request',lambda r: network.append(r.url) if r.url.startswith(('http://','https://')) else None)
  p.goto(file.resolve().as_uri(),wait_until='domcontentloaded',timeout=85000)
  p.wait_for_function('typeof window.testPi02==="function"',timeout=85000)
  p.locator('#enter').click()
  if mobile:
   p.locator('.mobile-menu-toggle').tap()
   p.get_by_role('button',name='Mapa',exact=True).tap()
  else:p.keyboard.press('KeyM')
  if not p.evaluate('rivasStatus().mapLarge'):p.locator('#expand').click()
  dims=p.locator('#map').bounding_box()
  px=p.evaluate('([x,z])=>{const [l,t,r,b]=rivasStatus().expansion.extent, n=document.querySelector("#map").width,s=(n-28)/Math.max(r-l,b-t);return [.5+(x-(l+r)/2)*s/n,.5+(z-(t+b)/2)*s/n]}',[-197,-113.9])
  click=[dims['x']+px[0]*dims['width'],dims['y']+px[1]*dims['height']]
  if mobile:p.touchscreen.tap(*click)
  else:p.mouse.click(*click)
  p.wait_for_function('()=>{const s=rivasStatus(),[x,,z]=s.pos;return Math.hypot(x+197,z+113.9)<28&&!s.mapLarge}',timeout=25000)
  for off in ([0.,-1.67,1.67] if not mobile else [0.]):
   info=p.evaluate('cam=>testPi02(cam)',[-211,-113.9+off,3.8,-187,-108+off,74])
   name='movil' if mobile else 'centro' if not off else 'lateral_izq' if off<0 else 'lateral_der'
   (here/f'PI02_material_{name}.jpg').write_bytes(b64decode(info.pop('image')))
   print(mobile,off,p.evaluate('rivasStatus().pos'),info,source.stat().st_size,errors,network,flush=True)
   assert info['bad']==info['navigability']==0 and info['area']>60 and info['maxLift']<.06,info
  assert not errors and not network
  b.close()
 file.unlink()
