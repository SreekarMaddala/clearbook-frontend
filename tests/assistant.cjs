const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');

(async()=>{
  const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL||(process.platform==='win32'?'msedge':undefined),headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:1000}});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.setContent('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><h1>Clearbook</h1></body></html>');
    await page.addStyleTag({content:fs.readFileSync(path.join(__dirname,'../assistant.css'),'utf8')});
    await page.addScriptTag({content:fs.readFileSync(path.join(__dirname,'../assistant.js'),'utf8')});
    await page.evaluate(()=>{
      window.ClearbookAssistant.sync({enabled:false,workspace:null,request:()=>{throw Error('No access');}});
    });
    assert.equal(await page.locator('.business-assistant').count(),0);
    await page.evaluate(()=>{
      window.calls=0;
      window.ClearbookAssistant.sync({enabled:true,workspace:'org-1',request:async (question,history)=>{
        window.calls++;window.lastQuestion=question;window.lastHistory=history;
        return {answer:'Expenses: INR 123.45 across 1 matching transaction(s).',period:'All recorded dates',count:1,
          records:[{id:'record-1',date:'2026-11-29',name:'<img src=x onerror="window.injected=true">',category:'Fuel',amount_paise:12345}],breakdown:[],generated_at:'2026-11-29T10:00:00Z'};
      }});
    });
    await page.getByRole('button',{name:'Ask Clearbook',exact:true}).click();
    await page.getByLabel('Your business question',{exact:true}).fill('Show expenses');
    await page.getByRole('button',{name:'Ask',exact:true}).click();
    await page.getByText('Expenses: INR 123.45 across 1 matching transaction(s).').waitFor();
    assert.equal(await page.evaluate(()=>window.lastQuestion),'Show expenses');
    assert.equal(await page.locator('.assistant-transcript img').count(),0,'Names render as text, never HTML.');
    assert.ok((await page.locator('.assistant-record').textContent()).includes('<img'));
    assert.equal(await page.evaluate(()=>window.lastHistory.length),0);
    await page.getByLabel('Your business question',{exact:true}).fill('And October?');
    await page.getByRole('button',{name:'Ask',exact:true}).click();
    await page.waitForFunction(()=>window.lastQuestion==='And October?');
    assert.equal(await page.evaluate(()=>window.lastHistory.length),2);
    assert.equal(await page.evaluate(()=>window.lastHistory[0].text),'Show expenses');
    await page.getByRole('button',{name:'New chat',exact:true}).click();
    assert.equal(await page.locator('.assistant-message.user').count(),0);
    await page.getByLabel('Your business question',{exact:true}).fill('Show expenses');
    await page.getByRole('button',{name:'Ask',exact:true}).click();
    await page.waitForFunction(()=>window.calls===3);
    assert.equal(await page.evaluate(()=>window.lastHistory.length),0);
    await page.getByLabel('Your business question',{exact:true}).press('Escape');
    assert.equal(await page.locator('#business-assistant-panel').isVisible(),false);
    assert.equal(await page.locator('.assistant-launcher').getAttribute('aria-expanded'),'false');
    await page.setViewportSize({width:390,height:844});
    await page.getByRole('button',{name:'Ask Clearbook',exact:true}).click();
    const box=await page.locator('#business-assistant-panel').boundingBox();
    assert.ok(box.x>=0&&box.x+box.width<=390&&box.y>=0,'Panel fits a phone viewport.');
    const output=path.resolve(__dirname,'../.local/assistant-preview');fs.mkdirSync(output,{recursive:true});
    await page.screenshot({path:path.join(output,'mobile.png')});
    await page.evaluate(()=>window.ClearbookAssistant.sync({enabled:true,workspace:'org-2',request:()=>new Promise(resolve=>window.resolvePending=resolve)}));
    assert.equal(await page.getByText('Expenses: INR 123.45 across 1 matching transaction(s).').count(),0,'Changing workspace clears answers.');
    await page.getByRole('button',{name:'Ask Clearbook',exact:true}).click();
    await page.getByLabel('Your business question',{exact:true}).fill('Show expenses');
    await page.getByRole('button',{name:'Ask',exact:true}).click();
    await page.evaluate(()=>{
      window.dispatchEvent(new Event('clearbook-auth-change'));
      window.resolvePending({answer:'Private answer from previous session',records:[],breakdown:[]});
    });
    assert.equal(await page.locator('.business-assistant').isVisible(),false);
    assert.equal(await page.getByText('Private answer from previous session').count(),0);
    await page.evaluate(()=>window.ClearbookAssistant.sync({enabled:false,workspace:'provider',request:()=>{throw Error('Provider cannot ask');}}));
    assert.equal(await page.locator('.business-assistant').isVisible(),false);
    assert.deepEqual(errors,[]);
    console.log('PASS: business assistant questions, follow-up history, New chat, escaped records, mobile layout, keyboard close, workspace reset, sign-out and stale-response isolation.');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
