/* Personalization is local to this prototype, independent of search filters. */
const tasteKey='afisha.taste.v2'
const interests=['Кино','Концерты','Театр','Выставки','Стендап','Спорт','Лекции','Фестивали','Детям','Шоу','Квесты','Квизы','Праздники','Образование','Туристам','Экскурсии','Распродажа','Другое']
const mainTypes=['Кино','Концерты','Театр','Спорт','Детям','Стендап']
const priorities=['Любимое','Популярное','Незнакомое']
const priorityIcons=[
 '<path fill="#ff9bcf" d="M20 35C14 31 3 23 3 13C3 3 15 1 20 10C25 1 37 3 37 13C37 23 26 31 20 35Z"/>',
 '<path fill="#ff9952" d="M19 2C29 8 25 15 29 18Q32 15 31 10C44 28 30 38 20 38S-1 27 10 13Q10 19 14 20C12 12 20 10 19 2Z"/><path fill="#ffe38d" d="M20 37Q8 34 21 19Q21 24 26 28Q29 36 20 37Z"/>',
 '<path fill="#c6a9ff" d="M4 23L11 7Q15 3 18 9L18 15H22V9Q25 3 29 7L36 23Z"/><g stroke="#c6a9ff" stroke-width="4" fill="#51406a"><circle cx="11" cy="26" r="8"/><circle cx="29" cy="26" r="8"/></g>'
]
function tasteCorner(x,y){
 if(Math.hypot(x,y)<.13)return -1
 return (y<0?2:0)+(x>0?1:0)
}
const emptyTaste=()=>({x:0,y:0,tags:[]})
function readTaste(){
 try{
  const data=JSON.parse(localStorage.getItem(tasteKey))
  if(data&&Number.isFinite(data.x)&&Number.isFinite(data.y)&&Math.abs(data.x)<=1&&Math.abs(data.y)<=1&&Array.isArray(data.tags)){
   data.tags=data.tags.filter(t=>interests.includes(t)||priorities.includes(t))
   return data
  }
 }catch{}
 return emptyTaste()
}
let taste=readTaste()
// Category, discovery, scale, popular, suggested outing.
const outings=[
 [0,-1,-1,0,'Киноклассика в маленьком зале'],
 [0,1,1,1,'Премьеры авторского кино'],
 [1,-1,1,1,'Большой концерт любимых хитов'],
 [1,1,-1,0,'Джаз в камерном клубе'],
 [2,-1,1,1,'Классика на большой сцене'],
 [2,1,-1,0,'Спектакль в квартире'],
 [3,-1,-1,0,'Экскурсия по любимому музею'],
 [3,1,1,1,'Мультимедийная выставка'],
 [4,-1,1,1,'Стендап известных комиков'],
 [4,1,-1,0,'Открытый микрофон'],
 [5,-1,1,1,'Матч на стадионе'],
 [5,1,-1,0,'Мастер-класс по скалолазанию'],
 [6,-1,-1,0,'Разговор об истории искусства'],
 [6,1,1,1,'Научное шоу на большой сцене'],
 [7,-1,1,1,'Летний фестиваль музыки'],
 [7,1,-1,0,'Фестиваль независимых издательств'],
 [8,-1,1,1,'Семейный мюзикл'],
 [9,1,1,1,'Световое шоу'],
 [10,1,-1,0,'Детективный квест'],
 [11,-1,-1,1,'Музыкальный квиз'],
 [12,-1,1,1,'Городской праздник'],
 [13,1,-1,0,'Мастерская керамики'],
 [14,-1,1,1,'Прогулка по центру города'],
 [15,1,-1,0,'Экскурсия по тайным дворам'],
 [16,-1,-1,0,'Спеццены на дневные сеансы'],
 [17,1,-1,0,'Клуб настольных игр']
]
function mountPreferences(body){
 const ideas=box(body,'tasteIdeas',20,2000+belowRank,335,174)
 const trigger=btn(body,'Настроить предпочтения',20,0,335,52,openTaste)
 trigger.id='tasteTrigger'
 trigger.setAttribute('aria-haspopup','dialog')
 trigger.innerHTML='<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M2 6h3m5 0h8M2 14h8m5 0h3"/><circle cx="7.5" cy="6" r="2.5"/><circle cx="12.5" cy="14" r="2.5"/></svg>Настроить предпочтения'
 trigger.refresh=()=>{
  const {x,y,tags}=taste
  const extra=(x||y||tags.length)?180:0
  ideas.hidden=!extra
  trigger.style.top=px(1998+belowRank+extra)
  homeHeight=2890+belowRank+extra
  body.style.height=px(homeHeight-732)
  $('flow').style.height=px(homeHeight)
  const corner=tasteCorner(x,y)
  const score=([type,novelty,size,popular])=>{
   const match=[size,novelty,-novelty,-size][corner]||0
   const favorite=tags.includes(interests[type])
   return match*Math.max(Math.abs(x),Math.abs(y))+4*favorite
    +Number(tags.includes('Любимое'))*(favorite?3:-novelty)
    +Number(tags.includes('Популярное'))*popular*2
    +Number(tags.includes('Незнакомое'))*novelty
  }
  const sorted=[...outings].sort((a,b)=>score(b)-score(a))
  const picks=sorted.filter((item,i)=>sorted.findIndex(other=>other[0]===item[0])===i).slice(0,3)
  ideas.innerHTML='<h3>Идеи для вас</h3>'+picks.map(([type,,,,name])=>'<p><small>'+interests[type]+'</small>'+name+'</p>').join('')
  $('hero').personalize(score([0,1,-1,0])>score([1,-1,1,1]))
 }
 trigger.refresh()
}

function openTaste(){
 if(picker||lock)return
 finishWheel();drag=null;cancelAnimationFrame(frame)
 let draft={...taste,tags:[...taste.tags]},closing=false
 const layer=document.createElement('aside')
 layer.id='tasteLayer'
 layer.innerHTML=`<section id="tastePanel" role="dialog" aria-modal="true" aria-labelledby="tasteTitle">
  <header><h2 id="tasteTitle">Настроить предпочтения</h2><button aria-label="Закрыть" id="tasteClose">×</button></header>
  <article>
   <h3>Что тебе ближе?</h3>
   <section id="tastePad" tabindex="0" role="group" aria-label="Перемещай точку стрелками" aria-describedby="tastePosition">
    <span>Масштабное</span><span>Новые открытия</span><span>Проверенное</span><span>Камерное</span>
    <em></em><i></i><b></b>
   </section>
   <output id="tastePosition"></output>
   <h3>Что показывать чаще?</h3><section id="tasteTypes"></section>
   <section id="tasteExtra" hidden></section>
   <button id="tasteMore" aria-controls="tasteExtra" aria-expanded="false">Показать ещё</button>
   <h3>Предпочтения</h3><section id="tastePriorities"></section>
  </article>
  <footer><button id="tasteReset">Сбросить</button><button id="tasteApply">Применить</button></footer>
 </section>`
 stage.append(layer)
 const panel=$('tastePanel'),pad=$('tastePad'),orb=pad.querySelector('b')
 const parts=[view,head,$('foot')]
 parts.forEach(el=>el.inert=true)
 const buttons=[]
 function choices(id,names){
  names.forEach((name,i)=>{
   const b=document.createElement('button')
   b.textContent=name
   if(id==='tastePriorities')b.insertAdjacentHTML('afterbegin','<span><svg aria-hidden="true" viewBox="0 0 40 40">'+priorityIcons[i]+'</svg></span>')
   b.style.setProperty('--tone', ['#ffb6da','#ffc197','#e3b2ff','#ff9fb2','#ffcf9b','#ffadb3','#d7b4ff','#ffaecc'][i%8])
   b.onclick=()=>{
    draft.tags=draft.tags.includes(name)?draft.tags.filter(t=>t!==name):[...draft.tags,name]
    draw()
    if(!reducedMotion())b.animate([{scale:'.93'},{scale:'1.045',offset:.55},{scale:'1'}],{duration:280,easing:ease})
   }
   $(id).append(b);buttons.push(b)
  })
 }
 choices('tasteTypes',mainTypes)
 const extra=interests.filter(t=>!mainTypes.includes(t))
 choices('tasteExtra',extra)
 choices('tastePriorities',priorities)
 const more=$('tasteMore')
 function updateMore(){
  const count=extra.filter(t=>draft.tags.includes(t)).length
  more.textContent=$('tasteExtra').hidden?'Показать ещё'+(count?' · '+count:''):'Свернуть'
 }
 more.onclick=()=>{
  const block=$('tasteExtra')
  block.hidden=!block.hidden
  more.setAttribute('aria-expanded',!block.hidden)
  updateMore()
  if(!block.hidden&&!reducedMotion())anim(block,[{opacity:0,translate:'0 -6px'},{opacity:1,translate:'0 0'}],240)
 }
 function draw(){
  updateMore()
  for(const b of buttons)b.setAttribute('aria-pressed',draft.tags.includes(b.textContent))
  drawPad()
 }
 function drawPad(){
  const {x,y}=draft
  pad.style.setProperty('--x',(50+x*41)+'%')
  pad.style.setProperty('--y',(50-y*24)+'%')
  const corner=tasteCorner(x,y)
  const labels=pad.querySelectorAll('span')
  labels.forEach((el,i)=>el.style.opacity=corner===i?1:.75)
  $('tastePosition').textContent=labels[corner]?.textContent||'Всего понемногу'
 }
 let pointer=null,lastPulse=0
 function position(x,y){
  const cell=(x,y)=>Math.round(x*4)+10*Math.round(y*3)
  const before=cell(draft.x,draft.y)
  draft.x=clamp(x,-1,1);draft.y=clamp(y,-1,1)
  if(cell(draft.x,draft.y)!==before&&performance.now()-lastPulse>48){haptic(6);lastPulse=performance.now()}
  drawPad()
 }
 function track(e){
  const r=pad.getBoundingClientRect()
  position(((e.clientX-r.left)/r.width-.5)/.41,(.5-(e.clientY-r.top)/r.height)/.24)
 }
 pad.onpointerdown=e=>{
  if(pointer!==null||e.button)return
  pointer=e.pointerId;pad.setPointerCapture(pointer)
  pad.classList.add('held')
  const corner=Array.from(pad.querySelectorAll('span')).indexOf(e.target)
  if(corner<0)track(e)
  else position(corner%2?1:-1,corner<2?1:-1)
  if(!reducedMotion())pad.querySelector('i').animate([{opacity:1,transform:'scale(.7)'},{opacity:0,transform:'scale(1.65)'},{opacity:1,transform:'scale(1)'}],{duration:480,easing:ease})
 }
 pad.onpointermove=e=>{if(pointer===e.pointerId)track(e)}
 pad.onlostpointercapture=()=>{pointer=null;pad.classList.remove('held')}
 pad.onkeydown=e=>{
  const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key]
  if(delta){e.preventDefault();position(draft.x+delta[0]/4,draft.y+delta[1]/3)}
 }
 async function dismiss(){
  if(closing)return
  closing=true
  if(!reducedMotion()){
   anim(layer,[{opacity:1},{opacity:0}],240)
   await anim(panel,[{translate:'0 0'},{translate:'0 100%'}],260).finished
  }
  layer.remove();picker=null
  parts.forEach(el=>el.inert=false)
  $('tasteTrigger').focus({preventScroll:true});resumeScreen()
 }
 picker={dismiss,handleKeys(e){
  if(e.key==='Escape')dismiss()
  if(e.key==='Tab'&&document.activeElement===(e.shiftKey?$('tasteClose'):$('tasteApply'))){
   e.preventDefault();$(e.shiftKey?'tasteApply':'tasteClose').focus()
  }
 }}
 $('tasteClose').onclick=dismiss
 layer.onclick=e=>{if(e.target===layer)dismiss()}
 $('tasteReset').onclick=()=>{draft=emptyTaste();draw()}
 $('tasteApply').onclick=()=>{
  if(closing)return
  taste=draft
  try{localStorage.setItem(tasteKey,JSON.stringify(taste))}catch{}
  $('tasteTrigger').refresh()
  setLayout(offset+homeHeight)
  if(!reducedMotion())$('tasteIdeas').querySelectorAll('p').forEach((row,i)=>{
   anim(row,[{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],350,170+60*i)
  })
  dismiss()
 }
 draw()
 $('tasteClose').focus({preventScroll:true})
 if(!reducedMotion()){
  anim(layer,[{opacity:0},{opacity:1}],260)
  anim(panel,[{translate:'0 100%'},{translate:'0 0'}],470)
  anim(orb,[{scale:'.4',opacity:0},{scale:'1.15',opacity:1,offset:.7},{scale:'1'}],440,180)
 }
}
