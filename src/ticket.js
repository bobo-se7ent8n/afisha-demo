/* Ticket UI and expand/collapse animation. */
function makeTicket(){
 const parent=box(content,'ticketGroup',0,0,375,599)
 parent.hidden=!hasTicket;parent.inert=!hasTicket
 const bear=box(parent,'ticket',0,96,375,178)
 const scene=svg(bear,'bear',0,0,375)
 // Switch the two speech bubbles as complete vector groups.
 const artGroup=$('art-bear')
 scene.replaceChildren(artGroup)
 const stub=svg(bear,'stub',0,0,375);stub.id='stub'
 let pass=box(parent,'full',19.23,127,336.54,456)
 svg(pass,'pass',0,0,336.54)
 pass.style.opacity=0
 let tap=btn(parent,ticketLabel(),119,144,158,116,toggle)
 tap.id='ticketTap';tap.setAttribute('aria-expanded','false')
}
function ticketDaySelected(){
 return day>=0&&monday+day*DAY===passDate
}
function ticketLabel(){
 return 'Билет на '+(ticketDaySelected()?shortDate(monday+day*DAY):'сегодня')
}
function syncTicketCopy(){
 const dated=ticketDaySelected()
 // Keep the displayed date through the temporary header's exit animation.
 if(!dated&&dateTicket&&!hasTicket)return
 const date=$('ticketDate')
 date.setAttribute('display',dated?'inline':'none')
 $('ticketToday').setAttribute('display',dated?'none':'inline')
 if(!expanded)$('ticketTap').setAttribute('aria-label',ticketLabel())
}
let ticketMotion=null
function setTicketState(open){
 fitTicketNav()
 const tap=$('ticketTap')
 $('handle').hidden=!open;drawHeader()
 tap.setAttribute('aria-expanded',String(open))
 tap.setAttribute('aria-label',open?'Свернуть билет':ticketLabel())
}
async function toggle(){
 if(ticketMotion){
  expanded=!expanded
  setTicketState(expanded)
  ticketMotion.forEach(m=>m.reverse())
  return
 }
 if(lock||picker||!hasTicketHeader())return
 startMotion()
 await scrollToTicketHeader()
 expanded=!expanded
 const bear=$('ticket'),pass=$('full'),shell=$('sheet')
 const base=260
 function layoutTicket(next){
  offset=next
  content.style.height=px(offset+screenHeight())
  shell.style.top=px(offset)
  scrollHead()
 }
 // Express both directions on the same timeline, keeping the sheet above the ticket.
 layoutTicket(base)
 setTicketState(expanded)
 const travel=[
  {transform:'translate(19px,113px) rotate(-7.3deg) scale(.816)',opacity:0,offset:0},
  {transform:'translate(18px,105px) rotate(-7deg) scale(.824)',opacity:1,offset:.135},
  {transform:'translate(0,-4px) rotate(.4deg) scale(1.004)',opacity:1,offset:.805},
  {transform:'none',opacity:1,offset:1}]
 const dy=599-base
 const shift=[{translate:'0 0'},{translate:'0 '+px(dy+4),offset:.8},{translate:'0 '+px(dy)}]
 const duration=reducedMotion()?1:790
 const opts={duration,easing:'cubic-bezier(.25,.66,.24,1)',fill:'both'}
 const fade=[{opacity:1,scale:'1'},{opacity:0,scale:'.91',offset:.52},{opacity:0,scale:'.91'}]
 ticketMotion=[shell.animate(shift,opts),head.animate(shift,opts),pass.animate(travel,opts)]
 ticketMotion.push(bear.animate(fade,opts))
 for(const m of ticketMotion){
  m.currentTime=expanded?0:duration
  m.playbackRate=expanded?1:-1.23
  m.play()
 }
 await ticketMotion[0].finished
 layoutTicket(expanded?599:base)
 bear.style.opacity=expanded?0:1;pass.style.opacity=expanded?1:0
 ticketMotion.forEach(m=>m.cancel())
 ticketMotion=null
 finishMotion()
}
