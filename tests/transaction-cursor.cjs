const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const nodes=new Map();
const node=key=>{if(!nodes.has(key))nodes.set(key,{innerHTML:'',textContent:'',classList:{add(){},remove(){}},close(){},setAttribute(){}});return nodes.get(key);};
const context=vm.createContext({Intl,Date,URL,URLSearchParams,setTimeout,clearTimeout,
 location:{hash:''},window:{ClearbookAuth:{enabled:true,init:async()=>{},isSignedIn:()=>false},addEventListener(){}},
 document:{body:{classList:{toggle(){}}},querySelector:node,addEventListener(){}},fetch:async()=>{throw new Error('Unexpected API call');},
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
 const requests=[];
 const responses=[{items:[{id:'a'}],pagination:'cursor',total:null,next_cursor:'token-a'},
                  {items:[],pagination:'cursor',total:null,next_cursor:'token-b'},
                  {items:[{id:'b'}],pagination:'cursor',total:null,next_cursor:null}];
 context.readPage=async url=>{requests.push(new URL(url,'https://example.com'));return responses.shift();};
 const rows=await run("allTransactionPages(new URLSearchParams({limit:'200'}),readPage)");
 assert.deepEqual(Array.from(rows,r=>r.id),['a','b']);
 assert.equal(requests[1].searchParams.get('cursor'),'token-a');
 assert.equal(requests[2].searchParams.get('cursor'),'token-b');
 console.log('PASS: cursor navigation, filter resets, complete exports across empty pages, and unknown-total rendering.');
})().catch(error=>{console.error(error);process.exitCode=1;});
