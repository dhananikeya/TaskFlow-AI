const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 try {
 const page=await browser.newPage({viewport:{width:1440,height:1000},acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(path.join(__dirname,'../index.html')).href);
 await page.getByRole('heading',{name:'Executive overview',exact:true}).waitFor();
 await page.getByRole('button',{name:'Responsibility library',exact:true}).click();
 await page.getByRole('button',{name:'+ Add responsibility',exact:true}).click();
 await page.locator('input[name=title]').fill('UAT Responsibility');await page.locator('textarea[name=description]').fill('Synthetic control');
 await page.locator('input[name=owner]').fill('Alex Rivera');await page.locator('input[name=assignedReviewer]').fill('Taylor Morgan');
 await page.getByRole('button',{name:'Confirm',exact:true}).click();
 await page.getByRole('textbox',{name:'Search'}).fill('UAT Responsibility');
 await page.getByRole('button',{name:'Details',exact:true}).click();await page.getByRole('button',{name:'Submit evidence'}).click();
 await page.locator('textarea[name=note]').fill('Synthetic document UAT-01');await page.getByRole('button',{name:'Confirm',exact:true}).click();
 await page.getByRole('button',{name:'Details',exact:true}).click();await page.getByRole('button',{name:'Approve',exact:true}).click();
 await page.locator('input[name=actor]').fill('Alex Rivera');await page.locator('textarea[name=note]').fill('Approval');
 await page.getByRole('button',{name:'Confirm',exact:true}).click();assert.match(await page.locator('#error').textContent(),/independent reviewer/);
 await page.locator('input[name=actor]').fill('Taylor Morgan');await page.getByRole('button',{name:'Confirm',exact:true}).click();
 assert.match(await page.locator('#content').textContent(),/Verified/);
 await page.getByRole('button',{name:'Start next cycle'}).click();await page.getByRole('button',{name:'Confirm',exact:true}).click();
 assert.match(await page.locator('#content').textContent(),/25 created/);
 await page.getByRole('button',{name:'Client onboarding',exact:true}).click();
 await page.getByRole('button',{name:'Details',exact:true}).first().click();
 await page.getByRole('button',{name:'Advance milestone'}).click();
 await page.locator('input[type=checkbox]').check();await page.locator('textarea[name=note]').fill('Intake confirmed');await page.getByRole('button',{name:'Confirm',exact:true}).click();
 await page.getByRole('button',{name:'Run weekly reminders',exact:true}).click();await page.getByRole('button',{name:'Confirm',exact:true}).click();
 assert.match(await page.locator('#content').textContent(),/Preview only/);
 await page.getByRole('button',{name:'Run weekly reminders',exact:true}).click();assert.match(await page.locator('#fields').textContent(),/0 eligible/);await page.getByRole('button',{name:'Cancel'}).click();
 const download=page.waitForEvent('download');await page.getByRole('button',{name:'Export CSV'}).click();assert.match((await download).suggestedFilename(),/reminders.csv/);
 await page.reload();await page.getByRole('button',{name:'Communication center',exact:true}).click();assert.match(await page.locator('#content').textContent(),/Preview only/);
 await page.setViewportSize({width:390,height:844});assert.ok(await page.locator('body').evaluate(el=>el.scrollWidth<=innerWidth+1));
 await page.getByRole('link',{name:/Task & case/}).click();await page.getByRole('button',{name:'Guided demo'}).waitFor();
 assert.deepEqual(errors,[]);console.log('PASS: desktop review and independence, rollover, milestone, preview and duplicate prevention, CSV, reload, mobile overflow, legacy guided demo.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
