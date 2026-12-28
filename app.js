const $=s=>document.querySelector(s), icon=n=>'<i data-lucide="'+n+'"></i>', paint=()=>lucide.createIcons()
const subjects=['Physics','Chemistry','Mathematics'],starts=[0,16,34,51],tabs=['Practice','Bookmarks','Mistakes']
const colors=[['#eae7ff','#644be6'],['#ddf6ef','#078969'],['#ffedda','#d46d20']]
const art=[
[0,60,120].map((r,i)=>`<g transform="rotate(${r} 80 72)"><ellipse cx="80" cy="72" rx="57" ry="21"/><circle cx="137" cy="72" r="5" fill="currentColor"/></g>`).join('')+'<circle cx="80" cy="72" r="10" fill="currentColor"/>',
'<g transform="rotate(15 80 72)"><path d="M63 20h34v7h-5v34l30 44q8 16-12 16H50q-20 0-12-16l30-44V27h-5Z"/><path d="M55 88q12-10 28-4t21 2l15 23q4 9-10 9H51q-15 0-10-10Z" fill="currentColor" fill-opacity=".32"/><path d="M69 36h10m-10 10h6m-6 10h10"/><circle cx="78" cy="70" r="4"/><circle cx="89" cy="98" r="6"/><circle cx="63" cy="104" r="3"/></g><circle cx="64" cy="12" r="5"/><circle cx="45" cy="35" r="3"/>',
'<g transform="rotate(-13 80 72)"><path d="M29 111V23l105 88Z M46 95V60l42 35Z" fill="currentColor" fill-opacity=".14" fill-rule="evenodd"/><path d="M41 111v-8m12 8v-5m12 5v-8m12 8v-5m12 5v-8m12 8v-5"/><circle cx="107" cy="48" r="24"/><path d="M107 48l20-13M107 48h24" stroke-dasharray="4 3"/></g>']
const state=JSON.parse(localStorage.prepdeck||'{"answers":{},"saved":{}}'),{answers,saved}=state,save=()=>localStorage.prepdeck=JSON.stringify(state)
let subject=state.subject||0,tab=0,queue,pos,title,filter=0
const attempted=([id])=>id in answers,match=q=>!tab||(tab===1?saved[q[0]]:attempted(q)&&answers[q[0]]!==q[2])
const bar=(a,b)=>`<span class="track"><i style="width:${100*a/b}%"></i></span>`
function home(t=tab,s=subject){
 tab=t;subject=s;state.subject=s;save()
 $('nav').innerHTML='<div class="brand"><span class="logo">'+icon('layers')+'</span>Prepdeck</div>'+tabs.map((x,i)=>`<button class="${t===i?'on':''}" onclick="home(${i})">${icon(['book-open','bookmark','rotate-ccw'][i])}${x}</button>`).join('')+'<span class="pill flex">'+icon('graduation-cap')+'JEE Main 2027</span>'
 const total=Object.keys(answers).length
 $('main').innerHTML=`<div class="flex between"><h1>${['Chapterwise PYQs',...tabs.slice(1)][t]}</h1><div class="summary flex">${bar(total,1220)}${total} / 1,220 attempted</div></div>
 <p>${['Choose a subject and chapter to start practicing.','Revisit questions you saved for later.','Try incorrect answers again to clear them from this list.'][t]}</p>
 <div class="cards">${subjects.map((x,i)=>{
 const list=chapters.slice(starts[i],starts[i+1]),qs=list.flatMap(c=>c[1]).filter(match)
 return `<button class="card ${i===s?'active':''}" style="--bg:${colors[i][0]};--ink:${colors[i][1]}" onclick="home(tab,${i})"><svg class="art" viewBox="0 0 160 144" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><circle cx="80" cy="72" r="64" fill="currentColor" opacity=".055"/><path d="M15 30h12m-6-6v12m108 63h14m-7-7v14" opacity=".55"/>${art[i]}</svg><div><b>${x}</b><span>${list.filter(c=>c[1].some(match)).length} chapters · ${qs.length} PYQs</span><small>${qs.filter(attempted).length} attempted</small></div></button>`}).join('')}</div>
 <div class="flex between toolbar"><h2>${subjects[s]} chapters</h2><div class="flex"><label>${icon('search')}<input type=search placeholder="Search chapters" oninput="rows()"></label>${t?'':'<select aria-label="Filter chapters" onchange="filter=this.selectedIndex;rows()"><option>All chapters</option><option>Unstarted</option><option>In progress</option><option>Completed</option></select>'}</div></div><div class="panel" id="list"></div><p><small>Top Selective PYQs for JEE Main 2027 · Progress saved in this browser</small></p>`
 filter=0;rows()
}
function rows(){
 let html=''
 chapters.slice(starts[subject],starts[subject+1]).forEach(([name,l],i)=>{
 let q=l.filter(match),n=q.length,a=q.filter(attempted).length
 if(!n||!name.toLowerCase().includes($('input').value.trim().toLowerCase())||![true,!a,a&&a<n,a===n][filter])return
 html+=`<button class="row" onclick="start(${starts[subject]+i})"><span class="num">${String(i+1).padStart(2,'0')}</span>${name}<span class="count muted">${n} PYQs</span><small class="flex">${bar(a,n)}${a}/${n}</small><span class="flex go"><span>${tab?'Review':a===n?'Review':a?'Continue':'Start'}</span>${icon('arrow-right')}</span></button>`
 })
 $('#list').innerHTML=html?'<div class="row head"><span>#</span>Chapter<span class="count">Questions</span><span>Attempted</span></div>'+html:'<div class="box">No matching chapters here. Try another subject or filter.</div>';paint()
}
function start(i){
 title=chapters[i][0];queue=chapters[i][1].filter(match)
 show(tab?0:Math.max(0,queue.findIndex(q=>!attempted(q))))
}
function toggleSaved(){
 let id=queue[pos][0];saved[id]=!saved[id];save();$('#mark').classList.toggle('marked',saved[id]);$('#mark').ariaPressed=String(saved[id])
}
function choose(v){
 $('#val').value=v;document.querySelectorAll('.choices button').forEach((b,i)=>b.classList.toggle('selected',v===i+1));$('#submit').disabled=false
}
function submitAnswer(e){
 e.preventDefault();let id=queue[pos][0];answers[id]=Number($('#val').value);save();show(pos)
}
function show(i,retry=false){
 pos=i
 const q=queue[i],[id,mc,key]=q,done=attempted(q)&&!retry,v=answers[id],ok=v===key,last=i===queue.length-1
 $('main').innerHTML=`<section class="quiz"><button class="plain" onclick="home()">${icon('arrow-left')} ${subjects[subject]} chapters</button><h2>${title}</h2>
 <form class="box panel" onsubmit="submitAnswer(event)"><div class="flex between"><select aria-label="Question" onchange="show(this.selectedIndex)">${queue.map((x,j)=>`<option ${j===i?'selected':''}>Question ${j+1} of ${queue.length} ${attempted(x)?answers[x[0]]===x[2]?'✓':'✗':''}</option>`).join('')}</select><button type=button aria-label="Bookmark" aria-pressed="${!!saved[id]}" id=mark class="${saved[id]?'marked':''}" onclick="toggleSaved()">${icon('bookmark')}</button></div>
 <img src="q/${id}.webp" alt="JEE Main question ${id}"><hr><p>${mc?'Select one option':'Enter your numerical answer'}</p><br>
 <input id=val aria-label="Answer" type="${mc?'hidden':'number'}" required step=any placeholder="Your answer" ${done?'readonly value="'+v+'"':''}>
 ${mc?'<div class="choices">'+[1,2,3,4].map(x=>`<button type=button ${done?'disabled style="opacity:1"':''} class="${done?x===key?'good':x===v?'bad':'':''}" onclick="choose(${x})">(${x})</button>`).join('')+'</div>':''}
 ${done?`<div role=status class="result ${ok?'good':'bad'}">${ok?'Correct!':'Incorrect. You answered '+v+'.'} Correct answer · ${key}</div>`:''}
 <hr><div class="flex between"><button type=button ${!i?'disabled':''} onclick="show(pos-1)">Previous</button><div class="flex">${done?'<button type=button onclick="show(pos,true)">Retry</button>':''}<button type=button class="${done?'primary':'plain'}" onclick="${last?'home()':'show(pos+1)'}">${last?'Finish':done?'Next question':'Skip'}</button>${done?'':'<button class=primary id=submit '+(mc?'disabled':'')+'>Submit</button>'}</div></div></form></section>`
 paint();window.scrollTo(0,0)
}
home()
