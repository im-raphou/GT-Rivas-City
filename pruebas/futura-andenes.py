from pathlib import Path
from tempfile import TemporaryDirectory
import json
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
html = (root / 'Rivas_Sector01_v36.html').read_text()
mark = 'window.metroPuebloInfo=()=>puebloMetroSite.stats();'
qa = """window.futuraAndenQA=(dest)=>{
 const p=RivasInterior.cam.position;
 for(let i=0;i<1800;i++){
  const yaw=Math.atan2(p.x-dest[0],p.z-dest[1]);
  RivasInterior.look((RivasInterior.cam.rotation.y-yaw)/.0023,0);
  keys.add('KeyW');RivasInterior.move(.015);keys.delete('KeyW');
  if(Math.hypot(p.x-dest[0],p.z-dest[1])<.12)break;
 }
 return [p.x,p.y,p.z];
};"""
assert html.count(mark) == 1
with TemporaryDirectory(prefix='rivas-futura-qa-') as tmp, sync_playwright() as pw:
    file = Path(tmp) / 'qa.html'
    file.write_text(html.replace(mark, mark + qa))
    b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'), args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader','--single-process'])
    page = b.new_page(viewport={'width':960,'height':590})
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.on('console', lambda e: errs.append(e.text) if e.type == 'error' else None)
    page.goto(file.as_uri())
    page.locator('#enter').click(timeout=40000)
    if not page.locator('#futura').is_visible():
        page.locator('#moreControls').click()
    page.locator('#futura').click()
    page.wait_for_function("document.querySelector('#doorAction').textContent.includes('Rivas Futura')")
    page.locator('#doorAction').click()
    assert 'Vestíbulo y dos andenes' in page.locator('#interiorTag').inner_text()
    report = []
    for side in (-7.15, 7.15):
        for x,z,h in [(side,-7,1.67),(side,-84,-3.43),(side,-7,1.67),(0,-5,1.67)]:
            p = page.evaluate('futuraAndenQA', [x,z])
            report.append(p)
            assert all(abs(a-e)<.22 for a,e in zip(p,[x,h,z])),(p,x,h,z)
    page.locator('#doorAction').click()
    assert not page.locator('#interiorTag').is_visible()
    assert not errs, errs
    print(json.dumps({'pass':True, 'platforms':2, 'positions':report,'errors':errs}))
    b.close()
