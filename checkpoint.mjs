const VERSION = 1;
const DAY_MS = 60000;
const REGIONS = [
 {name:'Aster Reach',x:26,y:35,terrain:'Forest'}, {name:'Vesper Basin',x:45,y:61,terrain:'River'}, {name:'Meridian',x:67,y:29,terrain:'Highlands'}, {name:'Solace Coast',x:76,y:64,terrain:'Coast'}, {name:'Eidolon Vale',x:38,y:22,terrain:'Grassland'}
];
const NAMES=['Iona','Vey','Soren','Nyra','Eli','Kael','Mira','Tarin','Asha','Orin','Luma','Nox','Rhea','Vale','Sia','Eren','Koa','Lyra','Tess','Oren'];
const TECH=[{name:'Irrigation',threshold:22},{name:'Written language',threshold:47},{name:'Renewable energy',threshold:78},{name:'Computing',threshold:115},{name:'World modeling',threshold:155}];
const WORDS=['ora','vel','nai','su','esh','lum','ka','thi','ae','ren','noa','vi'];
function random(w){let x=w.seed|0;x^=x<<13;x^=x>>>17;x^=x<<5;w.seed=x>>>0;return w.seed/4294967296;}
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
function pick(w,a){return a[Math.floor(random(w)*a.length)];}
function add(w,kind,text,region=null){w.events.unshift({id:++w.seq,day:w.day,kind,text,region});w.events=w.events.slice(0,240);}
function createWorld(seed=174921,now=Date.now()){
 const w={version:VERSION,seed:(seed>>>0)||1,day:0,seq:0,createdAt:now,lastTick:now,agents:[],settlements:REGIONS.map((r,i)=>({...r,id:i,food:15,knowledge:0,materials:4,energy:0,tech:[],lexicon:[],council:false,archive:[],trade:0})),events:[],nested:null,history:[],tradeTotal:0};
 NAMES.forEach((name,i)=>{let region=i%5;w.agents.push({id:i,name,region,role:'Explorer',energy:65+Math.round(random(w)*30),curiosity:Math.round(random(w)*100),sociability:Math.round(random(w)*100),skill:Math.round(random(w)*100),memory:[],bonds:{},actions:0,last:'Arrived in '+REGIONS[region].name});});
 add(w,'origin','Twenty inhabitants arrived. No history exists before this moment.'); record(w);return w;
}
function record(w){w.history.push({day:w.day,knowledge:Math.round(w.settlements.reduce((n,s)=>n+s.knowledge,0)),food:Math.round(w.settlements.reduce((n,s)=>n+s.food,0)),trade:w.tradeTotal});w.history=w.history.slice(-120);}
function remember(a,text,day){a.last=text;a.memory.unshift({day,text});a.memory=a.memory.slice(0,12);a.actions++;}
function step(w){
 w.day++;
 for(const s of w.settlements){s.food=Math.max(0,s.food-1);s.energy=clamp(s.energy+(s.tech.includes('Renewable energy')?3:0),0,150);}
 const agents=[...w.agents];for(let i=agents.length-1;i>0;i--){let j=Math.floor(random(w)*(i+1));[agents[i],agents[j]]=[agents[j],agents[i]];}
 for(const a of agents){const s=w.settlements[a.region];const peers=w.agents.filter(b=>b.region===a.region&&b.id!==a.id);let action;
  if(a.energy<28){action='rest';}else if(s.food<7){action='forage';}else{const scores={forage:28+Math.max(0,18-s.food)*4,study:25+a.curiosity*.65,build:20+a.skill*.55,connect:16+a.sociability*.6,explore:15+a.curiosity*.3,trade:s.council?35:10};action=Object.entries(scores).map(([k,v])=>[k,v+random(w)*65]).sort((x,y)=>y[1]-x[1])[0][0];}
  let msg='';
  if(action==='rest'){a.energy=clamp(a.energy+36,0,100);a.role='Resting';msg='Rested and recovered energy';}
  else if(action==='forage'){s.food+=2+Math.floor(random(w)*4)+(s.tech.includes('Irrigation')?2:0);a.energy-=8;a.role='Gatherer';msg='Gathered food for '+s.name;}
  else if(action==='study'){s.knowledge+=1+a.curiosity/100;a.energy-=10;a.role='Scholar';msg='Investigated patterns in the world';}
  else if(action==='build'){s.materials+=1+Math.floor(random(w)*3);s.knowledge+=.3;a.energy-=9;a.role='Builder';msg='Improved local infrastructure';}
  else if(action==='connect'&&peers.length){let b=pick(w,peers);a.bonds[b.id]=clamp((a.bonds[b.id]||0)+1,0,100);b.bonds[a.id]=clamp((b.bonds[a.id]||0)+1,0,100);a.energy-=5;a.role='Diplomat';msg='Shared ideas with '+b.name;if(a.bonds[b.id]===5)add(w,'society',a.name+' and '+b.name+' formed a lasting alliance.',s.id);}
  else if(action==='trade'&&s.food>=12){let options=w.settlements.filter(t=>t.id!==s.id&&t.food<s.food-3);if(options.length){let t=pick(w,options);s.food-=3;t.food+=3;s.materials+=1;s.trade++;w.tradeTotal++;a.role='Trader';a.energy-=6;msg='Traded food with '+t.name;if(w.tradeTotal%8===1)add(w,'trade',s.name+' opened a trade exchange with '+t.name+'.',s.id);}else{msg='Surveyed trade demand';a.energy-=3;}}
  else{a.energy-=7;a.role='Explorer';s.knowledge+=.5;msg='Mapped the terrain near '+s.name;if(random(w)<.055){const t=pick(w,w.settlements.filter(x=>x.id!==s.id));a.region=t.id;msg='Migrated from '+s.name+' to '+t.name;add(w,'migration',a.name+' migrated to '+t.name+'.',t.id);}}
  if(s.food>0&&a.energy<80){s.food=Math.max(0,s.food-.35);a.energy+=4;} a.energy=clamp(a.energy,0,100);remember(a,msg,w.day);
 }
 for(const s of w.settlements){
  for(const t of TECH){if(s.knowledge>=t.threshold&&!s.tech.includes(t.name)){s.tech.push(t.name);add(w,'discovery',s.name+' discovered '+t.name+'.',s.id);}}
  if(!s.council&&s.knowledge>=14){s.council=true;add(w,'society',s.name+' formed a council to coordinate shared resources.',s.id);}
  if(s.tech.includes('Written language')&&s.lexicon.length<12&&random(w)<.25){const word=pick(w,WORDS)+pick(w,WORDS);const meanings=['water','sky','home','memory','friend','light','time','seed','river','dream','world','truth'];if(!s.lexicon.some(x=>x.word===word)){const entry={word,meaning:meanings[s.lexicon.length]};s.lexicon.push(entry);add(w,'culture',s.name+' coined “'+word+'” — '+entry.meaning+'.',s.id);}}
  if(s.tech.includes('Written language')&&w.day%10===0){s.archive.unshift({day:w.day,title:'The '+s.name+' Chronicle',text:'Our stores hold '+Math.floor(s.food)+' food. '+w.agents.filter(a=>a.region===s.id).length+' inhabitants call this place home. We have discovered '+s.tech.join(', ')+'.'});s.archive=s.archive.slice(0,8);}
  if(!w.nested&&s.tech.includes('World modeling')){w.nested={founder:s.name,born:w.day,day:0,population:6,knowledge:0,events:[{day:0,text:'A miniature model world began with six simulated entities.'}]};add(w,'anomaly',s.name+' created a miniature simulation inside NULLVERSE.',s.id);}
 }
 if(w.nested){const n=w.nested;n.day+=3;n.knowledge+=Math.floor(random(w)*3)+1;if(n.day%15===0&&n.population<100){n.population+=1+Math.floor(random(w)*3);n.events.unshift({day:n.day,text:'The inner model grew to '+n.population+' entities.'});}if(n.knowledge>=50&&!n.questioned){n.questioned=true;n.events.unshift({day:n.day,text:'The inner model generated a hypothesis: its rules may have an external origin.'});add(w,'anomaly','The nested simulation generated a hypothesis about an external world.');}n.events=n.events.slice(0,12);}
 if(w.day%5===0)record(w);return w;
}
function advance(w,count=1){for(let i=0;i<Math.min(1440,Math.max(0,Math.floor(count)));i++)step(w);return w;}
function catchUp(w,now=Date.now()){const elapsed=Math.max(0,Math.floor((now-w.lastTick)/DAY_MS));const days=Math.min(elapsed,1440);advance(w,days);if(elapsed>1440){add(w,'system','Offline catch-up capped at 1,440 days.');}if(elapsed)w.lastTick+=elapsed*DAY_MS;return days;}
function mindsTo(w){
 const rand=(d,i,s)=>{let n=(Math.imul(d+1,0x9e3779b1)^Math.imul(i+17,0x85ebca6b)^Math.imul(s+11,0xc2b2ae35))>>>0;n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return ((n^(n>>>16))>>>0)/4294967296};
 const cap=x=>Math.max(0,Math.min(100,x)),topics=['Exploration','Cooperation','Continuity'];
 if(!w.minds||w.minds.version!==1||w.minds.day>w.day)w.minds={version:1,day:0,agents:w.agents.map(a=>({id:a.id,beliefs:[0,1,2].map(t=>Math.round(20+60*rand(0,a.id,t))),memory:[],conversations:0})),dialogues:[],total:0};
 const m=w.minds,n=m.agents.length;
 for(let d=m.day+1;d<=w.day;d++){
  for(let k=0;k<3;k++){
   const ai=Math.floor(rand(d,k,4)*n),bi=(ai+1+Math.floor(rand(d,k,5)*(n-1)))%n,t=Math.floor(rand(d,k,6)*3),a=m.agents[ai],b=m.agents[bi],before=a.beliefs[t],delta=b.beliefs[t]-before,open=rand(d,k,7)<.8,shift=open?Math.round(delta*.14):0,otherShift=Math.round(-delta*.07);
   a.beliefs[t]=cap(before+shift);b.beliefs[t]=cap(b.beliefs[t]+otherShift);
   const first=before>=50?['We should explore the unknown.','Shared effort can improve our world.','We should preserve what we have learned.'][t]:['We should study familiar places first.','Independent choices matter too.','We should be willing to revise old ideas.'][t];
   const reply=Math.abs(delta)<=18?'We share some of the same priorities.':open?'I see it differently, but your view is worth considering.':'I still prefer my own approach.';
   m.dialogues.unshift({day:d,from:a.id,to:b.id,topic:topics[t],first,reply,shift});m.dialogues=m.dialogues.slice(0,36);
   for(const [x,y,z] of [[a,b,shift],[b,a,otherShift]]){x.memory.unshift({day:d,peer:y.id,topic:topics[t],shift:z});x.memory=x.memory.slice(0,8);x.conversations++}
   m.total++;
  }m.day=d;
 }return m;
}

function evolutionTo(w){
 const rand=(d,i,s)=>{let x=(Math.imul(d+731,0x9e3779b1)^Math.imul(i+97,0x85ebca6b)^Math.imul(s+13,0xc2b2ae35))>>>0;x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);return ((x^(x>>>16))>>>0)/4294967296;};
 const cap=(x,a,b)=>Math.min(b,Math.max(a,x)),names=['Ari','Lio','Neri','Sol','Eos','Tavi','Mera','Iri','Vela','Oria','Kiro','Nia'];
 const jobs=['Grower','Researcher','Builder','Archivist','Trader'];
 if(!w.evolution||w.evolution.version!==1||w.evolution.day>w.day){
  w.evolution={version:1,day:0,nextId:20,births:0,retired:0,people:[],regions:REGIONS.map((s,i)=>({id:i,food:30,knowledge:0,goods:10,customs:[],exchanges:0})),news:[],worlds:[],history:[]};
 }
 const e=w.evolution;
 const publish=(d,r,title,body,kind)=>{e.news.unshift({day:d,region:r,title,body,kind});e.news=e.news.slice(0,96);};
 function spawn(d,r){
  let available=e.people.filter(p=>p.region===r&&p.age>=16);
  let parent=available.length?available[Math.floor(rand(d,e.nextId,2)*available.length)]:null;
  let founder=(r+5*Math.floor(rand(d,e.nextId,3)*4))%20,id=e.nextId++;
  const traits=parent?parent.traits.slice():[0,1,2].map(k=>Math.round(25+50*rand(0,founder,k)));
  const p={id,name:names[id%names.length]+'-'+id,region:r,parent:parent?parent.id:founder,lineage:parent?parent.lineage:founder,generation:parent?parent.generation+1:1,born:d,age:0,traits:traits.map((v,k)=>Math.round(cap(v+(rand(d,id,k+4)-.5)*18,0,100))),role:'Learner',actions:0,contribution:0,last:'Joined the settlement',memory:[]};
  e.people.push(p);e.births++;
  publish(d,r,'A new generation',' '+p.name+' joins generation '+p.generation+' of the '+NAMES[p.lineage]+' lineage.','Population');
 }
 for(let d=e.day+1;d<=w.day;d++){
  for(const r of e.regions)r.food=cap(r.food+1,0,1000000);
  for(const p of e.people){
   p.age=d-p.born;const r=e.regions[p.region];if(p.age<12)continue;
   const priorities=[30+Math.max(0,16-r.food)*6,25+p.traits[0]*.7,24+p.traits[2]*.6,20+p.traits[1]*.5,20+p.traits[1]*.55];
   let choice=0,best=-Infinity;for(let k=0;k<5;k++){const q=priorities[k]+rand(d,p.id,k+20)*55;if(q>best){choice=k;best=q;}}
   p.role=jobs[choice];p.actions++;r.food=cap(r.food-.7,0,1000000);
   if(choice===0){r.food=cap(r.food+3,0,1000000);p.last='Grew food';}
   if(choice===1){r.knowledge+=1+p.traits[0]/100;p.last='Studied a natural pattern';}
   if(choice===2){r.goods=cap(r.goods+2,0,1000000);p.last='Built a shared resource';}
   if(choice===3){r.knowledge+=.4;p.last='Recorded local history';}
   if(choice===4){let target=e.regions[(p.region+1+Math.floor(rand(d,p.id,36)*4))%5];if(r.goods>2){r.goods-=1;target.goods+=1;target.food=Math.max(0,target.food-.5);r.food+=.5;r.exchanges++;p.last='Exchanged goods with '+REGIONS[target.id].name;}else p.last='Reviewed local exchange needs';}
   p.contribution+=1;
   if(d%5===0){p.memory.unshift({day:d,text:p.last});p.memory=p.memory.slice(0,6);}
   if(d%17===0&&p.age>25&&rand(d,p.id,40)<.035){p.region=(p.region+1+Math.floor(rand(d,p.id,41)*4))%5;p.last='Moved to '+REGIONS[p.region].name;publish(d,p.region,'A new resident',p.name+' relocated to '+REGIONS[p.region].name+'.','Society');}
  }
  let departing=e.people.filter(p=>p.age>=120+Math.floor(rand(0,p.id,51)*80));e.retired+=departing.length;
  if(departing.length){e.people=e.people.filter(p=>!departing.includes(p));for(const p of departing)publish(d,p.region,'A generation retires',p.name+' completed a lifetime of '+p.actions+' recorded contributions.','Population');}
  if(d%6===0&&e.people.length<100){const r=Math.floor(rand(d,2,60)*5);spawn(d,r);}
  for(const r of e.regions){
   if(d%21===r.id&&d>=21&&r.customs.length<8){const pool=['A shared harvest day','An archive reading circle','An annual sky observation','A local craft exchange','A public learning gathering','A community garden','A storytelling festival','A tradition of welcoming newcomers'];const label=pool[(r.id+r.customs.length*3)%pool.length];r.customs.push({day:d,label});publish(d,r.id,'Culture evolves',REGIONS[r.id].name+' adopted '+label.toLowerCase()+'.','Culture');}
   if(d%12===r.id&&d>12){const residents=e.people.filter(p=>p.region===r.id);publish(d,r.id,REGIONS[r.id].name+' Gazette',residents.length+' descendants now live here; local research holds '+Math.floor(r.knowledge)+' knowledge units.','News');}
  }
  if(d%12===0){e.history.push({day:d,population:20+e.people.length,births:e.births,knowledge:Math.round(e.regions.reduce((n,r)=>n+r.knowledge,0))});e.history=e.history.slice(-120);}
  e.day=d;
 }
 // The original nested-world milestone is retained; each layer has its own bounded state.
 if(w.nested){
  const elapsed=Math.max(0,w.day-w.nested.born),target=elapsed*3;
  if(!e.worlds.length)e.worlds.push({id:'001.1',parent:'001',depth:1,created:0,day:0,population:6,food:20,knowledge:0,events:[],child:false});
  for(let i=0;i<e.worlds.length;i++){
   const n=e.worlds[i],maxDay=Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,Math.floor(target*Math.pow(3,i))-n.created));
   while(n.day<maxDay){n.day++;const d=n.day;n.food=cap(n.food+Math.floor(rand(d,i,71)*8)-Math.ceil(n.population/12),0,1000000);n.knowledge+=1+Math.floor(rand(d,i,72)*3);if(d%9===0&&n.food>8&&n.population<96)n.population++;if(d%31===0&&n.population>6&&n.food<3)n.population--;if(d%25===0){n.events.unshift({day:d,text:'Population '+n.population+' · knowledge '+n.knowledge});n.events=n.events.slice(0,12);}if(!n.child&&n.depth<3&&n.knowledge>=160){n.child=true;e.worlds.push({id:n.id+'.1',parent:n.id,depth:n.depth+1,created:d*3,day:0,population:6,food:20,knowledge:0,events:[],child:false});n.events.unshift({day:d,text:'A new model world has been created.'});}}
  }
 }
 return e;
}

import fs from 'node:fs';
const genesis=Date.parse('2026-12-10T23:33:00Z');
const a=createWorld(174921,genesis),b=createWorld(174921,genesis);advance(a,100);mindsTo(a);advance(b,37);mindsTo(b);advance(b,63);mindsTo(b);if(JSON.stringify(a.minds)!==JSON.stringify(b.minds)||a.minds.total!==300||a.minds.agents.some(x=>x.beliefs.some(y=>y<0||y>100)))throw Error('Cognition invariant failed');
let w=createWorld(174921,genesis);
if(fs.existsSync('world.json')){const prev=JSON.parse(fs.readFileSync('world.json','utf8'));if(prev.version!==VERSION||prev.createdAt!==genesis)throw Error('Invalid checkpoint');w=prev;}
const target=Math.max(0,Math.floor((Date.now()-genesis)/DAY_MS));while(w.day<target)advance(w,Math.min(1440,target-w.day));mindsTo(w);evolutionTo(w);w.lastTick=genesis+w.day*DAY_MS;fs.writeFileSync('world.json',JSON.stringify(w));console.log('Checkpoint day',w.day,'conversations',w.minds.total);
