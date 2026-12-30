// Scroll film for the trips feature. Structure borrowed from MotionSites' Mossline: fly in, land where the information is.
// The pictures are the app's own Blender renders.
import {trips,answers} from './answers.js'
const $=s=>document.querySelector(s)
const film=$('#trips'),stage=$('.film-stage'),view=$('.view'),cabin=$('.cabin')
const still=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
const span=(s,a,b)=>{const t=clamp((s-a)/(b-a));return t*t*(3-2*t)}
// Where the opening sits in window.webp, from the app's TripWindow.
const HOLE={left:.156,right:.796,top:.057,bottom:.702},RATIO=1.42
const midX=(HOLE.left+HOLE.right)/2,midY=(HOLE.top+HOLE.bottom)/2
let W=0,H=0,box,s=0,frame=0,last=0,near=false

function measure(){
 W=stage.clientWidth;H=stage.clientHeight
 const phone=W<761
 const height=phone?Math.min(H*.74,W*1.5):Math.min(H*1.22,W*.9)
 const width=height/RATIO
 const cx=phone?W/2:W*.7,cy=phone?H*.72:H*.55
 box={width,height,cx,cy,most:1.75*Math.max(W/(width*(HOLE.right-HOLE.left)),H/(height*(HOLE.bottom-HOLE.top)))}
 cabin.style.width=width+'px';cabin.style.height=height+'px'
}
const show=(el,o,y)=>{el.style.opacity=o;el.style.transform='translate3d(0,'+y+'px,0)';el.style.visibility=o<.01?'hidden':'visible'}
const parts={one:$('.line-one'),two:$('.line-two'),land:$('.land'),place:$('.place'),sun:$('.sun'),back:$('.clouds.back'),front:$('.clouds.front')}
let mx=0,my=0,nx=0,ny=0,drift=0
function draw(){
 const calm=still.matches?0:1-span(s,.4,1.8)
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
 parts.sun.style.transform='translate3d('+-nx*26*calm+'px,'+(-H*.12*span(s,0,1.8)-H*(W<761?.1:.24)*day)+'px,0)'
 parts.back.style.transform='translate3d('+(-W*.02*s-nx*64*calm-drift)+'px,'+(-ny*22*calm+H*.16*span(s,1,2.1)+H*.1*rise)+'px,0)'
 parts.front.style.transform='translate3d('+W*.025*(s-3)+'px,'+(1-rise)*H*.55+'px,0)'
}
function goal(){return still.matches?4:clamp(-film.getBoundingClientRect().top/H,0,5)}
function tick(now){
 frame=0
 const dt=Math.min(60,now-last);last=now
 nx+=(mx-nx)*(1-Math.exp(-dt/260));ny+=(my-ny)*(1-Math.exp(-dt/260))
 if(!still.matches&&s<2)drift=Math.min(W*.06,drift+dt*.004)
 const g=goal();s+=(g-s)*(still.matches?1:1-Math.exp(-dt/110))
 if(Math.abs(g-s)<.0008)s=g
 draw()
 if(s!==g||(!still.matches&&s<2&&(drift<W*.06||Math.abs(mx-nx)+Math.abs(my-ny)>.002)))wake()
}
function wake(){if(!frame&&near){last=last||performance.now();frame=requestAnimationFrame(tick)}}
function reset(){measure();s=goal();draw()}
new ResizeObserver(reset).observe(stage)
still.addEventListener('change',reset)
addEventListener('scroll',()=>{if(!frame)last=performance.now()-16;wake()},{passive:true})
stage.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||s>1.9)return;mx=e.clientX/W-.5;my=e.clientY/H-.5;if(!frame)last=performance.now()-16;wake()})
new IntersectionObserver(([e])=>{near=e.isIntersecting;if(near){film.classList.add('near');wake()}},{rootMargin:'60% 0px'}).observe(film)

const slip=$('.slip'),picks=$('.picks')
picks.innerHTML=Object.entries(trips).map(([id,t])=>'<button type="button" data-trip="'+id+'">'+t.name+'</button>').join('')
function go(id){
 const t=trips[id]
 picks.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.trip===id))
 $('.line-two p').textContent=t.toGo==='Points enough'?'Points enough. Go.':t.toGo.replace(' to go','')+' away.'
 dispatchEvent(new CustomEvent('trip',{detail:t.name}))
 const old=[...parts.place.children]
 const next=document.createElement('div')
 next.className='scene'
 next.innerHTML=['dawn','day'].map(k=>'<img class="'+k+'" src="./app/'+id+'_'+k+'.webp" width="810" height="920" alt="" draggable="false">').join('')
 parts.place.append(next)
 Promise.all([...next.children].map(i=>i.decode().catch(()=>{}))).then(()=>{
  next.classList.add('in')
  setTimeout(()=>old.forEach(e=>e.remove()),still.matches?0:650)
 })
 slip.innerHTML='<div class="slip-top"><b>'+t.name+'</b><span>'+t.month+'</span></div><strong>'+t.toGo+'</strong><div class="bar" style="--share:'+t.share+'%"><i></i></div><p>Your points cover '+t.covers+' of '+t.bill+'</p><p class="'+(t.late?'late':'ok')+'">'+t.when+'</p>'
}
picks.onclick=e=>{const b=e.target.closest('[data-trip]');if(b)go(b.dataset.trip)}
go('tokyo')
reset()
// The shade goes up when the page opens at the top.
const shade=$('.shade')
if(!still.matches&&scrollY<innerHeight*.3){
 shade.classList.add('shut');film.classList.add('enter')
 const up=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{film.classList.add('open');shade.classList.add('lift');shade.classList.remove('shut')}))
 if(document.readyState==='complete')up();else addEventListener('load',up)
 setTimeout(up,2500)
}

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
