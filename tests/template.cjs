const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const bin=(await import('@sparticuz/chromium')).default;
 const browser=await chromium.launch({executablePath:await bin.executablePath(),headless:true,args:bin.args.filter(a=>!a.includes('single-process'))});
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 try{
  await page.goto('http://127.0.0.1:4173/');
  await page.getByRole('button',{name:'Explore the starter plan'}).click();
  await page.getByText('Example workout',{exact:true}).waitFor();
  assert.equal(await page.getByText('Introduction phase',{exact:false}).count(),0);
  const program=await page.evaluate(()=>JSON.parse(localStorage.getItem('rebuild:v1')).program);
  assert.equal(program.introductionWeeks,0);
  assert.equal(Object.values(program.exercises).some(e=>e.injurySensitive),false);
  assert.equal(await page.locator('.exercise-preview .prescription').first().innerText(),'3 × 8–12');
  // Import a custom program with its own phase label and cap.
  const custom={...program,id:'custom-test',name:'My test program',introductionWeeks:1,introductionLabel:'Ramp-up block',introductionMaxSets:1};
  await page.getByRole('button',{name:'Program',exact:true}).last().click();
  await page.getByRole('button',{name:'Import program'}).click();
  await page.getByLabel('JSON data').fill(JSON.stringify(custom));await page.getByRole('button',{name:'Validate & preview'}).click();await page.getByRole('button',{name:'Confirm import'}).click();
  await page.getByRole('button',{name:'Today',exact:true}).last().click();
  await page.getByText('Ramp-up block · up to 1 set per exercise').waitFor();
  assert.equal(await page.locator('.exercise-preview .prescription').first().innerText(),'1 × 8–12');
  await page.getByRole('button',{name:'Start workout'}).click();
  assert.equal(await page.getByLabel('Set 1 weight').count(),1);
  assert.equal(await page.getByLabel('Set 2 weight').count(),0);
  await page.reload();assert.equal(await page.getByLabel('Set 2 weight').count(),0);
  console.log('Public neutral starter, optional custom phase text and cap, import, preserved active session PASS');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
