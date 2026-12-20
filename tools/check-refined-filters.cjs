/* Run from this folder after serving root over HTTP. */
const {chromium,devices}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2] || 'http://127.0.0.1:8131';
(async ()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try {
 const p=await b.newPage({...devices['Pixel 7'],acceptDownloads:true});
 const errors=[];
 p.on('pageerror',e=>errors.push(String(e)));
 await p.goto(base+'/filters.html',{waitUntil:'domcontentloaded'});
 const search=p.locator('#filterSearch');
 for(const [term,id,match] of [['Wratten','w12_wr2',/300–898 nm/],['Intensifier','hy_intensifier',/tail estimated/]]) {
   await search.fill(term);
   const row=p.locator('[data-id="'+id+'"]');
   await row.waitFor({state:'visible'});
   assert.match(await row.innerText(),match);
   await row.locator('.fbadd').click();
 }
 const table=await p.evaluate(async()=>{
   const d=await fetch('filter-data.json').then(r=>r.json());
   const lookup=id=>d.filters.find(f=>f[0]===id);
   const x=(id,nm)=>lookup(id)[4][(nm-300)/10];
   return {size:d.filters.length, stack:selected.slice(), legacy:x('w12',850),
     modern:x('w12_wr2',850),weakLeak:x('s8612',740),hoya:x('hy_intensifier',740),generic:x('didy',740),
     test:runDataSelfTest()};
 });
 assert(table.size>=565);
 assert.deepEqual(table.stack,['w12_wr2','hy_intensifier']);
 assert(Math.abs(table.legacy-.756)<.001);
 assert(table.modern>.91 && table.modern<.935);
 assert(table.weakLeak>.0002 && table.weakLeak<.00025);
 assert(table.hoya<table.generic);
 console.log('Filter page',JSON.stringify({...table,test:JSON.stringify(table.test).slice(0,260)}));
 assert.equal(table.test.filter(x=>x.sev==='error').length,0);
 await p.goto(base+'/index.html',{waitUntil:'domcontentloaded'});
 await p.setInputFiles('input[type=file]#fi','example-before.jpg').catch(async()=> {
   const id = await p.locator('input[type=file]').evaluateAll(n=>n.map(a=>[a.id,a.accept]));
   throw new Error(JSON.stringify(id));
 });
 await p.waitForFunction(()=>typeof loadedImage!=='undefined' && !!loadedImage);
 // Set the parent panel open using the DOM. The picker, app fit and notices
 // below use the same search, selection and button events as a real user.
 await p.locator('#filtersDetails').evaluate(el=>{
   for(let x=el;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;
 });
 for(const term of ['Kodak Wratten 2 No. 12','GRB1','Hoya Red Intensifier']) {
  await p.locator('#fpSearch').fill(term,{force:true});
  const hit=p.locator('#fpResults .fpHit:not(.on)').filter({hasText:term}).first();
  await hit.click({force:true});
 }
 await p.locator("#dock [data-tab=looks]").click({force:true});
 const f=p.locator('#ffDetails');
 await f.evaluate(el=>el.open=true);
 await p.locator('#ffRun').click({force:true});
 const notice=p.locator('#ffOut');
 await notice.getByText(/Above 750 nm estimated/).waitFor({state:"attached",timeout:6000});
 assert.match(await notice.textContent(),/Above 898 nm held flat/);
 const fit=await p.evaluate(()=>{
  const cam='Canon 1200D (estimated from cloud and wall shots)';
  const f=ffFit(['w12_wr2','grb1','hy_intensifier'],cam,0,'w12','1443','sun',true);
  const g=ffFit(['w12','grb1','didy'],cam,0,'w12','1443','sun',true);
  const K=ids=>ffKernel(ids,cam,'sun').map(c=>c.reduce((a,b)=>a+b,0));
  return {fit:g.surfaces.filter(s=>['foliage','drygrass','skinM','grey'].includes(s.key)).map(s=>({name:s.key,de:ffDE(s.camQ,f.surfaces.find(t=>t.key===s.key).camQ)})),
   relativeSignal:K(['w12_wr2','grb1','hy_intensifier']).map((v,i)=>v/K(['w12','grb1','didy'])[i])};
 });
 console.log('Editor',JSON.stringify(fit));
 assert.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
