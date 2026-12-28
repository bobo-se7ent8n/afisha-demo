/* City-change tooltip and spring motion. */
// Swing around the tip, in the opposite direction to the right-anchored reference.
function setupCityHint(wait=600){
 if(!tooltipDemo||mode!=='home'||$('hintAnchor'))return
 const target=$('filterIcon'),calendar=$('calendar')
 const anchor=box(calendar,'hintAnchor',10,140,190,60)
 anchor.hidden=true
 anchor.innerHTML=`<div id="cityHint" role="group" aria-label="Видим, вы в Сочи. Сменить город?">
   <span class="hintShell"><svg aria-hidden="true" class="hintTail" width="24" height="24.4" viewBox="61.7 0 24 24" preserveAspectRatio="none"><path fill="white" d="M80.6837 14.014C78.902 14.3383 76.2729 15.3021 73.6566 16.7395C71.0384 18.178 68.3468 20.1369 66.4998 22.5009C65.9877 23.1563 65.3697 23.6797 64.7 24H78.6302C78.4167 23.7643 78.3245 23.4405 78.4044 23.1265C78.9405 21.0219 79.7358 19.0605 80.4014 17.6199C80.7332 16.9017 81.0306 16.317 81.2443 15.9136C81.3511 15.712 81.4375 15.5562 81.4959 15.4516C81.5251 15.3993 81.5476 15.3594 81.5623 15.3336C81.5696 15.3208 81.5747 15.3108 81.5781 15.3048C81.5798 15.302 81.5814 15.3001 81.5821 15.2989C81.7518 15.0081 81.7373 14.6439 81.5445 14.3679C81.3513 14.0919 81.0149 13.9537 80.6837 14.014Z"/></svg></span>
   <span class="hintWords" aria-hidden="true">Видим, вы в Сочи.<br>Сменить город?</span>
   <span class="hintRing"></span>
   <button id="cityHintOK" type="button" aria-label="Сменить город на Сочи" disabled>
    <span class="hintDisc"><span class="hintSheen"></span></span>
    <svg class="hintCheck" width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><path d="M11.45 16.35 14.4 19.25 20.6 12.65"/></svg>
    <svg class="hintGlint" viewBox="0 0 12 12" aria-hidden="true"><path fill="#fff" d="M6 0 C6.4 4 8 5.6 12 6 C8 6.4 6.4 8 6 12 C5.6 8 4 6.4 0 6 C4 5.6 5.6 4 6 0Z"/></svg>
   </button>
 </div>`
 const tip=$('cityHint'),ok=$('cityHintOK'),txt=tip.querySelector('.hintWords'),chk=ok.querySelector('path')
 const face=ok.querySelector('.hintDisc'),sheen=ok.querySelector('.hintSheen'),glint=ok.querySelector('.hintGlint')
 const ring=tip.querySelector('.hintRing')
 const EASE_OUT='cubic-bezier(.2,.8,.2,1)',EASE_IN='cubic-bezier(.4,0,1,1)'
 const events=new AbortController(),signal=events.signal
 let state='waiting',delay=0,ride=0,settle=0,attention=0,enable=0,pressed=null
 const opts={passive:true,signal}
 anchor.dispose=()=>{
  state='closed'
  events.abort()
  cancelIntro()
  clearTimeout(attention);clearTimeout(enable);clearTimeout(settle)
  target.removeAttribute('aria-describedby')
  for(const a of anchor.getAnimations({subtree:true}))a.cancel()
  anchor.remove()
 }
 function spring(k,c){
  const dt=1/1200,pts=[0];let x=0,v=0,t=0,i=0;
  while(t<2.5){const a=-k*(x-1)-c*v;v+=a*dt;x+=v*dt;t+=dt;i++;
    if(i%20===0){pts.push(x);if(Math.abs(x-1)<6e-4&&Math.abs(v)<0.02)break}}
  pts[pts.length-1]=1;
  return{p:pts,dur:Math.round(t*1000),resp:2*Math.PI/Math.sqrt(k),zeta:c/(2*Math.sqrt(k)),k,c};
}
 const rot=spring(220,12),scl=spring(380,26),buttonSpring=spring(420,20)
 function run(el,frames,duration,delay=0,easing='linear'){
  return el.animate(frames,{duration,delay,easing,fill:'backwards'})
 }
 function shine(){
  if(state!=='open'||reducedMotion())return
  const r=ok.getBoundingClientRect(),s=stage.getBoundingClientRect()
  if(!document.hidden&&!picker&&!lock&&!anchor.inert&&r.top>s.top&&r.bottom<s.bottom-88*scale){
   run(sheen,[{translate:'-40px 0'},{translate:'42px 0'}],750,0,'cubic-bezier(.45,0,.2,1)')
   run(face,[{filter:'brightness(1)'},{filter:'brightness(1.12)',offset:.5},{filter:'brightness(1)'}],750,0,'ease-in-out')
   run(chk,[{scale:'1'},{scale:'1.12',offset:.4},{scale:'1'}],340,300,'ease-in-out')
   run(glint,[{scale:'0',rotate:'0deg',opacity:1},{scale:'1',rotate:'45deg',opacity:1,offset:.45},{scale:'0',rotate:'90deg',opacity:0}],460,430,'cubic-bezier(.3,.7,.4,1)')
  }
  attention=setTimeout(shine,2400)
 }
 function show(){
  if(state!=='waiting'||ride||lock||picker||document.hidden||drag?.axis||anchor.inert||filters.city!=='Москва')return
  const {top,left,space}=position()
  if(top<36||left<6||space<4)return
  cancelIntro();clearTimeout(settle)
  anchor.hidden=false
  state='opening';haptic(15)
  target.setAttribute('aria-describedby','cityHint')
  function activate(){state='open';ok.disabled=false}
  if(reducedMotion()){
   run(tip,[{opacity:0},{opacity:1}],200,0,'ease-out')
   activate()
   return
  }
  run(tip,[{opacity:0},{opacity:1}],160,0,EASE_OUT)
  run(tip,rot.p.map(q=>({rotate:(-10*(1-q))+'deg'})),rot.dur)
  run(tip,scl.p.map(q=>({scale:String(.6+.4*q)})),scl.dur)
  run(txt,[{opacity:0,translate:'0 4px'},{opacity:1,translate:'0 0'}],240,110,EASE_OUT)
  run(ok,[{opacity:0},{opacity:1}],120,180,EASE_OUT)
  run(ok,buttonSpring.p.map(q=>({scale:String(.3+.7*q)})),buttonSpring.dur,180)
  const len=Math.ceil(chk.getTotalLength())+1
  chk.style.strokeDasharray=String(len)
  run(chk,[{strokeDashoffset:len},{strokeDashoffset:0}],260,320,'cubic-bezier(.3,.7,.3,1)')
  enable=setTimeout(activate,180)
  attention=setTimeout(shine,900)
 }
 function press(){
  if(state!=='open'||reducedMotion()||pressed)return
  pressed=ok.animate([{scale:getComputedStyle(ok).scale},{scale:'.88'}],{duration:90,easing:'ease-out',fill:'forwards'})
 }
 function release(){
  if(!pressed||state!=='open')return
  const from=getComputedStyle(ok).scale
  pressed.cancel();pressed=null
  run(ok,[{scale:from},{scale:'1'}],145,0,EASE_OUT)
 }
 ok.addEventListener('pointerdown',press)
 ok.addEventListener('pointercancel',release)
 ok.addEventListener('pointerleave',release)
 tip.addEventListener('click',e=>e.stopPropagation())
 ok.addEventListener('click',e=>{
  e.preventDefault();e.stopPropagation()
  if(state!=='open')return
  press()
  state='closing'
  const hadPlaces=filters.venues.length || filters.cinemas.length
  selectCity(filters,'Сочи')
  if(hadPlaces)showApplied(mode==='film')
  syncFilterIcon()
  clearTimeout(attention);clearTimeout(enable)
  events.abort();cancelIntro();clearTimeout(settle)
  if(document.activeElement===ok&&ok.matches(':focus-visible'))target.focus({preventScroll:true})
  ok.disabled=true
  target.removeAttribute('aria-describedby')
  const done=()=>{anchor.remove();state='closed'}
  if(reducedMotion()){
   run(tip,[{opacity:1},{opacity:0}],150,0,'ease-in').onfinish=done
   return
  }
  for(const el of [sheen,glint,face])el.getAnimations().forEach(a=>a.cancel())
  run(ring,[{scale:'1',opacity:1},{scale:'1.7',opacity:0}],260,0,EASE_OUT)
  const now=getComputedStyle(tip)
  const from={scale:now.scale==='none'?'1':now.scale,rotate:now.rotate==='none'?'0deg':now.rotate,opacity:now.opacity}
  tip.getAnimations().forEach(a=>a.cancel())
  const exit=tip.animate([from,{scale:'.6',rotate:'-8deg',opacity:0}],{duration:220,delay:70,easing:EASE_IN,fill:'both'})
  exit.onfinish=done
 })
 function position(){
  const rect=target.getBoundingClientRect(),visible=stage.getBoundingClientRect()
  const top=(rect.top-visible.top)/scale,left=(rect.left-visible.left)/scale
  return {top,left,space:H-108-(top+114)}
 }
 function cancelIntro(){
  clearTimeout(delay);cancelAnimationFrame(ride);ride=0
 }
 function queue(){
  if(state!=='waiting'||ride)return
  clearTimeout(settle)
  settle=setTimeout(show,175)
 }
 function start(){
  if(state!=='waiting'||document.hidden||lock||picker)return
  const {top,space}=position()
  if(top>=88&&space>=12){show();return}
  const distance=top<88?Math.round(top-Math.min(H*.57,H-241)):Math.ceil(19-space),from=view.scrollTop
  if(reducedMotion()){view.scrollTop=from+distance;queue();return}
  let begin
  function moveToFilter(t){
   if(document.hidden||lock||picker){cancelIntro();return}
   if(begin===undefined)begin=t
   const u=unit((t-begin)/610)
   view.scrollTop=from+distance*u*u*u*(10+u*(6*u-15))
   if(u<1)ride=requestAnimationFrame(moveToFilter)
   else{ride=0;queue()}
  }
  ride=requestAnimationFrame(moveToFilter)
 }
 // Clicking the copy, scrolling, or tapping outside never acknowledges the hint.
 function interrupt(){
  if(state==='waiting'){cancelIntro();queue()}
 }
 document.addEventListener('pointerdown',interrupt,{...opts,capture:true})
 document.addEventListener('wheel',interrupt,{...opts,capture:true})
 document.addEventListener('keydown',interrupt,{...opts,capture:true})
 view.addEventListener('scroll',queue,opts)
 window.addEventListener('resize',queue,opts)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelIntro();else queue()},opts)
 anchor.recheck=queue
 delay=setTimeout(start,wait)
}
