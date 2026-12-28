/* Editable mock data, filter sheet and filter chips. */
// Local demonstration data. Dates use the same displayed week as the calendar.
const venueBook={
 'Москва':{
  venues:[
   ['Кинопарк Москино (Краснопахорское)','Краснопахорский р-н, квартал № 107, ул. Лиозновой'],
   ['Gipsy','Болотная наб., 3/4, стр. 2'],
   ['TAU','Рязанский просп., 8а, стр. 10'],
   ['Atmosphere','Шмитовский пр-д, 32а, стр. 1'],
   ['Live Арена','Одинцовский р-н, г. п. Новоивановское, ул. Западная, 145'],
   ['ВТБ Арена','Ленинградский просп., 36'],
   ['VK Stadium','Ленинградский просп., 80, корп. 17'],
   ['Большой театр','Театральная пл., 1'],['Музей Москвы','Зубовский б-р, 2']
  ],
  cinemas:[
   ['Формула Кино на Кутузовском','Кутузовский просп., 57, ТРЦ «Океания», 4-й этаж'],
   ['Синема Парк Метрополис на Войковской','Ленинградское ш., 16а, стр. 4, ТЦ «Метрополис», 3-й этаж'],
   ['Пять звёзд на Новокузнецкой','Большой Овчинниковский пер., 16, галерея «Аркадия», 3 этаж'],
   ['Каро 11 Октябрь','ул. Новый Арбат, 24'],
   ['Каро Sky 17 Авиапарк','Ходынский бульв., 4, ТЦ «Авиапарк», 4-й этаж'],
   ['Художественный','Арбатская пл., 14, стр. 1'],
   ['Пионер','Кутузовский просп., 21'],['Иллюзион','Котельническая наб., 1/15']
  ]},
 'Сочи':{
  venues:[['Зимний театр','Театральная ул., 2'],['Концертный зал «Фестивальный»','ул. Орджоникидзе, 5'],['Зал органной и камерной музыки','Курортный просп., 32']],
  cinemas:[['КИНО МореМолл','ул. Новая Заря, 7'],['City Stars Plaza','Адлер, ул. Кирова, 58'],['Комсомолец','Адлер, ул. Ульянова, 58']]},
 'Санкт-Петербург':{
  venues:[['Мариинский театр','Театральная пл., 1'],['БКЗ «Октябрьский»','Лиговский просп., 6'],['Новая Голландия','наб. Адмиралтейского канала, 2']],
  cinemas:[['Аврора','Невский просп., 60'],['Родина','Караванная ул., 12'],['Дом кино','Караванная ул., 12']]},
 'Казань':{
  venues:[['Татарский театр оперы и балета','пл. Свободы, 2'],['Культурный центр «Смена»','ул. Бурхана Шахиди, 7']],
  cinemas:[['Киномакс-Тандем','просп. Ибрагимова, 56'],['Мир','ул. Достоевского, 30']]},
 'Екатеринбург':{
  venues:[['Урал Опера Балет','просп. Ленина, 46а'],['Ельцин Центр','ул. Бориса Ельцина, 3']],
  cinemas:[['Салют','ул. Толмачёва, 12'],['Космос','ул. Дзержинского, 2']]},
 'Новосибирск':{
  venues:[['НОВАТ','Красный просп., 36'],['Глобус','Каменская ул., 1']],
  cinemas:[['Победа','ул. Ленина, 7'],['Синема Парк Галерея','ул. Гоголя, 13']]}
}
const eventTypes=['Кино','Концерт','Театр','Выставка','Стендап','Цирк','Спорт','Экскурсия']
const cinemaGenres=['Драма','Комедия','Триллер','Боевик','Приключения','Мультфильм','Фантастика','Документальный']
const signs={
 search:'<circle cx="10.6" cy="10.6" r="7.2"/><path d="m16 16 5 5"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 back:'<path d="m15 5-7 7 7 7"/>',
 next:'<path d="m9 5 7 7-7 7"/>',
 check:'<path d="m4 12 5 5 11-11"/>',
 down:'<path d="m5.6 9 6.4 6.4L18.4 9"/>',
 fill:'<path d="M18 18 6 6m0 0h10M6 6v10"/>'
}
const icon14=name=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+signs[name]+'</svg>'
const normal=value=>value.toLocaleLowerCase('ru').replace(/ё/g,'е').trim()
const matches14=(entry,q)=>normal(q).split(/\s+/).every(w=>normal(entry.join(' ')).includes(w))
function searchBox(id,label){
 return '<div class="fSearch">'+icon14('search')+'<input id="'+id+'" aria-label="'+label+'" placeholder="'+label+'" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" maxlength="90"><button class="fErase" hidden aria-label="Очистить поиск"><span>'+icon14('close')+'</span></button></div>'
}
function openFilters(){
 if(lock||picker)return
 finishWheel();drag=null;cancelAnimationFrame(frame)
 const trigger=$('filterIcon'),parts=[view,head,$('foot')]
 const layer=document.createElement('aside')
 layer.id='eventShade'
 function field(id,title){
  return `<section class="fBlock" id="${id}Block" aria-labelledby="${id}Title">
   <h3 id="${id}Title">${title}</h3>
   <button class="fPlace" id="${id}Picker"><span class="fValue"></span><span class="fMore" hidden></span>${icon14('down')}</button>
  </section>`
 }
 layer.innerHTML=`<section id="eventSheet" role="dialog" aria-modal="true" aria-labelledby="filterTitle" tabindex="-1">
  <section class="fPage" id="mainFilters" tabindex="-1">
   <header class="fHead">
    <button class="fMini fBack" aria-label="Назад" hidden>${icon14('back')}</button>
    <h2 id="filterTitle">Фильтры</h2>
    <button id="clearDetail" class="fReset" hidden>Сбросить</button>
    <button id="clearFilters" class="fReset" hidden>Сбросить</button>
    <button id="dismissFilters" class="fMini" aria-label="Закрыть фильтры"><span>${icon14('close')}</span></button>
   </header>
   <section class="fBody" id="filterBody">
    ${field('city','Город')}
    <section class="fBlock" aria-labelledby="whenTitle">
     <h3 id="whenTitle">Когда</h3>
     <div class="fOptions" id="quickDates">
      <button class="fChip" id="thisDay">Сегодня</button>
      <button class="fChip" id="nextDay">Завтра</button>
      <button class="fChip" id="weekends">Выходные</button>
      <button class="fChip" id="customDate" aria-label="Выберите дату"><span id="customDateLabel">Выберите дату</span>${icon14('down')}</button>
     </div>
    </section>
    ${field('type','Тип события')}
    <section class="fGenreBox" id="genreArea" inert><div class="fGenreClip">${field('genre','Жанр')}</div></section>
    ${field('place','Место')}
   </section>
   <footer class="fFooter"><button class="fMain" id="showFiltered">Показать</button></footer>
  </section>
 </section>`
 stage.append(layer)
 const sheet=$('eventSheet'),page=$('mainFilters'),body=$('filterBody')
 const controller={handleKeys,dismiss:()=>closeSheet(false)}
 let state=JSON.parse(JSON.stringify(filters)),date=currentDate(),cinema=mode==='film'
 let detail=null,closing=false,swipe=null,changing=false,detailKeys=null,pop=null
 const reduce=reducedMotion(),pressed=(el,on)=>el.setAttribute('aria-pressed',String(on))
 const slide=(el,frames,dur,curve=ease)=>el.animate(frames,{duration:reduce?1:dur,easing:curve})
 const key=()=>cinema?'cinemas':'venues'
 picker=controller
 trigger.setAttribute('aria-expanded','true')
 page.focus({preventScroll:true});parts.forEach(p=>p.inert=true)
 stage.classList.add('picking')
 const hadTags=!!document.querySelector('#filterRail .toggleTag[aria-pressed=true]')
 let resetTags=false
 function updateReset(){
  $('clearFilters').hidden=!(date!==null||state.weekend||cinema||state.city!=='Москва'||state.types.length||state.venues.length||hadTags&&!resetTags)
 }
 function showDates(){
  pressed($('thisDay'),date===firstWeek)
  pressed($('nextDay'),date===firstWeek+DAY)
  pressed($('weekends'),state.weekend)
  const custom=date!==null&&date!==firstWeek&&date!==firstWeek+DAY
  $('customDateLabel').textContent=custom?shortDate(date):'Выберите дату'
  $('customDate').setAttribute('aria-label',custom?shortDate(date)+', изменить дату':'Выберите дату')
  pressed($('customDate'),custom)
  updateReset()
 }
 function setDate(ts){
  state.weekend=false;date=date===ts?null:ts;showDates()
 }
 $('thisDay').onclick=()=>setDate(firstWeek)
 $('nextDay').onclick=()=>setDate(firstWeek+DAY)
 $('weekends').onclick=()=>{date=null;state.weekend=!state.weekend;showDates()}
 function toggleItem(arr,item){
  const pos=arr.indexOf(item)
  if(pos===-1)arr.push(item);else arr.splice(pos,1)
 }
 function drawField(id,values,placeholder){
  const btn=$(id+'Picker'),more=btn.querySelector('.fMore')
  btn.querySelector('.fValue').textContent=values[0]||placeholder
  btn.classList.toggle('selected',values.length>0&&id!=='city')
  more.hidden=values.length<2
  more.textContent=more.hidden?'':'+'+(values.length-1)
  btn.setAttribute('aria-label',$(id+'Title').textContent+', '+(values.join(', ')||placeholder))
 }
 function paintForm(){
  showDates()
  drawField('type',cinema?['Кино',...state.types]:state.types,'Выберите тип события')
  drawField('genre',state.genres,'Выберите жанр')
  $('placeTitle').textContent=cinema?'Кинотеатры':'Место'
  drawField('place',state[key()],cinema?'Выберите кинотеатр':'Выберите место')
  drawField('city',[state.city],'')
  $('genreArea').inert=!cinema
  $('genreArea').classList.toggle('shown',cinema)
  sheet.classList.toggle('filmFilters',cinema)
 }
 $('clearFilters').onclick=()=>{
  state=emptyFilters();date=null;cinema=false;resetTags=true
  paintForm();body.scrollTo({top:0,behavior:reduce?'instant':'smooth'})
 }
 $('dismissFilters').onclick=()=>closeSheet(false)
 // The header, action and sheet stay in place. Only the current form is mounted.
 const header=page.querySelector('.fHead'),title=$('filterTitle'),footer=page.querySelector('.fFooter')
 const back=header.querySelector('.fBack'),reset=$('clearFilters'),closeButton=$('dismissFilters')
 const saveButton=$('showFiltered'),clear=$('clearDetail')
 const submit=()=>closeSheet(true)
 saveButton.onclick=submit
 function enterChoice(label,from,height,markup,save,keys=null){
  const prevScroll=body.scrollTop
  detail=page;detailKeys=keys
  body.remove()
  footer.insertAdjacentHTML('beforebegin',markup)
  const fields=[...page.children].filter(el=>el!==header&&el!==footer)
  const calendar=!!keys
  page.classList.toggle('editingDate',calendar)
  header.classList.add('fHeader2')
  title.textContent=label
  back.hidden=false
  reset.hidden=closeButton.hidden=clear.hidden=true
  saveButton.textContent='Готово'
  if(!calendar)sheet.style.height='calc('+px(height-24)+' + var(--safe))'
  page.focus({preventScroll:true})
  function reveal(nodes,dir){
   for(const el of nodes){
    el.getAnimations().filter(a=>a.id==='fieldSwitch').forEach(a=>a.cancel())
    const a=slide(el,[{opacity:0,translate:px(dir*24)+' 0'},{opacity:1,translate:'0 0'}],230)
    a.id='fieldSwitch'
   }
  }
  reveal([...fields,title],1)
  pop=(commit,value)=>{
   if(!detail||closing||changing)return
   changing=true
   if(document.activeElement?.tagName==='INPUT')document.activeElement.blur()
   fields.forEach(el=>el.remove())
   page.classList.remove('editingDate')
   header.classList.remove('fHeader2')
   title.textContent='Фильтры'
   back.hidden=clear.hidden=true
   closeButton.hidden=false
   clear.onclick=back.onclick=null
   saveButton.onclick=submit
   saveButton.textContent='Показать'
   footer.before(body)
   if(commit)save(value)
   paintForm()
   sheet.style.height=''
   body.scrollTop=prevScroll
   from.focus({preventScroll:true})
   reveal([body,title],-1)
   detail=null;pop=null;detailKeys=null;changing=false
  }
  back.onclick=()=>pop(false)
  saveButton.onclick=()=>pop(true)
 }
 $('customDate').onclick=()=>{
  if(detail||closing||changing)return
  openPicker({
   owner:controller,trigger:$('customDate'),original:date,
   mount(markup,keys){
    enterChoice('Выбор даты',$('customDate'),null,markup,ts=>{date=ts;state.weekend=false},keys)
    return page
   },
   close(commit,ts){pop(commit,ts)}
  })
 }
 function row(parent,label,address){
  const b=document.createElement('button')
  b.className='fRow'
  const copy=document.createElement('span')
  copy.className='fCopy'
  const name=document.createElement('strong')
  name.textContent=label;copy.append(name)
  if(address){const sub=document.createElement('small');sub.textContent=address;copy.append(sub)}
  b.append(copy);parent.append(b);return b
 }
 function openDetail(kind){
  if(detail||closing||changing)return
  const city=kind==='city',venue=kind==='place',isType=kind==='type'
  const from=$(kind+'Picker'),title=$(kind+'Title').textContent
  const entries=venue?venueBook[state.city][key()]:(city?Object.keys(venueBook):isType?eventTypes:cinemaGenres).map(name=>[name])
  let chosen=city?[state.city]:isType?(cinema?['Кино',...state.types]:[...state.types]):[...state[venue?key():'genres']]
  const queryId=kind+'Query'
  const placeholder=city?'Поиск города':isType?'Поиск по типу события':venue?(cinema?'Название кинотеатра или адрес':'Название площадки или адрес'):''
  const fields=(placeholder?'<section class="fSubSearch">'+searchBox(queryId,placeholder)+'</section>':'')+
   `<section class="fList" id="choiceList" role="${city?'radiogroup':'group'}" aria-label="${title}"></section>`
  // The search field occupies 66 px and replaces the 4 px inset above plain lists.
  const height=venue?764:76+(placeholder?66:4)+entries.length*56+8+88
  enterChoice(title,from,height,fields,()=>{
   if(city){
    selectCity(state,chosen[0])
   }else if(isType){
    cinema=chosen.includes('Кино')
    state.types=chosen.filter(t=>t!=='Кино')
   }else state[venue?key():'genres']=chosen
  })
  const input=placeholder?$(queryId):null,list=$('choiceList')
  if(input)input.setAttribute('aria-controls',list.id)
  const aliases=city?{'Москва':'мск','Санкт-Петербург':'спб питер','Екатеринбург':'екб','Новосибирск':'нск'}:isType?{'Кино':'фильм фильмы','Стендап':'стэндап'}:{}
  function matching(entry){
   if(venue)return matches14(entry,input.value)
   const text=normal(entry[0]+' '+(aliases[entry[0]]||'')).replace(/[-‐‑–—]/g,' ')
   return normal(input.value).split(/[\s\-‐‑–—]+/).every(word=>text.includes(word))
  }
  function paintRows(){
   list.replaceChildren()
   clear.hidden=city||!chosen.length
   const found=input?entries.filter(matching):entries
   if(!found.length){
    const msg=document.createElement('p')
    msg.className='fEmpty';msg.setAttribute('role','status');msg.textContent='Ничего не найдено';list.append(msg)
   }
   for(const [name,addr] of found){
    const b=row(list,name,addr)
    b.setAttribute('role',city?'radio':'checkbox')
    b.setAttribute('aria-checked',String(chosen.includes(name)))
    b.insertAdjacentHTML('beforeend','<span class="fCheck'+(city?' fRadio':'')+'">'+icon14('check')+'</span>')
    b.onclick=()=>{
     if(city){
      chosen=[name]
      for(const c of list.querySelectorAll('button'))c.setAttribute('aria-checked',c===b)
     }else{
      toggleItem(chosen,name)
      b.setAttribute('aria-checked',chosen.includes(name))
      clear.hidden=!chosen.length
     }
    }
   }
  }
  clear.onclick=()=>{chosen=[];paintRows()}
  if(input){
   const erase=input.nextElementSibling
   input.oninput=()=>{erase.hidden=!input.value;paintRows();list.scrollTop=0}
   erase.onclick=()=>{input.value='';input.oninput();input.focus({preventScroll:true})}
   erase.onmousedown=e=>e.preventDefault()
   input.onkeydown=e=>{
    if(e.isComposing)return
    if(e.key==='Escape'&&input.value){
     e.preventDefault();e.stopPropagation();erase.click()
    }else if(e.key==='Enter'){e.preventDefault();input.blur()}
   }
  }
  paintRows()
 }
 for(const k of ['type','genre','place','city'])$(k+'Picker').onclick=()=>openDetail(k)
 function handleKeys(e){
  if(closing||changing)return
  if(detailKeys){detailKeys(e);return}
  if(e.key==='Escape'){
   e.preventDefault()
   if(detail)pop(false)
   else closeSheet(false)
  }
  if(e.key==='Tab'){
   const all=[...(detail||page).querySelectorAll('button,input')].filter(b=>!b.closest('[hidden],[inert]')&&!b.disabled)
   const i=all.indexOf(document.activeElement)
   e.preventDefault();all[(i+(e.shiftKey?(i<0?0:-1):1)+all.length)%all.length].focus()
  }
 }
 async function closeSheet(commit){
  if(closing)return
  closing=true
  if(document.activeElement?.tagName==='INPUT')document.activeElement.blur()
  const pos=getComputedStyle(sheet).transform
  const shade=getComputedStyle(layer).backgroundColor
  sheet.getAnimations().forEach(a=>a.cancel());layer.getAnimations().forEach(a=>a.cancel())
  const curve='cubic-bezier(.36,0,.48,1)'
  slide(layer,[{backgroundColor:shade},{backgroundColor:'rgba(0,0,0,0)'}],233)
  await slide(sheet,[{transform:pos},{transform:'translateY(102%)'}],233,curve).finished
  const apply=commit&&nextScreen===null
  const changedDate=date!==currentDate()||state.weekend!==filters.weekend
  if(apply){
   if(resetTags){
    for(const b of document.querySelectorAll('#filterRail .toggleTag')){
     b.classList.remove('tagSelected');b.setAttribute('aria-pressed','false')
    }
   }
   if(cinema)state.venues=[]
   else{state.genres=[];state.cinemas=[]}
   filters=state
   if($('hintAnchor'))$('hintAnchor').classList.toggle('differentCity',filters.city!=='Москва')
   if(changedDate){
    if(date!==null){monday=date-weekday(date)*DAY;pick(weekday(date),true)}
    else{
     day=-1
     if(state.weekend||resetTags)monday=monthFocus=firstWeek
     refreshWeek();paintDay()
    }
   }
   $('filterRail').reset()
   paintFilters(false)
  }
  layer.remove();parts.forEach(p=>p.inert=false)
  stage.classList.remove('picking');trigger.setAttribute('aria-expanded','false')
  picker=null;trigger.focus({preventScroll:true})
  if(apply){
   if(cinema!==(mode==='film'))await setFilm(cinema,'filter')
   if(changedDate&&nextScreen===null)await updateDateTicket()
  }
  resumeScreen()
 }
 // Swipe down on the sheet heading to discard a draft.
 sheet.addEventListener('pointerdown',e=>{
  if(!e.target.closest('.fHead')||e.target.closest('button')||closing||e.button||!e.isPrimary)return
  swipe={id:e.pointerId,start:e.clientY,delta:0};sheet.setPointerCapture(e.pointerId)
 })
 sheet.addEventListener('pointermove',e=>{
  if(!swipe||swipe.id!==e.pointerId)return
  swipe.delta=Math.max(0,(e.clientY-swipe.start)/scale)
  sheet.style.transform='translateY('+px(swipe.delta)+')'
 })
 function endSwipe(e){
  if(!swipe||swipe.id!==e.pointerId)return
  const close=swipe.delta>73&&e.type==='pointerup'
  swipe=null
  if(close)closeSheet(false)
  else{const pos=sheet.style.transform;sheet.style.transform='';if(pos)slide(sheet,[{transform:pos},{transform:'translateY(0)'}],190)}
 }
 sheet.addEventListener('pointerup',endSwipe);sheet.addEventListener('pointercancel',endSwipe)
 layer.onclick=e=>{if(e.target===layer)closeSheet(false)}
 paintForm()
 slide(layer,[{backgroundColor:'rgba(0,0,0,0)'},{backgroundColor:'rgba(0,0,0,.48)'}],235)
 slide(sheet,[{transform:'translateY(101%)'},{transform:'translateY(0)'}],385,'cubic-bezier(.2,.86,.2,1)')
}

function positionTags(active,motion){
 const film=$('filmFilter'),month=$('calendarButton')
 move(film,active?-(monthWidth+6):0)
 move(month,active?96:0)
 if(!motion||reducedMotion())return
 month.animate([{opacity:1},{opacity:.03,offset:.28},{opacity:.03,offset:.54},{opacity:1}],{duration:340,easing:'linear'})
 const lift=(el,dy)=>el.animate([{translate:'0 0'},{translate:'0 '+px(dy),offset:.38},{translate:'0 0'}],{duration:340,easing:'ease-in-out'})
 lift(film,-6);lift(month,6)
}
function paintFilters(motion,active=mode!=='home'){
 let film=$('filmFilter')
 film.classList.toggle('ink',active);film.setAttribute('aria-pressed',active)
 syncFilterIcon(active)
 positionTags(active,motion)
 film.style.width=active?'90px':'100px'
 move(film.lastElementChild,active?-10:0)
 showApplied(active)
 let a=active?$('homeTail'):$('filmTail'),b=active?$('filmTail'):$('homeTail')
 a.inert=true;b.inert=false
 a.style.opacity=0;b.style.opacity=1
 if(motion){
  anim(film,active?[{scale:'.94'},{scale:'1.025',offset:.65},{scale:'1'}]:[{scale:'.93'},{scale:'1.035',offset:.53},{scale:'1'}],320)
  anim(film.children[1],[{scale:'1',rotate:'0deg'},{scale:'1.19',rotate:'-10deg',offset:.42},{scale:'1',rotate:'0deg'}],345)
  anim(a,[{opacity:1,translate:'0 0'},{opacity:0,translate:'0 -8px'}],130)
  anim(b,[{opacity:0,translate:'10px 8px'},{opacity:1,translate:'0 0'}],250,95)
 }
}
