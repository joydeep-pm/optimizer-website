// Daily spending, turned into distance to the trip. Winners and rupees come from the app's own rules (evaluatePayment and
// estimatePilotReward in Credit-Card-Co-Pilot, 30 December 2026), with no limit used up yet.
const $=s=>document.querySelector(s)
const cards=[
 {id:'atlas',name:'Atlas',bank:'Axis Bank',cut:'contour',base:'#5a0427',line:'#FFD27A',room:'#4a0d29'},
 {id:'swiggy',name:'Swiggy',bank:'HDFC Bank',cut:'wave',base:'#a83c04',line:'#ffd9b8',room:'#5a2206'},
 {id:'flipkart',name:'Flipkart',bank:'Axis Bank',cut:'contour',base:'#062a78',line:'#ffd98f',room:'#0c2a66'},
 {id:'premier',name:'Premier',bank:'HSBC',cut:'steel',base:'#17191f',line:'#b9c0ce',room:'#26282d'}
]
const pays=[
 {chip:'A flight',ask:'A ₹28,000 flight.',win:'atlas',back:1400,why:'₹560 more than Premier, your next best.'},
 {chip:'Swiggy',ask:'₹900 on Swiggy.',win:'swiggy',back:90,why:'₹63 more than Premier, your next best.'},
 {chip:'Myntra',ask:'₹7,000 on Myntra.',win:'flipkart',back:525,why:'₹175 more than Swiggy, your next best.'},
 {chip:'Dinner out',ask:'A ₹6,000 dinner.',win:'premier',back:180,why:'₹60 more than Atlas, your next best.'},
 {chip:'Fuel',ask:'₹4,000 of fuel.',win:null,back:0,why:'Fuel earns nothing on any of these four. Better to know that first.'}
]
const still=matchMedia('(prefers-reduced-motion: reduce)')
const room=$('#cards'),money=n=>'₹'+n.toLocaleString('en-IN')
let at=0,stage=null,count=0,trip={name:'Bali',left:22400}

// What is left of the trip, before this payment and after it.
function distance(){
 const p=pays[at],after=Math.max(0,trip.left-p.back)
 $('#backnote').textContent='closer to '+trip.name
 $('#left').innerHTML=!trip.left?'Your points already cover '+trip.name+'.':p.back?'<s>'+money(trip.left)+'</s> '+money(after)+' to go':money(trip.left)+' still to go'
}
function show(i,first){
 at=i
 const p=pays[i],c=cards.find(x=>x.id===p.win)
 $('#chips').querySelectorAll('button').forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
 room.style.setProperty('--room',c?c.room:'#17181b')
 const text=$('#answer')
 if(!first)$('#chips').scrollTo({left:$('#chips').children[i].offsetLeft-24,behavior:still.matches?'auto':'smooth'})
 text.innerHTML='<span class="ask-line">'+p.ask+'</span><span class="win-line">'+(c?'Pay with '+c.name+'.':'None of these.')+'</span>'
 $('#why').textContent=p.why
 const out=$('#back'),from=performance.now(),id=++count
 distance()
 const step=now=>{
  if(id!==count)return
  const t=still.matches||first?1:Math.min(1,(now-from-250)/750)
  out.textContent=money(Math.round(p.back*(t<=0?0:1-(1-t)**4)))
  if(t<1)requestAnimationFrame(step)
 }
 step(from)
 if(!still.matches&&!first)for(const [el,d] of [[text,0],[$('.back'),120]])el.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:620,delay:d,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'})
 stage?.pick(p.win)
 // Without 3D the same card shows as a still picture.
 $('#fallback').src=c?'./metal/'+({atlas:'5b1f3f',swiggy:'7d3310',flipkart:'1b3f8b',premier:'26282d'})[c.id]+'.webp':'./metal/1f2a33.webp'
}
$('#chips').innerHTML=pays.map((p,i)=>'<button type="button" data-i="'+i+'">'+p.chip+'</button>').join('')
// It plays through once, and stops for good when someone chooses.
let timer=0,shown=1
const stop=()=>{clearInterval(timer);timer=0}
$('#chips').onclick=e=>{const b=e.target.closest('button');if(b){stop();show(+b.dataset.i)}}
show(0,true)
addEventListener('trip',e=>{trip=e.detail;distance()})
function play(){
 if(still.matches)return
 timer=setInterval(()=>{
  if(document.hidden||Math.abs(room.getBoundingClientRect().top)>innerHeight*.4)return
  show((at+1)%pays.length)
  if(++shown>pays.length)stop()
 },4300)
}
// The 3D is fetched when the room is near, so it never slows the first screen.
new Promise(ok=>new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();ok()}},{rootMargin:'250% 0px'}).observe(room)).then(()=>import('./metal3d.js')).then(m=>m.mount(room,cards,still)).then(s=>{stage=s;room.classList.add('live');s.pick(pays[at].win,true);play()}).catch(()=>{room.classList.add('flat');play()})
