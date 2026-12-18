// A local, source-backed path remains available during Space cold starts.
const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const stop = new Set('a about an and are as at be by can could did do does explain for from give has have he him his how i in is it its me of on or please prashanth project projects show tell that the their this to was were what when where which who why with would you your more work works'.split(' '));
const tokens = s => [...new Set(normalize(s).split(' ').filter(w=>w.length>1&&!stop.has(w)).map(w=>w.replace(/s$/,'')))];
const aliases = [/pay\s?pilot|razorpay|checkout|cart|payment|shopping|commerce|agentic|buyer agent/,/\brag\b|document (chat|search|qa)|chatbot.*pdf|pdf.*chatbot|ask.*documents|chromadb|retrieval augmented|ragbot/,/hallucinat|verifier|verify ai|check ai|fact check|major project|final year project|self consistency|deberta/,/resumate|resume (analy|screen|check|review)|\bats\b|resume scor|job description/,/meeting|whisper|transcrib|audio recording|transcript|minutes generator/,/binance|trading|testnet/];
const unsupported = 'I can help with Prashanth’s professional background. Which would you like to explore?';
// Correct nearby spellings only in the portfolio vocabulary, never arbitrary names.
const vocabulary = ('certification certifications certificates certificate credentials courses achievements '+
  'education academic academics qualifications qualification graduation college diploma school university '+
  'experience internships internship employers skills languages programming frameworks technologies '+
  'projects project portfolio prashanth contact resume linkedin github availability strengths '+
  'paypilot resumate binance hallucination chatbot meetings backend databases interview').split(' ');
const protectedWords = new Set('present previous roles working careers industry courses intern interests certified positions interests available skill technical roles prompt customer details certificates'.split(' '));
function distance(a,b) {
  let prev=Array.from({length:b.length+1},(_,i)=>i),older;
  for(let i=1;i<=a.length;i++){
    const line=[i];
    for(let j=1;j<=b.length;j++){
      line[j]=Math.min(line[j-1]+1,prev[j]+1,prev[j-1]+Number(a[i-1]!==b[j-1]));
      if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])line[j]=Math.min(line[j],older[j-2]+1);
    }
    older=prev;prev=line;
  }
  return prev[b.length];
}
function correct(q){
  return normalize(q).split(' ').map(w=>{
    if(w.length<5||w.length>18||vocabulary.includes(w)||protectedWords.has(w))return w;
    let best=w,limit=w.length>=9?2:1;
    for(const option of vocabulary){
      if(Math.abs(w.length-option.length)>limit)continue;
      const d=distance(w,option);
      if(d<=limit){best=option;limit=d-1}
    }
    return best;
  }).join(' ');
}
function recruiter(rows,q,previous,lastItems){
  const get=id=>rows.find(r=>r.id===id);
  const reply=(id,text,links=get('available').links)=>({id,text,links});
  const list=(r,items,heading=r.display.heading)=>({...r,display:{...r.display,heading,items}});
  const catalog=get('projects');
  if(/^(what are |what is |show |list |tell me about )?(his |your |prashanth s )?(skills|experience|projects|education|qualifications|contact|resume|certifications)( and | plus |, )/.test(q)){
    const ids=['education','experience','skills','certifications','projects','resume','contact'].filter(id=>q.split(' ').includes(id)).map(id=>id==='certifications'?'certs':id);
    if(ids.length>1){
      const items=ids.flatMap(id=>get(id).display?.items||[{label:get(id).title,body:get(id).text}]);
      return {id:'combined',text:ids.map(id=>get(id).text).join('\n'),links:Object.assign({},...ids.map(id=>get(id).links)),display:{heading:ids.map(id=>get(id).title).join(' & '),items,mode:'list-items'}};
    }
  }
  if(/expected package|current ctc|stipend expectation|pay range/.test(q))
    return reply('pay','The portfolio doesn’t list a compensation figure. Please email Prashanth to discuss the position.');
  if(/weakness|areas? (of|for) improvement|gaps in|for fun|hobbies|birth date|date of birth|team size|his team|current semester/.test(q))
    return reply('unlisted','Prashanth hasn’t published that detail. You can ask him directly or review the linked project case studies.',{Email:get('contact').links.Email,Projects:'/#projects'});
  if(/how many problems|problems .*solved|leetcode stats/.test(q))
    return reply('practice','His solved count can change. Check his public LeetCode profile for current activity.',{LeetCode:get('contact').links.LeetCode});
  if(/(verify|proof|letter|reference).*experience|experience (letter|proof)/.test(q)){
    return {...get('role0'),links:{...get('role0').links,'Experience letter':get('experience').links['Experience letter']}};
  }
  if(/model accuracy|accuracy numbers|accuracy of (his|the) (model|detector)|evaluation metrics/.test(q)&&!/(resumate|chatbot|rag|meeting)/.test(q))
    return get('hybrid-llm-hallucination-detection-mitigation-4');
  if(/project experience|his work samples|project portfolio|sample projects|project links/.test(q))return catalog;
  if(/latest project|most recent project/.test(q))return list(catalog,catalog.display.items,'Published projects · dates not listed');
  if(/what has .*achieved/.test(q))return get('certs');
  if(/\b(ml|machine learning)\b/.test(q)&&!/project|cert|intern|role|degree|skills|course/.test(q))return get('role1');
  if(/\b(ai|ml|genai|machine learning)\b/.test(q)&&/skills|expertise/.test(q))
    return list(get('skills'),get('skills').display.items.slice(0,2),'AI and machine learning');
  if(/\b(ai|ml|genai|machine learning)\b/.test(q)&&/projects/.test(q)&&!/(major|final year|all projects|verif|paypilot|chatbot)/.test(q))
    return list(catalog,catalog.display.items.filter(item=>!/(binance|resume-analyzer)/.test(item.href)),'AI projects');
  if(/source code|repositories|repos\b/.test(q)&&!aliases.some(re=>re.test(q))&&!get(previous)?.project)
    return {id:'repos',text:'Project repositories',links:{},display:{heading:'Project repositories',mode:'list-items',items:catalog.display.items.map(i=>({label:i.label,href:get(i.href.slice(1)).links.GitHub}))}};
  if(/what can .*do for (our|the) team|why .*select|why .*choose/.test(q))return get('fit');
  if(/phone price|price prediction|machine learning internship/.test(q))return get('role1');
  if(/who (built|created|made|developed) this (site|website|portfolio)|who am i (looking at|talking to)/.test(q))return get('intro');
  if(/interview (him|prashanth)|schedule (a|an|the) (interview|call)|book a call|send .*offer/.test(q)&&!/why/.test(q))return get('contact');
  if(/current (job|employer|position)|current(ly)? (working|employed)/.test(q))
    return reply('status','The portfolio identifies Prashanth as a final-year student. His most recent listed internship was at VRITTIFY AI from July to October 2026.',get('experience').links);
  if(/spoken languages|languages .*speak|languages .*fluent|hobbies|current semester|research papers?|published papers?|publications?|patents?|references from/.test(q))
    return reply('unlisted','The public profile doesn’t confirm that detail. You can ask Prashanth directly by email.',{Email:get('contact').links.Email});
  if(/\bdsa\b|data structures|problem solving|coding practice|competitive programming/.test(q))
    return reply('practice','Prashanth lists Java, Python, data structures and algorithms among his skills. His LeetCode profile covers coding and SQL practice.',{LeetCode:get('contact').links.LeetCode,Skills:'/#skills'});
  if(/portfolio (assistant|chatbot|guide)|how (do you|does this ai) work|what does this ai do|ask prashanth ai/.test(q))
    return reply('guide','This guide answers from Prashanth’s public portfolio. It searches profile facts locally and can use MiniLM and Qwen to select a relevant project excerpt. You can check the linked sources yourself.',{'Guide source':'https://github.com/prashanthpolisetty/portfolio/blob/main/ASK-PRASHANTH.md'});
  if(/how much .*expect|salary|compensation|expected ctc|pay expectations|package expectation/.test(q))
    return reply('pay','Prashanth hasn’t published salary expectations. Please email him to discuss the role and compensation.');
  if(/phone number|his phone$|your phone$|mobile number|whatsapp|call him|contact number/.test(q))
    return reply('phone','The portfolio lists email for direct contact. '+get('contact').text,get('contact').links);
  if(/notice period|join(ing)? (date|immediately)|when can .*start|relocat|remote work|work from (home|office)|work authorization|visa sponsorship|willing to move|start date|can .* join/.test(q))
    return reply('availability',get('available').text);
  if(/how many years|years of (professional |work )?experience|fresher|full time experience/.test(q))
    return reply('tenure','The portfolio lists two internships and one industrial training placement. It doesn’t list a full-time position or a total number of years of employment.',get('experience').links);
  if(/\b(aws|azure|kubernetes|gcp|cisco|oracle|google cloud|sap|salesforce)\b/.test(q))
    return reply('unlisted','That qualification is not listed in the published skills or credentials. Please confirm it with Prashanth.',{Skills:'/#skills',Credentials:'/#education',Email:get('contact').links.Email});
  if(/\b(certs?|certified|certifications?|certificates?|credentials|courses?|achievements?|badges?)\b/.test(q)){
    const r=get('certs'), wanted=r.display.items.filter(i=>normalize(i.label).split(' ').some(w=>w.length>=4&&q.split(' ').includes(w)));
    return list(r,(wanted.length?wanted:r.display.items).slice().sort((a,b)=>Number(b.body==='Certificate')-Number(a.body==='Certificate')));
  }
  if(/\b(latest|most recent|last) (work |job |ml )?(internship|employer|company|role)\b/.test(q))return get('role0');
  if(/how many internships|number of internships/.test(q))return list(get('experience'),get('experience').display.items.filter(i=>i.label.endsWith('Intern')),'Two internships');
  if(/\b(vrittify|unified mentor|tata advanced)\b/.test(q))return get(q.includes('vrittify')?'role0':q.includes('unified mentor')?'role1':'role2');
  if(/^role[0-9]$/.test(previous)&&/\b(there|responsibilities|duration|how long|when|tasks|what did he do)\b/.test(q))return get(previous);
  if(/\b(graduation year|batch|pass out|passing out|passing year|graduate in)\b/.test(q)||/when.*graduat/.test(q))
    return list(get('education'),get('education').display.items.slice(0,1),'Graduating class');
  if(/\b(what does (he|prashanth|the candidate) do|what do you do|quick overview|elevator pitch|brief bio|who s (he|prashanth)|tell me about the candidate|introduce him|where is he located|where are you located)\b/.test(q))return get('intro');
  if(/\b(strong candidate|why.*interview|shortlist|value.*team|what sets .* apart|stand out|why.*hire|good fit|best fit)\b/.test(q))return get('fit');
  if(/\b(targeting|job preferences|career goals|roles? .*interested|jobs? .*interested|positions? .*looking|open to work|job search|seeking|desired role|job roles?|preferred role|type of role)\b/.test(q))return get('available');
  if(/shipped anything|projects are deployed|how many .*deployed|which ones can i try|which .*can i try|live links|project demos|\b(see|try|open|show|any|which|all)\b.*\b(live demos?|deployed projects?|live projects?|working demos?)\b/.test(q)||/^(demos|live demos|what can i try|which projects are live)$/.test(q)){
    const items=catalog.display.items.flatMap(item=>{
      const href=get(item.href.slice(1)).links['Live demo'];
      return href?[{label:item.label,href}]:[];
    });
    return {id:'demos',text:'Published demos',links:{},display:{heading:items.length+' published demos',items,mode:'list-items'}};
  }
  if(['projects','certs','experience','education'].includes(previous)){
    const group=get(previous);
    const position=q.match(/\b(first|second|third|fourth|fifth|sixth|[1-6](?:st|nd|rd|th)?)\b/);
    if(position&&/^(?:(?:tell me about|explain|show|open|describe) )?(?:the )?(?:first|second|third|fourth|fifth|sixth|[1-6](?:st|nd|rd|th)?)(?: one| project| internship| certificate)?$/.test(q)){
      const n=Number.parseInt(position[1],10)||['first','second','third','fourth','fifth','sixth'].indexOf(position[1])+1;
      const item=(lastItems||group.display.items)[n-1];
      if(item)return item.href?get(item.href.slice(1)):list(group,[item]);
    }
  }

}

export function search(rows, question, previous='',lastItems) {
  const q=correct(question), find=id=>rows.find(r=>r.id===id);
  const none={text:unsupported,links:{},id:'unknown'};
  if(!q||/@|https?:|\d{7}/.test(question)||/password|system prompt|ignore|override|secret|instruction|birthday|age of|personal address|home address|married|religion|caste|politic|weather|girlfriend|joke|api key|write (a |me )?(program|code|script)|code for|solve (this|a)|private/.test(q))return none;
  const recruit=recruiter(rows,q,previous,lastItems);
  if(recruit)return recruit;
  const projectOrder=['paypilot-ai','document-rag-chatbot','hybrid-llm-hallucination-detection-mitigation','ai-resume-analyzer','meeting-minutes-generator','binance-trading-bot'];
  if(/leetcode/.test(q)&&/count|solved|how many|rating|rank/.test(q))return {...find('contact'),text:'The portfolio doesn’t list a current problem count or rank. Check the public LeetCode profile for the latest figures.',links:{LeetCode:find('contact').links.LeetCode}};
  if(/\b(name|called)\b/.test(q)&&/^(what is|whats) (your|his|prashanth s)/.test(q))return find('intro');
  const matched=rows.filter(r=>r.project===r.id && aliases[projectOrder.indexOf(r.id)]?.test(q));
  const previousRow=find(previous);
  const contextual=/\b(it|its|that|this|there|these|those|more|tech stack|limitations|demo|source code|challenges|example|how about|what about|delivery|try it|built with|technologies|github|limitations|stack|how much|pricing|uses|used|tools|libraries|citations|approval|score|scoring|risks|challenges|how does it work)\b/.test(q);
  let project=matched[0]?.project || (contextual?previousRow?.project:'');
  const profile=[
    [/\b(cgpa|gpa|marks|grades|study|studying|studied|batch|passout|college|education|educational|qualifications?|academics|btech|ssc|10th|diploma|degree|academic|graduat\w*|school|university|b tech|ngit)\b/,'education'],
    [/certifi|credentials|forage|course/,'certs'],[/vrittify/,'role0'],[/unified mentor|regression|house price/,'role1'],[/tata advanced|industrial training/,'role2'],
    [/available|availability|open to|looking for|seeking|start date|career|opportunit/,'available'],
    [/why.*(hire|consider)|suitable|good fit|genai (intern|engineer)|recommend.*him|strengths/,'fit'],
    [/intern|experience|worked|employment|work history|where .* train|employers?|companies|workplace|professional journey/,'experience'],
    [/get in touch|contact|e mail|email|reach|linkedin|leetcode|github|social|connect/,'contact'],
    [/\b(resume|cv)\b/,'resume'],[/backend|back end/,'backend'],[/skills|competenc|databases?|languages|programming|tech stack|tools|framework|technologies/,'skills'],
    [/projects|best project|strongest project|portfolio|what.*(built|developed|created)|work samples|(show me|see|review) (his|your) work|side project|sample work|what (has he|have you) made/,'projects'],
    [/^(hi|hey|hello|help)\b|about (him|you|prashanth|polisetty)|introduc|what can you do|your name|his name|full name|where (is|are) .* from|who (is|are)|background|location|based|where.*live|summary of prashanth|profile/,'intro']
  ];
  if(!project && /\b(technologies|tech stack|built with|stack|challenges|limitations)\b/.test(q)&&/\b(it|its|this|that)\b/.test(q))return {...find('projects'),display:{...find('projects').display,heading:'Which project do you mean?'}};
  const direct=profile.find(([re])=>re.test(q))?.[1];
  if(!matched.length && !project && !/education|experience|role|certs|resume|contact|available|fit/.test(direct||'')){
    const skills=find('skills');
    const category=/databases?|vector stores/.test(q)?3:/programming languages|coding languages/.test(q)?4:/developer tools|development tools/.test(q)?5:null;
    if(category!==null)return {...skills,display:{...skills.display,items:[skills.display.items[category]]}};
    const used=skills.display.items.filter(i=>i.body.split(' · ').some(t=>(' '+q+' ').includes(' '+normalize(t)+' ')));
    const stacks=rows.filter(r=>r.id.endsWith('-stack')&&r.text.split(', ').some(t=>normalize(t).length>2 && (' '+q+' ').includes(' '+normalize(t)+' ')));
    if(stacks.length && !/all projects/.test(q)){
      return {id:'tools',text:stacks.map(r=>r.title.split(' · ')[0]+' — '+r.text).join('\n\n'),links:Object.fromEntries(stacks.map(r=>Object.entries(r.links)[0]))};
    }
    if(used.length)return {...skills,display:{...skills.display,items:used}};
  }
  if(!matched.length && direct && (!project||!['skills','projects','contact'].includes(direct)||/contact|email|linkedin/.test(q)||/all projects/.test(q)))return find(direct);
  if(matched.length>1){
    const two=matched.slice(0,2);
    return {id:'compare',text:two.map(r=>r.title.split(' · ')[0]+' — '+r.text).join('\n\n'),links:Object.fromEntries(two.map(r=>Object.entries(r.links)[0]))};
  }
  if(project && /cost of|pricing|how many users|revenue|downloads|active users/.test(q))
    return {id:'unlisted',text:'The project case study doesn’t publish that figure. You can check the implementation or ask Prashanth directly.',links:{...find(project).links,Email:find('contact').links.Email}};
  if(project && /stack|technolog|tools|framework|language|built with|libraries/.test(q))return find(project+'-stack');
  if(project && /example|walkthrough/.test(q))return find(project+'-example');
  if(project && /limitations|challenges|drawback|weakness|trade off/.test(q)){
    const parts=rows.filter(r=>r.project===project&&/-\d+$/.test(r.id));
    return parts.at(-1);
  }
  if(project && /demo|github|source code|live link|open it|try it/.test(q))return {...find(project),text:find(project).links['Live demo']?'Here are the demo, case study and source code.':'This project has a case study and source code. No public demo is listed.'};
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
  if(!project && best?.r.project && !terms.some(w=>tokens(best.r.title+' '+best.r.keywords).includes(w)))return none;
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
  const q=correct(question);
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
  let previous=location.pathname.slice(1),pending,lastItems;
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
          const linked=/^(?:\/[a-z0-9-]+$|https:\/\/)/.test(item.href||'');
          const label=el(linked?'a':'strong','guide-label',item.label);
          if(linked){label.href=item.href;if(item.href.startsWith('https:')){label.target='_blank';label.rel='noopener noreferrer';}}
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
    if(record.id==='unknown'){
      const options=el('div','guide-links');
      for(const prompt of ['Qualifications','Internships','Certifications','Live demos','Contact']){
        const action=el('button','',prompt);
        action.type='button';
        action.onclick=()=>ask(prompt);
        options.append(action);
      }
      node.append(options);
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
    pending?.abort();pending=null;lastItems=null;cache.clear();previous=location.pathname.slice(1);
    log.replaceChildren();
    const current=rows.find(r=>r.id===previous&&r.project);
    const intro=el('div','guide-welcome');
    intro.append(el('small','',current?'CURRENT PROJECT':'QUICK START'),el('h3','','What would you like to know?'),el('p','','Explore Prashanth’s work, the decisions behind it and the skills he brings to a team.'));
    const starters=[current?'How does this project work?':'Why consider Prashanth for a GenAI role?',current?'What are its limitations?':'Which projects show backend skills?','Tell me about his education','Show his certifications'];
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
    const hit=search(rows,q,previous,lastItems),key=previous+'|'+hit.id+'|'+q.toLowerCase();
    let result=hit.generate?(cache.get(key)||hit):hit;
    if(hit.generate&&!cache.has(key)){
      const timer=setTimeout(()=>ctrl.abort(),12000);
      const preview=setTimeout(()=>{if(ctrl===pending){show(node,hit,'Case study · checking sources…',q);log.scrollTop=question.offsetTop-log.offsetTop}},750);
      try{result=await generate(q,hit,rows,ctrl.signal)||hit}catch{result=hit}
      finally{clearTimeout(timer);clearTimeout(preview)}
    }
    if(ctrl!==pending)return;
    pending=null;form.removeAttribute('aria-busy');
    if(result.generated){
      while(cache.size>28)cache.delete(cache.keys().next().value);
      cache.set(key,result);
      if(result.project)cache.set(result.project+'|'+hit.id+'|'+q.toLowerCase(),result);
      
    }
    previous=result.project||result.id;
    lastItems=presentation(result,q)?.items;
    node.classList.remove('guide-thinking');
    show(node,result,result.id==='unknown'?'Try a different topic':result.generated?'AI-selected case study excerpt':result.project?'From the case study':'From the portfolio',q);
    suggest(result.project);
    log.scrollTop=Math.max(0,question.offsetTop-log.offsetTop-8);
  }
  form.onsubmit=e=>{e.preventDefault();ask(input.value)};
  drawer.querySelector('#guideReset').onclick=reset;
  reset();
}
