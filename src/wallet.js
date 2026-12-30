import {catalog} from './catalog.js'
import {cardFace,cardThumb,shortName,roomOf} from './cards.js'
const $=id=>document.getElementById(id)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const money=n=>n.toLocaleString('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:0,maximumFractionDigits:2})
const WAYS=['Card, online','Card, in a shop','UPI','Bank portal']
const storage='aash.wallet.5'
let saved=[],sample=false,draft,editing=-1,broken=false,all=false
try{const data=JSON.parse(localStorage.getItem(storage));if(Array.isArray(data))saved=data}catch{ /* a private window may refuse storage */ }
let wallet=saved
const fromCatalog=i=>({index:i,bank:catalog[i][0],name:catalog[i][1],network:catalog[i][2]||'',base:catalog[i][3]??'',rules:{},color:i})
const channel=()=>$('channel').selectedIndex
const rule=(c,j=channel())=>c.rules[j]||{}
function rate(c,j){
 const r=rule(c,j)
 if(r.rate!=null&&r.rate!=='')return +r.rate
 return j<2&&c.base!==''?+c.base:null
}
function sampleWallet(){
 return [197,58,47,70].map((i,n)=>{
  const c=fromCatalog(i)
  c.rules=n<2?{3:{rate:[3,5][n]}}:{}
  if(n===1)Object.assign(c,{target:300000,spent:262000,bonus:2500})
  return c
 })
}
function setSample(on){
 sample=on;wallet=on?sampleWallet():saved
 render()
 if(on){$('tracker').selectedIndex=1;track()}
}
$('sample').onclick=()=>setSample(!sample)
function add(c){
 if(sample)setSample(false)
 const at=c.index>=0?wallet.findIndex(k=>k.index===c.index):-1
 edit(at,at<0?c:wallet[at])
}
function search(){
 const q=$('query').value.trim().toLowerCase()
 $('matches').scrollTop=0
 const hits=catalog.map((c,i)=>i).filter(i=>q.split(/\s+/).every(part=>catalog[i].slice(0,2).join(' ').toLowerCase().includes(part))).sort((i,j)=>Number(catalog[j][3]!=null)-Number(catalog[i][3]!=null))
 $('matches').innerHTML=hits.map(i=>{
  const c=fromCatalog(i),mine=!sample&&wallet.some(k=>k.index===i)
  return '<button class="row" data-add="'+i+'">'+cardThumb(c)+'<span>'+esc(c.name)+'<em>'+esc(c.bank)+' · '+(c.base===''?'enter your rate':c.base+'%')+'</em></span><b>'+(mine?'Edit':'Add')+'</b></button>'
 }).join('')||'<p>No card by that name. Add it yourself below.</p>'
}
$('query').oninput=$('query').onfocus=search
$('query').onkeydown=e=>{if(e.key==='Escape')$('matches').replaceChildren()}
document.addEventListener('click',e=>{if(!e.target.closest('#matches,#query'))$('matches').replaceChildren()})
$('matches').onclick=e=>{const row=e.target.closest('[data-add]');if(row)add(fromCatalog(+row.dataset.add))}
$('custom').onclick=()=>add({index:-1,bank:'Custom',network:'',name:$('query').value.trim(),color:saved.length,base:'',rules:{}})
function edit(i,c=wallet[i],goals=false){
 draft=structuredClone(c);editing=i
 $('editTitle').textContent=i<0?'Add card':sample?'Edit sample card':'Edit card'
 $('nickname').value=c.name
 for(const id of ['base','target','spent','bonus'])$(id).value=c[id]??''
 for(const id of ['rate','cap','fee'])$(id).value=rule(c)[id]??''
 $('rate').placeholder=channel()<2?'Base rate':'Unknown'
 $('routeName').textContent=WAYS[channel()]
 $('exclude').checked=!!rule(c).exclude
 $('remove').hidden=i<0
 $('milestone').open=goals
 $('error').textContent=''
 $('preview').innerHTML=cardFace(c)
 $('editor').showModal()
 $('editor').scrollTop=0
}
document.querySelector('.close').onclick=()=>$('editor').close()
$('form').onsubmit=e=>{
 e.preventDefault()
 const name=$('nickname').value.trim()
 if(!name||/(?:\d[ -]*){12}/.test(name))return $('error').textContent='Use a nickname without account numbers.'
 if(wallet.some((c,i)=>i!==editing&&c.name.toLowerCase()===name.toLowerCase()))return $('error').textContent='You already have a card with this name.'
 draft.name=name
 for(const id of ['base','target','spent','bonus'])draft[id]=$(id).value
 draft.rules[channel()]={rate:$('rate').value,cap:$('cap').value,fee:$('fee').value,exclude:$('exclude').checked}
 const at=editing<0?wallet.length:editing
 wallet[at]=draft
 $('query').value='';$('matches').replaceChildren()
 $('editor').close();persist()
 $('tracker').selectedIndex=at;track()
}
function persist(){
 if(!sample)try{if(wallet.length)localStorage.setItem(storage,JSON.stringify(wallet));else localStorage.removeItem(storage)}catch{broken=true}
 render()
}
$('remove').onclick=()=>{if(confirm('Remove this card and its rates?')){wallet.splice(editing,1);$('editor').close();persist()}}
$('empty').onclick=$('erase').onclick=()=>{
 if(!saved.length||!confirm('Clear the saved wallet on this browser?'))return
 saved=[];wallet=saved;sample=false
 persist();setSample(true)
}
function render(){
 const n=wallet.length
 $('total').textContent=sample?'A sample wallet':'My wallet'
 $('count').textContent=saved.length?'My cards · '+saved.length:'Try your cards'
 $('sample').textContent=sample?(saved.length?'Back to my wallet':''):'See a sample'
 $('sample').hidden=sample&&!saved.length
 $('empty').hidden=sample||!n
 $('status').textContent=broken?'This browser would not save the wallet. It lasts until you close the page.':sample?'Add your first card and this becomes your wallet.':'Tap a card to change its rates.'
 $('owned').innerHTML=wallet.map((c,i)=>'<button data-edit="'+i+'" aria-label="Edit '+esc(c.name)+'"><span class="slot">'+cardFace(c)+'</span><b>'+esc(shortName(c))+'</b><em>'+(c.base===''?'Rate missing':c.base+'%')+'</em></button>').join('')
 const last=$('tracker').selectedIndex
 $('tracker').innerHTML=wallet.map(c=>'<option>'+esc(c.name)+'</option>').join('')
 if(last>=0&&last<n)$('tracker').selectedIndex=last
 calculate()
}
function score(c,i,j=channel()){
 const spend=+$('amount').value,r=rule(c,j),pct=rate(c,j)
 const earned=Math.round(100*Math.min(spend*pct/100,r.cap==null||r.cap===''?Infinity:+r.cap))/100
 const award=+c.target>0&&+c.spent<+c.target&&+c.spent+spend>=+c.target?+c.bonus||0:0
 const fee=+r.fee||0
 return {c,i,pct,earned,award,fee,skip:r.exclude||pct===null,net:Math.round(100*(earned+award-fee))/100}
}
const rank=j=>wallet.map((c,i)=>score(c,i,j)).filter(a=>!a.skip).sort((a,b)=>b.net-a.net)
let lastWin='',trip='Bali'
addEventListener('trip',e=>{trip=e.detail.name;const t=document.querySelector('.closer');if(t)t.textContent='closer to '+trip})
function calculate(){
 track()
 const out=$('results'),valid=$('amount').validity.valid,ranked=valid?rank():[],top=ranked[0]
 $('routes').innerHTML=!wallet.length||!valid?'':WAYS.map((name,j)=>{
  const best=rank(j)[0]
  return '<button data-route="'+j+'" aria-pressed="'+(channel()===j)+'"><span>'+name+'</span><b>'+(best&&best.net>0?money(best.net):'—')+'</b><em>'+(best?esc(shortName(best.c)):'No rate yet')+'</em></button>'
 }).join('')
 if(!top){
  lastWin='';out.className='blank';out.style.removeProperty('--room');$('breakdown').textContent=''
  out.innerHTML='<h3>'+(!valid?'Enter an amount.':wallet.length?'None of these cards has a rate for this yet.':'Add a card to see the answer.')+'</h3>'+(valid&&wallet.length?'<button class="text" data-edit="0">Set a rate</button>':'')
  return
 }
 out.className='';out.style.setProperty('--room',roomOf(top.c))
 const rest=ranked.slice(1),shown=all?rest:rest.slice(0,4),most=Math.max(top.net,.01)
 const second=rest[0],gap=second?top.net-second.net:0
 const line=!second?'The only card here with a rate for this.':gap<5?'About the same as '+esc(shortName(second.c))+'.':money(gap)+' more than '+esc(shortName(second.c))+', your next best.'
 out.innerHTML='<div class="winner"><div class="slot">'+cardFace(top.c)+'</div></div><div class="verdict-text"><h3>Pay with '+esc(shortName(top.c))+'</h3><p class="net">'+money(top.net)+'</p><p class="closer">closer to '+trip+'</p><p>'+(top.net<=0?'Nothing here earns more than it costs.':line)+(top.award?' That includes '+money(top.award)+' for reaching your milestone.':'')+'</p><button class="text" data-edit="'+top.i+'">Change its rate</button></div>'+
 (rest.length?'<ol class="others" start="2">'+shown.map(r=>'<li><button data-edit="'+r.i+'"><span>'+esc(shortName(r.c))+'</span><i style="--w:'+Math.max(1,100*Math.max(0,r.net)/most)+'%"></i><b>'+money(r.net)+'</b></button></li>').join('')+(rest.length>4?'<li><button data-all class="text">'+(all?'Show fewer':(rest.length-4)+' more')+'</button></li>':'')+'</ol>':'')
 const win=top.c.name+channel()
 if(lastWin&&win!==lastWin&&!matchMedia('(prefers-reduced-motion: reduce)').matches)out.querySelector('.winner').animate([{transform:'perspective(1100px) rotateY(-150deg) scale(.86)',opacity:0},{transform:'none',opacity:1}],{duration:850,easing:'cubic-bezier(.16,1,.3,1)'})
 lastWin=win
 $('breakdown').textContent=money(+$('amount').value)+' × '+top.pct+'% = '+money(Math.round(+$('amount').value*top.pct)/100)+'. After limits, fees and bonus: '+money(top.net)+'.'
}
$('routes').onclick=e=>{const b=e.target.closest('[data-route]');if(b){$('channel').selectedIndex=+b.dataset.route;calculate()}}
$('wallet').addEventListener('click',e=>{
 if(e.target.closest('[data-all]')){all=!all;calculate();return}
 const row=e.target.closest('[data-edit]');if(row)edit(+row.dataset.edit)
})
$('amount').oninput=$('channel').onchange=calculate
function track(){
 const i=$('tracker').selectedIndex,c=wallet[i],p=$('progress')
 if(!c){p.innerHTML='<p>Add a card first.</p>';return}
 const target=+c.target,spent=+c.spent||0
 if(!target){p.innerHTML='<p class="goal-big">No milestone set</p><button class="text" id="setGoal">Set one for '+esc(shortName(c))+'</button>'}
 else{
  const now=!rule(c).exclude&&$('amount').validity.valid?+$('amount').value:0,after=spent+now,left=Math.max(0,target-after)
  p.innerHTML='<p class="goal-big">'+(spent>=target?'Reached':left?money(left)+' to go':'This payment gets you there')+'</p><div class="track" role="img" aria-label="'+money(spent)+' of '+money(target)+' spent"><i style="width:'+Math.min(100,100*spent/target)+'%"></i><i class="next" style="width:'+Math.max(0,Math.min(100-100*spent/target,100*now/target))+'%"></i></div><p>'+money(spent)+' of '+money(target)+' spent. This payment adds '+money(now)+'. Worth '+money(+c.bonus||0)+' when you reach it.</p><button class="text" id="setGoal">Change</button>'
 }
 $('setGoal').onclick=()=>edit(i,c,true)
}
$('tracker').onchange=track
if(saved.length)render();else setSample(true)
const links=[...document.querySelectorAll('.nav-links a')]
const spy=new IntersectionObserver(rows=>{for(const r of rows)if(r.isIntersecting)links.forEach(a=>a.toggleAttribute('data-on',a.hash==='#'+r.target.id))},{rootMargin:'-45% 0px -50% 0px'})
document.querySelectorAll('main>section').forEach(s=>spy.observe(s))
