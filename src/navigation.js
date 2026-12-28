/* Demo screen switcher and bottom navigation. */
// Screen selection is independent of in-app navigation and of the ticket's open state.
let nextScreen=null
const screenIndex=(page,option)=>page==='film'?3+option:option
const activeScreen=()=>screenIndex(mode,tooltipDemo?2:Number(hasTicket))
function markScreen(){
 const current=activeScreen()
 for(const b of document.querySelectorAll('[data-screen]')){
  if(+b.dataset.screen===current)b.setAttribute('aria-current','page')
  else b.removeAttribute('aria-current')
 }

}
function resumeScreen(){
 $('hintAnchor')?.recheck?.()
 if(nextScreen===null||lock||picker)return
 const n=nextScreen;nextScreen=null
 selectScreen(n)
}
async function selectScreen(n){
 if(lock||picker){
  nextScreen=n
  if(picker)picker.dismiss()
  return
 }
 if(activeScreen()===n&&n!==2){
  if(expanded)toggle()
  else view.scrollTo({top:0,behavior:reducedMotion()?'instant':'smooth'})
  return
 }
 finishWheel()
 $('hintAnchor')?.dispose()
 tooltipDemo=n===2
 if(tooltipDemo){
  // Replay the suggestion from its initial city, even after accepting it.
  selectCity(filters,'Москва')
  if(mode==='home'&&!hasTicketHeader()&&!expanded){
   cancelAnimationFrame(frame);drag=null
   $('filterRail').reset();paintFilters(false)
   markScreen()
   setupCityHint(260)
   return
  }
 }
 startMotion()
 const oldMode=mode,oldOffset=offset,priorTicket=hasTicketHeader(),oldScroll=view.scrollTop,wasOpen=expanded
 hasTicket=n===1||n===4;mode=n<3?'home':'film'
 expanded=false;dateTicket=false;homeY=0
 syncTicketCopy()
 setTicketState(false)
 offset=hasTicket?260:128
 const shell=$('sheet'),group=$('ticketGroup'),bear=$('ticket'),pass=$('full')
 shell.style.top=px(offset);group.hidden=!hasTicket
 bear.style.opacity=1;pass.style.opacity=0
 $('filterRail').reset();paintFilters(false)
 $('calendar').removeAttribute('data-week');refreshWeek()
 setLayout(0)
 cancelAnimationFrame(headerFrame);headerFrame=0
 lightSide=mode!=='home';headValue=headTarget=+lightSide;glass=glassTarget=0
 drawHeader()
 const dur=reducedMotion()?1:355
 let motion
 if(oldMode===mode&&oldScroll<3&&!wasOpen&&priorTicket!==hasTicket){
  const keyframes=[{translate:'0 '+px(oldOffset-offset)},{translate:'0 0'}]
  for(const el of [shell,head])motion=anim(el,keyframes,dur)
  group.hidden=false
  group.inert=!hasTicket
  anim(group,hasTicket?[{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}]:[{opacity:1},{opacity:0,translate:'0 -8px'}],dur)
 }else{
  motion=anim(content,[{opacity:.42,translate:'0 9px'},{opacity:1,translate:'0 0'}],dur)
  anim(head,[{opacity:.32},{opacity:1}],dur)
 }
 await motion.finished
 group.hidden=!hasTicket;group.inert=!hasTicket
 finishMotion()
 if(n===2&&tooltipDemo&&!lock&&!$('hintAnchor'))setupCityHint(210)
}
$('screens').onclick=e=>{
 const b=e.target.closest('[data-screen]')
 if(!b)return
 if($('popup'))picker.dismiss()
 selectScreen(+b.dataset.screen)
}

const mobileDemo=()=>matchMedia('(max-width:699px)').matches
svg($('foot'),'nav')
btn($('foot'),'Главная',18,13,130,64,()=>mode!=='home'?setFilm(false,'home'):view.scrollTo({top:0,behavior:'smooth'}))

btn($('foot'),'Настройки прототипа',18,12,339,66,()=>bottomPopup(true)).id='navSettings'

function haptic(ms=9){
 if(navigator.userActivation?.hasBeenActive)navigator.vibrate?.(ms)
}
document.addEventListener('click',e=>{
 if(e.target.closest('button'))haptic()
},true)

function bottomPopup(settings){
 if(lock||picker)return
 const previous=document.activeElement,layer=box(stage,'popup',0,0,375,H)
 const panel=document.createElement('section')
 panel.setAttribute('role','dialog')
 panel.setAttribute('aria-modal','true')
 panel.setAttribute('aria-label',settings?'Настройки прототипа':'Покупка билета')
 layer.append(panel)
 if(settings){
  panel.append($('screens'))
  const filtersButton=document.createElement('button')
  filtersButton.textContent='Фильтры событий'
  filtersButton.onclick=()=>{dismiss();openFilters()}
  panel.append(filtersButton)
 }
 else panel.innerHTML='<h2>Откроется флоу покупки билета</h2>'
 const close=document.createElement('button')
 close.textContent=settings?'Закрыть':'Понятно'
 panel.append(close)
 const parts=[view,head,$('foot')]
 parts.forEach(el=>el.inert=true)
 function dismiss(){
  if(settings)document.querySelector('.demo').append($('screens'))
  layer.remove()
  parts.forEach(el=>el.inert=false)
  picker=null
  previous.focus({preventScroll:true})
  resumeScreen()
 }
 picker={dismiss,handleKeys(e){
  if(e.key==='Escape')dismiss()
  if(e.key==='Tab'){
   const first=panel.querySelector('button')
   if(e.shiftKey&&document.activeElement===first||!e.shiftKey&&document.activeElement===close){
    e.preventDefault();(e.shiftKey?close:first).focus()
   }
  }
 }}
 close.onclick=dismiss
 layer.onclick=e=>{if(e.target===layer)dismiss()}
 panel.querySelector('button').focus({preventScroll:true})
 if(!reducedMotion()){
  anim(layer,[{opacity:0},{opacity:1}],220)
  anim(panel,[{translate:'0 100%'},{translate:'0 0'}],380)
 }
}
