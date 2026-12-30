import {cardFace} from './cards.js'
// Each figure below was worked out by the app's own code (src/points, src/trips in Credit-Card-Co-Pilot)
// on 30 December 2026 from made-up balances and prices. Run it again before changing a number.
const AXIS='https://www.axis.bank.in/docs/default-source/default-document-library/terms-and-conditions-for-revision-of-axis-atlas-credit-card.pdf'
const HDFC='https://www.hdfc.bank.in/content/dam/hdfcbankpws/in/en/personal-banking/discover-products/cards/credit-cards/infinia-credit-card/rewards-points-program-terms-and-conditions.pdf'
const SBI='https://www.sbicard.com/sbi-card-en/assets/docs/pdf/cashback-revised.pdf'

export const trips={
 bali:{left:22400,name:'Bali',month:'August 2027',bill:'₹84,000',covers:'₹61,600',share:73,toGo:'22,400 points to go',when:'On track. As you spend now, you get there in May 2027.'},
 tokyo:{left:42400,name:'Tokyo',month:'October 2027',bill:'₹1,04,000',covers:'₹61,600',share:59,toGo:'42,400 points to go',when:'On track. As you spend now, you get there in September 2027.'},
 andaman:{left:18400,name:'Andaman',month:'May 2027',bill:'₹80,000',covers:'₹61,600',share:77,toGo:'18,400 points to go',when:'On track. As you spend now, you get there in April 2027.'},
 paris:{left:84400,name:'Paris',month:'June 2027',bill:'₹1,46,000',covers:'₹61,600',share:42,toGo:'84,400 points to go',when:'As you spend now, you get there in May 2028, 11 months after you travel.',late:true},
 rajasthan:{left:0,name:'Rajasthan',month:'February 2027',bill:'₹52,000',covers:'₹52,000',share:100,toGo:'Points enough',when:'Your points cover the flights and hotels.'},
 switzerland:{left:88400,name:'Switzerland',month:'May 2028',bill:'₹1,50,000',covers:'₹61,600',share:41,toGo:'88,400 points to go',when:'To make it in time, earn about 5,600 points a month. You earn about 5,200.',late:true}
}

const ATLAS={bank:'Axis Bank',name:'Atlas'},PREMIER={bank:'HSBC',name:'HSBC Premier'}
const beside=c=>'<div class="beside">'+cardFace(c)+'</div>'
const site=(card,title,bank,other,c)=>({card,title,top:beside(c),html:'<div class="sums">'+[['On the bank’s site',...bank],['Elsewhere',...other]].map(([where,price,points,net,best])=>
 '<div class="sum'+(best?' best':'')+'"><span>'+where+'</span><dl><dt>Price</dt><dd>'+price+'</dd><dt>Points earned</dt><dd>'+points+'</dd><dt>Really costs</dt><dd class="net">'+net+'</dd></dl></div>').join('')+'</div>'})

const move=(card,title,lines)=>({card,title,top:beside(ATLAS),html:'<div class="versus"><p><b>'+lines[0]+'</b><span>EDGE Miles for the seat</span></p><p><b>'+lines[1]+'</b><span>saved by each one</span></p></div><p>'+lines[2]+'</p>'})

export const answers=[
 {q:'Points or cash?',setting:'One seat. 27,000 KrisFlyer miles and ₹3,000 tax, or ₹42,000 in cash. Paid with Axis Atlas.',views:[
  move('Till 31 December 2026','Points are the better way to pay',['13,500','₹2.89','Find the seat first. Points that are moved cannot come back.']),
  move('From 1 January 2027','Pay cash and keep your points',['54,000','₹0.72','Axis changed its transfer ratios. The seat did not move.'])],
  note:'Ratios from <a href="'+AXIS+'" target="_blank" rel="noopener">Axis’s own notice ↗</a>'},
 {q:'Which site is cheaper?',setting:'One hotel. ₹24,000 on the bank’s travel site, ₹21,000 elsewhere.',views:[
  site('Axis Atlas','Book elsewhere: ₹2,220 better',['₹24,000','1,200','₹22,800'],['₹21,000','420','₹20,580',true],ATLAS),
  site('HSBC Premier','Book with the bank: ₹5,010 better',['₹24,000','8,640','₹15,360',true],['₹21,000','630','₹20,370'],PREMIER)],
  note:'Same room, same two prices. The card decides.'},
 {q:'Keep this card, or close it?',setting:'A card with a yearly fee of ₹5,900, tax included. 148 payments in a year.',views:[
  {title:'Keep it only if its perks are worth ₹2,000 a year',html:'<div class="held keep">'+beside({bank:'HDFC Bank',name:'Regalia'})+'<div class="versus stack"><p><b>₹14,800</b><span>what it gave</span></p><p><b>₹10,900</b><span>what your other cards would have given</span></p><p><b>₹5,900</b><span>what it costs to keep</span></p></div></div><p>Ask the bank to waive the fee first. Use your points before you close it.</p>'}]},
 {q:'What did the bank change?',setting:'Read in the bank’s own document, with the link. An alert comes 30 days, 7 days and 1 day before.',views:[
  {title:'Three that matter',html:'<ul class="changes">'+[
   ['From 1 January 2027','Atlas miles buy less at many partners',AXIS],
   ['Since 1 July 2026','Infinia limits points on vouchers',HDFC],
   ['Since 1 April 2026','SBI Cashback pays at most ₹4,000 a statement',SBI]].map(([when,what,url])=>'<li><span>'+when+'</span><b>'+what+'</b><a href="'+url+'" target="_blank" rel="noopener">Read the bank’s notice ↗</a></li>').join('')+'</ul>'}]},
 {q:'Which perk is still unused?',setting:'Lounges, films, meals and golf on the cards you hold. You mark each one as you use it.',art:'ledge',views:[
  {title:'Second ticket free. One left this month.',html:'<p>On ICICI Emeralde Private Metal, twice a month. A reminder comes two days before the month runs out.</p>'}],
  note:'Perks are read for a few cards so far. The rest say “Not read yet”.'},
 {q:'Did all my points arrive?',setting:'Type the points from your statement. The app sets them against what it counted.',views:[
  {title:'The app counted 600 more than the bank gave',html:'<div class="held post"><img src="./app/envelope.webp" width="480" height="376" alt="" loading="lazy"><div class="versus stack"><p><b>4,820</b><span>counted by the app</span></p><p><b>4,220</b><span>given by the bank</span></p></div></div><p>It names the shops that may explain the gap, the likeliest first. Either the shop earns less than the app thought, or you have a question for the bank.</p>'}]}
]
