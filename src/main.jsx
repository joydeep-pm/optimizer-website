const find = selector => document.querySelector(selector)
const samples = {
  Flights: [10000, 5, 2, 1.5],
  Dining: [2400, 1, 4, 2],
  Shopping: [6500, 2, 1, 3]
}
const cards = ['Cobalt', 'Onyx', 'Copper']
const money = value => value.toLocaleString('en-IN', {style:'currency',currency:'INR', minimumFractionDigits:0, maximumFractionDigits:2})
const amount = find('#amount')

function artwork(index) {
  const paths = Array.from({length:72}, (_,i) =>
    `<ellipse cx="315" cy="160" rx="${70+i*2.6}" ry="${45+i*1.3}" transform="rotate(${i*2.1} 315 160)"/>`).join('')
  return `<div class="card c${index}"><svg viewBox="0 0 400 250" fill="none" stroke="currentColor" stroke-width=".65">${paths}</svg>
    <b>CO / 0${index+1}</b><div class="chip"></div><strong>${cards[index]}</strong><i></i></div>`
}
find('.art').innerHTML = [2,1,0].map(artwork).join('')
find('.rows').innerHTML = '<div class="row"><span>Card name</span><span>Rate %</span><span>Cap ₹</span><span>Fee ₹</span></div>' +
  cards.map((name,i) => `<div class="row"><label><i class="c${i}"></i><input aria-label="Card ${i+1} name" maxlength="24" placeholder="${name}"></label>
    ${['Rate percent','Cap rupees','Fee rupees'].map((field,j)=>`<input type="number" inputmode="decimal" min="0" max="${j===0?100:100000000}" step="any" aria-label="Card ${i+1} ${field}" placeholder="${j===1?'∞':'0'}" ${j===0?'required':''}>`).join('')}</div>`).join('')
const rows = [...document.querySelectorAll('.row')].slice(1).map(row=>[...row.querySelectorAll('input')])
const output = find('.results')
function compare(){
  if (!amount.value || find('#product input:invalid')) {
    output.textContent = 'Enter ₹1 to ₹10,00,00,000, a rate of 0–100% for each card and non-negative caps and fees up to ₹10,00,00,000.'
    return
  }
  const ranked = rows.map(([name,rate,cap,fee],i)=>{
    const gross = amount.valueAsNumber * rate.valueAsNumber / 100
    const earned = Math.min(gross,cap.value === '' ? Infinity : Number(cap.value))
    return {i,name:name.value.trim() || cards[i],net:Math.round((earned-Number(fee.value))*100)/100,limited:earned < gross}
  }).sort((a,b)=>b.net-a.net)
  const [best,next] = ranked
  const tie = best.net === next.net
  output.innerHTML = `<small>ESTIMATED NET REWARDS</small><h3></h3><p></p>` +
    ranked.map(({i,net,limited})=>`<div class="rank"><i class="c${i}"></i><span></span>${limited?'<sub>Capped</sub>':''}<b>${money(net)}</b></div>`).join('')
  output.querySelector('h3').textContent = tie ? 'Joint highest value' : best.name
  output.querySelector('p').textContent = best.net<0 ? 'Fees exceed rewards on every card.' : tie ? 'Multiple cards earn the same net amount.' : money(best.net-next.net)+' more than '+next.name
  output.querySelectorAll('.rank span').forEach((span,i)=>span.textContent=ranked[i].name)
}
function loadSample(key,reset=false){
  const [spend,...rates] = samples[key]
  amount.value = spend
  rows.forEach(([name,rate,cap,fee],i)=>{
    if(reset) name.value=''
    rate.value=rates[i]
    cap.value=fee.value=''
  })
  find('#samples').querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',button.textContent===key))
  compare()
}
Object.keys(samples).forEach(key=>{
  const button=document.createElement('button')
  button.textContent=key
  button.onclick=()=>loadSample(key)
  find('#samples').append(button)
})
find('#reset').onclick=()=>loadSample('Flights',true)
find('.inputs').oninput=()=>{
  document.querySelectorAll('#samples button').forEach(b=>b.setAttribute('aria-pressed','false'))
  compare()
}
loadSample('Flights')
