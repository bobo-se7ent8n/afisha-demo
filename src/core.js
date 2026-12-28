/* App state, viewport sizing, shared helpers. */
const $=id=>document.getElementById(id),stage=$('stage'),view=$('scroll'),content=$('content'),head=$('head')
const screensByHash={'#home':0,'#ticket':1,'#tooltip':2,'#kino':3,'#films':3,'#kino-ticket':4}
const initialScreen=screensByHash[location.hash]??0
let tooltipDemo=initialScreen===2
let scale,H,mode=initialScreen>=3?'film':'home',hasTicket=initialScreen===1||initialScreen===4,day=-1,expanded=false,offset=128,last=0,hide=0,homeY=0,week=0,rank=0,frame,lock=false
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),ease='cubic-bezier(.22,.76,.2,1)',px=x=>x+'px',move=(el,x,y=0)=>el.style.transform='translate3d('+x+'px,'+y+'px,0)'
function size(){
 const wide=innerWidth>=700
 const h=wide?Math.min(844,innerHeight-72):innerHeight
 const w=wide?Math.min(375,h*375/844,innerWidth-305):Math.min(480,innerWidth,h*.61)
 scale=w/375;H=h/scale
 Object.assign(stage.parentNode.style,{width:px(w),height:px(h)})
 Object.assign(stage.style,{height:px(H),transform:'scale('+scale+')'})
}
size();addEventListener('resize',()=>{size();fitTicketNav()})
function box(parent,id,x,y,w,h,cls='',tag='div'){
 const el=document.createElement(tag);if(id)el.id=id;el.className=cls
 Object.assign(el.style,{left:px(x),top:px(y),width:px(w),height:px(h)})
 parent.append(el);return el
}
function svg(p,k,x=0,y=0,w,h){
 const [a,b,c,d]=art[k];w=w||c;h=h||d*w/c
 p.insertAdjacentHTML('beforeend','<svg fill="none" style="left:'+px(x)+';top:'+px(y)+'" viewBox="'+[a,b,c,d].join(' ')+'" width="'+w+'" height="'+h+'" preserveAspectRatio="none"><use href="#art-'+k+'"/></svg>')
 return p.lastChild
}
function btn(p,title,x,y,w,h,fn){
 let el=box(p,'',x,y,w,h,'','button');el.setAttribute('aria-label',title);el.onclick=fn;return el
}
function anim(el,keys,duration=440,delay=0){return el.animate(keys,{duration,delay,easing:ease,fill:'backwards'})}
const unit=x=>clamp(x,0,1),smooth=x=>unit(x)**2*(3-2*unit(x)),mod=(k,n)=>(k%n+n)%n
