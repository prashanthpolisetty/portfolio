// Build public passages from the same files that render the portfolio.
const fs = require('node:fs');
global.window = {};
require('./project-details.js');
const projects = window.PORTFOLIO_PROJECTS;
const html = fs.readFileSync('index.html','utf8');
const clean = s => s.replace(/<a\b[^>]*>.*?<\/a>/gs,'').replace(/<[^>]+>/g,' ').replaceAll('&amp;','&').replace(/\s+/g,' ').trim();
// Match a class token even when layout classes are added or reordered.
function sectionFor(cls) {
  const tags = html.matchAll(/<[a-z][\w-]*\b[^>]*?\sclass\s*=\s*(["'])(.*?)\1[^>]*>/gi);
  for (const match of tags) {
    if (match[2].split(/\s+/).includes(cls)) {
      return html.slice(match.index + match[0].length).split('</section>')[0];
    }
  }
  throw new Error('Missing portfolio section: .' + cls);
}
const group = cls => [...sectionFor(cls).matchAll(/<article\b[^>]*>(.*?)<\/article>/gs)].map(m=>clean(m[1]));
const records=[];
function add(id,title,keywords,text,links,project='') {
  records.push({id,title,keywords,text,links,project});
}
const resume=html.match(/class="nav-cv" href="([^"]+)"/)[1];
const experienceProof=html.match(/class="inline-link" href="([^"]+)"[^>]*>View experience letter/)[1];
const mail=html.match(/mailto:([^"]+)/)[1];
const education=group('education-list').slice(0,3),experience=group('timeline'),skills=group('skills-grid').map(x=>x.slice(3));
const contact={Email:'mailto:'+mail,LinkedIn:html.match(/href="(https:\/\/linkedin.com\/in\/[^"]+)/)[1],GitHub:html.match(/href="(https:\/\/github.com\/[^"/]+)"/)[1],LeetCode:html.match(/href="(https:\/\/leetcode.com\/u\/[^"]+)/)[1]};
const profile={About:'/#about','Résumé':resume};
add('intro','About Prashanth','introduction overview profile who background about yourself location Hyderabad','Polisetty Prashanth is a final-year Computer Science student specialising in AI and ML at Neil Gogte Institute of Technology in Hyderabad. He builds Python applications for document search, AI answer verification and workflow automation. He graduates in 2027.',profile);
add('education','Education','degree graduation college grades cgpa diploma marks school academic qualification percentage university',education.join('. '),{Education:'/#education'});
add('experience','Experience','internships work history jobs training responsibilities companies',experience.join('\n\n'),{Experience:'/#experience','Résumé':resume,'Experience letter':experienceProof});
experience.forEach((t,i)=>add('role'+i,'Work experience','internship employer responsibilities',t,{Experience:'/#experience'}));
add('skills','Skills','tech stack skills languages tools frameworks programming technical strengths',skills.join('\n'),{Skills:'/#skills','Résumé':resume});
add('certs','Credentials','certificates certifications courses achievements credentials simulation',group('certifications').join('\n'),{Credentials:'/#education'});
add('contact','Contact','contact reach email github linkedin leetcode profiles hire','Email Prashanth at '+mail+'. His professional and coding profiles are linked below.',contact);
add('resume','Résumé','cv resume download','Open or download Prashanth’s résumé for his experience, project work and technical skills.',{'Résumé':resume});
add('available','Career interests','career openings availability roles opportunities hiring available','Prashanth is based in Hyderabad and open to internships and full-time roles in AI engineering, generative AI and software development. Please confirm start dates and work arrangements with him directly.',{Contact:'/#contact',Email:contact.Email});
add('fit','GenAI experience','fit hire strengths genai generative ai engineer suitable candidate why recommend','Prashanth has built a document chatbot that checks citations and a verifier that compares AI answers with web evidence. His internships include AI product research at VRITTIFY AI and Python regression pipelines at Unified Mentor.',{Experience:'/#experience','RAG chatbot':'/document-rag-chatbot',Verifier:'/hybrid-llm-hallucination-detection-mitigation'});
add('backend','Backend work','backend api server engineering fastapi','PayPilot checks stock, prices and approval before checkout. Meeting Minutes uses FastAPI background tasks and MongoDB to track transcription and delivery. Resumate separates Python scoring from optional AI coaching.',{PayPilot:'/paypilot-ai','Meeting Minutes':'/meeting-minutes-generator',Resumate:'/ai-resume-analyzer'});
const aliases={'paypilot-ai':'paypilot payments razorpay shopping agent commerce cart checkout merchant','document-rag-chatbot':'rag document chatbot retrieval augmented generation documents citations pdf chromadb','hybrid-llm-hallucination-detection-mitigation':'verifier verification hallucination major final year consistency mitigation hallucinations','ai-resume-analyzer':'resumate resume analyzer ats scoring job description','meeting-minutes-generator':'meeting minutes audio transcription whisper meeting summarizer','binance-trading-bot':'trading bot exchange futures binance testnet cli'};
const names=['PayPilot','Document RAG','LLM Verifier','Resumate','Meeting Minutes','Binance Testnet'];
const catalog={};
for(const p of projects) {
 const key=p.slug,name=names[Object.keys(aliases).indexOf(key)]||p.title;
 const links={[name]:'/'+key,...(p.liveUrl?{'Live demo':p.liveUrl}:{}),GitHub:p.repoUrl};
 catalog[name]='/'+key;
 const record=(suffix,heading,tags,t)=>add(key+suffix,name+' · '+heading,tags,t,links,key);
 record('','Overview',aliases[key]||p.title,p.summary);
 record('-stack','Technology','stack tools technologies built with frameworks',p.technologies.join(', '));
 p.sections.forEach((s,i)=>record('-'+i,s.heading,s.heading,s.paragraphs.join(' ')));
 record('-example','Worked example','example walkthrough',p.example.join(' '));
}
add('projects','Projects','portfolio projects list developed built all','Explore the six projects below. The verifier checks factual claims, the RAG chatbot searches files and PayPilot handles approval for test purchases. The other three cover résumé scoring, meeting summaries and testnet orders.',catalog);
if(!records.every(r=>r.text && r.title && r.keywords) || !projects.length) throw Error('Missing portfolio data');
// Keep source fields separate for the chat renderer. The retrieval text stays intact.
const row = id => records.find(r=>r.id===id);
function articles(cls) {
  const section=sectionFor(cls);
  return [...section.matchAll(/<article\b[^>]*>(.*?)<\/article>/gs)].map(([,markup])=>{
    const fields=tag=>[...markup.matchAll(new RegExp("<"+tag+"(?: [^>]*)?>(.*?)</"+tag+">","gs"))].map(m=>clean(m[1]));
    return {title:fields('h3')[0],date:fields('time')[0],score:fields('strong')[0],notes:fields('p'),tasks:fields('li'),kind:fields('span')[0]};
  });
}
function format(id,heading,items,mode='list-items'){
  if(!items.length||items.some(i=>!i.label))throw Error('Missing fields for '+id);
  row(id).display={heading,items,mode};
}
format('education','Education',articles('education-list').filter(a=>a.score).map(a=>({
  label:a.title,body:a.notes[0],meta:a.date,score:a.score
})));
const roles=articles('timeline').map(a=>({
  label:a.title,meta:a.date,body:a.notes[0],tasks:[...a.tasks,...a.notes.slice(1)]
}));
format('experience','Experience',roles);
roles.forEach((r,i)=>format('role'+i,'Experience',[r]));
format('skills','Technical skills',articles('skills-grid').map(a=>({label:a.title,body:a.notes[0]})));
format('certs','Certifications & credentials',articles('certifications').map(a=>({
  label:a.title,body:[a.kind,...a.notes].join(' · ')
})));
format('projects','Projects',projects.map(p=>{
  const card=html.split('data-project-slug="'+p.slug+'"')[1]?.split('</article>')[0].split('class="project-content"')[1];
  return {label:names[Object.keys(aliases).indexOf(p.slug)]||p.title,href:'/'+p.slug,body:card?clean(card.match(/<p>(.*?)<\/p>/s)[1]):p.summary};
}));
for(const p of projects){
  const e=p.example;
  format(p.slug+'-stack',row(p.slug).title.split(' · ')[0]+' tech stack',p.technologies.map(label=>({label})),'tags');
  format(p.slug+'-example',e[0],[{label:e[1]+' · '+e[2],body:e[3]},{label:e[4]+' · '+e[5],body:e[6]},{label:'Takeaway',body:e[7]}]);
}

fs.writeFileSync('guide.json', JSON.stringify(records));
