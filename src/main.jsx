import {visit} from './story.js'
import './moments.js'
import {savingFor} from './join.js'
import {catalog} from './catalog.js'
import {router3D} from './editor3d.js'
import {finish,cardFace,cardThumb} from './cards.js'

const $=id=>document.getElementById(id)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const money=n=>n.toLocaleString('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:0,maximumFractionDigits:2})
const storage='aash.wallet.5'
const quiet=matchMedia('(prefers-reduced-motion: reduce)')
const fromCatalog=i=>({index:i,bank:catalog[i][0],name:catalog[i][1],network:catalog[i][2]||'',base:catalog[i][3]??'',rules:{},color:i})

/** Three made-up wallets' worth of rules, so the page never opens on an empty tool. */
const examples=()=>[197,194,179].map((i,n)=>{
 const c=fromCatalog(i)
 c.rules={0:{rate:[3,2,2][n],cap:['',150,''][n],fee:0},1:{rate:[1,2,1][n]},2:{rate:[.5,1,.25][n]},3:{rate:[2,5,3][n],fee:[0,120,0][n]}}
 if(n===1)Object.assign(c,{target:50000,spent:36500,bonus:500})
 return c
})
let saved=[],draft,editing=-1,unsaved=false,lastBest
try{const data=JSON.parse(localStorage.getItem(storage));if(Array.isArray(data))saved=data}catch{saved=[]}
let sample=!saved.length,wallet=sample?examples():saved

const CHANNELS=['Online','In a shop','UPI','Bank’s own site']
const channel=()=>$('channel').selectedIndex
const rule=(c,j=channel())=>c.rules[j]||{}
function rate(c,j){
 const r=rule(c,j)
 if(r.rate!=null&&r.rate!=='')return +r.rate
 return j<2&&c.base!==''?+c.base:null
}
function score(c,i,j=channel()){
 const spend=+$('amount').value,r=rule(c,j),pct=rate(c,j)
 const earned=Math.round(100*Math.min(spend*pct/100,r.cap==null||r.cap===''?Infinity:+r.cap))/100
 const award=+c.target>0&&+c.spent<+c.target&&+c.spent+spend>=+c.target?+c.bonus||0:0
 const fee=+r.fee||0
 return {c,i,pct,earned,award,fee,skip:r.exclude||pct===null,net:Math.round(100*(earned+award-fee))/100}
}
const rank=j=>wallet.map((c,i)=>score(c,i,j)).filter(a=>!a.skip).sort((a,b)=>b.net-a.net)

function pickWallet(own){
 sample=!own||!saved.length
 wallet=sample?examples():saved
 render()
}
function goToTool(){location.hash='wallet';$('wallet').scrollIntoView()}
$('hero-beta-btn').onclick=()=>{pickWallet(false);$('amount').value=10000;$('channel').selectedIndex=0;calculate();goToTool()}
$('mine').onclick=()=>pickWallet(true)

function add(c){
 if(sample){sample=false;wallet=saved}
 const pos=c.index>=0?wallet.findIndex(k=>k.index===c.index):-1
 edit(pos,pos<0?c:wallet[pos])
}
function search(){
 const q=$('query').value.trim().toLowerCase(),owned=sample?[]:wallet
 $('matches').scrollTop=0
 const matches=catalog.map((c,i)=>i).filter(i=>q.split(/\s+/).every(part=>catalog[i].slice(0,2).join(' ').toLowerCase().includes(part))).sort((i,j)=>Number(catalog[j][3]!=null)-Number(catalog[i][3]!=null))
 $('matches').innerHTML=matches.map(i=>{
  const [bank,name,,base]=catalog[i]
  return '<button class="row" data-add="'+i+'">'+cardThumb(fromCatalog(i))+'<span>'+esc(name)+'<em>'+esc(bank)+' · '+(base==null?'Enter your rate':base+'% base')+'</em></span>'+(owned.some(c=>c.index===i)?'Edit':'＋')+'</button>'
 }).join('')||'<p>No match. Add it yourself below.</p>'
}
$('query').oninput=$('query').onfocus=search
$('query').onkeydown=e=>{if(e.key==='Escape')$('matches').replaceChildren()}
document.addEventListener('click',e=>{if(!e.target.closest('#matches,#query'))$('matches').replaceChildren()})
$('matches').onclick=e=>{const row=e.target.closest('[data-add]');if(row)add(fromCatalog(+row.dataset.add))}
$('custom').onclick=()=>add({index:-1,bank:'Custom',network:'',name:$('query').value.trim(),color:saved.length,base:'',rules:{}})

function edit(i,c=wallet[i],goals=false){
 draft=structuredClone(c);editing=i
 $('editTitle').textContent=i<0?'Add card':sample?'Edit example card':'Edit card'
 $('nickname').value=c.name
 for(const id of ['base','target','spent','bonus'])$(id).value=c[id]??''
 for(const id of ['rate','cap','fee'])$(id).value=rule(c)[id]??''
 $('rate').placeholder=channel()<2?'Base rate':'Unknown'
 $('routeName').textContent=CHANNELS[channel()]
 $('exclude').checked=!!rule(c).exclude
 $('remove').hidden=i<0||sample
 $('milestone').open=goals
 $('error').textContent=''
 $('editor').showModal()
 router3D.setCard({face:cardFace(c),theme:'',finish:finish(c),bank:esc(c.bank)})
 $('editor').scrollTop=0
}
document.querySelector('.close').onclick=()=>$('editor').close()
// Leaving the box without saving a first card brings the example back.
$('editor').onclose=()=>{if(!sample&&!saved.length)pickWallet(false)}
$('form').onsubmit=e=>{
 e.preventDefault()
 const name=$('nickname').value.trim()
 if(!name||/(?:\d[ -]*){12}/.test(name))return $('error').textContent='Use a nickname without account numbers.'
 if(wallet.some((c,i)=>i!==editing&&c.name.toLowerCase()===name.toLowerCase()))return $('error').textContent='Use a different nickname for this card.'
 draft.name=name
 for(const id of ['base','target','spent','bonus'])draft[id]=$(id).value
 draft.rules[channel()]={rate:$('rate').value,cap:$('cap').value,fee:$('fee').value,exclude:$('exclude').checked}
 if(editing<0)wallet.push(draft);else wallet[editing]=draft
 $('query').value='';$('matches').replaceChildren()
 persist();$('editor').close()
}
function persist(){
 if(!sample)try{if(wallet.length)localStorage.setItem(storage,JSON.stringify(wallet));else localStorage.removeItem(storage)}catch{unsaved=true}
 if(!sample&&!wallet.length)pickWallet(false);else render()
}
$('remove').onclick=()=>{if(confirm('Remove this card and its rules?')){wallet.splice(editing,1);persist();$('editor').close()}}
$('empty').onclick=$('erase').onclick=()=>{
 if(!saved.length||!confirm('Clear your cards and all their rules from this browser?'))return
 saved=[];wallet=saved;sample=false;persist()
}

function render(){
 const n=saved.length
 $('total').textContent=sample?'Example cards':'My cards · '+wallet.length
 $('mine').hidden=!sample||!n
 $('empty').hidden=sample
 $('erase').hidden=!n
 $('status').textContent=sample?'These three are examples. Add one of yours and they step aside.':unsaved?'This browser would not save your cards. They will go when you leave.':'Tap a card to change its rates or set a target.'
 $('owned').innerHTML=wallet.map((c,i)=>'<button class="held" data-edit="'+i+'">'+cardThumb(c)+'<span>'+esc(c.name)+'<em>'+(sample?'Example rates':c.base===''?'No base rate yet':c.base+'% base')+'</em></span></button>').join('')
 calculate()
}
function calculate(){
 const ranked=rank(),out=$('results'),valid=$('amount').validity.valid,best=ranked[0]
 $('routes').innerHTML=!valid?'':CHANNELS.map((name,j)=>{
  const top=rank(j)[0]
  return '<button data-route="'+j+'" aria-pressed="'+(channel()===j)+'"><span>'+name+'</span><b>'+(top?esc(top.c.name):'No rate yet')+'</b><em>'+(top?money(top.net):'—')+'</em></button>'
 }).join('')
 if(!valid||!best){
  lastBest=null
  out.innerHTML='<div class="none"><h3>'+(!valid?'Type an amount above.':'None of these cards has a rate for this yet.')+'</h3>'+(valid?'<p>Tap a card below and add the rate your bank gives.</p>':'')+'</div>'
  return
 }
 const most=Math.max(best.net,1),left=wallet.length-ranked.length
 // The nearest target this wallet is working towards.
 const goal=wallet.map((c,i)=>({c,i,to:+c.target-(+c.spent||0)})).filter(g=>+g.c.target>0&&g.to>0).sort((a,b)=>a.to-b.to)[0]
 const spend=+$('amount').value
 out.innerHTML='<div class="winner">'+cardFace(best.c)+'</div><div class="why"><p class="with">Pay with</p><h3>'+esc(best.c.name)+'</h3><p class="earn"><b>'+money(best.net)+'</b> '+(best.net<0?'lost to fees':'back on this payment')+'</p>'+
  '<p class="sum-line">'+money(spend)+' at '+best.pct+'%'+(best.earned<Math.round(spend*best.pct)/100?', up to its limit of '+money(best.earned):'')+(best.award?', plus '+money(best.award)+' for reaching your target':'')+(best.fee?', less '+money(best.fee)+' in fees':'')+'</p>'+
  '<ol class="ranks">'+ranked.slice(0,5).map((a,k)=>'<li><button data-edit="'+a.i+'"'+(k?'':' class="top"')+'><span>'+esc(a.c.name)+'</span><i style="--w:'+Math.max(0,a.net)/most*100+'%"></i><b>'+money(a.net)+'</b></button></li>').join('')+'</ol>'+
  (left?'<p class="aside">'+left+(left===1?' card has':' cards have')+' no rate for this, so '+(left===1?'it is':'they are')+' left out.</p>':'')+
  (goal?'<button class="goal" data-edit="'+goal.i+'" data-goal><span>'+(goal.to<=spend?'This payment gets you there on '+esc(goal.c.name):money(goal.to)+' more on '+esc(goal.c.name)+(+goal.c.bonus?' brings '+money(+goal.c.bonus):' reaches your target'))+'</span><i style="--w:'+Math.min(100,(+goal.c.spent||0)/+goal.c.target*100)+'%"></i></button>':'')+'</div>'
 if(lastBest!==undefined&&lastBest!==best.c.name&&!quiet.matches)out.firstChild.animate([{opacity:0,transform:'translateY(18px) rotate(-3deg)'},{opacity:1}],{duration:420,easing:'cubic-bezier(.22,1,.36,1)'})
 lastBest=best.c.name
}
$('routes').onclick=e=>{const b=e.target.closest('[data-route]');if(b){$('channel').selectedIndex=+b.dataset.route;calculate();$('routes').children[+b.dataset.route].focus({preventScroll:true})}}
document.addEventListener('click',e=>{const row=e.target.closest('[data-edit]');if(row)edit(+row.dataset.edit,undefined,'goal' in row.dataset)})
$('flip').onclick=()=>router3D.flip()
$('amount').oninput=$('channel').onchange=calculate

document.querySelector('.picks').addEventListener('click',e=>{const b=e.target.closest('[data-trip]');if(b)savingFor(b.textContent)})
document.querySelector('.nav-link[href="#trips"]').onclick=e=>{e.preventDefault();visit()}
if(['#optimizer','#product','#compare','#goals'].includes(location.hash))location.hash='wallet'
render()
let tripHelperApplied=false
$('trip-use-estimate').addEventListener('click',()=>{
 const spend=$('trip-spend'),rate=$('trip-rate'),result=$('trip-helper-result')
 if(!spend.value||!rate.value||!spend.validity.valid||!rate.validity.valid){
  result.textContent='Enter an eligible monthly spend and a rate from 0 to 100%.'
  return
 }
 const amount=Math.floor(Number(spend.value)*Number(rate.value)/100)
 tripHelperApplied=true
 $('trip-monthly').value=amount
 result.textContent='Using '+money(amount)+' per month. Review this estimate before continuing.'
 $('trip-plan-result').textContent='Values changed. Select Estimate my date for an updated estimate.'
})
for(const id of ['trip-spend','trip-rate'])$(id).addEventListener('input',()=>{
 $('trip-helper-result').textContent='Inputs changed. Select Use this estimate to update your monthly rewards.'
 if(tripHelperApplied)$('trip-plan-result').textContent='Helper inputs changed. Update your monthly rewards and estimate again.'
})
$('trip-plan-form').addEventListener('input',e=>{if(['trip-goal','trip-saved','trip-monthly'].includes(e.target.id))$('trip-plan-result').textContent='Values changed. Select Estimate my date for an updated estimate.'})
$('trip-plan-form').addEventListener('submit',e=>{
 e.preventDefault()
 const goal=+$('trip-goal').value,saved=+$('trip-saved').value,monthly=+$('trip-monthly').value
 const result=$('trip-plan-result')
 if(saved>=goal){result.textContent='Your saved rewards already cover this goal.';return}
 if(monthly===0){result.textContent='Enter a monthly reward amount above ₹0 to estimate a date.';return}
 const months=Math.ceil((goal-saved)/monthly)
 if(months>1200){result.textContent='At this rate, reaching your goal would take more than 100 years.';return}
 const today=new Date(),date=new Date(today.getFullYear(),today.getMonth()+months,1)
 result.textContent='Estimated by '+date.toLocaleDateString('en-IN',{month:'long',year:'numeric'})+' · about '+months+' '+(months===1?'month':'months')+' from now.'
})
const highlight=new IntersectionObserver(rows=>{
 for(const row of rows)if(row.isIntersecting)document.querySelectorAll('.nav-link').forEach(a=>a.classList.toggle('current',a.hash==='#'+row.target.id))
},{rootMargin:'-26% 0px -54% 0px'})
document.querySelectorAll('main section[id]').forEach(s=>highlight.observe(s))
