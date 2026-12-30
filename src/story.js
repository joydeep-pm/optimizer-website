// Scroll film for the trips feature. Structure borrowed from MotionSites' Mossline: fly in, land where the information is.
// A dark cabin, out through its window, down a canyon of clouds, into the place.
import {trips,answers} from './answers.js'
const $=s=>document.querySelector(s)
const film=$('#trips'),stage=$('.film-stage')
const still=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
const span=(s,a,b)=>{const t=clamp((s-a)/(b-a));return t*t*(3-2*t)}
// In pixels of the 1536 by 1024 pictures: the plane in the clouds, and the opening in the cabin window.
const WIDE=1536,TALL=1024,PLANE={x:1098,y:387},HOLE={x:1062,y:416,w:548,h:668}
// Give a new picture a new `file` name, or returning visitors keep seeing the old one. `phone` is the share of the picture cut from the left on a phone. `drop` moves it down there, clear of the words. `tint` is the wash behind the words, which are white unless the picture is `light`.
const painted={
 tokyo:{file:'tokyo-fuji',phone:.62,tint:'234 219 222',light:true},
 andaman:{phone:.76,tint:'8 66 128'},
 bali:{phone:.92,tint:'16 58 32'},
 paris:{file:'paris-balcony',phone:.84,drop:'12%',tint:'250 241 226',light:true},
 rajasthan:{phone:.83,drop:'12%',tint:'74 22 14'},
 switzerland:{phone:.85,tint:'8 46 120'}
}
let W=0,H=0,s=0,frame=0,last=0,near=false,hole,plane,through

function lay(img,c,x,y){img.style.width=WIDE*c+'px';img.style.left=x+'px';img.style.top=y+'px'}
function measure(){
 W=stage.clientWidth;H=stage.clientHeight
 const phone=W<761,cover=Math.max(W/WIDE,H/TALL)
 const left=(W-WIDE*cover)*(phone?.81:.6),top=(H-TALL*cover)/2
 lay(parts.aloft.firstElementChild,cover,left,top)
 plane={x:left+PLANE.x*cover,y:top+PLANE.y*cover}
 // On a phone the cabin is smaller and sits at the foot of the screen, with plain wall above it for the words.
 const c=phone?Math.max(W/WIDE,H*.56/TALL):cover
 const x=phone?Math.max(W/2-HOLE.x*c,W-WIDE*c):left,y=phone?H-TALL*c:top
 lay(parts.cabin.firstElementChild,c,x,y)
 parts.cabin.style.setProperty('--top',y+'px');parts.cabin.style.setProperty('--fade',TALL*c*.07+'px')
 hole={x:x+HOLE.x*c,y:y+HOLE.y*c}
 parts.cabin.style.transformOrigin=hole.x+'px '+hole.y+'px'
 parts.aloft.style.transformOrigin=plane.x+'px '+plane.y+'px'
 through=1.45*Math.max(W/(HOLE.w*c),H/(HOLE.h*c))
}
const show=(el,o,y)=>{el.style.opacity=o;el.style.transform='translate3d(0,'+y+'px,0)';el.style.visibility=o<.01?'hidden':'visible'}
const parts={one:$('.line-one'),two:$('.line-two'),land:$('.land'),aloft:$('.aloft'),painting:$('.painting'),cabin:$('.cabin')}
function draw(){
 const out=span(s,.95,2.1),scale=through**out
 parts.cabin.style.transform='translate3d('+(W/2-hole.x)*out+'px,'+(H/2-hole.y)*out+'px,0) scale('+scale+')'
 parts.cabin.style.visibility=out>=1?'hidden':'visible'
 // The plane starts in the middle of the window, then the view opens to the whole sky and keeps moving towards it.
 const back=1-out,push=1.1+.12*clamp(s/2)+.4*span(s,1.6,3)
 parts.aloft.style.transform='translate3d('+(hole.x-plane.x)*back+'px,'+(hole.y-plane.y)*back+'px,0) scale('+push+')'
 parts.painting.style.opacity=span(s,2.45,2.95)
 parts.painting.style.transform='scale('+(1+.05*span(s,2.45,3.6))+')'
 show(parts.one,1-span(s,.3,.5),-40*span(s,.3,.5))
 parts.one.inert=s>.4
 show(parts.two,span(s,.5,.72)*(1-span(s,1.2,1.45)),40*(1-span(s,.5,.72))-50*span(s,1.2,1.45))
 show(parts.land,span(s,2.85,3.2),36*(1-span(s,2.85,3.2)))
 parts.land.inert=s<2.95
}
// With animations turned off there is no flight: the cabin, then the place.
function goal(){return still.matches?(film.getBoundingClientRect().top<-H*.35?4:0):clamp(-film.getBoundingClientRect().top/H,0,5)}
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

// Example payments, worked out by the app's own engine on 30 December 2026. They play once, then wait for a tap.
const payments=[['Dinner out','₹6,000','HSBC Premier','₹180'],['Food delivery','₹900','HDFC Swiggy','₹90'],['New clothes','₹7,000','Axis Flipkart','₹525'],['Flight booking','₹28,000','Axis Atlas','₹1,400']]
const pay=$('#pay');let turn=0
function showPayment(){
 const [what,cost,card,back]=payments[turn%payments.length]
 pay.innerHTML='<span><em>'+what+'</em><b>'+cost+'</b></span><span><em>Pay with</em><b>'+card+'</b></span><span><em>You earn</em><b>'+back+'</b></span>'
}
showPayment()
const playing=still.matches?0:setInterval(()=>{turn++;showPayment();if(turn===payments.length-1)clearInterval(playing)},2600)
pay.onclick=()=>{clearInterval(playing);turn++;showPayment()}

const slip=$('.slip'),picks=$('.picks')
picks.innerHTML=Object.entries(trips).map(([id,t])=>'<button type="button" data-trip="'+id+'">'+t.name+'</button>').join('')
function go(id){
 const t=trips[id]
 picks.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.trip===id))
 const old=[...parts.painting.children],next=document.createElement('div')
 next.className='scene'
 next.innerHTML='<img src="./trips/'+(painted[id].file||id)+'.webp" width="1536" height="1024" alt="" draggable="false">'
 next.style.setProperty('--focus',painted[id].phone*100+'%')
 if(painted[id].drop)next.style.setProperty('--drop',painted[id].drop)
 next.style.setProperty('--tint',painted[id].tint)
 parts.painting.append(next)
 Promise.all([...next.children].map(i=>i.decode().catch(()=>{}))).then(()=>{
  // A slower picture must not replace a newer choice.
  if(picks.querySelector('[aria-pressed=true]').dataset.trip!==id)return next.remove()
  next.classList.add('in');parts.land.classList.toggle('white',!painted[id].light)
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
