// Browser checks for provider controls and customer subscription restrictions.
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');

(async()=>{
 const root=path.resolve(__dirname,'..'),out=path.join(root,'.local','subscription-preview');
 fs.mkdirSync(out,{recursive:true});
 const server=spawn(process.execPath,['scripts/dev-server.cjs'],{cwd:root,env:{...process.env,PORT:'5192'},stdio:['ignore','pipe','pipe']});
 let browser;
 try{
  await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Preview did not start')),20000);server.stdout.once('data',()=>{clearTimeout(timer);resolve();});server.once('error',reject);});
  browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL||(process.platform==='win32'?'msedge':undefined),headless:true});
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  let role='provider',ledgerReads=0,mutations=0;
  let sub={plan:'Standard',status:'active',configured_status:'active',configured:true,billing_cycle:'monthly',starts_on:'2026-12-01',ends_on:'2026-12-30',grace_days:0,version:1,days_remaining:30,can_read:true,can_write:true};
  const history=[];
  const org=()=>({id:'customer-test',name:'Test <Organization>',enabled:true,subscription:{...sub}});
  await page.route('**/auth.js',route=>route.fulfill({contentType:'text/javascript',body:`window.ClearbookAuth={enabled:true,init:async()=>{},isSignedIn:()=>true,getAccessToken:async()=>'test',logout:async()=>{}};`}));
  await page.route('**/api/**',async route=>{
   const request=route.request(),endpoint=new URL(request.url()).pathname.slice(4),method=request.method();
   let data,status=200;
   if(endpoint==='/session')data={role,name:role==='provider'?'Software provider':'user@example.com',workspace:role==='customer'?{id:org().id,name:org().name}:null,subscription:role==='customer'?{...sub}:undefined};
   else if(endpoint==='/provider/customers')data={items:[org()]};
   else if(endpoint==='/provider/users')data={items:[]};
   else if(endpoint==='/provider/customers/customer-test/subscription'){
    if(method==='PATCH'){
     const body=request.postDataJSON();mutations++;
     if(body.version!==sub.version){status=409;data={error:'The subscription changed. Close this form, refresh and retry.'};}
     else{
      const before={...sub};
      if(body.action==='update')sub={...sub,...body,configured_status:body.status,can_read:body.status!=='suspended',can_write:body.status!=='suspended'};
      if(body.action==='suspend')sub={...sub,status:'suspended',can_read:false,can_write:false};
      if(body.action==='renew')sub={...sub,status:'active',can_read:true,can_write:true};
      sub.version++;history.unshift({at:'2026-12-01T12:00:00Z',actor:'admin',action:body.action,reason:body.reason,before,after:{...sub}});data={...sub};
     }
    }else data={subscription:{...sub},history};
   }else{
    assert.equal(role,'customer','Provider requested a ledger endpoint');
    ledgerReads++;
    assert.notEqual(sub.can_read,false,'Suspended UI requested ledger data');
    data=endpoint==='/dashboard'?{totals:{expenses:0,fronted:0,settled:0,outstanding:0},creditors:[]}:{items:[],total:0};
   }
   await route.fulfill({status,contentType:'application/json',body:JSON.stringify(data)});
  });
  const open=async hash=>{await page.goto('http://127.0.0.1:5192/'+(hash||''));await page.evaluate(()=>window.CLEARBOOK_READY);};
  await open();
  await page.getByRole('button',{name:'Manage subscription'}).click();
  await page.getByLabel('Plan name').fill('Business');
  await page.getByLabel('Reason for change').fill('Manual payment recorded <script>');
  await page.getByRole('button',{name:'Save subscription'}).click();
  await page.getByRole('button',{name:'Manage subscription'}).waitFor();
  await page.waitForFunction(()=>!document.querySelector('#detail-dialog').open);
  assert.equal(sub.plan,'Business');
  await page.getByRole('button',{name:'Manage subscription'}).click();
  await page.getByText('Manual payment recorded <script>',{exact:true}).waitFor();
  await page.getByLabel('Subscription action',{exact:true}).selectOption('extend');
  assert.ok(await page.getByLabel('Extra days').isVisible());
  assert.equal(await page.getByLabel('Plan name').isVisible(),false);
  await page.getByLabel('Subscription action',{exact:true}).selectOption('renew');
  await page.getByLabel('Reason for change').fill('Renewal');
  sub.version++;
  await page.getByRole('button',{name:'Save subscription'}).click();
  await page.getByRole('status').filter({hasText:'subscription changed'}).waitFor();
  assert.ok(await page.getByRole('dialog').isVisible(),'Conflicting form must remain open');
  await page.getByRole('button',{name:'Close subscription form'}).click();
  await page.screenshot({path:path.join(out,'provider.png')});
  role='customer';
  await open('#subscription');
  assert.ok(await page.getByRole('heading',{name:'Subscription',exact:true}).isVisible());
  assert.equal(ledgerReads,0,'Subscription page must not fetch ledger records');
  assert.equal(await page.getByRole('button',{name:'Manage subscription'}).count(),0);
  assert.equal(await page.locator('#navigation a').first().innerText(),'Overview');
  assert.equal(await page.locator('#navigation a[href="#subscription"]').count(),0);
  for(const [width,height] of [[1360,696],[1701,872],[1280,720],[1024,600],[390,667],[844,390]]){
   await page.setViewportSize({width,height});
   await page.locator('#navigation').evaluate(node=>node.scrollTop=0);
   const accounts=page.locator('#navigation a[href="#accounts"]');
   if(width===1360){
    const fullyVisible=await accounts.evaluate(node=>{const a=node.getBoundingClientRect(),nav=node.parentElement.getBoundingClientRect();return a.top>=nav.top&&a.bottom<=nav.bottom+1;});
    assert.ok(fullyVisible,'Accounts should fit at the screenshot viewport without scrolling');
   }
   await accounts.scrollIntoViewIfNeeded();
   const positions=await page.evaluate(()=>({
    accounts:document.querySelector('#navigation a[href="#accounts"]').getBoundingClientRect().toJSON(),
    nav:document.querySelector('#navigation').getBoundingClientRect().toJSON(),
    subscription:document.querySelector('#account-navigation a').getBoundingClientRect().toJSON(),
    height:innerHeight,
   }));
   assert.ok(positions.accounts.top>=positions.nav.top-1&&positions.accounts.bottom<=positions.nav.bottom+1,`Accounts reachable at ${width}x${height}`);
   assert.ok(positions.nav.bottom<=positions.subscription.top,`Separate subscription control at ${width}x${height}`);
   assert.ok(positions.subscription.bottom<=positions.height,`Subscription remains on screen at ${width}x${height}`);
   if(width===1360||width===390)await page.screenshot({path:path.join(out,`navigation-${width}.png`)});
  }
  await page.setViewportSize({width:1440,height:1000});
  sub={...sub,status:'expired',can_write:false,can_read:true,days_remaining:0};
  await open();
  assert.ok(await page.getByRole('button',{name:'Add transaction',exact:true}).isDisabled());
  const downloadPromise=page.waitForEvent('download');
  await page.getByRole('button',{name:'Export',exact:true}).click();
  assert.match((await downloadPromise).suggestedFilename(),/^billtrac-transactions-/);
  await page.screenshot({path:path.join(out,'expired.png')});
  sub={...sub,status:'suspended',can_read:false,can_write:false};
  ledgerReads=0;
  await open();
  assert.equal(ledgerReads,0);
  assert.ok(await page.getByRole('heading',{name:'Subscription',exact:true}).isVisible());
  await page.setViewportSize({width:390,height:844});
  await page.screenshot({path:path.join(out,'suspended-mobile.png')});
  assert.ok(await page.getByRole('heading',{name:'Subscription',exact:true}).isVisible());
  sub={...sub,status:'active',can_read:true,can_write:true};
  await page.getByRole('button',{name:'Refresh',exact:true}).click();
  await page.getByRole('button',{name:'Add transaction',exact:true}).waitFor();
  assert.ok(await page.getByRole('button',{name:'Add transaction',exact:true}).isEnabled());
  assert.ok(ledgerReads>0);
  assert.equal(mutations,2);
  assert.deepEqual(errors,[]);
  console.log('PASS: subscription management, audit escaping, conflict handling, customer visibility, expired exports, suspended mobile access, and renewal recovery.');
 }finally{if(browser)await browser.close();server.kill();}
})().catch(error=>{console.error(error);process.exitCode=1;});
