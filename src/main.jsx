function artwork(index) {
  const paths = Array.from({length:72}, (_,i) =>
    `<ellipse cx="315" cy="160" rx="${70+i*2.6}" ry="${45+i*1.3}" transform="rotate(${i*2.1} 315 160)"/>`).join('')
  return `<div class="card c${index}"><svg viewBox="0 0 400 250" fill="none" stroke="currentColor" stroke-width=".65">${paths}</svg>
    <b>CO / 0${index+1}</b><div class="chip"></div><strong>${cards[index]}</strong><i></i></div>`
}
const cards=["Axis Atlas","ICICI Emeralde Private","SBI Cashback","HSBC Premier","Tata Neu Infinity","ICICI Sapphiro Mastercard","American Express Platinum","SBI Ola Money"]
const directory={"Hotels":[3,1,6],"Accor":[3],"Novotel":[3],"Sofitel":[3],"Ibis":[3],"Mercure":[3],"Fairmont":[3],"Flights":[1,0,6],"Taj Hotels":[1],"ITC Hotels":[1],"MakeMyTrip":[1,0],"Yatra":[0],"Cleartrip":[0],"BigBasket":[4],"Croma":[4],"1mg":[4],"Tata CLiQ":[4],"Ola":[7],"Uber":[7],"Amazon":[2],"Flipkart":[2],"Myntra":[2]}
const $=s=>document.querySelector(s)
const all=s=>[...document.querySelectorAll(s)]
const money=n=>n.toLocaleString('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:0,maximumFractionDigits:2})
const merchant=$('#merchant'),route=$('#route'),spend=$('#spend')
const names=Object.keys(directory)
$('#shops').innerHTML=names.map(n=>`<option value="${n}"></option>`).join('')
const art=$('.art')
let selected=[0,1,2,4]
try{
 const saved=JSON.parse(localStorage.getItem('co-wallet'))
 if(Array.isArray(saved)) selected=cards.map((c,i)=>saved.includes(c)?i:-1).filter(i=>i>=0)
}catch{}
const edits=new Map()
function decks(){
 all('.deck').forEach(deck=>{
 deck.innerHTML=cards.map((card,i)=>`<button aria-pressed="${selected.includes(i)}" style="--h:${[306,166,217,5,256,196,42,150][i]}"><span>${card}</span><b>${selected.includes(i)?'✓ Added':'+ Add'}</b></button>`).join('')
 ;[...deck.children].forEach((btn,i)=>btn.onclick=()=>{
 selected=selected.includes(i)?selected.filter(x=>x!==i):[...selected,i]
 try{localStorage.setItem('co-wallet',JSON.stringify(selected.map(i=>cards[i])))}catch{}
 decks()
 render()
 deck.children[i].focus({preventScroll:true})
 })
 })
 $('#wallet summary').textContent='Manage wallet · '+selected.length+' selected'
}
function example(i,channel,match){
 const boost=match.includes(i)
 return [[boost?4:1,boost?6:1,boost?5:1,boost?2:1,1][channel],'',[0,150,50,0,0][channel],0,true]
}
function net(amount,[rate,cap,fee,bonus]){
 return Math.round((Math.min(amount*rate/100,cap===''?Infinity:+cap)+Number(bonus)-fee)*100)/100
}
function demo(j){
 const fields=example(0,j,[0])
 $('#routes').innerHTML=['Direct','Portal','Voucher'].map((label,i)=>`<button aria-pressed="${i===j}">${label}</button>`).join('')
 all('#routes button').forEach((b,i)=>b.onclick=()=>{demo(i);all('#routes button')[i].focus({preventScroll:true})})
 $('#ticket').innerHTML=`<div class="mini">Axis Atlas</div><div class="path">Card <i></i> ${["Direct","Portal","Voucher"][j]} <i></i> Store</div>Rewards at ${fields[0]}% <b>${money(fields[0]*100)}</b><hr>Extra fee <b>${money(fields[2])}</b><hr>Net value<h2>${money(net(10000,fields))}</h2>`
}
function matchKey(){return names.find(n=>n.toLowerCase()===merchant.value.trim().toLowerCase())}
function key(i,j){return JSON.stringify([merchant.value.trim().toLowerCase(),i,j])}
function fields(i,j){return edits.get(key(i,j))||example(i,j,directory[matchKey()]||[])}
function render(){
 const j=route.selectedIndex
 $('#hint').textContent=matchKey()?'Directory matches · '+directory[matchKey()].map(i=>cards[i]).join(' / '):'No match. Set your own rates below.'
 $('#terms').innerHTML=selected.map(i=>{
 const vals=fields(i,j)
 return `<article><label><input type="checkbox" ${vals[4]?'checked':''}> ${cards[i]}</label><div class="numbers">${['Rate %','Cap ₹','Fee ₹','Bonus ₹'].map((label,k)=>`<label>${label}<input type="number" min="0" max="${k?100000000:100}" step="any" placeholder="∞" ${k===1?'':'required'} value="${vals[k]}"></label>`).join('')}</div></article>`
 }).join('')
 all('#terms article').forEach((el,n)=>el.oninput=()=>{
 const [box,...inputs]=el.querySelectorAll('input')
 inputs.forEach(input=>input.disabled=!box.checked)
 if(!inputs.some(x=>x.validity.valid===false)) edits.set(key(selected[n],j),[...inputs.map(x=>x.value),box.checked])
 results()
 })
 all('#terms article').forEach(el=>{if(!el.querySelector('input').checked)el.querySelectorAll('input[type=number]').forEach(x=>x.disabled=true)})
 results()
}
let lastReward
let counter
function results(){
 cancelAnimationFrame(counter)
 const out=$('#result')
 $('#routes-list').replaceChildren()
 art.style.visibility='hidden'
 if(!merchant.value.trim()||$('#app input:invalid')){out.textContent='Check the merchant, amount and card terms. Rates must be 0–100% and costs cannot be negative.';return}
 const j=route.selectedIndex
 const ranked=selected.filter(i=>fields(i,j)[4]).map(i=>({i,value:net(+spend.value,fields(i,j))})).sort((a,b)=>b.value-a.value)
 if(!ranked.length){out.textContent='Select an eligible card in your wallet or re-enable a card.';return}
 const best=ranked[0], next=ranked[1]
 art.style.visibility='visible'
 focusCard(best.i)
 out.innerHTML=`<small>EXAMPLE COMPARISON · NET REWARDS</small><div class="winning"><h3>${cards[best.i]}</h3><h2>${money(best.value)}</h2></div><p>${best.value<0?'Fees exceed rewards on every eligible card.':next&&next.value===best.value?'Joint highest reward':next?money(best.value-next.value)+' ahead of '+cards[next.i]:'Only eligible card'}</p>`+ranked.slice(1).map(({i,value})=>`<div class="rank">${cards[i]}<b>${money(value)}</b></div>`).join('')+'<button id="adjust">Edit assumptions <span class="up" aria-hidden="true">→</span></button>'
 $('#adjust').onclick=()=>{ $('#edit').open=true; $('#edit').scrollIntoView() }
 $('#routes-list').innerHTML='<small>COMPARE ROUTES · '+cards[best.i]+'</small><div>'+[0,1,2,3,4].map(k=>`<button aria-pressed="${j===k}" data-route="${k}">${route.options[k].text}<b>${fields(best.i,k)[4]?money(net(+spend.value,fields(best.i,k))):'Excluded'}</b></button>`).join('')+'</div>'
 const figure=out.querySelector('h2')
 const previous=lastReward
 lastReward=best.value
 if(previous!=null&&previous!==best.value&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const start=performance.now()
  function tick(now){
   const t=Math.min(1,Math.max(0,(now-start)/400))
   figure.textContent=t===1?money(best.value):money(Math.round(previous+(best.value-previous)*(1-(1-t)**3)))
   if(t<1)counter=requestAnimationFrame(tick)
  }
  counter=requestAnimationFrame(tick)
 }
 all('[data-route]').forEach(b=>b.onclick=()=>{route.selectedIndex=+b.dataset.route;render()})
}
function navigate(){
 const id=location.hash.slice(1)||'home'
 const app=['optimizer','wallet'].includes(id)
 document.body.classList.toggle('checkout',app)
 $('#home').hidden=app
 $('#app').hidden=!app
 $('#wallet').open=id==='wallet'
 if(app)render()
 if(id==='wallet'){ $('#wallet').scrollIntoView(); return }
 if(['faq','cards','how-it-works','security'].includes(id))document.getElementById(id).scrollIntoView()
 else window.scrollTo(0,0)
}
$('#search').onsubmit=e=>{e.preventDefault();merchant.value=$('#search input').value.trim()||'MakeMyTrip';location.hash='optimizer'}
all('.chips button').forEach(btn=>btn.onclick=()=>{merchant.value=btn.textContent;location.hash='optimizer'})
merchant.oninput=route.onchange=render
spend.oninput=results
$('#reset').onclick=()=>{edits.clear();merchant.value='Amazon';route.selectedIndex=0;spend.value=10000;render()}
window.onhashchange=navigate
decks()
demo(1)
navigate()

const motion=matchMedia('(prefers-reduced-motion: reduce)')
function focusCard(index){
 if(art.dataset.index===String(index))return
 art.dataset.index=index

 art.querySelector('.card')?.remove()
 art.insertAdjacentHTML('afterbegin',artwork(index))
 art.dispatchEvent(new CustomEvent('front',{detail:index}))
}
if(!motion.matches&&!navigator.connection?.saveData){
 const canvas=document.createElement('canvas')
 if(canvas.getContext('webgl2',{alpha:true,antialias:true})){
  import('./scene.js').then(({mount})=>{mount(art,cards,canvas);art.dispatchEvent(new CustomEvent('front',{detail:Number(art.dataset.index||0)}))}).catch(error=>{console.warn(error.message);art.classList.remove('ready')})
 }
}
const shelf=$('#cards .deck')
shelf.insertAdjacentHTML('beforebegin','<div class="pager"><button aria-label="Previous card">←</button><small></small><button aria-label="Next card">→</button></div>')
let current=0
function arrange(){
 Array.from(shelf.children).forEach((b,i)=>{
  const offset=(i-current+12)%8-4
  b.style.setProperty('--x',offset)
  b.style.setProperty('--d',Math.abs(offset))
  b.style.zIndex=5-Math.abs(offset)
  b.inert=Math.abs(offset)>1; b.style.visibility=b.inert?'hidden':'visible'
  b.style.opacity=Math.abs(offset)>1?0:offset?0.65:1
 })
 $('.pager small').textContent='0'+(current+1)+' / 08'
}
function move(step){current=(current+step+8)%8;arrange()}
all('.pager button').forEach((b,i)=>b.onclick=()=>move(i?1:-1))
new MutationObserver(arrange).observe(shelf,{childList:true})
arrange()
let startX,dragged=false
shelf.onpointerdown=e=>{startX=e.clientX;dragged=false}
shelf.onpointermove=e=>{
 if(startX!=null&&Math.abs(e.clientX-startX)>45){
  dragged=true
  move(e.clientX<startX?1:-1)
  startX=null
 }
}
shelf.onpointerleave=shelf.onpointerup=shelf.onpointercancel=()=>startX=null
shelf.addEventListener('click',e=>{
 const card=e.target.closest('button')
 if(!card)return
 const i=Array.from(shelf.children).indexOf(card)
 if((dragged&&e.detail)||i!==current){
  e.stopPropagation()
  if(!dragged||!e.detail){current=i;arrange();card.focus({preventScroll:true})}
 }
 dragged=false
},true)
if(!motion.matches){
 art.addEventListener('pointermove',e=>{
  if(art.classList.contains('ready'))return
  const r=art.getBoundingClientRect()
  art.style.transform='perspective(850px) rotateY('+((e.clientX-r.left)/r.width-.5)*26+'deg) rotateX('+(.5-(e.clientY-r.top)/r.height)*20+'deg)'
 })
 art.onpointerleave=()=>art.style.transform=''
}

$('#compare').onclick=()=>{
 const field=$('#app input:invalid')
 if(field){$('#edit').open=true;field.reportValidity();return}
 results()
 $('#comparison').scrollIntoView({block:'center'})
}
