/* Chips, date selection and calendar/ticket state. */
let monthWidth=114,extraWidth=0
const emptyFilters=()=>({city:'Москва',types:[],genres:[],venues:[],cinemas:[],weekend:false})
let filters=emptyFilters()
function selectCity(state,city){
 if(state.city===city)return
 state.city=city
 state.venues=[]
 state.cinemas=[]
}
const currentDate=()=> day<0?null:monday+day*DAY
function appliedLabels(cinema){
 return [...filters.types,...(cinema?filters.genres:[]),...(cinema?filters.cinemas:filters.venues)].filter(Boolean)
}
function syncFilterIcon(inCinema=mode!=='home'){
 const other=$('homeTail').querySelector('[aria-pressed="true"]')
 const on=day>=0||filters.weekend||inCinema||!!other||appliedLabels(inCinema).length>0
 $('filterIcon').classList.toggle('ink',on)
}
function showApplied(cinema){
 const tray=$('appliedTags')
 tray.replaceChildren()
 extraWidth=0
 for(const label of appliedLabels(cinema)){
  const tag=btn(tray,label+', изменить фильтры',extraWidth,0,120,40,openFilters)
  tag.className='chip ink applied'
  tag.style.width='max-content'
  tag.textContent=label
  extraWidth+=tag.offsetWidth+6
 }
 const step=cinema?-10:0
 move(tray,step)
 move($('extraChips'),step+extraWidth)
}
function paintMonth(){
 const trigger=$('calendarButton')
 const m=getMonth(monthFocus),chosen=day>=0||filters.weekend
 const label=day>=0?shortDate(currentDate()):filters.weekend?'Выходные':months[m]
 const useArt=!chosen&&m===11
 const t=$('monthLabel')
 t.textContent=label
 trigger.classList.toggle('useArt',useArt)
 trigger.classList.toggle('ink',chosen)
 trigger.setAttribute('aria-label',label+', открыть календарь')
 monthWidth=useArt?114:Math.max(106,t.offsetWidth+46)
 trigger.style.width=px(monthWidth)
 move($('chipGroup'),monthWidth-114)
 positionTags(mode==='film',false)
}
function bindTag(button,visual=button){
 button.setAttribute('aria-pressed','false')
 button.onclick=()=>{
  const on=button.getAttribute('aria-pressed')!=='true'
  button.setAttribute('aria-pressed',String(on))
  visual.classList.toggle('tagSelected',on)
  if(button===visual)syncFilterIcon()
  if(reducedMotion())return
  if(visual.press)visual.press.cancel()
  visual.press=visual.animate([{scale:'.967'},{scale:'1.009',offset:.7},{scale:'1'}],{duration:224,easing:ease})
 }
}
function category(row,k,x){
 const labels={cashback:'Большой кэшбэк',alfa:'От Альфы',lectures:'Лекции',football:'Футбол'}
 const w=art[k][2],chip=btn(row,labels[k],x,0,w,40)
 chip.className='chip toggleTag'
 const layer=svg(chip,k)
 const group=$('art-'+k).cloneNode(true)
 // The existing defs still provide the image masks.
 group.removeAttribute('id')
 group.querySelectorAll('mask').forEach(el=>el.remove())
 group.firstElementChild.classList.add('tagIconBg')
 group.lastElementChild.classList.add('tagText')
 layer.replaceChildren(group)
 bindTag(chip)
 return w+6
}
function suggestionCard(p,k,y,title,names){
 const layer=svg(p,k,0,y),card=$('art-'+k).firstElementChild.cloneNode(true)
 layer.setAttribute('aria-label',title)
 layer.replaceChildren(card)
 const [vx,vy]=art[k],children=[...card.children]
 names.forEach((name,i)=>{
  const [bg,pic,letters]=children.slice(3+i*3,6+i*3)
  const group=document.createElementNS('http://www.w3.org/2000/svg','g')
  bg.before(group);group.append(bg,pic,letters)
  group.classList.add('suggestion')
  letters.classList.add('tagText')
  const button=btn(p,name,bg.x.baseVal.value-vx,y+bg.y.baseVal.value-vy,bg.width.baseVal.value,bg.height.baseVal.value)
  button.className='suggestionHit'
  bindTag(button,group)
 })
}

function calendar(p){
 const c=box(p,'calendar',0,606,375,146)
 box(c,'pill',20,9,47.86,65)
 for(let i=0;i<7;i++){
  const b=btn(c,'',20+i*47.857,9,47.857,65,()=>pick(i))
  b.className='day'
 }
 refreshWeek()
 const rail=box(c,'filterRail',0,66,375,80,'rail'),tr=box(rail,'chipTrack',0,0,700,80)
 const ico=btn(tr,'Фильтры',20,20,44,40,()=>mobileDemo()?bottomPopup(true):openFilters())
 ico.id='filterIcon';ico.className='chip'
 ico.setAttribute('aria-haspopup','dialog');ico.setAttribute('aria-expanded','false')
 svg(ico,'filterIcon').classList.add('glyph')
 const trigger=btn(tr,'Декабрь, открыть календарь',70,20,114,40,()=>openPicker())
 trigger.id='calendarButton';trigger.className='chip'
 trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-expanded','false')
 trigger.innerHTML='<svg class="monthArt" viewBox="48 44 114 40" width="114" height="40" aria-hidden="true"><path d="M64.1831 67.4546H65.1646C65.9043 66.4292 66.0947 65.3965 66.2046 62.7964L66.3877 58.4312H73.7266V67.4546H74.8984V71.2705H73.2139V69H65.8677V71.2705H64.1831V67.4546ZM71.9688 67.4546V59.9766H67.999L67.8892 62.6206C67.7793 65.2061 67.6108 66.4438 67.0396 67.4253V67.4546H71.9688ZM79.7747 69.1465C77.4968 69.1465 76.01 67.5571 76.01 65.1035V64.9058C76.01 62.4595 77.4675 60.8774 79.6868 60.8774C81.9133 60.8774 83.3269 62.3862 83.3269 64.8765V65.5356H77.7752C77.8484 66.9126 78.6101 67.7256 79.7966 67.7256C80.6096 67.7256 81.2029 67.3667 81.5032 66.7075H83.239C82.8362 68.2456 81.4739 69.1465 79.7747 69.1465ZM77.7825 64.3198H81.5618C81.4666 63.0015 80.7927 62.2983 79.7161 62.2983C78.6174 62.2983 77.885 63.0454 77.7825 64.3198ZM85.2515 61.0166H86.9507V64.144H87.3828L89.895 61.0166H91.9824L88.7964 64.8179L92.2901 69H90.0855L87.3828 65.6235H86.9507V69H85.2515V61.0166ZM95.6648 69.1465C93.9949 69.1465 93.0281 68.1064 93.0281 66.6123C93.0281 64.1074 95.7381 64.0854 96.7122 64.0854H98.1404V63.7632C98.1404 63.3823 98.1184 62.291 96.573 62.291C95.6721 62.291 95.218 62.6499 95.0496 63.2871H93.343C93.5481 61.8223 94.6541 60.8774 96.5804 60.8774C99.7737 60.8774 99.825 63.3091 99.825 63.9536V66.7881C99.825 67.4766 100.008 67.5278 100.616 67.5278V69H99.6931C98.7044 69 98.3528 68.3774 98.3162 67.7549H98.2796C97.7522 68.6777 96.8513 69.1465 95.6648 69.1465ZM96.053 67.7476C97.2469 67.7476 98.1404 66.8906 98.1404 65.6895V65.3306H96.7415C96.0384 65.3306 94.7713 65.3745 94.7713 66.5391C94.7713 67.2202 95.2034 67.7476 96.053 67.7476ZM105.492 69.1465C103.2 69.1465 101.72 67.5425 101.72 64.5396V64.2466C101.72 61.0459 102.394 59.4639 103.778 58.7168C105.214 57.9404 106.437 58.2627 108.546 57.7207V59.2295C106.979 59.6323 105.565 59.3687 104.489 60.0132C103.939 60.3428 103.354 61.0898 103.214 62.6719L103.28 62.6938C103.961 61.6245 104.906 61.251 105.873 61.251C107.873 61.251 109.279 62.6719 109.279 65.001V65.1548C109.279 67.6304 107.763 69.1465 105.492 69.1465ZM105.492 67.7036C106.73 67.7036 107.521 66.8687 107.521 65.1914V65.0376C107.521 63.5215 106.701 62.7012 105.492 62.7012C104.276 62.7012 103.471 63.5068 103.471 65.0376V65.1914C103.471 66.8467 104.269 67.7036 105.492 67.7036ZM111.196 72.186V61.0166H112.895V62.2617H112.925C113.379 61.3975 114.302 60.8774 115.327 60.8774C117.341 60.8774 118.638 62.4595 118.638 64.9131V65.1035C118.638 67.5645 117.319 69.1465 115.283 69.1465C114.272 69.1465 113.379 68.6191 112.925 67.7622H112.895V72.186H111.196ZM114.909 67.667C116.162 67.667 116.924 66.7368 116.924 65.0889V64.9351C116.924 63.2798 116.162 62.3496 114.909 62.3496C113.657 62.3496 112.895 63.2798 112.895 64.9351V65.0889C112.895 66.7368 113.657 67.667 114.909 67.667ZM120.562 61.0166H122.261V63.4922H123.36C124.363 63.4922 126.81 63.6021 126.81 66.2388C126.81 68.8975 124.319 69 123.36 69H120.562V61.0166ZM123.521 67.5498C123.931 67.5498 125.037 67.5205 125.037 66.2388C125.037 64.979 123.931 64.9497 123.521 64.9497H122.261V67.5498H123.521Z" fill="#030306" fill-opacity="0.88"/></svg><span id="monthLabel"></span><svg class="monthArrow" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'
 let group=box(tr,'chipGroup',190,20,462,40)
 const film=btn(group,'Кино',0,0,100,40,()=>setFilm(mode==='home','filter'))
 film.id='filmFilter';film.className='chip'
 box(film,'pop',4,4,32,32)
 svg(film,'popcorn')
 svg(film,'filmText',46).classList.add('glyph')
 box(group,'appliedTags',106,0,0,40)
 let rest=box(group,'extraChips',106,0,340,40)
 for(let [id,names] of [['homeTail',['cashback','alfa']],['filmTail',['lectures','football']]]){
  let row=box(rest,id,0,0,340,40),x=0
  for(let k of names)x+=category(row,k,x)
 }
 trackGesture(rail,tr,()=>(mode==='home'?527:432)+monthWidth+6+extraWidth)
 paintDay();paintFilters(false)
}
function paintDay(){
 syncTicketCopy()
 let el=$('pill'),on=day>=0||filters.weekend
 el.style.opacity=on?1:0
 if(on)el.style.left=px(20+(filters.weekend?5:day)*47.857)
 el.style.width=filters.weekend?'95.714px':'47.857px'
 el.style.transform=on?'scale(1)':'scale(.65)'
 document.querySelectorAll('.day').forEach((b,i)=>{
  const active=filters.weekend?i>=5:i===day
  b.classList.toggle('chosen',active);b.setAttribute('aria-pressed',active)
 })
 paintMonth()
 syncFilterIcon()
}
function pick(i,force=false){
 if(lock||i<0)return
 filters.weekend=false
 let prev=day;day=(!force&&day===i)?-1:i
 if(day>=0) monthFocus=monday+day*DAY
 refreshWeek()
 const pill=$('pill')
 let currentX=(pill.getBoundingClientRect().left-$('calendar').getBoundingClientRect().left)/scale
 $('filterRail').reset()
 paintDay()
 if(day>=0){
  pill.getAnimations().forEach(a=>a.cancel())
  if(prev<0)anim(pill,[{scale:'.5',opacity:0},{scale:'1.045',opacity:1,offset:.7},{scale:'1'}],285)
  else{
   anim(pill,[{translate:px(currentX-parseFloat(pill.style.left))},{translate:'0px'}],285)
   anim($('calendarButton'),[{scale:'.96'},{scale:'1'}],215)
  }
 }
 if(!picker)updateDateTicket()
}
// The screen selector controls the default header. A date can add the
// collapsed character temporarily, independently of the full pass.
let dateTicket=false
const hasTicketHeader=()=>hasTicket||dateTicket

async function scrollToTicketHeader(){
 const y=view.scrollTop
 if(y<=2||reducedMotion()){view.scrollTop=0;scrollHead();return}
 const t=performance.now(),duration=Math.min(495,175+y*.32)
 await new Promise(done=>{
  function scrollUp(time){
   const u=unit((time-t)/duration)
   view.scrollTop=y*(1-smooth(u));scrollHead()
   if(u<1)requestAnimationFrame(scrollUp);else done()
  }
  requestAnimationFrame(scrollUp)
 })
}
async function updateDateTicket(){
 const selected=ticketDaySelected()
 if(lock||picker||(!selected&&!dateTicket))return
 const wasVisible=hasTicketHeader(),show=hasTicket||selected
 const shell=$('sheet'),group=$('ticketGroup'),bear=$('ticket'),pass=$('full')
 const reduce=reducedMotion()
 startMotion()
 if(selected&&!reduce&&!wasVisible)await new Promise(done=>setTimeout(done,105))
 if(selected&&view.scrollTop>0&&view.scrollTop<offset)await scrollToTicketHeader()
 const wasOpen=expanded,prev=offset,y=view.scrollTop,above=y>=prev
 const change=wasVisible!==show||wasOpen
 dateTicket=selected&&!hasTicket
 if(change){
  expanded=false
  offset=show?260:128
  shell.style.top=px(offset)
  shell.classList.toggle('withTicket',show)
  shell.style.borderRadius=mode==='home'&&!show?'0':'32px 32px 0 0'
  content.style.height=px(offset+screenHeight())
  // If the header is off screen, keep the calendar at its current position.
  view.scrollTop=above?y+(offset-prev):Math.min(y,offset)
  last=view.scrollTop
  group.hidden=false;group.inert=!show
  bear.style.opacity=1;pass.style.opacity=0
  setTicketState(false);scrollHead()
  if(!above&&!reduce){
   const ms=show?410:345
   const shift=prev-y-(offset-view.scrollTop)
   const frames=[{translate:'0 '+px(shift)},{translate:'0 0'}]
   if(mode==='home'&&show!==wasVisible){
    const radius=[{borderRadius:'0px'},{borderRadius:'32px 32px 0 0'}]
    anim(shell,show?radius:radius.reverse(),ms)
   }
   anim(head,frames,ms)
   if(wasOpen){
    anim(pass,[{opacity:1,translate:'0 0'},{opacity:0,translate:'0 16px'}],ms*.7)
    if(show)anim(bear,[{opacity:0,translate:'0 16px'},{opacity:1,translate:'0 0'}],ms*.66,ms*.34)
    else bear.style.opacity=0
   }else{
    const fade=[{opacity:0,translate:'0 18px'},{opacity:1,translate:'0 0'}]
    anim(group,show?fade:fade.reverse(),ms,0)
   }
   await anim(shell,frames,ms).finished
  }
  group.hidden=!show
  syncTicketCopy()
  bear.style.opacity=1
 }
 if(selected){
  await scrollToTicketHeader()
  if(wasVisible&&!wasOpen&&!reduce)
   anim(bear,[{translate:'0 0'},{translate:'0 -4px',offset:.42},{translate:'0 0'}],315)
 }
 finishMotion()
}
