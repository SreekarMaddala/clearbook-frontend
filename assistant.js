'use strict';
window.ClearbookAssistant = (() => {
  let root, panel, transcript, input, send, launcher, sessionKey=null, requestGeneration=0, history=[];
  const examples=['How much did we spend this month?','How much did we spend on labour this month?','How much do we owe each creditor?','Spending by category this month'];
  const money=paise=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(paise/100);
  function node(tag,text,className){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(className)el.className=className;return el;}
  function message(text,role='assistant'){
    const el=node('article',undefined,'assistant-message '+role);
    el.append(node('strong',role==='user'?'You':'Clearbook'),node('p',text));
    transcript.append(el);transcript.scrollTop=transcript.scrollHeight;return el;
  }
  function close(){panel.hidden=true;launcher.setAttribute('aria-expanded','false');launcher.focus();}
  function reset(){
    ++requestGeneration;
    history=[];
    if(!root)return;
    transcript.replaceChildren();input.value='';send.disabled=false;input.disabled=false;
    message('Ask about spending, client receipts, repayments, or creditor dues. You can compare periods and ask follow-up questions. Answers exclude reversed transactions.');
    const suggestions=node('div',undefined,'assistant-suggestions');
    for(const question of examples){const button=node('button',question);button.type='button';button.addEventListener('click',()=>{input.value=question;submit();});suggestions.append(button);}
    transcript.append(suggestions);
    panel.hidden=true;launcher.setAttribute('aria-expanded','false');
  }
  function mount(){
    root=node('aside',undefined,'business-assistant');root.setAttribute('aria-label','Business data assistant');
    launcher=node('button','Ask Clearbook','assistant-launcher');launcher.type='button';launcher.setAttribute('aria-expanded','false');launcher.setAttribute('aria-controls','business-assistant-panel');
    panel=node('section');panel.id='business-assistant-panel';panel.hidden=true;panel.setAttribute('aria-labelledby','business-assistant-title');
    const header=node('header');const title=node('div');const heading=node('h2','Ask Clearbook');heading.id='business-assistant-title';title.append(heading,node('small','Answers from your business records'));
    const controls=node('div');const fresh=node('button','New chat');fresh.type='button';fresh.addEventListener('click',()=>{reset();panel.hidden=false;launcher.setAttribute('aria-expanded','true');input.focus();});
    const dismiss=node('button','Close');dismiss.type='button';dismiss.addEventListener('click',close);controls.append(fresh,dismiss);header.append(title,controls);
    transcript=node('div',undefined,'assistant-transcript');transcript.setAttribute('role','log');transcript.setAttribute('aria-label','Questions and answers');transcript.setAttribute('aria-live','polite');
    const form=node('form');const label=node('label','Your business question');label.htmlFor='business-question';
    input=node('input');input.id='business-question';input.name='question';input.maxLength=1000;input.required=true;input.autocomplete='off';input.placeholder='e.g. Why did spending increase this month?';
    send=node('button','Ask');send.type='submit';form.append(label,input,send);
    form.addEventListener('submit',event=>{event.preventDefault();submit();});
    const foot=node('p','AI answers may contain mistakes. Check the source records. Relevant questions and records are sent to the configured AI service (Bedrock or Gemini).','assistant-footnote');
    panel.append(header,transcript,form,foot);root.append(panel,launcher);document.body.append(root);
    launcher.addEventListener('click',()=>{if(panel.hidden){panel.hidden=false;launcher.setAttribute('aria-expanded','true');input.focus();}else close();});
    root.addEventListener('keydown',event=>{if(event.key==='Escape'&&!panel.hidden){event.preventDefault();close();}});
    window.addEventListener('clearbook-auth-change',()=>{reset();root.hidden=true;sessionKey=null;});
    reset();
  }
  async function submit(){
    const question=input.value.trim();if(!question||send.disabled||root.hidden)return;
    const generation=requestGeneration;
    message(question,'user');input.value='';send.disabled=true;input.disabled=true;
    const pending=message('Checking your records…');
    try{
      const result=await window.ClearbookAssistant.request(question,history.map(item=>({...item})));
      if(generation!==requestGeneration)return;
      pending.remove();const bubble=message(result.answer);
      history.push({role:'user',text:question},{role:'assistant',text:result.answer.slice(0,4000)});
      history=history.slice(-8);
      for(const scope of result.scopes||[])bubble.append(node('small',(scope.period||'All recorded dates')+(scope.total?' · '+scope.total:'')+(scope.count!==undefined?' · '+scope.count+' records':'')));
      if(result.period)bubble.append(node('small',result.period+' · Reversed entries excluded'));
      for(const item of result.breakdown||[])bubble.append(node('p',item.name+' — '+money(item.amount_paise),'assistant-record'));
      if(result.records?.length){
        bubble.append(node('h3',['bedrock','gemini'].includes(result.mode)?'Source records (sample from the lookups)':('Matching records'+(result.count>10?' (latest 10 of '+result.count+')':''))));
        for(const record of result.records){const row=node('p',record.date+' · '+record.name+' · '+record.category+' · '+money(record.amount_paise),'assistant-record');row.append(node('small','Record '+record.id));bubble.append(row);}
        const link=node('a','Open transaction ledger');link.href='#transactions';link.addEventListener('click',close);bubble.append(link);
      }
      if(result.clarification)bubble.append(node('small','Try: '+(result.examples||examples)[0]));
      if(result.generated_at)bubble.append(node('small','Checked '+new Date(result.generated_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})));
    }catch(error){if(generation===requestGeneration){pending.remove();message(error.message||'Could not load an answer. Please try again.');}}
    finally{if(generation===requestGeneration){send.disabled=false;input.disabled=false;if(!panel.hidden)input.focus();transcript.scrollTop=transcript.scrollHeight;}}
  }
  return {
    request:null,
    sync({enabled,workspace,request}){
      if(!root&&!enabled)return;
      if(!root)mount();
      if(sessionKey!==workspace){reset();sessionKey=workspace;}
      if(!enabled){reset();sessionKey=null;}
      root.hidden=!enabled;
      this.request=request;
    },
  };
})();
