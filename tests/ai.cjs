const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const binary=(await import('@sparticuz/chromium')).default;
 const browser=await chromium.launch({executablePath:await binary.executablePath(),headless:true,args:binary.args.filter(a=>!a.includes('single-process'))});
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,deviceScaleFactor:1,hasTouch:true,reducedMotion:'reduce',permissions:['clipboard-read','clipboard-write']});
 const page=await context.newPage();
 try{
 await page.goto('http://127.0.0.1:4173/');
 await page.getByRole('button',{name:'Create your own plan'}).click();
 await page.getByRole('heading',{name:'Create with AI'}).waitFor();
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.screenshot({path:'../rebuild-ai-mobile.png'});
 await page.getByRole('button',{name:'Copy AI prompt',exact:true}).click();
 await page.getByText('Prompt copied. Paste it into your AI chat.').waitFor();
 const prompt=await page.evaluate(()=>navigator.clipboard.readText());
 assert(prompt.includes('schemaVersion')&&prompt.includes('Example workout'));
 await page.getByRole('button',{name:'View sample JSON'}).click();
 const sample=await page.getByLabel('Example JSON text').inputValue();
 assert.equal(JSON.parse(sample).schemaVersion,1);
 assert(prompt.includes(sample));
 const downloadPromise=page.waitForEvent('download');
 await page.getByRole('button',{name:'Download JSON'}).click();
 assert.equal((await downloadPromise).suggestedFilename(),'rebuild-example-template.json');
 await page.getByRole('button',{name:'Try example'}).click();
 await page.getByRole('button',{name:'Confirm import'}).click();
 await page.getByRole('heading',{name:'Example workout.'}).waitFor();
 await page.getByRole('button',{name:'Import plan',exact:true}).click();
 await page.getByLabel('JSON data').fill('\x60\x60\x60json\n'+sample+'\n\x60\x60\x60');
 await page.getByRole('button',{name:'Validate & preview'}).click();
 await page.getByRole('button',{name:'Confirm import'}).click();
 await page.reload();
 await page.getByText('Example workout',{exact:true}).waitFor();
 console.log('AI onboarding: mobile layout, clipboard, sample download, preview, fenced JSON import, persistence PASS');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
