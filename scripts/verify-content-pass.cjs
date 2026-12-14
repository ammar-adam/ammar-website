const fs=require('fs'),{spawn}=require('child_process');
const assert = require('node:assert/strict');
const { journeyAt, scrollFraction } = require('./content-pass-timeline.cjs');
async function saveShot(page,options){const filename=options.path;const bytes=await page.screenshot({...options,path:undefined});await require('sharp')(bytes).webp({quality:94}).toFile(filename.replace(/\.png$/,'.webp'));}
const {chromium}=require(process.env.CONTENT_PASS_PLAYWRIGHT || 'playwright');
const ts=require('typescript'),vm=require('vm');
const out='shots/content-pass';fs.mkdirSync(out,{recursive:true});
const rooms = [
 { hash: 'experience', label: 'Experience' },
 { hash: 'projects', label: 'Projects' },
 { hash: 'people', label: 'About me' },
 { hash: 'contact', label: 'Contact' },
];

async function checkDirectory(page) {
 await page.goto('http://127.0.0.1:3103/airport');
 const board = page.locator('[data-airport-view="board"]');
 const gates = board.getByRole('navigation', { name: 'Choose a gate' });
 await board.getByRole('heading', { name: 'Departures', exact: true }).waitFor();
 assert.equal(await gates.getByRole('button').count(), rooms.length);
 for (const [index, room] of rooms.entries()) {
  await gates.getByRole('button', { name: room.label, exact: true }).click();
  await page.waitForURL(url => url.hash === '#' + room.hash);
  await page.locator(`[data-airport-view="room"][data-chapter="${index + 1}"]`).waitFor();
  if (room.hash === 'people') {
   await page.getByRole('button', { name: 'Photo album' }).click();
   const album = page.getByRole('dialog', { name: 'Photo album' });
   await album.locator('.cj-photo').evaluate(img => img.decode());
   assert.ok(await album.evaluate(el => el.scrollWidth <= el.clientWidth), 'Album should scroll only inside its thumbnail strip');
   await page.getByRole('button', { name: 'Close photo album' }).click();
  }
  await page.getByRole('button', { name: 'Departures board', exact: true }).click();
  await board.getByRole('heading', { name: 'Departures', exact: true }).waitFor();
 }
}

async function main(){const server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','--port','3103'],{stdio:['ignore','pipe','pipe']});let browser;try{
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Server timeout')),45000);server.stdout.on('data',b=>{if(b.toString().includes('Ready')){clearTimeout(timer);resolve();}});server.stderr.on('data',b=>process.stderr.write(b));});
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=default','--enable-gpu']});const errors=[],results={mobile:[],desktop:[],short:{},performance:{},errors};
 for(const [label,width,height,mobile] of [['desktop',1440,900,false],['mobile',390,844,true]]){
  const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile});const page=await ctx.newPage();page.setDefaultNavigationTimeout(60000);page.on('pageerror',e=>errors.push(`${label}: ${e.message}`));
  await checkDirectory(page);
  await page.goto('http://127.0.0.1:3103/airport#experience');await page.waitForSelector('[data-airport-view="room"][data-world-ready="true"]',{timeout:120000});await page.waitForTimeout(2000);
  fs.mkdirSync(`${out}/${label}`,{recursive:true});
  for(let percent=0;percent<=100;percent+=mobile?1:5){
   await page.evaluate(p=>scrollTo({top:(document.documentElement.scrollHeight-innerHeight)*p/100,behavior:'instant'}),percent);await page.waitForTimeout(mobile?200:800);
   const row=await page.evaluate(()=>{const root=document.querySelector('.tj'),world=document.querySelector('.terminal-world');const panel=document.querySelector('.mf-panel');return {chapter:Number(root.dataset.chapter),stop:Number(root.dataset.sharedStop),worldStop:Number(world.dataset.stop),stage:world.dataset.stage,progress:Number(world.dataset.progress),card:panel?.getAttribute('data-experience-detail')??panel?.getAttribute('data-project-detail')??null,bar:document.querySelector('.mobile-tour-position strong')?.textContent,opacity:panel?Number(getComputedStyle(panel).opacity):null,drawCalls:Number(world.dataset.drawCalls)};});
   const expected=journeyAt(row.progress);row.percent=percent;row.expected=expected;row.matches=row.stop===expected.stop&&row.worldStop===expected.stop&&row.chapter===expected.chapter&&row.stage===expected.stage;
   const expSlugs=['alpen-capital','datastealth','sagard','openai','pear-vc'],projSlugs=['backseat','rocketship','waterloo-venture','waterloo-tech-week'];const expectedCard=expected.chapter===1?expSlugs[expected.item]:expected.chapter===2?projSlugs[expected.item]:null;
   row.matches=row.matches&&row.card===expectedCard;
   if(expected.chapter>0)row.matches=row.matches&&row.bar===rooms[expected.chapter-1]?.label;
   results[label].push(row);
   if(percent%5===0){await saveShot(page,{path:`${out}/${label}/${String(percent).padStart(3,'0')}.png`});console.log(`${label} ${percent}% ${row.stage} ${row.card??''} ${row.matches?'OK':'MISMATCH'}`);}
  }
  // Each exact dwell, plus the portrait critical 70–75% positions, is preserved.
  const stops=['alpen','datastealth','sagard','openai','pear','backseat','rocketship','wvg','techweek','concourse-1','concourse-2','concourse-3','gate'];
  for(const [index,name] of stops.entries()){const fraction=scrollFraction(index,mobile);await page.evaluate(p=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*p),fraction);await page.waitForTimeout(1300);await page.waitForFunction(()=>{const panel=document.querySelector(".mf-panel");return !panel||Number(getComputedStyle(panel).opacity)===1;});await saveShot(page,{path:`${out}/${label}/stop-${name}.png`});if(label==='desktop'&&name==='backseat'){await page.getByRole('button',{name:'Details',exact:true}).click();await saveShot(page,{path:`${out}/backseat-drawer.png`});await page.getByRole('button',{name:'Close details'}).click();}}
  results.performance[label]=await page.evaluate(async()=>{const world=document.querySelector('.terminal-world'),start=performance.now(),frames=Number(world.dataset.frames);await new Promise(r=>setTimeout(r,2500));return {fps:(Number(world.dataset.frames)-frames)/((performance.now()-start)/1000),drawCalls:Number(world.dataset.drawCalls),device: navigator.userAgent};});
  await page.goto('http://127.0.0.1:3103/',{waitUntil:'domcontentloaded',timeout:60000});await page.waitForURL('**/short');await page.locator('.short-content').waitFor();await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(800);results.short[label]=await page.evaluate(()=>({scrollHeight:document.documentElement.scrollHeight,viewport:innerHeight,contentHeight:document.querySelector('.short-content').getBoundingClientRect().height,rows:document.querySelectorAll('.short-entry').length,lowercaseStyles:[...document.querySelectorAll('*')].filter(el=>getComputedStyle(el).textTransform==='lowercase').length,text:document.body.innerText}));await saveShot(page,{path:`${out}/${label}/short.png`,fullPage:true});await ctx.close();
 }
 // Verify each new timed caption against the unchanged video footage.
 const page=await browser.newPage({viewport:{width:1440,height:900}});await page.goto('http://127.0.0.1:3103/airport#top',{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('video');await page.locator('video').evaluate(v=>v.pause());
 for(const [i,time] of [0,2,4.4].entries()){await page.locator('video').evaluate((v,time)=>{v.currentTime=time;v.dispatchEvent(new Event('timeupdate'));},time);await page.waitForTimeout(200);await saveShot(page,{path:`${out}/intro-${i+1}.png`});}
 const copyContext={exports:{},process};vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/data/copy.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,copyContext);fs.writeFileSync(`${out}/copy.json`,JSON.stringify(copyContext.exports,null,2));
 fs.writeFileSync(`${out}/verification.json`,JSON.stringify(results,null,2));if(results.mobile.some(row=>!row.matches)||results.desktop.some(row=>!row.matches)||errors.length)process.exitCode=1;console.log('SUMMARY',JSON.stringify({mobileFailures:results.mobile.filter(x=>!x.matches),desktopFailures:results.desktop.filter(x=>!x.matches),short:Object.fromEntries(Object.entries(results.short).map(([k,v])=>[k,{scrollHeight:v.scrollHeight,rows:v.rows,lowercaseStyles:v.lowercaseStyles}])),performance:results.performance,errors}));
 }finally{await browser?.close();server.kill();}}
main().catch(e=>{console.error(e);process.exitCode=1});
