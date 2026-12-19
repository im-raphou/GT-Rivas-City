const assert = require('node:assert/strict');
const {chromium} = require('playwright');

(async () => {
  const url = new URL(process.env.RIVAS_URL || 'http://127.0.0.1:8765/');
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROMIUM || undefined,
    args: ['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox','--single-process'],
  });
  try {
    const page = await browser.newPage({viewport: {width: 980, height: 630}});
    const errors = [], requests = [];
    page.on('pageerror', e => errors.push(String(e)));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('request', req => requests.push(req.url()));
    page.on('response', resp => {if (resp.status() >= 400) errors.push(`HTTP ${resp.status()} ${resp.url()}`);});
    await page.goto(url.href, {waitUntil:'domcontentloaded', timeout:85000});
    await page.waitForFunction(() => typeof rivasStatus === 'function', undefined, {timeout: 85000});
    await page.locator('#enter').click();
    assert.equal(await page.evaluate(() => rivasStatus().active), true);
    assert.equal(await page.locator('.mobile-menu-toggle').count(), 0);
    await page.locator('#quality').evaluate(b => b.click());
    await page.locator('#traffic').evaluate(b => b.click());
    await page.locator('#cristoEntrance').evaluate(b => b.click());
    const start = await page.evaluate(() => rivasStatus());
    assert.equal(start.facility, 'cristoEntrance');
    assert.equal(start.driving, true);
    await page.keyboard.down('w');
    try {
      await page.waitForFunction(p => Math.hypot(rivasStatus().carPos[0]-p[0],rivasStatus().carPos[2]-p[2]) > 2.25, start.carPos, {timeout: 70000});
    } finally { await page.keyboard.up('w'); }
    for (const relative of ['assets/juego.css','assets/juego.js','assets/three.min.js','datos/sector.json','datos/expansion.json','media/pnoa.jpg']) {
      assert(requests.includes(new URL(relative,url).href), relative + ' no solicitado');
    }
    assert(requests.every(x => new URL(x).origin === url.origin), 'petición a otro origen');
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({url:url.href, separateAssets:true, driving:true, errors, requests:requests.length}));
  } finally { await browser.close(); }
})().catch(err => {console.error(err); process.exitCode = 1;});
