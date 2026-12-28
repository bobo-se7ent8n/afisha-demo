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
function mountPreferences(body){
 const trigger=btn(body,'Настроить предпочтения',20,1998+belowRank,335,52,openTaste)
 trigger.id='tasteTrigger'
 trigger.setAttribute('aria-haspopup','dialog')
 trigger.innerHTML='<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M2 6h3m5 0h8M2 14h8m5 0h3"/><circle cx="7.5" cy="6" r="2.5"/><circle cx="12.5" cy="14" r="2.5"/></svg>Настроить предпочтения'
 trigger.refresh=()=>{
  const {x,y,tags}=taste
  const corner=tasteCorner(x,y)
  const score=([type,novelty,size,popular])=>{
   const match=[size,novelty,-novelty,-size][corner]||0
   const favorite=tags.includes(interests[type])
   return match*Math.max(Math.abs(x),Math.abs(y))+4*favorite
    +Number(tags.includes('Любимое'))*(favorite?3:-novelty)
    +Number(tags.includes('Популярное'))*popular*2
    +Number(tags.includes('Незнакомое'))*novelty
  }
  $('hero').personalize(score([0,1,-1,0])>score([1,-1,1,1]))
 }
 trigger.refresh()
}

const snapTaste=value=>Math.round(value*2)/2
function openTaste(){
 if(picker||lock)return
 finishWheel();drag=null;cancelAnimationFrame(frame)
 let draft={x:snapTaste(taste.x),y:snapTaste(taste.y),tags:[...taste.tags]},closing=false
 const layer=document.createElement('aside')
 layer.id='tasteLayer'
 layer.innerHTML=`<section id="tastePanel" role="dialog" aria-modal="true" aria-label="Настроить предпочтения">
  <button aria-label="Закрыть" id="tasteClose"></button>
  <article>
   <section id="tastePad" tabindex="0" role="group" aria-label="Перемещай точку стрелками">
    <span>Масштабное</span><span>Новые открытия</span><span>Проверенное</span><span>Камерное</span>
    <em></em><i></i><b></b>
   </section>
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
  pad.style.setProperty('--x',(50+x*30)+'%')
  pad.style.setProperty('--y',(50-y*30)+'%')
  const corner=tasteCorner(x,y)
  const labels=pad.querySelectorAll('span')
  labels.forEach((el,i)=>el.style.opacity=corner===i?1:.75)
  pad.setAttribute('aria-label',(labels[corner]?.textContent||'Всего понемногу')+'. Перемещай точку стрелками')
 }
 let pointer=null,lastPulse=0
 function position(x,y){
  const cell=(x,y)=>Math.round(x*2)+5*Math.round(y*2)
  const before=cell(draft.x,draft.y)
  draft.x=clamp(x,-1,1);draft.y=clamp(y,-1,1)
  if(pointer===null&&cell(draft.x,draft.y)!==before&&performance.now()-lastPulse>48){haptic(6);lastPulse=performance.now()}
  drawPad()
 }
 function track(e){
  const r=pad.getBoundingClientRect()
  position(((e.clientX-r.left)/r.width-.5)/.30,(.5-(e.clientY-r.top)/r.height)/.30)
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
 pad.onlostpointercapture=e=>{
  if(pointer!==e.pointerId)return
  pad.classList.remove('held')
  position(snapTaste(draft.x),snapTaste(draft.y))
  pointer=null
  haptic(7)
 }
 pad.onkeydown=e=>{
  const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key]
  if(delta){e.preventDefault();position(draft.x+delta[0]/2,draft.y+delta[1]/2)}
 }
 async function dismiss(){
  if(closing)return
  closing=true
  if(!reducedMotion()){
   anim(layer,[{opacity:1},{opacity:0}],240)
   await anim(panel,[{translate:getComputedStyle(panel).translate},{translate:'0 100%'}],260).finished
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
 const handle=$('tasteClose')
 let pull=null
 handle.onpointerdown=e=>{
  if(!e.isPrimary||e.button||closing)return
  panel.getAnimations().forEach(a=>a.cancel())
  pull={y:e.clientY,time:performance.now(),distance:0}
  handle.setPointerCapture(e.pointerId)
 }
 handle.onpointermove=e=>{
  if(!pull||!e.isPrimary)return
  pull.distance=Math.max(0,(e.clientY-pull.y)/scale)
  panel.style.translate='0 '+px(pull.distance)
 }
 handle.onlostpointercapture=e=>{
  if(!pull||closing)return
  const {distance,time}=pull
  pull=null
  if(distance>72||(distance>22&&distance/(performance.now()-time)>.45)){
   haptic(9);dismiss()
  }else{
   panel.style.translate='0 0'
   if(!reducedMotion())anim(panel,[{translate:'0 '+px(distance)},{translate:'0 0'}],280)
  }
 }
 handle.onclick=e=>{if(!e.detail)dismiss()}
 layer.onclick=e=>{if(e.target===layer)dismiss()}
 $('tasteReset').onclick=()=>{draft=emptyTaste();draw()}
 $('tasteApply').onclick=()=>{
  if(closing)return
  taste=draft
  try{localStorage.setItem(tasteKey,JSON.stringify(taste))}catch{}
  $('tasteTrigger').refresh()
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
