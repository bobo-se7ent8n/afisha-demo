/* Personalization is local to this prototype, independent of search filters. */
const tasteKey='afisha.taste.v2'
const interests=['Кино','Концерты','Театр','Выставки','Стендап','Спорт','Лекции','Фестивали']
const moods=['Уютная','Энергичная','Романтическая','Интеллектуальная','Весёлая','Необычная']
const emptyTaste=()=>({x:0,y:0,tags:[]})
function readTaste(){
 try{
  const data=JSON.parse(localStorage.getItem(tasteKey))
  if(data&&Number.isFinite(data.x)&&Number.isFinite(data.y)&&Math.abs(data.x)<=1&&Math.abs(data.y)<=1&&Array.isArray(data.tags))return data
 }catch{}
 return emptyTaste()
}
let taste=readTaste()
// Category, discovery, scale, atmosphere, suggested outing.
const outings=[
 [0,-1,-1,[0,2],'Киноклассика в маленьком зале'],
 [0,1,1,[3,5],'Премьеры авторского кино'],
 [1,-1,1,[1,4],'Большой концерт любимых хитов'],
 [1,1,-1,[0,2],'Джаз в камерном клубе'],
 [2,-1,1,[2,3],'Классика на большой сцене'],
 [2,1,-1,[5,3],'Спектакль в квартире'],
 [3,-1,-1,[0,3],'Экскурсия по любимому музею'],
 [3,1,1,[5,1],'Мультимедийная выставка'],
 [4,-1,1,[4,1],'Стендап известных комиков'],
 [4,1,-1,[4,0],'Открытый микрофон'],
 [5,-1,1,[1,4],'Матч на стадионе'],
 [5,1,-1,[5,1],'Мастер-класс по скалолазанию'],
 [6,-1,-1,[0,3],'Разговор об истории искусства'],
 [6,1,1,[3,5],'Научное шоу на большой сцене'],
 [7,-1,1,[1,4],'Летний фестиваль музыки'],
 [7,1,-1,[0,5],'Фестиваль независимых издательств']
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
  const discovery=(x+y)/2,scale=(y-x)/2
  const score=([type,a,b,m])=>4*Number(tags.includes(interests[type]))+discovery*a+scale*b+2*m.filter(i=>tags.includes(moods[i])).length
  const sorted=[...outings].sort((a,b)=>score(b)-score(a))
  const picks=sorted.filter((item,i)=>sorted.findIndex(other=>other[0]===item[0])===i).slice(0,3)
  ideas.innerHTML='<h3>Идеи для вас</h3>'+picks.map(([type,,,,name])=>'<p><small>'+interests[type]+'</small>'+name+'</p>').join('')
  $('hero').personalize(score([0,1,-1,[3,5]])>score([1,-1,1,[1,4,2]]))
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
    <i></i><b></b>
   </section>
   <output id="tastePosition"></output>
   <h3>Что показывать чаще?</h3><section id="tasteTypes"></section>
   <h3>Какая атмосфера нравится?</h3><section id="tasteMoods"></section>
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
   b.style.setProperty('--tone', ['#ffb6da','#ffc197','#e3b2ff','#ff9fb2','#ffcf9b','#ffadb3','#d7b4ff','#ffaecc'][i])
   b.onclick=()=>{
    draft.tags=draft.tags.includes(name)?draft.tags.filter(t=>t!==name):[...draft.tags,name]
    draw()
    if(!reducedMotion())b.animate([{scale:'.93'},{scale:'1.045',offset:.55},{scale:'1'}],{duration:280,easing:ease})
   }
   $(id).append(b);buttons.push(b)
  })
 }
 choices('tasteTypes',interests);choices('tasteMoods',moods)
 function draw(){
  for(const b of buttons)b.setAttribute('aria-pressed',draft.tags.includes(b.textContent))
  drawPad()
 }
 function drawPad(){
  const {x,y}=draft
  pad.style.setProperty('--x',(50+x*41)+'%')
  pad.style.setProperty('--y',(50-y*29)+'%')
  // The two scales run diagonally between opposite corner labels.
  const discovery=(x+y)/2,scale=(y-x)/2
  panel.style.setProperty('--hue',319+30*x-20*y)
  const labels=['Масштабное','Новые открытия','Проверенное','Камерное']
  const values=[scale,discovery,-discovery,-scale]
  pad.querySelectorAll('span').forEach((el,i)=>el.style.opacity=.84+.16*unit(values[i]*2))
  $('tastePosition').textContent=labels.filter((_,i)=>values[i]>.14).join(' · ')||'Всего понемногу'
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
  position(((e.clientX-r.left)/r.width-.5)/.41,(.5-(e.clientY-r.top)/r.height)/.29)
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
