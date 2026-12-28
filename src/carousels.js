/* Horizontal rails, hero, weekly picks and event ranking. */
function trackGesture(r,track,width){
 let x=0
 function set(a,motion){x=clamp(a,Math.min(0,r.offsetWidth-width()),0);track.style.transition=motion?'transform .38s '+ease:'none';move(track,x)
  if(r.id==='filterRail'){
   const hint=$('hintAnchor')
   if(hint){
    hint.style.transition=track.style.transition
    move(hint,x)
    hint.inert=x<-26
    hint.classList.toggle('away',hint.inert)
    if(!hint.inert)hint.recheck?.()
   }
  }
 }
 r.gesture={
  start(){let tx=getComputedStyle(track).transform;set(tx==='none'?0:new DOMMatrix(tx).m41,false);return x},
  drag(d,a){set(a+d,false)},end(v){set(x+v*160,true)}
 }
 r.reset=()=>set(0,true)
}
function rail(p,k,y,action){
 let w=art[k][2],h=art[k][3],r=box(p,k+'Rail',0,y,375,h,'rail'),track=box(r,'',0,0,w,h)
 svg(track,k);trackGesture(r,track,()=>w)
 if(action)action(track)
 return r
}
function dots(p,n,y,w){
 let d=box(p,'',0,y,w,10,'dots'),active=-1
 for(let i=0;i<n;i++)d.append(document.createElement('i'))
 const update=k=>{
  k=mod(Math.round(k),n)
  if(k===active)return
  active=k;[...d.children].forEach((el,i)=>el.classList.toggle('on',i===k))
 }
 update.node=d
 return update
}
// One card per gesture. A second drag picks up the current animation in place.
function pager(el,n,step,initial,draw,save,indicator){
 const interval=10000
 const isPoster=el.id==='hero'||el.id==='poster'
 let elapsed=0,previous=0
 function clock(now){
  if(!el.isConnected)return
  const paused=document.hidden||lock||picker||expanded||drag?.el===el||wheel===el.gesture||el.closest('[inert]')
  if(!paused&&previous)elapsed+=Math.min(now-previous,100)
  previous=now
  if(!paused)indicator.style.setProperty('--progress',unit(elapsed/interval))
  if(elapsed>=interval&&!paused&&!raf){elapsed=0;settle(1)}
  el.clock=requestAnimationFrame(clock)
 }
 const observer=new IntersectionObserver(([entry])=>{
  cancelAnimationFrame(el.clock)
  previous=0
  if(entry.intersectionRatio>=.45)el.clock=requestAnimationFrame(clock)
 },{threshold:.45})
 observer.observe(el)
 let base=initial,fraction=0,raf=0,target=0,pending=0
 function paint(t){
  fraction=clamp(t,-1,1)
  draw(base,fraction)
 }
 function settle(dir,v=0){
  cancelAnimationFrame(raf)
  if(dir&&elapsed){elapsed=0;if(fraction) haptic(8)}
  target=dir
  let from=fraction,start=performance.now(),len=Math.abs(dir-from)
  const isDeck=el.id==='fan'
  let duration=isDeck?clamp((dir?505:340)*Math.sqrt(len)-Math.min(1,Math.abs(v))*48,190,505):clamp((dir?430:300)*Math.sqrt(len)-Math.abs(v)*43,155,430)
  if(isPoster){
   duration=clamp((dir?590:410)*Math.sqrt(len)-Math.min(2,Math.abs(v))*68,185,590)
   if(reducedMotion())duration=1
  }
  if(el.id==='hero'&&!reducedMotion())duration=clamp((dir?740:390)*Math.sqrt(len)-Math.min(2,Math.abs(v))*92,190,740)
  const slope=clamp(-v*duration/(step*(dir-from||1)),0,isDeck?1.85:2.55)
  function tick(now){
   let t=unit((now-start)/duration),u=t*(slope+t*(3-2*slope+t*(slope-2)))
   // Match the release velocity and decelerate to zero without overshooting.
   if(isPoster&&el.id!=='hero')u=1-(1-t)**4*(1+(4-slope)*t)
   if(t<1){fraction=from+(dir-from)*u;draw(base,fraction);raf=requestAnimationFrame(tick)}
   else{
    base=mod(base+dir,n);fraction=target=raf=0;save(base);draw(base,0)
    if(pending){const next=pending;pending=0;settle(next)}
   }
  }
  raf=requestAnimationFrame(tick)
 }
 function stepBy(dir){
  if(raf&&target&&dir===target){pending=dir;return}
  settle(dir)
 }
 el.gesture={
  start(){cancelAnimationFrame(raf);raf=0;pending=0;return fraction},
  drag(d,a){paint(a-d/step)},
  end(v,a){
   let delta=fraction-a
   let fling=Math.abs(v)>.32&&Math.abs(delta)>.023
   let dir=fling?-Math.sign(v):Math.abs(fraction)>.235?Math.sign(fraction):0
   if(dir*fraction<0)dir=0
   settle(dir,v)
  }
 }
 el.onclick=e=>{
  if(e.target.closest('button,.weekBadgeZone')||e.target===el&&el.id==='fan')return
  let x=(e.clientX-el.getBoundingClientRect().left)/scale
  stepBy(x<el.offsetWidth*.36?-1:1)
 }
 el.tabIndex=0
 el.onkeydown=e=>{if(e.target===el&&['ArrowRight','ArrowLeft','Enter'].includes(e.key)){e.preventDefault();stepBy(e.key==='ArrowLeft'?-1:1)}}
 el.reset=()=>{
  cancelAnimationFrame(raf)
  base=initial;fraction=target=raf=pending=elapsed=0
  draw(base,0)
 }
 draw(base,0)
}
function fan(p,y){
 const r=box(p,'fan',0,y-6,375,316,'swipe')
 r.setAttribute('aria-label','Подборки недели')
 const weekDots=dots(p,5,y+303,375)
 const deck=Array.from({length:5},(_,i)=>{
  const card=box(r,'',81,8,213,286.7,'cover')
  // This exclusion follows the cover even when it rotates or moves to the side.
  box(card,'',159,0,54,59,'weekBadgeZone').setAttribute('aria-hidden','true')
  svg(card,'cover'+i,0,0,213,286.7);svg(card,'legend'+i,0,0,213,286.7)
  return card
 })
 // Each cover keeps its image and compositing layer as it settles.
 const echoes=deck.map(card=>{
  const copy=card.cloneNode(true)
  copy.style.pointerEvents="none"
  copy.style.opacity=0;copy.style.zIndex=8;r.append(copy)
  return copy
 })
 function pose(card,level,x,y,angle,z,turn=0,alpha=1,title=0){
  const style=card.style
  style.zIndex=level
  style.transform='translate3d('+px(x)+','+px(y)+',0) rotate('+angle+'deg) scale('+z+') perspective(860px) rotateY('+turn+'deg)'
  style.opacity=alpha
  card.lastChild.style.opacity=title
 }
 pager(r,5,174,week,(index,t)=>{
  const dir=t<0?-1:1,raw=Math.abs(t)
  const u=raw*(1+raw*(1-raw)),v=smooth(u)
  const relative=k=>deck[mod(index+dir*k,5)]
  const arc=Math.sin(Math.PI*u),lift=1-u
  // The rear cover crosses behind the deck while it is completely concealed.
  const side=u<.5?-1:1
  pose(relative(-2),1,dir*side*(59-24*arc),23,dir*side*(14-7*arc),.744,0,1-smooth((arc-.08)/.8))
  pose(relative(-1),u<.55?3:2,-dir*(37+22*v),12+11*v,-dir*(7+7*v),.865-.121*v)
  pose(relative(2),u<.55?2:3,dir*(59-22*v),23-11*v,dir*(14-7*v),.744+.121*v)
  const outgoing=relative(0),incoming=relative(1)
  const swapped=u>=.55
  weekDots(index+(swapped?dir:0))
  pose(outgoing,swapped?4:5,-dir*(37*u+54*arc),12*u+7*arc,-dir*(7*u+3*arc),1-.135*u-.065*arc,dir*23*arc,1,1-smooth((u-.42)/.34))
  pose(incoming,swapped?5:4,dir*(37*lift+35*arc),12*lift-arc,dir*(7*lift+1.8*arc),1-.135*lift-.038*arc,-dir*19*arc,1,smooth((u-.28)/.33))
  // Cross the overlap at peak separation, well before the end of the motion.
  const echo=echoes[mod(index+dir,5)]
  for(const layer of echoes)if(layer!==echo)layer.style.opacity=0
  echo.style.transform=incoming.style.transform
  echo.lastChild.style.opacity=incoming.lastChild.style.opacity
  echo.style.opacity=swapped?1-smooth((u-.55)/.07):smooth((u-.425)/.125)
 },i=>week=i,weekDots.node)
}
function ranking(p,y){
 const r=box(p,'ranking',20.5,y,334,355,'swipe')
 const bg=[],cards=[],numbers=[],labels=[],events=['Вальс-бостон','СЕНС','Лебединое озеро']
 r.setAttribute('role','region');r.setAttribute('aria-roledescription','карусель')
 for(let i=0;i<3;i++)bg.push(svg(r,'eventBG'+i))
 for(let i=0;i<3;i++){
  const c=box(r,'',87,72,160,157,'aux move')
  svg(c,'eventCover'+i)
  cards.push(c)
 }
 for(let i=0;i<3;i++){
  numbers.push(svg(r,'eventNo'+i));labels.push(svg(r,'eventText'+i,0,241))
 }
 const ds=dots(r,3,331,334)
 const describe=()=>r.setAttribute('aria-label','Лучшие события. №'+(rank+1)+' '+events[rank])
 describe()
 pager(r,3,175,rank,(base,t)=>{
  const q=base+t
  const distance=i=>mod(i-q+1.5,3)-1.5
  bg.forEach((layer,i)=>{
   layer.style.zIndex=i===base?-2:-1
   layer.style.opacity=i===base?1:1-smooth(Math.abs(distance(i)))
  })
  cards.forEach((c,i)=>{
   const d=distance(i),side=unit(Math.abs(d))
   c.style.transform='translate3d('+px(176*d)+','+px(side*10.5)+',0) rotate('+(d*8)+'deg) scale('+(1-.005*side)+')'
  })
  labels.forEach((l,i)=>{
   const d=distance(i),a=Math.abs(d)
   move(l,d*62,a*5);l.style.opacity=1-smooth(a/.75)
   move(numbers[i],d*28,-a*2);numbers[i].style.opacity=1-smooth(a/.69)
  })
  ds(q)
 },i=>{rank=i;describe()},ds.node)
}

function posters(parent,home=true){
 const w=home?375:335,h=home?568:387
 const rail=box(parent,home?'hero':'poster',0,0,375,h,'swipe')
 const inset=(375-w)/2,step=w+inset
 const items=home?['dora','hero']:['poster','summit','maserati']
 const progress=dots(parent,items.length,home?582:369,375)
 const slides=items.map((key,index)=>{
  const card=box(rail,'',inset,0,w,h,'bill '+key)
  if(key==='hero'||key==='poster'){
   svg(card,key).setAttribute('aria-label','Увидеть всё. Документальный, 2 ч 54 мин, 18+')
  }else{
   const [title,tags,copy]={
    dora:['Дора',['9 января, 18:00','Клуб Платформа','12+'],'Самая милая девчонка споёт для<br>тебя свои самые трогательные песни<br>о любви'],
    summit:['Вершина',['Триллер','1 ч 53 мин','18+'],'Чтобы покорить опасную высоту,<br>альпинисты разберутся с<br>собственным прошлым'],
    maserati:['Мазерати',['Драма','1 ч 32 мин','18+'],'Братья мечтают создать самый<br>быстрый автомобиль в мире']
   }[key]
   card.innerHTML='<img alt="" src="assets/images/'+key+'.webp"><section><strong>'+title+'</strong><p>'+tags.map(t=>'<span>'+t+'</span>').join('')+'</p>'+copy+'</section>'
   const icon=svg(card,home?'hero':'poster')
   icon.setAttribute('viewBox',home?'0 0 375 568':'20 395 335 387')
   icon.firstChild.setAttribute('href',home?'#recommendationBadge':'#cinemaHeart')
   if(home)icon.firstChild.setAttribute('y','273')
  }
  if(home){
   const label=box(card,'',128,key==='dora'?296:314,119,20,'recommendation')
   label.textContent='№'+(index+1)+' для вас'
   const price=key==='hero'?'340':'5 490'
   const buy=btn(card,'Билет от '+price+' ₽',102,493,171,44,()=>bottomPopup(false))
   if(key==='dora')buy.textContent=buy.getAttribute('aria-label')
  }
  if(home){
   const photo=card.firstChild
   if(key==='hero'){
    photo.firstChild.setAttribute('href','#heroBackdrop')
    svg(card,'hero').firstChild.setAttribute('href','#heroDetails')
   }
   const details=box(card,'',0,0,w,h,'heroDetails')
   while(photo.nextSibling!==details)details.append(photo.nextSibling)
  }
  return card
 })
 pager(rail,items.length,step,0,(index,t)=>{
  const amount=Math.abs(t),dir=Math.sign(t)
  const next=mod(index+dir,items.length)
  if(!home)progress.node.style.opacity=1-smooth(Math.min(amount,1-amount)*6)
  slides.forEach((card,i)=>{
   const front=i===index
   card.inert=!front
   card.style.visibility=front||i===next?'visible':'hidden'
   if(!front&&i!==next)return
   card.style.zIndex=front?2:1
   if(!home){
    // Leave the 20px gutter between cards, clipping only at the screen edge.
    move(card,((front?0:dir)-t)*step)
    return
   }
   // Reveal the photos independently so two sets of type never overlap.
   const distance=front?amount:1-amount
   const shift=(front?-dir:dir)*distance
   const photo=card.firstChild,details=card.lastChild
   const edge=amount*132
   const blur=5*smooth(1-Math.abs(2*amount-1))
   photo.style.filter=blur?'blur('+px(blur)+')':'none'
   card.style.maskImage=front&&amount
    ? 'linear-gradient(to '+(dir>0?'left':'right')+',transparent '+(edge-32)+'%,black '+edge+'%)'
    : 'none'
   photo.style.transform='translate3d('+px(shift*17)+',0,0) scale('+(1+.115*distance)+')'
   details.style.opacity=1-smooth((distance-.12)/.37)
   move(details,shift*52,0)
  })
  progress(index+t)
 },()=>{},progress.node)
}
