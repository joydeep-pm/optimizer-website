// Scroll film for the trips feature. Structure borrowed from MotionSites' Mossline: fly in, land where the information is.
// Painted trips fill the whole stage. The rest are the app's own Blender renders.
import {trips,answers} from './answers.js'
const $=s=>document.querySelector(s)
const film=$('#trips'),stage=$('.film-stage'),view=$('.view'),cabin=$('.cabin')
const still=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
const span=(s,a,b)=>{const t=clamp((s-a)/(b-a));return t*t*(3-2*t)}
// Where the opening sits in window.webp, from the app's TripWindow.
const HOLE={left:.156,right:.796,top:.057,bottom:.702},RATIO=1.42
const midX=(HOLE.left+HOLE.right)/2,midY=(HOLE.top+HOLE.bottom)/2
const painted=['tokyo']
let W=0,H=0,box,s=0,frame=0,last=0,near=false

function measure(){
 W=stage.clientWidth;H=stage.clientHeight
 const phone=W<761
 const height=phone?Math.min(H*.86,W*1.5):Math.min(H*1.16,W*.86)
 const width=height/RATIO
 const cx=phone?W/2:W*.7,cy=phone?H*.63:H*.53
 box={width,height,cx,cy,most:1.75*Math.max(W/(width*(HOLE.right-HOLE.left)),H/(height*(HOLE.bottom-HOLE.top)))}
 cabin.style.width=width+'px';cabin.style.height=height+'px'
}
const show=(el,o,y)=>{el.style.opacity=o;el.style.transform='translate3d(0,'+y+'px,0)';el.style.visibility=o<.01?'hidden':'visible'}
const parts={one:$('.line-one'),two:$('.line-two'),land:$('.land'),place:$('.place'),painting:$('.painting'),sun:$('.sun'),back:$('.clouds.back'),front:$('.clouds.front')}
function draw(){
 const zoom=span(s,.35,1.75),scale=box.most**zoom
 const cx=box.cx+(W/2-box.cx)*zoom,cy=box.cy+(H/2-box.cy)*zoom
 const w=box.width*scale,h=box.height*scale
 cabin.style.transform='translate3d('+(cx-w*midX)+'px,'+(cy-h*midY)+'px,0) scale('+scale+')'
 cabin.style.visibility=zoom>=1?'hidden':'visible'
 // A little wider than the opening, so the edge hides under the rim.
 const over=w*.012
 const l=cx-w*(midX-HOLE.left)-over,r=W-(cx+w*(HOLE.right-midX))-over,t=cy-h*(midY-HOLE.top)-over,b=H-(cy+h*(HOLE.bottom-midY))-over
 view.style.clipPath=zoom>=1?'none':'inset('+t+'px '+r+'px '+b+'px '+l+'px round '+w*.24+'px)'
 const rise=span(s,2.05,2.95),day=span(s,2.15,3)
 stage.style.setProperty('--day',day)
 show(parts.one,1-span(s,.35,.8),-60*span(s,.35,.8))
 show(parts.two,span(s,1.45,1.8)*(1-span(s,2.2,2.5)),40*(1-span(s,1.45,1.8))-70*span(s,2.2,2.5))
 show(parts.land,span(s,2.7,3.05),36*(1-span(s,2.7,3.05)))
 parts.land.inert=s<2.8
 parts.place.style.transform='translate3d(0,'+(1-rise)*H*.95+'px,0) scale('+(.9+.1*rise)+')'
 const isPainted=stage.classList.contains('painted')
 parts.painting.style.opacity=span(s,1.95,2.6)
 parts.sun.style.opacity=isPainted?1-span(s,1.6,2):1
 parts.painting.style.transform='scale('+(1.14-.14*span(s,1.85,3.2))+')'
 parts.sun.style.transform='translate3d(0,'+(-H*.12*span(s,0,1.8)-H*(W<761?.1:.24)*day)+'px,0)'
 parts.back.style.transform='translate3d('+-W*.02*s+'px,'+(H*.16*span(s,1,2.1)+H*.1*rise)+'px,0)'
 parts.front.style.transform='translate3d('+W*.025*(s-3)+'px,'+((1-rise)*H*.55+(isPainted?rise*H*.6:0))+'px,0)'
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
 const paint=painted.includes(id),home=paint?parts.painting:parts.place
 const old=[...parts.place.children,...parts.painting.children]
 const next=document.createElement('div')
 next.className='scene'
 next.innerHTML=paint?'<img src="./trips/'+id+'.webp" width="1536" height="1024" alt="" draggable="false">':['dawn','day'].map(k=>'<img class="'+k+'" src="./app/'+id+'_'+k+'.webp" width="810" height="920" alt="" draggable="false">').join('')
 home.append(next)
 Promise.all([...next.children].map(i=>i.decode().catch(()=>{}))).then(()=>{
  next.classList.add('in');stage.classList.toggle('painted',paint);draw()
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
