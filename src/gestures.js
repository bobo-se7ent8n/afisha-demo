/* Pointer, wheel, keyboard and hash interactions. */
let drag=null,skip=0,wheel,wd=0,wt
function finishWheel(){
 clearTimeout(wt)
 if(wheel)wheel.end(0,wheel.base)
 wheel=null
}
stage.addEventListener('pointerdown',e=>{
 if(picker||e.button||lock||!e.isPrimary)return
 finishWheel()
 cancelAnimationFrame(frame)
 let el=e.target.closest('.weekBadgeZone')||e.target.id==='fan'?null:e.target.closest('.swipe,.rail')
 drag={el,inertZone:!el&&!!e.target.closest('#fan'),gesture:el?.gesture,x:e.clientX,y:e.clientY,prev:0,t:performance.now(),v:0,scroll:view.scrollTop,mouse:e.pointerType==='mouse',id:e.pointerId}
})
stage.addEventListener('pointermove',e=>{
 let g=drag;if(!g||g.id!==e.pointerId)return
 let dx=(e.clientX-g.x)/scale,dy=(e.clientY-g.y)/scale
 if(!g.axis){
  if(Math.hypot(dx,dy)<5)return
  if(g.inertZone&&Math.abs(dx)>Math.abs(dy)){g.axis='blocked';return}
  g.axis=Math.abs(dx)>Math.abs(dy)&&g.gesture?'x':'y'
  if(g.axis==='x')g.a=g.gesture.start()
  else if(!g.mouse){drag=null;return}
  stage.setPointerCapture(e.pointerId)
 }
 if(g.axis==='blocked')return
 let d=g.axis==='x'?dx:dy,t=performance.now()
 g.v=.4*g.v+.6*(d-g.prev)/Math.max(t-g.t,6);g.prev=d;g.t=t
 if(g.axis==='x')g.gesture.drag(dx,g.a);else view.scrollTop=g.scroll-dy
})
function release(e){
 let g=drag;if(!g||g.id!==e.pointerId)return;drag=null;if(!g.axis&&!g.inertZone)return
 skip=performance.now()+85
 if(!g.axis||g.axis==='blocked')return
 let v=performance.now()-g.t>85||e.type==='pointercancel'?0:clamp(g.v,-3,3)
 if(g.axis==='x')g.gesture.end(v,g.a)
 else{function glide(){view.scrollTop-=v*16;v*=.92;if(Math.abs(v)>.035)frame=requestAnimationFrame(glide)}glide()}
}
window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release)
stage.addEventListener('click',e=>{
 if(picker)return
 if(ticketMotion&&e.target.closest('#ticketTap,#handle'))return
 if(performance.now()<skip||lock){e.preventDefault();e.stopPropagation()}
},true)
stage.addEventListener('wheel',e=>{
 if(picker)return
 cancelAnimationFrame(frame)
 if(lock){e.preventDefault();return}
 let el=e.target.closest('.weekBadgeZone')||e.target.id==='fan'?null:e.target.closest('.swipe,.rail')
 if(!el||(!e.shiftKey&&Math.abs(e.deltaX)<=Math.abs(e.deltaY)))return
 e.preventDefault();let g=el.gesture
 if(wheel!==g){finishWheel();wheel=g;wd=0;g.base=g.start()}
 wd-=(e.deltaX||e.deltaY)*(e.deltaMode===1?14:1)/scale;g.drag(wd,g.base)
 clearTimeout(wt);wt=setTimeout(finishWheel,94)
},{passive:false})
addEventListener('keydown',e=>{
 if(picker){picker.handleKeys(e);return}
 if(e.key==='Escape'){if(lock&&!ticketMotion)return;if(expanded)toggle();else if(mode!=='home')setFilm(false,'close');else if(day>=0)pick(day)}
 if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&/^[1-5]$/.test(e.key))selectScreen(Number(e.key)-1)
})
addEventListener('hashchange',()=>selectScreen(screensByHash[location.hash]??0))
