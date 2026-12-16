const {chromium}=require('playwright');
(async()=>{
 const bin=(await import('@sparticuz/chromium')).default;
 const browser=await chromium.launch({executablePath:await bin.executablePath(),headless:true,args:bin.args.filter(a=>!a.includes('single-process'))});
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,deviceScaleFactor:2,hasTouch:true,reducedMotion:'reduce'});
 await p.goto('http://127.0.0.1:4173/');await p.getByRole('button',{name:'Explore the starter plan'}).click();
 await p.getByRole('button',{name:'Start workout'}).waitFor();await p.waitForTimeout(450);
 await p.screenshot({path:'/tmp/rebuild-landing-today.png'});
 await p.getByRole('button',{name:'Program',exact:true}).last().click();await p.getByRole('heading',{name:'Create with AI'}).waitFor();await p.waitForTimeout(3000);
 await p.screenshot({path:'/tmp/rebuild-landing-program.png'});
 await p.getByRole('button',{name:'Library',exact:true}).last().click();await p.getByRole('heading',{name:'Exercise library.'}).waitFor();await p.waitForTimeout(500);
 await p.screenshot({path:'/tmp/rebuild-landing-library.png'});
 await p.getByRole('button',{name:'Today',exact:true}).last().click();await p.getByRole('button',{name:'Start workout'}).click();
 await p.getByLabel('Set 1 weight').fill('25');await p.getByLabel('Increase set 1 reps').click();await p.getByLabel('RIR 3',{exact:true}).click();await p.getByLabel('Complete set 1').click();await p.getByLabel('Dismiss timer').click();await p.locator('.set-table').scrollIntoViewIfNeeded();await p.waitForTimeout(3000);
 await p.screenshot({path:'/tmp/rebuild-landing-log.png'});
 await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})
