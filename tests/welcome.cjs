const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const binary=(await import('@sparticuz/chromium')).default;
 const browser=await chromium.launch({executablePath:await binary.executablePath(),headless:true,args:binary.args.filter(a=>!a.includes('single-process'))});
 const base='http://127.0.0.1:4173';
 try{
  const desktop=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
  const errors=[];desktop.on('pageerror',e=>errors.push(e.message));
  await desktop.goto(base+'/welcome.html');await desktop.getByRole('heading',{name:'Your plan. Your pace.'}).waitFor();
  await desktop.locator('footer').scrollIntoViewIfNeeded();await desktop.waitForTimeout(350);await desktop.evaluate(()=>scrollTo(0,0));await desktop.waitForTimeout(250);
  assert(await desktop.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert(await desktop.locator('img').evaluateAll(imgs=>imgs.every(i=>i.complete&&i.naturalWidth>0)));
  await desktop.screenshot({path:'../rebuild-landing-desktop.png',fullPage:true});
  await desktop.getByText('Do I need to pay or sign up?').click();assert(await desktop.getByText('No. Rebuild itself is free', {exact:false}).isVisible());
  await desktop.getByRole('link',{name:'Get started — free'}).click();await desktop.getByRole('heading',{name:'Your plan. Your pace.'}).waitFor();
  assert.equal(await desktop.evaluate(()=>localStorage.getItem('rebuild:v1')),null);
  await desktop.reload();await desktop.getByRole('button',{name:'Explore the starter plan'}).waitFor();
  await desktop.getByRole('button',{name:'Explore the starter plan'}).click();await desktop.getByRole('button',{name:'Start workout'}).waitFor();
  await desktop.reload();await desktop.getByRole('button',{name:'Start workout'}).waitFor();
  assert.equal(await desktop.evaluate(()=>localStorage.getItem('rebuild:onboarding:v1')),'starter');
  // An existing v0.4 user with stored state and no onboarding flag is not interrupted.
  await desktop.evaluate(()=>localStorage.removeItem('rebuild:onboarding:v1'));await desktop.reload();await desktop.getByRole('button',{name:'Start workout'}).waitFor();
  assert.deepEqual(errors,[]);
  const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,deviceScaleFactor:1,hasTouch:true,reducedMotion:'reduce'});
  await mobile.goto(base+'/welcome.html');assert(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await mobile.locator('footer').scrollIntoViewIfNeeded();await mobile.waitForTimeout(250);await mobile.evaluate(()=>scrollTo(0,0));await mobile.screenshot({path:'../rebuild-landing-mobile.png',fullPage:true});
  await mobile.getByRole('link',{name:'Get started — free'}).click();await mobile.getByRole('button',{name:'Import an existing plan'}).waitFor();
  assert(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await mobile.screenshot({path:'../rebuild-onboarding-mobile.png'});
  await mobile.getByRole('button',{name:'Import an existing plan'}).click();await mobile.getByRole('dialog',{name:'import'}).waitFor();await mobile.getByRole('button',{name:'Close dialog'}).click();await mobile.getByRole('heading',{name:'Create with AI'}).waitFor();
  console.log('Landing images, responsive layouts, FAQ and CTAs; onboarding fresh/returning/existing/import branches PASS');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
