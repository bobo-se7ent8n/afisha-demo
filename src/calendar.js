/* Calendar model, date picker and animations. */
// The sample week in the artwork runs from Monday 9 December to Sunday 15 December.
const DAY=86400000,firstWeek=Date.UTC(2024,11,9),passDate=firstWeek+5*DAY
const months=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь']
const genitive=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря']
const weekdays=['Пн','Вт','Ср','Чт','Пт','Сб','Вс']
const getMonth=x=>new Date(x).getUTCMonth(),getYear=x=>new Date(x).getUTCFullYear()
const dateNum=x=>new Date(x).getUTCDate(),weekday=x=>(new Date(x).getUTCDay()+6)%7
const shortDate=x=>dateNum(x)+' '+genitive[getMonth(x)]
const firstOf=(x,shift=0)=>Date.UTC(getYear(x),getMonth(x)+shift,1)
const dateKey=x=>new Date(x).toISOString().slice(0,10)
const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
let picker=null,monday=firstWeek,monthFocus=firstWeek
function numeral(n){
 const chars=String(n).split(''),advance=[9.22,6.84,8.83,9.12,9.33,9.02,9.19,8.54,9.12,9.19]
 let left=(24-chars.reduce((sum,c)=>sum+advance[c],0))/2
 return '<svg aria-hidden="true" viewBox="0 0 24 14" class="numeral">'+chars.map(c=>{
  let x=left+advance[c]/2-5;left+=advance[c]
  return '<use href="#art-num'+c+'" x="'+x+'"/>'
 }).join('')+'</svg>'
}
const weekdayGlyph=i=>'<svg aria-hidden="true" class="weekday" viewBox="0 0 24 16"><use href="#art-weekday'+i+'"/></svg>'
function refreshWeek(){
 const c=$('calendar')
 if(c.dataset.week===String(monday))return
 c.dataset.week=monday
 ;[...c.querySelectorAll('.day')].forEach((b,i)=>{
  const ts=monday+i*DAY
  b.setAttribute('aria-label',shortDate(ts)+(ts===passDate?', есть билет':''))
  b.dataset.date=dateKey(ts)
  b.replaceChildren()
  if(monday===firstWeek)svg(b,'day'+i)
  else {
   b.innerHTML=weekdayGlyph(i)+numeral(dateNum(ts))
   b.classList.toggle('weekend',i>4)
  }
 })
}
function openPicker(context=null){
 if(lock||(picker&&picker!==context?.owner))return
 finishWheel();drag=null;cancelAnimationFrame(frame)
 const trigger=context?context.trigger:$('calendarButton'),original=context?context.original:currentDate()
 let draft=original,page=firstOf(original??monthFocus),closing=false,currentGrid=null,gesture=null,blockTap=0
 const contentGrid=`  <section id="pickerBody">
   <nav id="monthNav" aria-label="Выбор месяца">
    <h3 id="monthName" aria-live="polite" aria-atomic="true"></h3>
    <button class="round" id="prevMonth" aria-label="Предыдущий месяц"><svg viewBox="0 0 24 24"><path d="m14.5 6.5-5.5 5.5 5.5 5.5"/></svg></button>
    <button class="round" id="nextMonth" aria-label="Следующий месяц"><svg viewBox="0 0 24 24"><path d="m9.5 6.5 5.5 5.5-5.5 5.5"/></svg></button>
   </nav>
   <section id="pickerWeek" aria-hidden="true"></section>
   <section id="dateViewport"></section>
  </section>`
 let panel,layer=null,parts=null
 if(context){
  panel=context.mount(contentGrid,handleKeys)
 }else{
  panel=document.createElement('section')
  panel.id='datePanel';panel.tabIndex=-1
  layer=document.createElement('aside')
  layer.id='dateOverlay'
  panel.setAttribute('role','dialog')
  panel.setAttribute('aria-modal','true')
  panel.setAttribute('aria-labelledby','pickerTitle')
  panel.innerHTML=`  <header id="dateHead">
   <span class="grabHandle"></span>
   <h2 id="pickerTitle">Выберите дату</h2>
   <button class="round" id="cancelDate" aria-label="Закрыть календарь"><svg viewBox="0 0 24 24"><path d="m7 7 10 10M17 7 7 17"/></svg></button>
  </header>
  ${contentGrid}
  <footer id="dateActions">
   <button id="resetDate">Сбросить</button>
   <button id="applyDate">Выбрать</button>
  </footer>`
  layer.append(panel);stage.append(layer)
  parts=[view,head,$('foot')]
  picker={handleKeys,dismiss:()=>close()}
  trigger.setAttribute('aria-expanded','true')
  panel.focus({preventScroll:true})
  parts.forEach(p=>p.inert=true)
  stage.classList.add('picking')
 }
 const area=$('dateViewport'),apply=$(context?'showFiltered':'applyDate'),clear=$(context?'clearDetail':'resetDate')
 $('pickerWeek').innerHTML=weekdays.map((w,i)=>'<span class="'+(i>=5?'weekend':'')+'">'+weekdayGlyph(i)+'</span>').join('')
 const duration=ms=>reducedMotion()?1:ms
 const slide=(el,k,ms,curve=ease)=>el.animate(k,{duration:duration(ms),easing:curve})
 function close(commit=false){
  if(closing)return
  closing=true
  if(context){context.close(commit,draft);return}
  if(commit){
   if(draft===null){
    if(day!==-1)pick(day)
   }else if(original!==draft){
    monday=draft-weekday(draft)*DAY
    pick(weekday(draft),true)
   }
  }
  const from=getComputedStyle(panel).transform
  const shade=getComputedStyle(layer).backgroundColor
  panel.getAnimations().forEach(a=>a.cancel())
  layer.getAnimations().forEach(a=>a.cancel())
  slide(layer,[{backgroundColor:shade},{backgroundColor:'rgba(0,0,0,0)'}],225).onfinish=()=>{
   layer.remove();parts.forEach(p=>p.inert=false)
   trigger.setAttribute('aria-expanded','false')
   stage.classList.remove('picking')
   picker=null
   trigger.focus({preventScroll:true})
   if(commit&&nextScreen===null)updateDateTicket()
   resumeScreen()
  }
  slide(panel,[{transform:from},{transform:'translateY(102%)'}],225,'cubic-bezier(.36,0,.48,1)')
 }
 function paintSelection(pulse=false){
  const focusTS=draft!==null&&firstOf(draft)===page?draft:page===firstOf(firstWeek)?firstWeek:page
  for(const b of currentGrid.children){
   const t=+b.value,on=draft===t
   b.setAttribute('aria-pressed',on)
   b.tabIndex=t===focusTS?0:-1
   if(on&&pulse)slide(b.firstElementChild,[{scale:'.74'},{scale:'1.045',offset:.68},{scale:'1'}],246)
  }
  if(context){
   apply.disabled=false
   clear.hidden=draft===null
   return
  }
  const canClear=original!==null
  apply.disabled=draft===null&&!canClear
  const text=draft===null?(canClear?'Сбросить дату':'Выбрать'):'Выбрать '+shortDate(draft)
  if(apply.textContent!==text)apply.textContent=text
  clear.hidden=!canClear||draft===null
 }
 function grid(dir=0,focusTS=null){
  if(closing)return
  const old=currentGrid
  const month=$('monthName')
  month.innerHTML=months[getMonth(page)]+(getYear(page)===getYear(firstWeek)?'':' <span>'+getYear(page)+'</span>')
  month.setAttribute('aria-label',months[getMonth(page)]+' '+getYear(page))
  const start=page-weekday(page)*DAY
  const el=document.createElement('section')
  el.className='dateGrid'
  let markup=''
  for(let i=0;i<42;i++){
   const t=start+i*DAY,out=firstOf(t)!==page
   let cls='dateCell'+(out?' outside':i%7>=5?' weekend':'')
   if(t===firstWeek)cls+=' refDay'
   const label=shortDate(t)+' '+getYear(t)
   markup+='<button class="'+cls+'" data-date="'+dateKey(t)+'" value="'+t+'" aria-label="'+label+'"><span class="dayDisc">'+numeral(dateNum(t))+'</span></button>'
  }
  el.innerHTML=markup
  for(const b of el.children){
   b.onclick=()=>{
    if(closing||performance.now()<blockTap)return
    draft=draft===+b.value?null:+b.value
    if(draft!==null&&firstOf(draft)!==page)go(Math.sign(draft-page),draft)
    else {
     paintSelection(true)
    }
   }
  }
  if(old){old.inert=true;old.setAttribute('aria-hidden','true')}
  area.append(el);currentGrid=el
  paintSelection()
  if(old){
   const tx=old.getBoundingClientRect().left-area.getBoundingClientRect().left
   old.getAnimations().forEach(a=>a.cancel())
   slide(old,[{transform:'translateX('+px(tx/scale)+')',opacity:1},{transform:'translateX('+px(-dir*158)+')',opacity:0}],175).onfinish=()=>old.remove()
   slide(el,[{transform:'translateX('+px(dir*195)+')',opacity:0},{transform:'translateX(0)',opacity:1}],258)
   slide(month,[{translate:px(dir*13)+' 0',opacity:.2},{translate:'0 0',opacity:1}],226)
  }
  if(focusTS!==null)focusOn(focusTS)
 }
 function focusOn(t){
  const dest=currentGrid.querySelector('[value="'+t+'"]')
  if(dest){
   for(const b of currentGrid.children)b.tabIndex=b===dest?0:-1
   dest.focus({preventScroll:true})
  }
 }
 function go(dir,t=null){
  if(closing)return
  page=firstOf(page,dir)
  grid(dir,t)
 }
 function handleKeys(e){
  if(e.key==='Escape'){e.preventDefault();close();return}
  if(closing)return
  if(e.key==='Tab'){
   const all=Array.from(panel.querySelectorAll('button:not([disabled]):not([hidden])')).filter(b=>b.tabIndex>=0&&!b.closest('[inert]'))
   const idx=all.indexOf(document.activeElement)
   e.preventDefault();all[(idx+(e.shiftKey?(idx<0?0:-1):1)+all.length)%all.length].focus({preventScroll:true})
   return
  }
  if(e.key==='PageUp'||e.key==='PageDown'){
   e.preventDefault();go(e.key==='PageDown'?1:-1);return
  }
  const dir={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key]
  if(!dir)return
  e.preventDefault()
  if(document.activeElement?.matches('.dateCell')){
   const t=+document.activeElement.value+dir*DAY
   if(firstOf(t)===page)focusOn(t)
   else go(Math.sign(dir),t)
  }else if(Math.abs(dir)===1)go(dir)
 }
 function snapBack(el){
  const from=getComputedStyle(el).transform
  el.style.transform=''
  slide(el,[{transform:from},{transform:'translate(0)'}],215)
 }
 function endGesture(e){
  if(!gesture||gesture.id!==e.pointerId)return
  const g=gesture;gesture=null
  if(!g.axis)return
  blockTap=performance.now()+130
  const finish=e.type==='pointerup'&&Math.abs(g.delta)>(g.axis==='x'?39:78)
  if(g.axis==='x'){
   if(finish)go(-Math.sign(g.delta))
   else snapBack(currentGrid)
  }else if(finish&&g.delta>0)close()
  else snapBack(panel)
 }
 const gestureHost=context?$('pickerBody'):panel
 gestureHost.addEventListener('pointerdown',e=>{
  if(closing||e.button||!e.isPrimary)return
  const axis=e.target.closest('#dateViewport')?'x':e.target.closest('#dateHead')&&!e.target.closest('button')?'y':null
  if(axis)gesture={id:e.pointerId,allowed:axis,x:e.clientX,y:e.clientY,axis:null,delta:0}
 })
 gestureHost.addEventListener('pointermove',e=>{
  const g=gesture
  if(!g||g.id!==e.pointerId||closing)return
  const dx=(e.clientX-g.x)/scale,dy=(e.clientY-g.y)/scale
  if(!g.axis){
   if(Math.hypot(dx,dy)<6)return
   g.axis=Math.abs(dx)>Math.abs(dy)?'x':'y'
   if(g.allowed!==g.axis){gesture=null;return}
   gestureHost.setPointerCapture(e.pointerId)
  }
  if(g.axis==='x'){g.delta=dx;move(currentGrid,clamp(dx*.59,-155,155))}
  else{g.delta=dy;move(panel,0,Math.max(-4,dy))}
 })
 gestureHost.addEventListener('pointerup',endGesture);gestureHost.addEventListener('pointercancel',endGesture)
 if(context)panel.querySelector('.fBack').onclick=()=>close()
 else{
  layer.onclick=e=>{if(e.target===layer)close()}
  $('cancelDate').onclick=()=>close()
 }
 $('prevMonth').onclick=()=>go(-1)
 $('nextMonth').onclick=()=>go(1)
 clear.onclick=()=>{draft=null;if(context)paintSelection();else close(true)}
 apply.onclick=()=>close(true)
 grid()
 if(context)return
 slide(layer,[{backgroundColor:'rgba(0,0,0,0)'},{backgroundColor:'rgba(0,0,0,.43)'}],248)
 slide(panel,[{transform:'translateY(102%)'},{transform:'translateY(0)'}],355,'cubic-bezier(.2,.84,.19,1)')
}
