/* Home/cinema layouts, header and transitions. */
// Keep both the visible layout and the bottom of the scroll area in sync.
const belowWeek=20
const chatY=644+belowWeek
const titleY=chatY+327
const rankingY=titleY+art.eventTitle[3]
const belowRank=rankingY-1264
const homeHeight=2890+belowRank
const filmHeight=2366-128-43
const screenHeight=()=>mode==='home'?homeHeight:filmHeight
function render(){
 view.onscroll=null;content.replaceChildren();head.replaceChildren();hide=0
 offset=hasTicket?260:128
 makeTicket()
 svg(content,'bank',0,0,375,128).id='bank'
 btn(content,'Выгода',128,60,115,48,()=>bottomPopup(true)).id='benefit'
 let sheet=box(content,'sheet',0,offset,375,homeHeight)
 let flow=box(sheet,'flow',0,0,375,homeHeight)
 posters(box(box(flow,'heroWrap',0,0,375,606),'heroPane',0,0,375,606))
 calendar(flow)
 let body=box(flow,'body',0,732,375,homeHeight-732)
 suggestionCard(body,'ask',0,'Какой вечер устроим?',['С друзьями, до 1500 ₽','В пятницу вдвоем джаз','Сегодня без компании, удиви меня'])
 svg(body,'weekTitle',0,261);fan(body,337)
 svg(body,'chat',0,chatY)
 const best=svg(body,'eventTitle',0,titleY)
 best.id='bestTitle'
 best.setAttribute('role','heading')
 best.setAttribute('aria-level','2')
 best.setAttribute('aria-label','Лучшие события')
 ranking(body,rankingY)
 svg(body,'cinema',0,1641+belowRank)
 btn(body,'Сходим в кино?',12,1644+belowRank,220,52,()=>setFilm(true,'section'))
 rail(body,'movies',1697+belowRank,tr=>btn(tr,'Перейти в кино',0,0,540,285,()=>setFilm(true,'section')))
 mountPreferences(body)
 let feed=box(flow,'filmBody',0,754,375,1971)
 posters(feed,false)
 const theaterTitle=svg(feed,'theaterTitle',0,404)
 theaterTitle.setAttribute('role','heading');theaterTitle.setAttribute('aria-label','Кинотеатры')
 const venues=rail(feed,'theaters',444)
 venues.setAttribute('aria-label','Кинотеатры');venues.setAttribute('role','region')
 suggestionCard(feed,'assistant',537,'Найду сеанс за минуту',['Боевик на вечер','Мультфильм для детей','Кино поблизости'])
 for(let i=0;i<3;i++){
  let title=svg(feed,'title'+i,0,823+i*354)
  title.setAttribute('role','heading');title.setAttribute('aria-label',['Бестселлеры','С семьёй','Комедии'][i])
  rail(feed,'row'+i,879+i*354)
 }
 mountHead()
 const closeBtn=btn(head,'Закрыть',315,16,47,47,()=>{
  if(mobileDemo())return bottomPopup(true)
  if(expanded)toggle()
  else if(mode!=='home')setFilm(false,'close')
  else if(day>=0)pick(day)
  else view.scrollTo({top:0,behavior:'smooth'})
 })
 closeBtn.id='closeHeader'
 btn(head,'Свернуть билет',55,0,198,23,()=>{if(expanded)toggle()}).id='handle'
 setLayout(0);drawHeader()
 view.onscroll=scrollHead
}
// One set of vector controls keeps the title and outlines in register.
let headParts,headValue,headTarget,glass,glassTarget,lightSide,headerFrame=0,lastPaint=0
function mountHead(){
 cancelAnimationFrame(headerFrame);headerFrame=0
 const artLayer=svg(head,'light'),group=$('art-light').cloneNode(true)
 group.removeAttribute('id');artLayer.replaceChildren(group)
 const [title,heartPlate,heart,right,cross,handle]=group.children
 heartPlate.remove();heart.remove()
 headParts=[title,right,cross,handle]
 lightSide=mode!=='home'
 headValue=headTarget=+lightSide
 glass=glassTarget=0
}
function drawHeader(){
 const [title,right,cross,handle]=headParts
 const t=headValue,d=1-t
 const mix=(a,b,v=t)=>Math.round(a+(b-a)*v)
 const shade=(v,a)=>'rgba('+mix(13,252,v)+','+mix(6,252,v)+','+mix(9,252,v)+','+a+')'
 const tone=t*d*.39,alpha=glass*(.86+.12*t)
 head.style.background=glass<.002?'transparent':'linear-gradient('+shade(t-tone,alpha)+','+shade(t+tone,alpha)+')'
 head.style.backdropFilter=glass<.002?'none':'blur('+px(glass*16)+')'
 const ink=smooth((t-.25)/.34)
 const k=mix(255,3,ink),g=mix(255,111,ink)
 title.style.fill='rgb('+k+','+k+','+(k+mix(0,3,ink))+')'
 title.style.fillOpacity=.94-.06*t
 title.setAttribute('transform','translate('+d+' '+(-2*d)+')')
 handle.style.opacity=t+(expanded?.88*d:0)
 handle.style.fill=expanded&&t<.4?'white':'#050B2C'
 const fill='rgba('+mix(231,38)+','+mix(231,55)+','+mix(248,88)+','+(.18-.12*t)+')'
 right.style.fill=fill;right.style.fillOpacity=1
 cross.firstElementChild.style.fill='rgb('+g+','+g+','+mix(255,119,ink)+')'
 const tr='translate('+(331.8-.8*t)+' '+(164+8*t)+') scale(1.2) translate(-335 -168)'
 right.setAttribute('transform',tr);cross.setAttribute('transform',tr)
 move($('closeHeader'),-6.7-.8*t,-3.5+8*t)
}
function tintFrame(now){
 const dt=clamp(now-lastPaint,1,lock?250:36);lastPaint=now
 const approach=(v,to,tau)=>Math.abs(v-to)<.0015?to:v+(to-v)*(1-Math.exp(-dt/tau))
 headValue=approach(headValue,headTarget,88)
 glass=approach(glass,glassTarget,63)
 drawHeader()
 headerFrame=headValue===headTarget&&glass===glassTarget?0:requestAnimationFrame(tintFrame)
}
function fitTicketNav(){
 const covered=expanded&&H+view.scrollTop<692
 $('foot').classList.toggle('underTicket',covered)
 $('foot').inert=covered
}
function scrollHead(){
 fitTicketNav()
 let y=Math.max(0,view.scrollTop),d=y-last;last=y
 hide=y<=offset?0:clamp(hide+d*1.45,0,76)
 // Blend through a 156 px zone around the banner's lower edge.
 // The small deadband keeps the ink legible when scrolling stops halfway.
 const distance=y-offset-568+34
 if(mode!=='home'||distance>5)lightSide=true
 else if(distance< -5)lightSide=false
 const p=mode==='home'?smooth(.5+distance/156):1
 headTarget=.68*p+.32*Number(lightSide)
 glassTarget=smooth((y-offset)/56)
 if(!headerFrame&&(headValue!==headTarget||glass!==glassTarget)){
  lastPaint=performance.now();headerFrame=requestAnimationFrame(tintFrame)
 }
 move(head,0,Math.max(0,offset-y)-hide)
}
function setLayout(y){
 const home=mode==='home',height=screenHeight()
 if(!home)$('poster').reset()
 markScreen()
 $('sheet').classList.toggle('withBanner',home)
 $('sheet').classList.toggle('withTicket',hasTicketHeader())
 $('sheet').style.height=px(height)
 $('sheet').style.borderRadius=home&&!hasTicketHeader()?'0':'32px 32px 0 0'
 content.style.height=px(offset+height)
 move($('flow'),0,home?0:-530)
 $('heroWrap').style.opacity=$('body').style.opacity=home?1:0
 $('filmBody').style.opacity=home?0:1
 $('body').inert=$('heroWrap').inert=!home
 $('filmBody').inert=home
 $('body').style.visibility=$('heroWrap').style.visibility=home?'visible':'hidden'
 $('filmBody').style.visibility=home?'hidden':'visible'
 $('handle').hidden=!expanded
 view.scrollTop=y;last=view.scrollTop;hide=0;scrollHead()
}
function startMotion(){
 cancelAnimationFrame(frame);drag=null;lock=true;stage.classList.add('busy')
}
function finishMotion(){
 lock=false;stage.classList.remove('busy');resumeScreen()
}
async function releaseFilms(){
 const flow=$('flow'),poster=$('filmBody'),hero=$('heroWrap'),shell=$('sheet')
 const startY=offset+76-view.scrollTop,top=Math.max(0,offset-view.scrollTop)-hide
 const bankY=-view.scrollTop
 // Let the filter visibly release before unfolding the home poster.
 paintFilters(true,false);$('filterRail').reset()
 await anim(poster,[{opacity:1},{opacity:.84}],148,105).finished
 mode='home';homeY=0;setLayout(0)
 const shift=top-offset,travel=606-(startY-top)
 const settings={duration:530,easing:'cubic-bezier(.32,.04,.16,1)',fill:'backwards'}
 const vertical=y=>'translate3d(0,'+px(y)+',0)'
 for(const el of [shell,head]){
  el.animate([{translate:'0 '+px(shift)},{translate:'0 0'}],settings)
 }
 if(top>0&&!hasTicketHeader())shell.animate([{clipPath:'inset(0 round 32px 32px 0 0)'},{clipPath:'inset(0 round 0px 0px 0 0)'}],{...settings,duration:305})
 for(const el of [$('bank'),$('ticketGroup')]){
  if(!el.hidden)el.animate([{translate:'0 '+px(bankY)},{translate:'0 0'}],settings)
 }
 flow.animate([{transform:vertical(-travel)},{transform:vertical(0)}],settings)
 const reveal=$('heroPane').animate([{transform:vertical(travel)},{transform:vertical(0)}],settings)
 hero.animate([{opacity:0},{opacity:1}],{...settings,duration:220})
 $('hero').animate([{scale:'1.035'},{scale:'1'}],settings)
 poster.style.visibility='visible'
 poster.animate([{opacity:.84},{opacity:0}],{...settings,duration:255})
 $('body').animate([{opacity:0},{opacity:1}],{...settings,duration:280,delay:165})
 await reveal.finished
 poster.style.visibility='hidden'
 finishMotion()
}
async function setFilm(active,source){
 if(lock||picker||active===(mode==='film'))return
 if(expanded){await toggle();if(expanded||lock)return}
 startMotion()
 if(active&&tooltipDemo){
  $('hintAnchor')?.dispose()
  tooltipDemo=false
 }
 if(source!=='filterPanel'){
  if(active)filters.venues=[]
  else{filters.cinemas=[];filters.genres=[]}
 }
 if(!active&&source==='filter')return releaseFilms()
 const before=view.scrollTop,oldHeadY=Math.max(0,offset-before)-hide
 const oldCalTop=offset+(active?606:76)-before
 if(active)homeY=before
 const viaChip=source==='filter'
 mode=active?'film':'home'
 const dest=active||source==='home'?0:homeY
 $('filterRail').reset();paintFilters(true)
 setLayout(dest)
 const after=view.scrollTop,delta=after-before
 let incoming=active?$('filmBody'):$('body'),outgoing=active?$('body'):$('filmBody')
 const continuous=viaChip&&Math.abs(delta)<995&&oldCalTop>-160&&oldCalTop<H
 let end
 if(continuous){
  let duration=475,lag=85
  outgoing.style.visibility='visible'
  $('heroWrap').style.visibility='visible'
  for(const el of [$('sheet'),$('bank'),$('ticketGroup')]){
   if(!el.hidden)end=anim(el,[{translate:'0 '+px(delta)},{translate:'0 0'}],duration,lag)
  }
  anim(head,[{translate:'0 '+px(oldHeadY-Math.max(0,offset-after))},{translate:'0 0'}],duration,lag)
  anim($('flow'),[{translate:'0 '+px(active?530:-530)},{translate:'0 0'}],duration,lag)
  anim($('heroWrap'),active?[{opacity:1},{opacity:0}]:[{opacity:0},{opacity:1}],active?310:420,active?85:125)
  anim(outgoing,[{opacity:1,translate:'0 0'},{opacity:0,translate:'0 -12px'}],165,45)
  anim(incoming,[{opacity:0,translate:'0 20px'},{opacity:1,translate:'0 0'}],365,175)
  if(active){
   anim($('poster'),[{scale:'.962',opacity:.2},{scale:'1',opacity:1}],385,170)
   anim($('theatersRail'),[{translate:'0 15px',opacity:0},{translate:'0 0'}],330,230)
  }
 }else{
  end=anim($('sheet'),[{opacity:.4,translate:'0 14px'},{opacity:1,translate:'0 0'}],340)
  anim(incoming,[{opacity:0,translate:'0 24px'},{opacity:1,translate:'0 0'}],315,70)
 }
 await end.finished
 outgoing.style.visibility='hidden';$('heroWrap').style.visibility=active?'hidden':'visible'
 finishMotion()
}
