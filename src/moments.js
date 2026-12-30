// The choices between a payment and a trip. Each one is a scene with a single answer that changes when you change one thing.
import {room,seat} from './answers.js'
const change=Date.parse('2027-01-01T00:00:00+05:30')
function scene(id,first,views,label){
 const root=document.getElementById(id),best=root.querySelector('h2 i'),slip=root.querySelector('.bill'),pick=root.querySelector('.pick')
 pick.innerHTML=views.map((v,k)=>'<button type="button" data-k="'+k+'">'+label(v)+'</button>').join('')
 function show(k){
  const v=views[k]
  best.textContent=v.best
  slip.innerHTML=v.rows.map(([where,price,points,real,wins])=>'<div'+(wins?' class="wins"':'')+'><span>'+where+'<em>'+price+(points?', '+points:'')+'</em></span><b>'+real+'</b></div>').join('')+'<p>'+v.by+'</p>'
  ;[...pick.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===k))
 }
 pick.onclick=e=>{const b=e.target.closest('button');if(b)show(+b.dataset.k)}
 show(first)
}
scene('room',0,room,v=>v.card)
scene('seat',Date.now()<change?0:1,seat,v=>v.when)
