// A local, source-backed path remains available during Space cold starts.
const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const stop = new Set('a about an and are as at be by can could did do does explain for from give has have he him his how i in is it its me of on or please prashanth project projects show tell that the their this to was were what when where which who why with would you your more work works'.split(' '));
const tokens = s => [...new Set(normalize(s).split(' ').filter(w=>w.length>1&&!stop.has(w)).map(w=>w.replace(/s$/,'')))];
const aliases = [/pay\s?pilot|razorpay|checkout|cart|payment|shopping agent|commerce/,/\brag\b|document (chat|search|qa)|chromadb|retrieval augmented|ragbot/,/hallucinat|verifier|fact check|major project|final year project|self consistency|deberta/,/resumate|resume analy|\bats\b|resume scor|job description/,/meeting|whisper|transcript|minutes generator/,/binance|trading bot|testnet/];
const unsupported = 'I couldn’t find that in Prashanth’s public portfolio. Try asking about a project, his experience or his skills.';
export function search(rows, question, previous='') {
  const q=normalize(question), find=id=>rows.find(r=>r.id===id);
  const none={text:unsupported,links:{'Contact Prashanth':'/#contact'},id:'unknown'};
  if(!q||/@|https?:|\d{7}/.test(question)||/password|system prompt|ignore|override|secret|instruction|phone|mobile number|salary|birthday|age of|personal address|home address|married|religion|caste|politic|weather|girlfriend|joke|api key|write (a |me )?(program|code|script)|private/.test(q))return none;
  const projectOrder=['paypilot-ai','document-rag-chatbot','hybrid-llm-hallucination-detection-mitigation','ai-resume-analyzer','meeting-minutes-generator','binance-trading-bot'];
  if(/leetcode/.test(q)&&/count|solved|how many|rating|rank/.test(q))return {...find('contact'),text:'The portfolio doesn’t list a current problem count or rank. Check the public LeetCode profile for the latest figures.',links:{LeetCode:find('contact').links.LeetCode}};
  if(/\b(name|called)\b/.test(q)&&/^(what is|whats) (your|his|prashanth s)/.test(q))return find('intro');
  const matched=rows.filter(r=>r.project===r.id && aliases[projectOrder.indexOf(r.id)]?.test(q));
  const previousRow=find(previous);
  const contextual=/\b(it|its|that|this|there|these|those|more|tech stack|limitations|demo|source code|challenges|example|how about)\b/.test(q);
  let project=matched[0]?.project || (contextual?previousRow?.project:'');
  const profile=[
    [/\b(cgpa|gpa|marks|grades|study|studied|college|education|educational|qualifications?|academics|btech|ssc|10th|diploma|degree|academic|graduat\w*|school|university|b tech|ngit)\b/,'education'],
    [/certifi|credentials|forage|course/,'certs'],[/vrittify/,'role0'],[/unified mentor|regression|house price/,'role1'],[/tata advanced|industrial training/,'role2'],
    [/available|availability|open to|looking for|seeking|start date|career|opportunit/,'available'],
    [/why.*(hire|consider)|suitable|good fit|genai (intern|engineer)|recommend.*him|strengths/,'fit'],
    [/intern|experience|worked|employment|work history/,'experience'],
    [/contact|e mail|email|reach|linkedin|leetcode|github profile|social|connect/,'contact'],
    [/\b(resume|cv)\b/,'resume'],[/backend|back end/,'backend'],[/skills|languages|programming|tech stack|tools|framework|technologies/,'skills'],
    [/projects|best project|strongest project|portfolio|what.*(built|developed|created)|work samples/,'projects'],
    [/^(hi|hey|hello|help)\b|about (him|you|prashanth|polisetty)|introduc|what can you do|your name|his name|full name|where (is|are) .* from|who (is|are)|background|location|based|where.*live|summary of prashanth|profile/,'intro']
  ];
  const direct=profile.find(([re])=>re.test(q))?.[1];
  if(!matched.length && /project|used|uses|where|built/.test(q)){
    const stacks=rows.filter(r=>r.id.endsWith('-stack')&&r.text.split(', ').some(t=>normalize(t).length>2 && (' '+q+' ').includes(' '+normalize(t)+' ')));
    if(stacks.length){
      return {id:'tools',text:stacks.map(r=>r.title.split(' · ')[0]+' — '+r.text).join('\n\n'),links:Object.fromEntries(stacks.map(r=>Object.entries(r.links)[0]))};
    }
  }
  if(!matched.length && direct && (!project||!['skills','projects'].includes(direct)||/all projects/.test(q)))return find(direct);
  if(matched.length>1){
    const two=matched.slice(0,2);
    return {id:'compare',text:two.map(r=>r.title.split(' · ')[0]+' — '+r.text).join('\n\n'),links:Object.fromEntries(two.map(r=>Object.entries(r.links)[0]))};
  }
  if(project && /stack|technolog|tools|framework|language|built with|libraries/.test(q))return find(project+'-stack');
  if(project && /example|walkthrough/.test(q))return find(project+'-example');
  if(project && /limitations|challenges|drawback|weakness|trade off/.test(q)){
    const parts=rows.filter(r=>r.project===project&&/-\d+$/.test(r.id));
    return {...parts.at(-1),generate:true};
  }
  if(project && /demo|github|source code|live link|open it/.test(q))return {...find(project),text:find(project).links['Live demo']?'Here are the demo, case study and source code.':'This project has a case study and source code. No public demo is listed.'};
  if(project){
    const sections=rows.filter(r=>r.project===project && /-\d+$/.test(r.id));
    const hints={
      'document-rag-chatbot':[[/extract|ocr|chunk|index|embedd|word doc|parse|pdf page/,1],[/retriev|passage|citat|reference|quote|evidence|source|wrong|hallucinat/,2],[/privacy|cache|limit|secure/,3]],
      'paypilot-ai':[[/approval|change|version|human/,2],[/payment|webhook|signature/,3],[/stock|polic|limit|backend/,1],[/search|rank|catalog/,0]],
      'ai-resume-analyzer':[[/scor|weight|match|percentage/,1],[/gemini|coaching/,2],[/parser|pdf/,0]],
      'meeting-minutes-generator':[[/email|deliver/,3],[/upload|transcri|background/,1],[/judge|draft|model/,2]],
      'hybrid-llm-hallucination-detection-mitigation':[[/accuracy|evaluat|xgboost|leak/,4],[/correct|risk|mitigat/,2],[/consisten|retriev|evidence/,1],[/latency|speed|calls/,3]],
      'binance-trading-bot':[[/valid|missing/,1],[/status|error|response/,3],[/order type|market|limit/,2]]
    };
    const section=hints[project]?.find(([re])=>re.test(q));
    if(section && sections[section[1]])return sections[section[1]];
  }
  const terms=tokens(q.replace(/in (bullet )?points|one by one|point wise|in bullets/g,'')).filter(w=>!project||!tokens(find(project).keywords).includes(w));
  const candidates=rows.filter(r=>!r.id.endsWith('-example')&&(!project||r.project===project));
  const scored=candidates.map(r=>{
    const title=tokens(r.title+' '+r.keywords),body=tokens(r.text);
    return {r,n:terms.reduce((n,w)=>n+(title.includes(w)?3:body.includes(w)?1:0),0)};
  }).sort((a,b)=>b.n-a.n);
  let best=scored[0];
  if(!project && terms.length===1 && best?.n<3)return none;
  if(!project && (!best?.n||best.n<Math.min(terms.length,2)))return none;
  if(!project && best.r.id.endsWith('-stack'))return find(best.r.project);
  if(project && !best.n && terms.length>2)return none;
  let record=project&&!best.n?find(project):best.r;
  return {...record,generate:!!record.project&&!record.id.endsWith('-stack')};
}

const api='https://prash-24-ask-prashanth.hf.space/gradio_api/call/ask';
export async function generate(question,hit,rows,signal){
  const req=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({data:[question,hit.project,hit.id]}),signal});
  if(!req.ok)throw Error('Space busy');
  const {event_id}=await req.json();
  if(!/^[a-z0-9-]+$/i.test(event_id))throw Error('No event');
  const stream=await fetch(api+'/'+event_id,{signal});
  const event=(await stream.text()).split(/\r?\n\r?\n/).find(e=>e.includes('event: complete'));
  const payload=JSON.parse(event.split('data: ')[1]);
  const {answer,ids}=JSON.parse(payload[0]);
  // A model response must exactly match a current passage in the selected project.
  const verified=rows.find(r=>r.id===ids[0] && r.project===hit.project && r.text===answer);
  if(!verified)return null;
  if(verified.id===verified.project && hit.id!==hit.project)return null;
  return {...verified,generated:true};
}

// Formatting is local. Keep the model's exact source-text check independent of layout.
export function presentation(record,question=''){
  const q=normalize(question);
  if(record.display){
    const d=record.display;
    if(record.id==='education'&&!/all|history|background|education details/.test(q)){
      const tests=[/b tech|btech|ngit|undergrad|graduation/,/diploma|citd/,/secondary|school|ssc|10th|tenth/];
      const selected=d.items.filter((_,i)=>tests[i]?.test(q));
      if(selected.length)return {...d,items:selected};
      if(/cgpa|gpa/.test(q)&&!/grades|scores|marks/.test(q))return {...d,items:d.items.slice(0,1)};
    }
    return d;
  }
  if(['tools','compare'].includes(record.id)){
    return {heading:record.id==='compare'?'Project comparison':'Matching projects',items:record.text.split('\n\n').map(line=>{
      const [label,...body]=line.split(' — ');
      return {label,body:body.join(' — ')};
    })};
  }
  const explicit=/bullet|point wise|points|list format|one by one|step by step/.test(q);
  if(record.id==='unknown'||(!explicit&&!record.project&&!['backend','fit'].includes(record.id)))return null;
  const sentences=globalThis.Intl?.Segmenter
    ?Array.from(new Intl.Segmenter('en',{granularity:'sentence'}).segment(record.text),x=>x.segment.trim()).filter(Boolean)
    :record.text.split(/(?<=[.!?])\s+(?=[A-Z])/);
  if(sentences.length<2||(!explicit&&record.project&&record.text.length<270))return null;
  return {heading:record.title,mode:'bullets',items:sentences.map(body=>({body}))};
}

export function start(drawer,rows){
  const log=drawer.querySelector('#aiMessages'),form=drawer.querySelector('form'),input=form.querySelector('input'),prompts=drawer.querySelector('.quick-prompts');
  const cache=new Map();
  let previous=location.pathname.slice(1),pending;
  function el(tag,cls,value){
    const node=document.createElement(tag);
    node.className=cls;
    if(value)node.textContent=value;
    return node;
  }
  function suggest(project){
    const p=rows.find(r=>r.id===project&&r.project);
    const choices=p?[[p.title.split(' · ')[0],'Explain '+p.title.split(' · ')[0]],['Tech stack','What is its tech stack?'],['Example','Show me an example'],['All projects','List all projects']]:
    [['Projects','What has Prashanth built?'],['Experience','Where has he interned?'],['Skills','What are his skills?'],['Contact','How can I reach him?']];
    prompts.replaceChildren();
    for(const [label,q] of choices){
      const b=el('button','',label);b.type='button';b.onclick=()=>ask(q);prompts.append(b);
    }
  }
  function show(node,record,source,query){
    const layout=presentation(record,query);
    node.replaceChildren(el('small','guide-origin',source));
    if(!layout)node.append(el('div','guide-copy',record.text));
    else {
      const list=el('ul','guide-list guide-'+(layout.mode||'list-items'));
      node.append(el('strong','guide-heading',layout.heading),list);
      for(const item of layout.items){
        const li=el('li','guide-item');
        if(item.label){
          const linked=/^\/[a-z0-9-]+$/.test(item.href||'');
          const label=el(linked?'a':'strong','guide-label',item.label);
          if(linked)label.href=item.href;
          li.append(label);
        }
        if(item.body)li.append(el('div','guide-detail',item.body));
        if(item.meta||item.score){
          const info=el('div','guide-info');
          if(item.meta)info.append(el('span','',item.meta));
          if(item.score)info.append(el('strong','',item.score));
          li.append(info);
        }
        if(item.tasks?.length){
          const tasks=el('ul','guide-tasks');
          item.tasks.forEach(t=>tasks.append(el('li','',t)));
          li.append(tasks);
        }
        list.append(li);
      }
    }
    const links=el('div','guide-links');
    for(const [name,href] of Object.entries(record.links)){
      if(layout?.items.some(item=>item.href===href))continue;
      if(!/^(\/(?!\/)|https:\/\/|mailto:)/.test(href))continue;
      const a=el('a','',name+(href.startsWith('https:')?' ↗':''));
      a.href=href;
      if(href.startsWith('https:')||href.endsWith('.pdf')){a.target='_blank';a.rel='noopener noreferrer'}
      if(name==='Résumé')a.download='Prashanth_Polisetty_Resume.pdf';
      links.append(a);
    }
    if(links.childElementCount)node.append(links);
  }
  function reset(){
    pending?.abort();pending=null;cache.clear();previous=location.pathname.slice(1);
    log.replaceChildren();
    const current=rows.find(r=>r.id===previous&&r.project);
    const intro=el('div','guide-welcome');
    intro.append(el('small','',current?'CURRENT PROJECT':'QUICK START'),el('h3','','What would you like to know?'),el('p','','Explore Prashanth’s work, the decisions behind it and the skills he brings to a team.'));
    const starters=[current?'How does this project work?':'Why consider Prashanth for a GenAI role?',current?'What are its limitations?':'Which projects show backend skills?','Tell me about his education'];
    starters.forEach(q=>{const b=el('button','',q);b.append(el('span','','↗'));b.onclick=()=>ask(q);intro.append(b)});
    log.append(intro);suggest(previous);input.value='';form.removeAttribute('aria-busy');
  }
  async function ask(q){
    q=q.trim().slice(0,400);if(!q)return;
    pending?.abort();const ctrl=new AbortController();pending=ctrl;
    log.querySelector('.guide-welcome')?.remove();
    log.querySelector('.guide-thinking')?.remove();
    const question=el('div','chat-message user',q),node=el('div','chat-message assistant guide-thinking','Searching the portfolio…');
    log.append(question,node);input.value='';form.setAttribute('aria-busy','true');log.scrollTop=log.scrollHeight;
    const hit=search(rows,q,previous),key=(hit.project||previous)+'|'+q.toLowerCase();
    let result=cache.get(key)||hit;
    if(hit.generate&&!cache.has(key)){
      const timer=setTimeout(()=>ctrl.abort(),12000);
      const preview=setTimeout(()=>{if(ctrl===pending){show(node,hit,'Case study · checking sources…',q);log.scrollTop=question.offsetTop-log.offsetTop}},750);
      try{result=await generate(q,hit,rows,ctrl.signal)||hit}catch{result=hit}
      finally{clearTimeout(timer);clearTimeout(preview)}
    }
    if(ctrl!==pending)return;
    pending=null;form.removeAttribute('aria-busy');
    if(result.generated||!hit.generate){
      if(cache.size>=30)cache.delete(cache.keys().next().value);
      cache.set(key,result);
      
    }
    previous=result.project||'';
    node.classList.remove('guide-thinking');
    show(node,result,result.generated?'AI-selected case study excerpt':result.project?'From the case study':'From the portfolio',q);
    suggest(previous);
    log.scrollTop=Math.max(0,question.offsetTop-log.offsetTop-8);
  }
  form.onsubmit=e=>{e.preventDefault();ask(input.value)};
  drawer.querySelector('#guideReset').onclick=reset;
  reset();
}
