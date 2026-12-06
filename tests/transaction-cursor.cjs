const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const nodes=new Map(),handlers={};
const node=key=>{if(!nodes.has(key))nodes.set(key,{innerHTML:'',textContent:'',classList:{add(){},remove(){}},close(){},setAttribute(){}});return nodes.get(key);};
const context=vm.createContext({Intl,Date,URL,URLSearchParams,setTimeout,clearTimeout,
 location:{hash:''},window:{ClearbookAuth:{enabled:true,init:async()=>{},isSignedIn:()=>false},addEventListener(){}},
 document:{body:{classList:{toggle(){}}},querySelector:node,addEventListener(name,handler){handlers[name]=handler;}},fetch:async()=>{throw new Error('Unexpected API call');},
});
(async()=>{
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../app.js'),'utf8'),context);
 await context.window.CLEARBOOK_READY;
 const run=code=>vm.runInContext(code,context);
 run("page='transactions';pageNumber=1;transactionQuery()");
 run("transactionCursorMode=true;transactionCursors.set(2,'page-two-token');pageNumber=2");
 assert.equal(run("transactionQuery().get('cursor')"),'page-two-token');
 assert.equal(run("transactionQuery({all:true}).get('cursor')"),null);
 assert.equal(run('pageNumber'),2,'Export must not change the visible page.');
 assert.equal(run("transactionQuery().get('cursor')"),'page-two-token');
 run("search='new filter'");
 assert.equal(run("transactionQuery().get('cursor')"),null);
 assert.equal(run('pageNumber'),1,'Changed filters must start from the first page.');
 run("transactionCursorMode=true;transactionNextCursor='next';transactionTotal=null;transactionRows=[];pageNumber=2");
 const html=run('table()');
 assert.ok(html.includes('Page 2 | 0 transactions'));
 assert.ok(html.includes('data-pagination="3"'));
 assert.ok(!html.includes('NaN'));
 // Every ledger and directory uses the same day/month/custom controls.
 run("reloadTransactions=async()=>{};page='transactions'");
 const change=(dataset,value)=>handlers.change({target:{dataset,value}});
 for(const view of ['transactions','accounts','clients','vendors','staff','subcontractors','creditors']){
  run(`page='${view}'`);
  for(const mode of ['day','month','custom'])assert.ok(run('dateRangeControls()').includes(`value="${mode}"`));
 }
 run("page='transactions'");
 await change({dateRange:''},'day');
 await change({dateDay:''},'2024-02-29');
 assert.equal(run("transactionQuery().get('from')"),'2024-02-29');
 assert.equal(run("transactionQuery().get('to')"),'2024-02-29');
 assert.equal(run("dashboardQuery().get('to')"),'2024-02-29');
 await change({dateRange:''},'month');
 await change({dateMonth:''},'2024-02');
 assert.equal(run("transactionQuery().get('from')"),'2024-02-01');
 assert.equal(run("transactionQuery().get('to')"),'2024-02-29');
 await change({dateRange:''},'custom');
 await change({filter:'to'},'2026-03-05');
 await change({filter:'from'},'2026-01-30');
 assert.equal(run("transactionQuery().get('from')"),'2026-01-30');
 assert.equal(run("transactionQuery().get('to')"),'2026-03-05');
 run("page='overview';overviewMonth='2026-11'");
 assert.equal(run("transactionQuery().get('from')"),'2026-11-01');
 await change({dateRange:''},'day');
 await change({dateDay:''},'2026-10-15');
 assert.equal(run("dashboardQuery().get('from')"),'2026-10-15');
 assert.equal(run("transactionQuery({all:true}).get('to')"),'2026-10-15');
 await change({dateRange:''},'custom');
 await change({filter:'to'},'2026-12-05');
 assert.equal(run("dashboardQuery().get('to')"),'2026-12-05');
 assert.equal(run("transactionQuery().get('to')"),'2026-12-05');
 run("page='transactions'");
 assert.equal(run("transactionQuery().get('from')"),'2026-01-30','Overview dates must not alter directory or ledger filters.');
 await change({dateRange:''},'all');
 assert.equal(run("transactionQuery().get('from')"),null);
 run("summary.overview={buckets:[{label:'29 Feb 2024',expenses:20,repaid:0},{label:'01 Mar 2024',expenses:40,repaid:0}],spending:{}};");
 const chart=run('charts()');
 assert.ok(chart.includes('29 Feb 2024'));
 assert.ok(chart.includes('01 Mar 2024'));
 const requests=[];
 const responses=[{items:[{id:'a'}],pagination:'cursor',total:null,next_cursor:'token-a'},
                  {items:[],pagination:'cursor',total:null,next_cursor:'token-b'},
                  {items:[{id:'b'}],pagination:'cursor',total:null,next_cursor:null}];
 context.readPage=async url=>{requests.push(new URL(url,'https://example.com'));return responses.shift();};
 const rows=await run("allTransactionPages(new URLSearchParams({limit:'200'}),readPage)");
 assert.deepEqual(Array.from(rows,r=>r.id),['a','b']);
 assert.equal(requests[1].searchParams.get('cursor'),'token-a');
 assert.equal(requests[2].searchParams.get('cursor'),'token-b');
 run("page='accounts';filters={from:'2026-11-01',to:'2026-11-30',payer:'old-account'}");
 assert.equal(run("dashboardQuery().get('from')"),'2026-11-01');
 assert.equal(run("dashboardQuery().get('to')"),'2026-11-30');
 assert.equal(run("dashboardQuery().get('payer')"),null,'Ledger selections must not restrict directory totals.');
 assert.ok(run('dateRangeControls()').includes('Custom dates'));
 for(const key of ['accounts','clients','vendors','staff','subcontractors','creditors']){
  run(`page='${key}'`);
  assert.ok(run("page==='clients'?clientsDirectory():page==='creditors'?creditors():directory()").includes('data-date-range'),`${key} needs date controls`);
 }
 run("render=()=>{};reloadTransactions=async()=>{};page='accounts'");
 const target={dataset:{directory:'chosen-account'},closest(){return this;}};
 await handlers.click({target});
 assert.equal(run('filters.payer'),'chosen-account');
 assert.equal(run('filters.from'),'2026-11-01','Opening the ledger must preserve the date range.');
 assert.equal(run('filters.to'),'2026-11-30');
 await handlers.change({target:{dataset:{dateRange:''},value:'all'}});
 assert.equal(run('filters.from'),'');
 assert.equal(run('filters.to'),'');
 assert.equal(run('filters.payer'),'chosen-account','All time must preserve other filters.');
 assert.equal(run("dashboardQuery().get('from')"),null);
 await handlers.change({target:{dataset:{dateRange:''},value:'custom'}});
 assert.ok(run('dateRangeControls()').includes('data-filter="from"'),'Custom dates must expose inputs before any date is chosen.');
 console.log('PASS: cursor navigation, filter resets, complete exports across empty pages, and unknown-total rendering.');
})().catch(error=>{console.error(error);process.exitCode=1;});
