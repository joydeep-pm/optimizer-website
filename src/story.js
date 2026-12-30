// Scroll film for the trips feature. Structure borrowed from MotionSites' Mossline: fly in, land where the information is.
// The sun links the pictures: the clouds glide until their sun sits where the painting's sun is, then one fades into the other.
import {trips,answers} from './answers.js'
const $=s=>document.querySelector(s)
const film=$('#trips'),stage=$('.film-stage')
const still=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
const span=(s,a,b)=>{const t=clamp((s-a)/(b-a));return t*t*(3-2*t)}
// Middle and radius of the sun in each picture, in its own pixels.
const SKY={x:940,y:389,r:64}
// `phone` is the share of the picture cut from the left on a phone. `tint` is the wash behind white words.
const painted={
 tokyo:{phone:.62,sun:{x:767,y:354,r:53}},
 andaman:{phone:.76,tint:'8 66 128'},
 bali:{phone:.92,tint:'16 58 32'},
 paris:{phone:.56,tint:'8 20 48'},
 rajasthan:{phone:.83,tint:'74 22 14'},
 switzerland:{phone:.85,tint:'8 46 120'}
}
const WIDE=1536,TALL=1024,CLOSER=1.36
let W=0,H=0,s=0,frame=0,last=0,near=false,shown=painted.tokyo

function measure(){
 W=stage.clientWidth;H=stage.clientHeight
 // Laid out whole, not cropped, so there is more sky to show when it glides sideways on a phone.
 const c=Math.max(W/WIDE,H/TALL),img=parts.aloft.firstElementChild
 img.style.width=WIDE*c+'px';img.style.left=(W-WIDE*c)*(W<761?.66:.5)+'px';img.style.top=(H-TALL*c)/2+'px'
}
// Where a point of a picture lands on screen, once object-fit has cropped it.
function onScreen(point,across){
 const c=Math.max(W/WIDE,H/TALL)
 return {x:(W-WIDE*c)*across+point.x*c,y:(H-TALL*c)/2+point.y*c}
}
const show=(el,o,y)=>{el.style.opacity=o;el.style.transform='translate3d(0,'+y+'px,0)';el.style.visibility=o<.01?'hidden':'visible'}
const parts={one:$('.line-one'),two:$('.line-two'),land:$('.land'),aloft:$('.aloft'),painting:$('.painting')}
function draw(){
 const phone=W<761,from=onScreen(SKY,phone?.66:.5),to=shown.sun?onScreen(shown.sun,phone?shown.phone:.5):from
 const glide=span(s,.1,1.9),settle=span(s,2,2.95)
 parts.aloft.style.transformOrigin=from.x+'px '+from.y+'px'
 parts.aloft.style.transform='translate3d('+(to.x-from.x)*glide+'px,'+(to.y-from.y)*glide+'px,0) scale('+(1+(CLOSER-1)*glide)+')'
 const big=shown.sun?CLOSER*SKY.r/shown.sun.r:1.3
 parts.painting.style.transformOrigin=to.x+'px '+to.y+'px'
 parts.painting.style.transform='scale('+(big+(1-big)*settle)+')'
 parts.painting.style.opacity=span(s,1.75,2.3)
 show(parts.one,1-span(s,.4,.8),-60*span(s,.4,.8))
 show(parts.two,span(s,.95,1.25)*(1-span(s,1.6,1.9)),40*(1-span(s,.95,1.25))-60*span(s,1.6,1.9))
 show(parts.land,span(s,2.4,2.8),36*(1-span(s,2.4,2.8)))
 parts.land.inert=s<2.5
}
function goal(){return still.matches?4:clamp(-film.getBoundingClientRect().top/H,0,5)}
function tick(now){
 frame=0
 const dt=Math.min(60,now-last);last=now
 const g=goal();s+=(g-s)*(still.matches?1:1-Math.exp(-dt/110))
 if(Math.abs(g-s)<.0008)s=g
 draw()
 if(s!==g)wake()
}
function wake(){if(!frame&&near){last=last||performance.now();frame=requestAnimationFrame(tick)}}
function reset(){measure();s=goal();draw()}
new ResizeObserver(reset).observe(stage)
still.addEventListener('change',reset)
addEventListener('scroll',()=>{if(!frame)last=performance.now()-16;wake()},{passive:true})
new IntersectionObserver(([e])=>{near=e.isIntersecting;if(near){film.classList.add('near');wake()}},{rootMargin:'60% 0px'}).observe(film)

const slip=$('.slip'),picks=$('.picks')
picks.innerHTML=Object.entries(trips).map(([id,t])=>'<button type="button" data-trip="'+id+'">'+t.name+'</button>').join('')
function go(id){
 const t=trips[id]
 picks.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.trip===id))
 const old=[...parts.painting.children],next=document.createElement('div')
 next.className='scene'
 next.innerHTML='<img src="./trips/'+id+'.webp" width="1536" height="1024" alt="" draggable="false">'
 next.style.setProperty('--focus',painted[id].phone*100+'%')
 if(painted[id].tint){next.classList.add('deep');next.style.setProperty('--tint',painted[id].tint)}
 parts.painting.append(next)
 Promise.all([...next.children].map(i=>i.decode().catch(()=>{}))).then(()=>{
  // A slower picture must not replace a newer choice.
  if(picks.querySelector('[aria-pressed=true]').dataset.trip!==id)return next.remove()
  next.classList.add('in');shown=painted[id];parts.land.classList.toggle('white',!!shown.tint);draw()
  setTimeout(()=>old.forEach(e=>e.remove()),still.matches?0:650)
 })
 slip.innerHTML='<div class="slip-top"><b>'+t.name+'</b><span>'+t.month+'</span></div><strong>'+t.toGo+'</strong><div class="bar" style="--share:'+t.share+'%"><i></i></div><p>Your points cover '+t.covers+' of '+t.bill+'</p><p class="'+(t.late?'late':'ok')+'">'+t.when+'</p>'
}
picks.onclick=e=>{const b=e.target.closest('[data-trip]');if(b)go(b.dataset.trip)}
go('tokyo')
reset()

const list=$('#asks')
list.innerHTML=answers.map((a,i)=>'<h3><button type="button" class="ask" id="ask'+i+'" aria-controls="tell'+i+'" aria-expanded="false">'+a.q+'</button></h3><div class="tell '+(a.art||'')+'" id="tell'+i+'" role="region" aria-labelledby="ask'+i+'" hidden></div>').join('')
function fill(i,v=0){
 const a=answers[i],w=a.views[v]
 $('#tell'+i).innerHTML='<p class="setting">'+a.setting+'</p>'+(a.views.length>1?'<div class="swap">'+a.views.map((x,k)=>'<button type="button" data-view="'+k+'" aria-pressed="'+(k===v)+'">'+x.card+'</button>').join('')+'</div>':'')+
 (w.top||'')+'<div class="verdict" aria-live="polite"><h4>'+w.title+'</h4>'+w.html+'</div>'+(a.note?'<p class="aside">'+a.note+'</p>':'')
}
function open(i){
 list.querySelectorAll('.ask').forEach((b,k)=>{b.setAttribute('aria-expanded',k===i);$('#tell'+k).hidden=k!==i})
 fill(i)
}
list.onclick=e=>{
 const ask=e.target.closest('.ask'),view=e.target.closest('[data-view]')
 if(ask){
  const before=ask.getBoundingClientRect().top
  open(+ask.id.slice(3))
  // On a phone the open answer above closes, so keep the question under the finger.
  scrollBy({top:ask.getBoundingClientRect().top-before,behavior:'instant'})
 }
 if(view){
  const panel=view.closest('.tell'),v=+view.dataset.view
  fill(+panel.id.slice(4),v)
  panel.querySelector('[data-view="'+v+'"]').focus({preventScroll:true})
 }
}
open(0)
