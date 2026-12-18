'use strict'
const $ = s => document.querySelector(s)
const season = window.SEASON
const pad = n => String(n).padStart(2,'0')
const icon = (s,style='') => '<svg aria-hidden="true" class="'+style+'"><use href="#'+s+'"/></svg>'
const asset = file => 'assets/'+file
const node = (el,cls='',value='') => Object.assign(document.createElement(el),{className:cls,textContent:value})
const link = (item,cls='') => Object.assign(node('a',cls),{href:item.url,rel:'noopener noreferrer',target:'_blank'})
const cta = (item,label,second=false) => {
  const a=link(item,'cta'+(second?' secondary':''))
  a.innerHTML=icon('play')
  a.append(label)
  return a
}
const last=season.episodes.at(-1), teaser=last.kind==='teaser'?last:null
const count=season.episodes.length-(teaser?1:0)
document.body.dataset.theme=season.theme
$('#landscape').src=asset(season.cover)
$('#insta').href=season.episodes[Math.max(count-1,0)].url
$('#insta').title='Открыть последнюю публикацию в Instagram'
$('#kicker').append('Сезон '+pad(season.number))
$('#kicker').insertAdjacentHTML('beforeend',icon('star'))
$('#kicker').append(season.total+' '+(season.total%10===1&&season.total%100!==11?'серия':season.total%10>=2&&season.total%10<=4&&![12,13,14].includes(season.total%100)?'серии':'серий'))
if(season.lettering) $('h1').append(Object.assign(node('img'),{src:asset(season.lettering),alt:season.title}))
else $('h1').textContent=season.title
document.title=season.title+' · Красный лес'
$('#intro').textContent=season.description
if(count)$('#buttons').append(cta(season.episodes[count-1],'Смотреть '+count+' серию'))
if(teaser)$('#buttons').append(cta(teaser,'Тизер '+(count+1)+' серии',!!count))
$('.rhythm').innerHTML=icon('star')
$('.rhythm').append(count===season.total?'Сезон завершён':season.rhythm)
if(count===season.total){
  $('#final').hidden=false
  $('#final').append(node('h3','', 'Все сказки сезона вышли'))
  if(season.special)$('#final').append(cta(season.special,season.special.title))
  if(season.next)$('#final').append(cta(season.next,season.next.title,true))
}
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'))
$('nav').onclick=()=>{$('nav').classList.remove('open');$('#menu').setAttribute('aria-expanded',false)}
// Обложки закрытых окон рисуются только из их номера.
function winter(n){
 let seed=n+123
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 let path='<svg preserveAspectRatio="none" aria-hidden="true" class="forest" viewBox="0 0 300 350">'
 for(let i=0;i<93;i++){
   let x=rand()*300,y=rand()*267
   if(x>82 && x<218 && y>78 && y<248) continue
   path+='<circle fill="#f5d8ac" cx="'+x+'" cy="'+y+'" r="'+(.25+rand()*1.1)+'" opacity="'+(.2+rand()*.5)+'"/>'
 }
 for(let i=0;i<3;i++){
   path+='<g fill="'+['#43516c','#1a283f','#0b1323'][i]+'" opacity="'+[.5,.84,1][i]+'">'
   for(let j=-1;j<=15;j++){
     const x=j*22+rand()*12, h=(40+rand()*60+Math.pow((x-150)/150,2)*80)*(1-i*.18)
     path+='<path transform="translate('+x+' 352) scale('+(h/100)+')" d="M0-100L-9-74H-6L-16-50H-10L-22-27H-16L-30 0H30L16-27H22L10-50H16L6-74H9Z"/>'
   }
   path+='</g>'
 }
 return path+'</svg>'
}
let page=Math.max(0,Math.floor((season.episodes.length-1)/4)), expanded=false
const size=4, pages=Math.ceil(season.total/size)
function calendar(){
  $('#grid').replaceChildren()
  $('#pages').replaceChildren()
  const from=expanded?0:page*size,to=expanded?season.total:Math.min(from+size,season.total)
  for(let i=from;i<to;i++){
    const e=season.episodes[i], num=pad(i+1)
    let el
    if(e){
      const active=e.kind==='episode'
      el=link(e,'card');el.append(Object.assign(node('img'),{src:asset(e.image),alt:''}))
      el.firstChild.style.objectPosition=e.position||'center'
      const h=node('div','number','Серия '+num)
      h.append(node('span','tag '+e.kind,active?'Вышла':'Скоро'))
      const info=node('div'), action=node('div','c-cta')
      action.innerHTML=icon('play')
      action.append(active?'Смотреть серию':'Смотреть тизер')
      info.append(node('strong','',e.title),action)
      el.append(h,info)
      el.setAttribute('aria-label','Серия '+num+'. '+e.title+'. '+action.textContent+' в Instagram')
    }else{
      el=node('div','card locked')
      el.setAttribute('aria-label','Серия '+num+' пока закрыта')
      el.innerHTML=winter(i)+icon('star','gem')+'<strong>'+num+'</strong>'+icon('lock')
    }
    $('#grid').append(el)
  }
  $('#all').textContent=expanded?'Свернуть':'Все '+season.total
  $('#all').setAttribute('aria-expanded',expanded)
  $('.pager .prev').disabled=expanded||!page
  $('.pager .more').disabled=expanded||page>=pages-1
  if(!expanded)for(let j=0;j<pages;j++){
    const dot=node('button')
    dot.setAttribute('aria-label','Серии '+(j*size+1)+'–'+Math.min((j+1)*size,season.total))
    if(j===page)dot.setAttribute('aria-current','page')
    dot.onclick=()=>{page=j;calendar();$('#pages').children[page].focus({preventScroll:true})}
    $('#pages').append(dot)
  }
}
$('#all').onclick=()=>{expanded=!expanded;calendar()}
$('.pager .prev').onclick=()=>{page--;calendar()}
$('.pager .more').onclick=()=>{page++;calendar()}
calendar()
let start=null
$('#grid').addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true})
$('#grid').addEventListener('touchend',e=>{
 if(!start||expanded)return
 let dx=start.clientX-e.changedTouches[0].clientX,dy=start.clientY-e.changedTouches[0].clientY
 if(Math.abs(dx)>65&&Math.abs(dx)>1.5*Math.abs(dy)){page=Math.min(pages-1,Math.max(0,page+Math.sign(dx)));calendar()}
 start=null
})
const dialog=$('dialog')
let kind,index,still=matchMedia('(prefers-reduced-motion: reduce)').matches
function portrait(i){
 const x=node('span','portrait')
 x.style.backgroundImage='url("'+asset('cast-'+i+'.webp')+'")'
 return x
}
function act(x){
 if(!still)x.animate([{backgroundPosition:'0% 50%'},{backgroundPosition:'100% 50%'}],{duration:1120,easing:'steps(13,end)'})
}
function show(k,i){
 kind=k;index=(i+season[k].length)%season[k].length
 const [a,b,c]=season[k][index],target=$('#detail'),heading=node('h3')
 target.replaceChildren();heading.id='heading'
 if(k==='cast'){
   const face=portrait(index);heading.textContent=a
   target.append(face,heading,node('p','',b),node('blockquote','',c));act(face)
 }else{
   const go=link(season.episodes[c-1],'small-link')
   go.textContent=(season.episodes[c-1].kind==='episode'?'Серия ':'Тизер серии ')+pad(c)+' в Instagram ↗'
   heading.textContent=b
   target.append(Object.assign(node('img'),{src:asset(a),alt:b}),heading,go)
 }
 $('#counter').textContent=pad(index+1)+' / '+pad(season[k].length)
 if(!dialog.open)dialog.showModal()
}
season.cast.forEach(([name],i)=>{
 const b=node('button'),face=portrait(i)
 b.append(face,node('b','',name))
 b.onclick=()=>show('cast',i)
 b.onmouseenter=b.onfocus=()=>act(face)
 $('#cast').append(b)
})
season.stills.forEach(([file,caption],i)=>{
 const b=node('button')
 b.append(Object.assign(node('img'),{alt:caption,src:asset(file),loading:'lazy',width:720,height:1280}))
 b.firstChild.style.height='auto';b.onclick=()=>show('stills',i)
 $('#gallery').append(b)
})
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog&&!(dialog.getBoundingClientRect().left<=e.clientX&&e.clientX<=dialog.getBoundingClientRect().right&&dialog.getBoundingClientRect().top<=e.clientY&&e.clientY<=dialog.getBoundingClientRect().bottom))dialog.close()}
$('dialog .prev').onclick=()=>show(kind,index-1)
$('dialog .more').onclick=()=>show(kind,index+1)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')$('nav').click()
 if(dialog.open&&['ArrowLeft','ArrowRight'].includes(e.key))show(kind,index+(e.key==='ArrowRight'?1:-1))
})
const flakes=$('#snow'),ctx=flakes.getContext('2d'),glow=$('#light')
const ps=Array.from({length:88},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6])
let frame,beat=0
function place(){
 let w=flakes.width=flakes.clientWidth,h=flakes.height=flakes.clientHeight
 const xratio=parseFloat(getComputedStyle($('#landscape')).objectPosition)/100
 const ratio=1902/827, W=Math.max(w,h*ratio),H=W/ratio
 glow.style.left=(.64*W+(w-W)*xratio)+'px'
 glow.style.top=(.43*H+(h-H)/2)+'px'
 glow.hidden=season.theme!=='winter'
}
function tick(ms){
 if(still)return
 frame=requestAnimationFrame(tick)
 if(ms-beat<42)return
 beat=ms
 let w=flakes.width,h=flakes.height
 if(flakes.getBoundingClientRect().bottom<=0||dialog.open)return
 const t=ms/1000
 ctx.clearRect(0,0,w,h)
 for(const [x,y,z,a] of ps){
   ctx.fillStyle='rgba(255,239,198,'+(.32+.18*Math.sin(t+a)+.19*z)+')'
   ctx.beginPath()
   ctx.arc((x*w+13*Math.sin(t*.31+a)+w+t*4)%w,(y*h+t*(5+z*15))%h,.45+z*z*1.6,0,Math.PI*2)
   ctx.fill()
 }
}
function motion(){
 document.body.classList.toggle('still',still)
 const label=still?'Включить анимацию':'Остановить анимацию'
 $('#motion').title=label;$('#motion').setAttribute('aria-label',label)
 cancelAnimationFrame(frame)
 ctx.clearRect(0,0,flakes.width,flakes.height)
 if(!still)frame=requestAnimationFrame(tick)
 else document.querySelectorAll('.portrait').forEach(p=>p.getAnimations().forEach(a=>a.cancel()))
}
place();window.addEventListener('resize',place)
$('#motion').onclick=()=>{still=!still;motion()}
motion()
let step=0
setInterval(()=>{if(!document.hidden&&!dialog.open){const faces=$('#cast').querySelectorAll('.portrait');if(faces.length){const f=faces[step++%faces.length];if(f.getBoundingClientRect().top<innerHeight&&f.getBoundingClientRect().bottom>0)act(f)}}},2200)
