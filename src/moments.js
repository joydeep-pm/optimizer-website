// The choices between a payment and a trip. Each is a scene with one answer, which turns when you change one thing.
import {room,seat} from './answers.js'
const still=matchMedia('(prefers-reduced-motion: reduce)')
const change=Date.parse('2027-01-01T00:00:00+05:30')
function scene(id,first,views,label,draw){
 const root=document.getElementById(id),best=root.querySelector('h2 i'),pick=root.querySelector('.pick')
 pick.innerHTML=views.map((v,k)=>'<button type="button" data-k="'+k+'">'+label(v)+'</button>').join('')
 function show(k){
  best.textContent=views[k].best
  draw(root,views[k])
  ;[...pick.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===k))
 }
 pick.onclick=e=>{const b=e.target.closest('button');if(b)show(+b.dataset.k)}
 show(first)
}
scene('room',0,room,v=>v.card,(root,v)=>{
 root.querySelector('.bill').innerHTML=v.rows.map(([where,price,points,real,wins])=>'<div'+(wins?' class="wins"':'')+'><span>'+where+'<em>'+price+', '+points+'</em></span><b>'+real+'</b></div>').join('')+'<p>'+v.by+'</p>'
})
let miles=0,frame=0
scene('seat',Date.now()<change?0:1,seat,v=>v.when,(root,v)=>{
 const out=root.querySelector('.miles b'),stub=root.querySelector('.stub'),from=miles,began=performance.now()
 stub.children[1].textContent=v.saves;stub.children[2].textContent=v.verdict
 root.classList.toggle('dear',v.miles>20000)
 cancelAnimationFrame(frame)
 function count(now){
  const t=still.matches||!from?1:Math.min(1,Math.max(0,now-began)/700),k=1-(1-t)**3
  miles=Math.round((from+(v.miles-from)*k)/100)*100
  out.textContent=miles.toLocaleString('en-IN')
  if(t<1)frame=requestAnimationFrame(count)
 }
 count(began)
})
