// Exercise the published artifact in a real browser with the network disabled.
const {test, before, after, beforeEach, afterEach} = require('node:test');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const file = pathToFileURL(path.resolve(__dirname, '../_site/index.html')).href;
let browser, page, issues;

before(async () => {
  const channel = process.env.BROWSER_CHANNEL || (process.platform==='win32'?'msedge':undefined);
  browser = await chromium.launch({channel});
});
after(async () => browser?.close());
beforeEach(async () => {
  issues = [];
  page = await browser.newPage({offline:true,viewport:{width:1280,height:850}});
  page.setDefaultTimeout(6000);
  page.on('pageerror',e=>issues.push(e.message));
  page.on('request',r=>{if(/^https?:/.test(r.url())) issues.push(r.url());});
  await page.goto(file);
  await page.evaluate(()=>document.fonts.ready);
});
afterEach(async () => {
  await page?.close();
  assert.deepEqual(issues,[]);
});

test('chapters, links, equations and tables fit from phone to desktop', async () => {
  assert.equal(await page.locator('.level1').count(),7);
  assert.equal(await page.locator('.proof').count(),6);
  assert.equal(await page.locator('.lab').count(),8);
  assert.equal(await page.locator('.plot svg').count(),7);
  const repo = page.getByRole('link',{name:'GitHub',exact:true});
  assert.equal(await repo.getAttribute('href'),'https://github.com/ZiqiZhouPhD/Perpetual-Futures');
  const broken = await page.evaluate(()=>{
    const ids = [...document.querySelectorAll('[id]')].map(e=>e.id);
    return [...ids.filter((id,i)=>ids.indexOf(id)!==i),
      ...[...document.querySelectorAll('a[href^="#"]')].filter(a=>!ids.includes(a.hash.slice(1))).map(a=>a.hash)];
  });
  assert.deepEqual(broken,[]);
  await page.locator('#proofs').click();
  await page.locator('.holdings summary').click();
  for(const width of [320,390,768,820,1024,1440]) {
    await page.setViewportSize({width,height:850});
    assert.ok(await repo.isVisible(),'Repository link hidden at '+width+' px');
    const overflow = await page.evaluate(async()=>{
      await document.fonts.ready;
      await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
      const els = document.querySelectorAll('html,.katex-display,.lab,.holdings div,table,.tools,.plot');
      return [...els].filter(el=>el.clientWidth && el.scrollWidth > el.clientWidth+2)
        .map(el=>[el.className,el.innerText?.slice(0,50),el.scrollWidth,el.clientWidth]);
    });
    assert.deepEqual(overflow,[], 'Overflow at '+width+' px '+JSON.stringify(overflow));
  }
});

test('sliders, examples and resets update cash flows without invalid values', async () => {
  for(const lab of await page.locator('.lab').all()){
    const id=await lab.getAttribute('id');
    const view=()=>lab.locator('.totals,.insight,.account').allTextContents();
    const start=await view();
    for(const input of await lab.locator('input').all()){
      const results=[];
      for(const attr of ['min','max']){
        await input.fill(await input.getAttribute(attr));
        results.push(await view());
        assert.doesNotMatch(await lab.innerText(),/undefined|NaN|Infinity/);
        assert.doesNotMatch(await lab.innerHTML(),/NaN|Infinity/);
      }
      assert.notDeepEqual(results[0],results[1],id+' '+await input.getAttribute('id'));
      await lab.locator('.reset').click();
      assert.deepEqual(await view(),start,id);
    }
    for(const button of await lab.locator('.presets button').all()) {
      await button.click();
      assert.equal(await button.getAttribute('aria-pressed'),'true');
      assert.notDeepEqual(await view(),start);
      await lab.locator('.reset').click();
      assert.deepEqual(await view(),start);
    }
  }
});

test('a negative basis reverses the payment and both ledgers reconcile', async () => {
  await page.getByRole('button',{name:'Negative basis'}).click();
  assert.match(await page.locator('#lab-funding .totals').innerText(),/receives/);
  await page.getByRole('button',{name:'Sign reversal'}).click();
  const rows=await page.locator('#lab-timing tbody tr').evaluateAll(rs=>
    rs.map(r=>[...r.cells].slice(1).map(c=>Number(c.textContent))));
  assert.deepEqual(rows,[[-2,-.5,-1.5],[-1.25,.25,-1.5]]);
  await page.getByRole('button',{name:'Finer spacing'}).click();
  await page.locator('.holdings summary').click();
  assert.equal(await page.locator('.holdings tbody tr').count(),30);
  await page.getByRole('button',{name:'Flat curve'}).click();
  assert.equal(await page.locator('.holdings tbody tr').count(),6);
  assert.equal(await page.locator('#lab-grid .totals strong').last().textContent(),'0.000 pts');
});

test('charts accept pointer input alongside keyboard sliders', async () => {
  for (const [key,i] of [['decay',1],['funding',0],['carry',0],['reset',1],['settlement',1]]) {
    const chart=page.locator('#lab-'+key+' .pick');
    const range=page.locator('#'+key+'-control-'+i);
    await chart.scrollIntoViewIfNeeded();
    const {x,y,width,height}=await chart.boundingBox();
    await page.mouse.move(x+width*.35,y+height*.5);
    await page.mouse.down();
    await page.mouse.move(x+width-2,y+height*.5,{steps:5});
    await page.mouse.up();
    assert.equal(await range.inputValue(),await range.getAttribute('max'),key);
    await range.press('Home');
    assert.equal(await range.inputValue(),await range.getAttribute('min'),key);
  }
});

test('navigation reaches the intended section and print restores proof state', async () => {
  await page.selectOption('.figures','lab-timing');
  await page.waitForURL(file+'#lab-timing');
  await page.setViewportSize({width:390,height:844});
  await page.selectOption('.chapters','pricing');
  await page.waitForURL(file+'#pricing');
  await page.waitForFunction(()=>Math.abs(document.querySelector('#pricing').getBoundingClientRect().top-70)<5);
  await page.locator('#proof-3 summary').press('Enter');
  assert.equal(await page.locator('.proof[open]').count(),1);
  await page.evaluate(()=>{
    window.addEventListener('beforeprint',()=>{
      document.body.dataset.openAtPrint = document.querySelectorAll('.proof[open]').length;
    });
  });
  const pdf=await page.pdf({format:'A4'});
  assert.ok(pdf.length>10000);
  assert.equal(await page.locator('body').getAttribute('data-open-at-print'),'6');
  assert.equal(await page.locator('.proof[open]').count(),1);
  await page.locator('#proofs').click();
  assert.equal(await page.locator('.proof[open]').count(),6);
  await page.locator('#proofs').click();
  assert.equal(await page.locator('.proof[open]').count(),0);
});
