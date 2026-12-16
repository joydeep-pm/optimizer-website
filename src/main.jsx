
    const PIXEL_ICONS = [
      ['..kkkkk..','.kbbbbb..','kkkkkkkkk','kbbwwwbbk','kbbwbbbk.','kbbbbbbk.','.kkkkkk..'],
      ['...kkk...','..kpppk..','.kpppppk.','kppwwwppk','.kpppppk.','..kpppk..','...kkk...'],
      ['....k....','...kkk...','..kbbbk..','kbbbbbbbk','..kbbbk..','...kkk...','....k....']
    ];

    function renderPixelIcons() {
      const strip = document.getElementById('pixel-strip');
      const colors = { k: '#16171B', b: '#5A89B0', p: '#FA7F62', w: '#FFFFFF' };
      PIXEL_ICONS.forEach(grid => {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 9 7');
        svg.setAttribute('class', 'pixel-icon');
        svg.setAttribute('shape-rendering', 'crispEdges');
        grid.forEach((row, y) => {
          [...row].forEach((ch, x) => {
            if (colors[ch]) {
              const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
              r.setAttribute('x', x);
              r.setAttribute('y', y);
              r.setAttribute('width', '1.05');
              r.setAttribute('height', '1.05');
              r.setAttribute('fill', colors[ch]);
              svg.appendChild(r);
            }
          });
        });
        strip.appendChild(svg);
      });
    }

    /* ==================== BUILD 3D METALLIC CARD HTML ==================== */
    function createCard3DMarkup(card) {
      return `
        <div class="card-3d ${card.theme}">
          <div class="card-edge e4"></div>
          <div class="card-edge e3"></div>
          <div class="card-edge e2"></div>
          <div class="card-edge e1"></div>
          <div class="card-face front">${card.face}</div><div class="card-face card-back">
            <div class="card-magstripe"></div>
            <div class="card-back-body">
              <div class="zero-access-strip">ZERO-ACCESS · NO CARD NUMBERS STORED</div>
              <div class="card-back-meta">
                <span>PRIVATE WALLET</span>
                <span>${card.id.toUpperCase()}</span>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function makeInteractive3D(scene,pivot){
      let x=-7,y=12,tx=x,ty=y,drag=null,id=0,last=0,current
      const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
      function draw(now){
        id=0
        const k=reduced()?1:1-Math.exp(-15*Math.min(.05,(now-last)/1000))
        last=now
        x+=(tx-x)*k;y+=(ty-y)*k
        const moving=Math.abs(tx-x)+Math.abs(ty-y)>.04
        if(!moving){x=tx;y=ty}
        pivot.style.transform='rotateX('+x+'deg) rotateY('+y+'deg)'
        if(moving)id=requestAnimationFrame(draw)
      }
      function wake(){if(!id){last=performance.now();id=requestAnimationFrame(draw)}}
      function settle(back){
        drag=null
        const face=back?180:12
        ty=face+360*Math.round((y-face)/360)
        tx=back?-3:-7
        wake()
      }
      scene.addEventListener('pointerdown',e=>{
        if(!e.isPrimary||e.button!==0)return
        drag={id:e.pointerId,x:e.clientX,y:e.clientY,rx:x,ry:y}
        scene.setPointerCapture(e.pointerId)
      })
      scene.addEventListener('pointermove',e=>{
        const r=scene.getBoundingClientRect()
        const u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height
        pivot.style.setProperty('--gx',100*u+'%')
        pivot.style.setProperty('--gy',100*v+'%')
        if(drag?.id===e.pointerId){
          ty=drag.ry+(e.clientX-drag.x)*190/r.width
          tx=Math.max(-46,Math.min(46,drag.rx-(e.clientY-drag.y)*.4))
          wake()
        }
      })
      function release(e){
        if(drag?.id!==e.pointerId)return
        const back=Math.cos(ty*Math.PI/180)<0
        const face=back?180:12
        ty=face+360*Math.round((ty-face)/360)
        tx=back?-3:-7;drag=null;wake()
      }
      for(const event of ['pointerup','pointercancel','lostpointercapture'])scene.addEventListener(event,release)
      return {
        setCard(card){
          if(current===JSON.stringify(card)&&pivot.firstChild)return
          current=JSON.stringify(card)
          pivot.innerHTML=createCard3DMarkup(card)
          drag=null
          x=reduced()?-7:-12;y=reduced()?12:-32
          pivot.style.transform='rotateX('+x+'deg) rotateY('+y+'deg)'
          settle(false)
        },
        flip(){settle(Math.cos(ty*Math.PI/180)>0)},
        reset(){settle(false)}
      }
    }
    const router3D = makeInteractive3D(
      document.getElementById('router-scene'),
      document.getElementById('router-pivot')
    );

const catalog=[["HDFC Bank","Infinia Metal Edition","Visa",null],["HDFC Bank","Regalia Gold","Visa",null],["HDFC Bank","Diners Club Black","Diners",null],["HDFC Bank","Millennia","Visa",null],["HDFC Bank","Swiggy Credit Card","Visa",null],["HDFC Bank","MoneyBack+","Visa",null],["ICICI Bank","Sapphiro","Visa",null],["ICICI Bank","Amazon Pay Credit Card","Visa",null],["ICICI Bank","Emeralde","Visa",null],["ICICI Bank","Coral","Visa",null],["ICICI Bank","Rubyx","Visa",null],["SBI","Elite","Visa",null],["SBI","SimplyCLICK","Visa",null],["SBI","SimplySAVE","Visa",null],["SBI","Cashback","Visa",null],["SBI","Air India Signature","Visa",null],["Axis Bank","Magnus","Visa",null],["Axis Bank","Reserve","Visa",null],["Axis Bank","Flipkart Credit Card","Visa",null],["Axis Bank","ACE Credit Card","Visa",null],["Axis Bank","Atlas Credit Card","Visa",null],["Axis Bank","MY ZONE Credit Card","Visa",null],["American Express","Platinum Travel Card","Amex",null],["American Express","Gold Card","Amex",null],["American Express","SmartEarn","Amex",null],["Kotak Mahindra Bank","811 Credit Card","Visa",null],["Kotak Mahindra Bank","League Platinum","Visa",null],["Kotak Mahindra Bank","White Reserve","Visa",null],["IndusInd Bank","Legend","Visa",null],["IndusInd Bank","Pinnacle","Mastercard",null],["RBL Bank","Shoprite","Mastercard",null],["RBL Bank","Bajaj Finserv","Visa",null],["HSBC","Cashback Card","Visa",null],["HSBC","Live+","Visa",null],["Standard Chartered","Ultimate","Visa",null],["Standard Chartered","DigiSmart","Visa",null],["Yes Bank","Reserv","Visa",null],["Yes Bank","ACE","Visa",null],["AU Small Finance Bank","LIT Credit Card","Visa",null],["HDFC Bank","Infinia","Visa",null],["HDFC Bank","Infinia Metal","Visa",null],["HDFC Bank","Diners Club Black Metal Edition","Diners",null],["HDFC Bank","Diners ClubMiles","Diners",null],["HDFC Bank","Diners Club Privilege","Diners",null],["HDFC Bank","Regalia","Visa",null],["HDFC Bank","MoneyBack Plus","Visa",null],["HDFC Bank","Freedom","Visa",null],["HDFC Bank","Tata Neu Infinity","Visa",null],["HDFC Bank","Tata Neu Plus","Visa",null],["HDFC Bank","Swiggy","Visa",null],["HDFC Bank","UPI RuPay","RuPay",null],["HDFC Bank","IndianOil","Visa",null],["HDFC Bank","Marriott Bonvoy","Visa",null],["HDFC Bank","IRCTC","Visa",null],["HDFC Bank","Paytm","Visa",null],["HDFC Bank","Business Regalia","Visa",null],["HDFC Bank","BizBlack Metal","Visa",null],["HDFC Bank","BizPower","Visa",null],["Axis Bank","Atlas","Visa",null],["Axis Bank","Burgundy Private","Visa",null],["Axis Bank","Olympus","Visa",null],["Axis Bank","Horizon","Visa",null],["Axis Bank","Select","Visa",null],["Axis Bank","Privilege","Visa",null],["Axis Bank","Rewards","Visa",null],["Axis Bank","My Zone","Visa",null],["Axis Bank","My Zone Easy","Visa",null],["Axis Bank","Neo","Visa",null],["Axis Bank","ACE","Visa",null],["Axis Bank","Airtel","Visa",null],["Axis Bank","Flipkart","Visa",null],["Axis Bank","IndianOil Premium","Visa",null],["Axis Bank","IOCL Easy Card","Visa",null],["Axis Bank","Pride Signature","Visa",null],["Axis Bank","Aura","Visa",null],["Axis Bank","Vistara Signature","Visa",null],["Axis Bank","Kwik","Visa",null],["Axis Bank","My Wings","Visa",null],["Axis Bank","FreeCharge","Visa",null],["Axis Bank","Health","Visa",null],["Axis Bank","Platinum Every Day Rewards","Visa",null],["SBI Card","ELITE","Visa",null],["SBI Card","PRIME","Visa",null],["SBI Card","PULSE","Visa",null],["SBI Card","AURUM","Visa",null],["SBI Card","CASHBACK","Visa",null],["SBI Card","SimplyCLICK","Visa",null],["SBI Card","SimplySAVE","Visa",null],["SBI Card","BPCL Octane","Visa",null],["SBI Card","IRCTC SBI Platinum","Visa",null],["SBI Card","Air India SBI Platinum","Visa",null],["SBI Card","Club Vistara SBI Prime","Visa",null],["SBI Card","SBI Card Unnati","Visa",null],["ICICI Bank","Diamant","Visa",null],["ICICI Bank","Emeralde Private Metal","Visa",null],["ICICI Bank","Amazon Pay","Visa",null],["ICICI Bank","Adani One Signature","Visa",null],["ICICI Bank","MakeMyTrip Signature","Visa",null],["ICICI Bank","HPCL Super Saver","Visa",null],["HSBC","Premier","Visa",null],["HSBC","TravelOne","Visa",null],["HSBC","Visa Platinum","Visa",null],["American Express","Platinum Card","Amex",null],["American Express","Platinum Travel","Amex",null],["American Express","Membership Rewards Credit Card","Amex",null],["American Express","SmartEarn Credit Card","Amex",null],["American Express","Platinum Reserve","Amex",null],["IndusInd Bank","Tiger","Visa",null],["IndusInd Bank","Nexxt","Visa",null],["IndusInd Bank","Celesta","Visa",null],["IndusInd Bank","EazyDiner Signature","Visa",null],["IndusInd Bank","Avios Visa Infinite","Visa",null],["IndusInd Bank","Platinum RuPay","RuPay",null],["IndusInd Bank","Pioneer","Visa",null],["IndusInd Bank","Club Vistara Explorer","Visa",null],["IDFC FIRST Bank","FIRST Private","Visa",null],["IDFC FIRST Bank","Diamond Reserve","Visa",null],["IDFC FIRST Bank","Gaj","Visa",null],["IDFC FIRST Bank","Ashva","Visa",null],["IDFC FIRST Bank","Mayura","Visa",null],["IDFC FIRST Bank","FIRST WOW!","Visa",null],["IDFC FIRST Bank","FIRST WOW! Black","Visa",null],["IDFC FIRST Bank","IndiGo IDFC FIRST Dual","Visa",null],["AU Small Finance Bank","Zenith+","Visa",null],["AU Small Finance Bank","LIT","Visa",null],["AU Small Finance Bank","ixigo AU","Visa",0.5],["AU Small Finance Bank","Altura Plus","Visa",null],["AU Small Finance Bank","Xcite","Visa",null],["AU Small Finance Bank","Xcite Ultra","Visa",null],["AU Small Finance Bank","Vetta","Visa",null],["AU Small Finance Bank","NOMO","Visa",null],["AU Small Finance Bank","Kosmo","Visa",null],["AU Small Finance Bank","InstaPay RuPay","RuPay",null],["Kotak Mahindra Bank","Privy League Signature","Visa",null],["Kotak Mahindra Bank","Urbane Gold","Visa",null],["Kotak Mahindra Bank","Delight Platinum","Visa",null],["Kotak Mahindra Bank","PVR INOX Kotak Platinum","Visa",null],["Kotak Mahindra Bank","Cashback+","Visa",null],["Kotak Mahindra Bank","Air+","Visa",null],["RBL Bank","World Safari","Visa",null],["RBL Bank","Paisabazaar Duet","Visa",null],["RBL Bank","MoneyTap","Visa",null],["Standard Chartered","Smart","Visa",null],["Standard Chartered","Rewards","Visa",null],["Standard Chartered","Platinum Rewards","Visa",null],["Standard Chartered","Manhattan","Visa",null],["Standard Chartered","Super Value Titanium","Visa",null],["Standard Chartered","EaseMyTrip","Visa",null],["Standard Chartered","Emirates World","Visa",null],["Standard Chartered","Priority Visa Infinite","Visa",null],["BOBCARD","Eterna","Visa",null],["BOBCARD","Tiara","Visa",null],["BOBCARD","Premier","Visa",null],["BOBCARD","Easy","Visa",null],["BOBCARD","Select","Visa",null],["BOBCARD","HPCL Energie","Visa",null],["BOBCARD","IRCTC Credit Card","Visa",null],["BOBCARD","Snapdeal BOBCARD","Visa",null],["BOBCARD","Prime","Visa",null],["Punjab National Bank","RuPay Platinum","RuPay",null],["Punjab National Bank","RuPay Select","RuPay",null],["Punjab National Bank","RuPay Millennial","RuPay",null],["Punjab National Bank","Visa Gold","Visa",null],["Punjab National Bank","Visa Platinum","Visa",null],["Punjab National Bank","Visa Signature","Visa",null],["Punjab National Bank","Rakshak RuPay Platinum","RuPay",null],["Punjab National Bank","Rakshak RuPay Select","RuPay",null],["Canara Bank","Visa Signature Credit Card","Visa",null],["Canara Bank","RuPay Select Credit Card","RuPay",null],["Canara Bank","MasterCard World Credit Card","Mastercard",null],["Canara Bank","Visa Platinum Credit Card","Visa",null],["Union Bank of India","RuPay Platinum Credit Card","RuPay",null],["Bank of India","Visa Platinum International Credit Card","Visa",null],["Federal Bank","Scapia","Visa",null],["HDFC Bank","Tata Neu Infinity HDFC Bank Credit Card","Visa",1.5],["HDFC Bank","Tata Neu Plus HDFC Bank Credit Card","Visa",1],["HDFC Bank","PhonePe HDFC Bank Uno Credit Card","RuPay",1],["HDFC Bank","PhonePe HDFC Bank Ultimo Credit Card","RuPay",1],["Axis Bank","Axis Bank Horizon","Visa",1],["Axis Bank","Axis Bank Cashback","Visa",2],["Axis Bank","Flipkart Axis Bank","Visa",1],["Axis Bank","Axis Bank Privilege","Visa",1],["Axis Bank","Airtel Axis Bank","Visa",1],["Axis Bank","Axis Bank MY Zone","Visa",0.4],["Axis Bank","Axis Bank Neo","Visa",0.1],["Axis Bank","Axis Bank Rewards","Visa",0.3],["Axis Bank","IndianOil Axis Bank Premium","Mastercard",0.6],["Bank of Baroda","BoB Premier","Visa",0.5],["Bank of Baroda","BoB Cashback","Mastercard",1],["Bank of Baroda","BoB Eterna","Visa",0.75],["Bank of Baroda","HPCL BoB ENERGIE","RuPay",0.3],["Bank of Baroda","SNAPDEAL BoB","Visa",1],["Bank of Baroda","BoB Easy","Visa",0.25],["Bank of Baroda","BoB Select","Visa",0.2],["HSBC","HSBC TravelOne","Mastercard",2],["HSBC","HSBC Visa Platinum","Visa",1.3],["HSBC","HSBC Live+","Visa",1.5],["HSBC","HSBC Premier","Mastercard",3],["HSBC","HSBC Cashback","Visa",1.5],["ICICI Bank","Times Black ICICI Bank","Visa",2],["ICICI Bank","ICICI Emeralde Private Metal","Mastercard",3],["ICICI Bank","ICICI Coral","Visa",0.25],["ICICI Bank","ICICI Rubyx","Visa",0.25],["ICICI Bank","ICICI Emeralde","Visa",0.25],["ICICI Bank","MakeMyTrip ICICI Signature","Visa",0.75],["ICICI Bank","ICICI HPCL Super Saver","Visa",0.5],["IDFC FIRST Bank","IDFC FIRST HPCL Power+","RuPay",0.3],["IDFC FIRST Bank","IndiGo IDFC FIRST","Mastercard",0.5],["IDFC FIRST Bank","IDFC FIRST Mayura","Mastercard",0.8],["IndusInd Bank","IndusInd Avios Infinite","Visa",null],["IndusInd Bank","IndusInd Tiger","Visa",0],["IndusInd Bank","IndusInd Platinum RuPay","RuPay",0.7],["Kotak Mahindra Bank","Kotak League Platinum","Visa",0.25],["Kotak Mahindra Bank","Kotak IndiGo 6E Rewards XL","Visa",2],["Kotak Mahindra Bank","Kotak IndiGo 6E Rewards","Visa",1],["Kotak Mahindra Bank","Indian Oil Kotak","Visa",0.5],["Kotak Mahindra Bank","Myntra Kotak","Mastercard",1.25],["RBL Bank","IndianOil RBL","RuPay",0.5],["RBL Bank","IndianOil RBL XTRA","Mastercard",1],["RBL Bank","RBL Platinum Maxima Plus","Mastercard",1],["RBL Bank","RBL Shoprite RuPay","Visa",1],["Standard Chartered","HSBC RuPay Cashback Credit Card","RuPay",1],["Standard Chartered","Standard Chartered Smart","Visa",1],["Standard Chartered","Standard Chartered Rewards","Visa",0.17],["Standard Chartered","Standard Chartered EaseMyTrip","Visa",0.5],["Standard Chartered","Standard Chartered Platinum Rewards","Visa",0.1],["Standard Chartered","Standard Chartered Ultimate","Visa",2],["Yes Bank","Yes Bank Select","Visa",0.25],["Yes Bank","Yes Bank Marquee","Visa",1.25],["Yes Bank","Yes Bank Ace","Mastercard",0.25],["Yes Bank","Yes Bank Reserv","Visa",0.75],["Yes Bank","Yes Bank ELITE","Visa",0.5],["American Express","Amex Membership Rewards","American Express",1],["American Express","Amex Gold Charge","American Express",1],["American Express","Amex Platinum Travel","American Express",0.6],["American Express","Amex Platinum Reserve","American Express",1],["American Express","Amex SmartEarn","American Express",1],["American Express","Amex Platinum Charge","American Express",1.25],["AU Small Finance Bank","AU Zenith+","Visa",0.25],["AU Small Finance Bank","AU Xcite Ace","Visa",1],["AU Small Finance Bank","AU Vetta","Visa",0.5],["AU Small Finance Bank","AU Xcite","Visa",0.2],["Federal Bank","Federal Bank Celesta","Visa",0.25],["Fintech","Scapia","Visa",2],["Fintech","Jupiter EDGE+","RuPay",1],["Fintech","Kiwi RuPay","RuPay",1.25],["Fintech","OneCard","Visa",0.2]]
const $=id=>document.getElementById(id)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const money=n=>n.toLocaleString('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:0,maximumFractionDigits:2})
const themes=['atlas','infinia','emeralde','hsbc','amex','scapia','sbi','dcb']
const theme=c=>'theme-'+themes[finish(c)]
const storage='aash.wallet.5'
let saved=[],sample=false,draft,editing=-1
try{const data=JSON.parse(localStorage.getItem(storage));if(Array.isArray(data))saved=data}catch{}
let wallet=saved
const fromCatalog=i=>({index:i,bank:catalog[i][0],name:catalog[i][1],network:catalog[i][2]||'',base:catalog[i][3]??'',rules:{},color:i})
const channel=()=>$('channel').selectedIndex
const rule=(c,j=channel())=>c.rules[j]||{}
function rate(c,j){
 const r=rule(c,j)
 if(r.rate!=null&&r.rate!=='')return +r.rate
 return j<2&&c.base!==''?+c.base:null
}
// A card keeps its finish as the wallet and rankings change.
const finishes=['#273f76 #0b142a','#4c4138 #12100f','#18534c #032526','#4c3046 #19182b','#f9ecdc #ac9f90','#ed7046 #932b16','#69598c #26223d','#306577 #101d31']
const finish=c=>({58:0,40:1,94:2,200:2,99:3,197:3,103:4,234:4,173:5,194:2,179:4}[c.index]??Math.abs(Number(c.index>=0?c.index:c.color)||0)%8)
// Local issuer artwork. Keep original aspect ratios and isolate each product in its source frame.
const productArt=new Map()
function artwork(indices,file,portrait=false,width=100,x=50,y=50,angle=0){
 for(const i of indices)productArt.set(i,{file,portrait,width,x,y,angle})
}
artwork([20,58],'atlas.webp')
artwork([0,40],'infinia.webp')
artwork([94,200],'emeralde.webp',false,100.6)
artwork([99,197],'premier.jpg',true,370,50,50)
artwork([22,103,234],'platinum.png')
artwork([173,243],'scapia.png',true,225.5,33.26,39.8,9.45)
artwork([100,194],'travelone.jpg',true,365,50.08,50)
artwork([179],'cashback.png',false,106,50.15,50)
artwork([47,174],'neu.webp',true,695.65,73.01,49.35,15)
function productFace(c){
 const art=productArt.get(c.index)
 if(!art)return ''
 const {file,portrait,width,x,y,angle}=art
 return '<span aria-hidden="true" class="productFace '+(portrait?'portrait':'')+'"><img draggable="false" alt="'+esc(c.bank+' '+c.name)+'" src="./cards/'+file+'" style="width:'+width+'%;transform:rotate('+angle+'deg) translate(-'+x+'%,-'+y+'%)"></span>'
}
document.addEventListener('error',e=>{
 const frame=e.target.closest?.('.productFace')
 if(frame){frame.className='missingArt';frame.textContent=e.target.alt}
},true)
function metalFace(c){
 if(productArt.has(c.index))return productFace(c)
 const id=finish(c),[hi,lo]=finishes[id].split(' ')
 const motif=Array.from({length:66},(_,k)=>'<ellipse cx="340" cy="208" rx="'+(80+k*2.1)+'" ry="'+(44+id*3+k*.62)+'" transform="rotate('+(id*22+k*2.9)+' 340 208)"/>').join('')
 return '<div aria-hidden="true" class="foil" style="--hi:'+hi+';--lo:'+lo+';--ink:'+(id===4?'#392612':'#ffe0a6')+'"><svg viewBox="0 0 400 252" fill="none" stroke="currentColor" stroke-width=".95">'+motif+'</svg><b>'+esc(c.name)+'</b><span class="emv-chip"></span><i>'+esc(c.bank)+'</i></div>'
}
function cardView(c,caption){
 return {face:metalFace(c),theme:theme(c),name:esc(c.name),bank:esc(c.bank),network:esc(c.network),rate:esc(caption),tier:'CREDIT',id:'AASH'}
}
const quiet=matchMedia('(prefers-reduced-motion: reduce)')
const two=i=>String(i).padStart(2,'0')
function device(id,isFile){
 const root=$(id),stage=root.querySelector('.model'),caption=root.querySelector('.caption'),feed=root.querySelector('.feed')
 let entries=[],pos=0,start=null,sig='',preview=false,swiped=false
 function draw(){
  const n=entries.length
  const count=Math.min(n,isFile?5:3)
  const active=entries[pos]
  caption.textContent=preview?(isFile?'Add '+active.c.name+' +':'Try a sample →'):n?two(pos+1)+' / '+two(n)+'　'+active.c.name:isFile?'Add your first card +':'Try a sample →'
  root.querySelectorAll('[data-turn],.knob').forEach(b=>b.disabled=n<2)
  if(!isFile){
   if(feed.dataset.signature!==sig){
    feed.replaceChildren()
    feed.dataset.signature=sig
    feed.dataset.count=n
    entries.forEach(({c},j)=>{
     const stand=document.createElement('button')
     stand.className='stand rank'+j
     stand.setAttribute('aria-label',(preview?'Sample ':'')+'Rank '+(j+1)+', '+c.name)
     stand.innerHTML='<div class="prize">'+metalFace(c)+'</div>'
     stand.onclick=e=>{if(swiped&&e.detail)return;if(preview)useSample();pos=j;draw()}
     feed.append(stand)
    })
   }
   if(!n){caption.textContent='Review wallet →';feed.innerHTML='<div class="insert">No ranked cards</div>';return}
   Array.from(feed.children).forEach((el,j)=>el.setAttribute('aria-pressed',j===pos))
   showReceipt(pos)
   return
  }
  feed.replaceChildren()
  for(let j=count-1;j>=0;j--){
   const entry=entries[(pos+j)%n],c=entry.c
   const plate=document.createElement('div')
   plate.className='metal m'+(j%5)
   plate.style.setProperty('--j',j)
   plate.innerHTML=metalFace(c)+'<strong>'+esc(c.bank)+'</strong>'
   feed.append(plate)
  }
  if(!n)caption.textContent='Review wallet →'
  if(!n)feed.innerHTML='<div class="insert">'+(isFile?'Your wallet':'No ranked cards')+'</div>'
  if(!isFile)showReceipt(pos)
 }
 function turn(step){
  if(entries.length<2)return
  pos=(pos+step+entries.length)%entries.length
  draw()
  if(isFile&&!quiet.matches)root.querySelector('.rig').animate([{translate:'0 0'},{translate:'0 1.5%'},{translate:'0 0'}],{duration:290})
 }
 root.querySelectorAll('[data-turn]').forEach(b=>b.onclick=()=>turn(+b.dataset.turn))
 if(isFile)root.querySelector('.knob').onclick=()=>turn(1)
 caption.onclick=()=>{if(preview){if(isFile)add(entries[pos].c);else useSample();return}if(entries.length)edit(entries[pos].i);else if(isFile){location.hash='wallet';$('query').focus()}else location.hash='wallet'}
 stage.onpointerdown=e=>{if(e.target.closest('.knob')||!e.isPrimary)return;swiped=false;start=e.clientX;if(isFile)stage.setPointerCapture(e.pointerId)}
 stage.onpointermove=e=>{
  if(quiet.matches)return
  const r=stage.getBoundingClientRect();stage.style.setProperty('--light',100*(e.clientX-r.left)/r.width+'%')
  stage.style.setProperty('--yaw',((e.clientX-r.left)/r.width-.5)*15+'deg')
  stage.style.setProperty('--pitch',(.5-(e.clientY-r.top)/r.height)*8+'deg')
 }
 stage.onpointerleave=()=>{stage.style.setProperty('--yaw','0deg');stage.style.setProperty('--pitch','0deg')}
 stage.onpointercancel=()=>start=null
 stage.onpointerup=e=>{if(start==null)return;const dx=e.clientX-start;start=null;if(Math.abs(dx)>26){swiped=true;turn(dx<0?1:-1)}else if(isFile)caption.click()}
 return rows=>{
  preview=!wallet.length
  if(preview)rows=(isFile?[197,200,179,174,234]:[197,179,194]).map(i=>({c:fromCatalog(i),i}))
  const next=String(preview)+JSON.stringify(rows.map(r=>[r.c.name,r.i,finish(r.c),r.c.bank]))
  entries=rows
  if(sig!==next){sig=next;pos=0;draw()}
  else if(!isFile)showReceipt(pos)
 }
}
let leaders=[],rankCount=0
function showReceipt(pos){
 if(!leaders.length)return
 const a=leaders[pos],out=$('results')
 out.innerHTML='<small>'+(sample?'SAMPLE · ':'')+rankCount+' OF '+wallet.length+' RANKED</small><div class="win"><strong>'+two(pos+1)+'</strong><h3>'+esc(a.c.name)+'</h3><b class="amount">'+money(a.net)+'</b></div><p>'+money(a.earned)+' rewards + '+money(a.award)+' bonus − '+money(a.fee)+' fees</p>'+
 (pos?'<p>'+money(leaders[0].net-a.net)+' behind the top result.</p>':a.net<0?'<p>Fees exceed rewards.</p>':leaders[1]?.net===a.net?'<p>Joint highest value.</p>':'')+
 leaders.map((r,k)=>k===pos?'':'<button class="row" data-edit="'+r.i+'">'+two(k+1)+'<span>'+esc(r.c.name)+'</span><b>'+money(r.net)+'</b></button>').join('')+
 '<button class="text" data-edit="'+a.i+'">Edit this rule →</button>'+(rankCount<wallet.length?'<p>'+(wallet.length-rankCount)+' excluded or missing rates. <a href="#wallet"><u>Review wallet</u></a></p>':'')
 $('breakdown').textContent=money(+$('amount').value)+' × '+a.pct+'% = '+money(+$('amount').value*a.pct/100)+' before caps. Net value '+money(a.net)+'.'
 if(money(a.net).length>7)out.querySelector(".amount").classList.add("long")
 if(!quiet.matches)out.animate([{opacity:.25,translate:'0 -8px'},{opacity:1,translate:'0 0'}],{duration:325})
}
const showFile=device('organizer',true),showReader=device('dispenser',false)
function roll(value){
 const drums=$('drums')
 const label=value==null?'000000':String(Math.ceil(value)).padStart(6,'0')
 drums.style.setProperty('--size',Math.max(4,12-1.1*(label.length-6)))
 if(drums.childElementCount!==label.length)drums.innerHTML=Array.from(label,()=>'<span><b>0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9</b></span>').join('')
 Array.from(drums.children).forEach((cell,i)=>{cell.firstChild.style.transform='translateY(-'+Number(label[i])*10+'%)'})
 drums.setAttribute('data-label',value==null?'SET A TARGET':'RUPEES TO GO · ROUNDED UP')
}
new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('shut',e.isIntersecting)),{threshold:.4}).observe(document.querySelector('.safe'))

renderPixelIcons()
const featured=[99,58,94,40,103,173]
featured.forEach((i,n)=>{
 const c=fromCatalog(i)
 const b=document.createElement('button')
 b.className='card-slot interactive'
 b.style.cssText='--off:'+(n-2.5)+';--dist:'+Math.abs(n-2.5)+';--delay:'+(n*.065)+'s;z-index:'+(5+n)+';--col:'+(n%3-1)+';--side:'+Math.abs(n%3-1)
 b.setAttribute('aria-label','Add '+c.name)
 b.innerHTML='<div class="card-hover-wrap">'+createCard3DMarkup(cardView(c,'Add to wallet'))+'</div>'
 b.onclick=()=>add(c)
 $('cards-world').append(b)
})
// Damped lift inspired by MotionSites' Folio bookshelf.
function wave(world){
 const cards=Array.from(world.children,b=>({b,y:0,v:0}))
 let point=null,key=null,frame=0,last=0
 function tick(now){
  frame=0
  const dt=Math.min(.05,(now-last)/1000)/4
  last=now
  let busy=false
  const boxes=cards.map(({b})=>b.getBoundingClientRect())
  cards.forEach((p,i)=>{
   const r=boxes[i],dx=point?(point.x-r.left-r.width/2)/r.width:0,dy=point?(point.y-r.top-r.height/2)/r.height:0
   const aim=quiet.matches?0:key?Number(key===p.b):point?Math.exp(-3*dx*dx-.9*dy*dy):0
   for(let s=0;s<4;s++){p.v+=((aim-p.y)*70-p.v*12.5)*dt;p.y+=p.v*dt}
   if(Math.abs(p.v)+Math.abs(p.y-aim)>.002)busy=true
   else {p.y=aim;p.v=0}
   const wrap=p.b.firstElementChild
   wrap.style.transform='translate3d(0,'+(-28*p.y)+'%,'+42*p.y+'px) rotateX('+(-12*p.y-p.v*.69)+'deg) rotateY('+(-dx*p.y*23)+'deg) rotateZ('+(-(i-2.5)*5*p.y)+'deg)'
   wrap.style.setProperty('--light',(60-35*p.y+dx*40*p.y)+'%')
  })
  if(busy)frame=requestAnimationFrame(tick)
 }
 function start(){if(!frame){last=performance.now()-16;frame=requestAnimationFrame(tick)}}
 let origin
 world.onpointerdown=e=>{origin=e.clientX;world.onpointermove(e)}
 world.addEventListener('click',e=>{if(e.detail&&Math.abs(e.clientX-origin)>15)e.stopPropagation()},true)
 world.onpointermove=e=>{key=null;point={x:e.clientX,y:e.clientY};start()}
 world.onpointercancel=world.onpointerleave=()=>{point=null;start()}
 world.onpointerup=e=>{if(e.pointerType!=='mouse')world.onpointerleave()}
 world.onfocusin=e=>{if(e.target.matches(':focus-visible')){key=e.target;start()}}
 world.onfocusout=()=>{key=null;start()}
 quiet.addEventListener('change',start)
}
wave($('cards-world'))
$('hero-try-btn').onclick=()=>{location.hash='wallet';$('query').focus({preventScroll:true})}
function useSample(){
 sample=!sample
 wallet=sample?[197,194,179].map((i,n)=>{
  const c=fromCatalog(i)
  c.rules={0:{rate:[3,2,2][n],cap:['',150,''][n],fee:[0,0,0][n]},1:{rate:[1,2,1][n]},2:{rate:[.5,1,.25][n]},3:{rate:[2,5,3][n],fee:[0,120,0][n]}}
  if(n===1)Object.assign(c,{target:50000,spent:36500,bonus:500})
  return c
 }):saved
 $('amount').value=10000;$('channel').selectedIndex=0
 $('tracker').selectedIndex=-1
 render();if(sample){$('tracker').selectedIndex=1;track()}location.hash=sample?'compare':'wallet';$(sample?'compare':'wallet').scrollIntoView()
}
$('sample').onclick=$('hero-beta-btn').onclick=useSample
function add(c){
 if(sample){sample=false;wallet=saved;render()}
 const pos=c.index>=0?wallet.findIndex(k=>k.index===c.index):-1
 edit(pos,pos<0?c:wallet[pos])
}
function search(){
 const q=$('query').value.trim().toLowerCase()
 $('matches').scrollTop=0;const matches=catalog.map((c,i)=>i).filter(i=>q.split(/\s+/).every(part=>catalog[i].slice(0,2).join(' ').toLowerCase().includes(part))).sort((i,j)=>Number(catalog[j][3]!=null)-Number(catalog[i][3]!=null))
 $('matches').innerHTML=matches.map(i=>{
 const [bank,name,,base]=catalog[i]
 return '<button class="row" data-add="'+i+'">'+(productArt.has(i)?'<span class="swatch">'+productFace(fromCatalog(i))+'</span>':'')+'<span>'+esc(name)+'<em>'+esc(bank)+' · '+(base==null?'Enter your rate':base+'% estimated base')+'</em><b></b></span>'+(wallet.some(c=>c.index===i)&&!sample?'Edit':'＋')+'</button>'
 }).join('')||'<p>No match. Add this card manually below.</p>'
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
 $('routeName').textContent=$('channel').value
 $('exclude').checked=!!rule(c).exclude
 $('remove').hidden=i<0
 $('milestone').open=goals
 $('error').textContent=''
 $('editor').showModal()
 router3D.setCard(cardView(c,c.bank==='Custom'?'Custom card':'My wallet'))
 $('editor').scrollTop=0
}
document.querySelector('.close').onclick=()=>$('editor').close()
$('form').onsubmit=e=>{
 e.preventDefault()
 const name=$('nickname').value.trim()
 if(!name||/(?:\d[ -]*){12}/.test(name))return $('error').textContent='Use a nickname without account numbers.'
 if(wallet.some((c,i)=>i!==editing&&c.name.toLowerCase()===name.toLowerCase()))return $('error').textContent='Use a distinct nickname for this card.'
 draft.name=name
 for(const id of ['base','target','spent','bonus'])draft[id]=$(id).value
 draft.rules[channel()]={rate:$('rate').value,cap:$('cap').value,fee:$('fee').value,exclude:$('exclude').checked}
 if(editing<0)wallet.push(draft);else wallet[editing]=draft
 $('query').value='';$('matches').replaceChildren()
 $('editor').close();persist()
 $('tracker').selectedIndex=editing<0?wallet.length-1:editing;track()
}
function persist(){
 if(!sample)try{if(wallet.length)localStorage.setItem(storage,JSON.stringify(wallet));else localStorage.removeItem(storage)}catch{ $('status').dataset.fail='1' }
 render()
}
$('remove').onclick=()=>{if(confirm('Remove this card and its rules?')){wallet.splice(editing,1);$('editor').close();persist()}}
$('empty').onclick=$('erase').onclick=()=>{
 if(!confirm('Clear the saved wallet and all its rules on this browser?'))return
 saved=[];wallet=saved;sample=false;persist()
}
function render(){
 const n=wallet.length
 showFile(wallet.map((c,i)=>({c,i})))
 $('total').textContent=(sample?'Sample wallet':'My wallet')+' · '+n
 $('count').textContent=sample?'Sample wallet →':n?'My wallet · '+n:'Build my wallet →'
 $('hero-beta-btn').textContent=sample?'Exit sample':'Try a sample'
 $('sample').textContent=sample?'Exit sample and restore my wallet →':'Explore a sample wallet →'
 $('empty').hidden=!n||sample
 $('status').textContent=sample?'Sample edits are temporary. Adding a card returns you to your wallet.':$('status').dataset.fail?'Browser storage unavailable. Changes may not persist.':n?'Tap a card to edit rates or set a goal.':'Start with one card. No card numbers needed.'
 $('owned').innerHTML=wallet.map((c,i)=>'<button class="row" data-edit="'+i+'"><span style="flex:none" class="swatch">'+metalFace(c)+'</span><span>'+esc(c.name)+'<em>'+esc(c.bank)+' · '+(c.base===''?'Base rate missing':c.base+'% base')+'</em></span><b>Edit →</b></button>').join('')
 const last=$('tracker').selectedIndex
 $('tracker').innerHTML=wallet.map(c=>'<option>'+esc(c.name)+'</option>').join('')||'<option>Add a card first</option>'
 if(last>=0&&last<n)$('tracker').selectedIndex=last
 $('terms').textContent=n?'Edit channel rules':'Add a card'
 calculate()
}
function score(c,i,j=channel()){
 const spend=+$('amount').value,r=rule(c,j),pct=rate(c,j)
 const earned=Math.round(100*Math.min(spend*pct/100,r.cap==null||r.cap===''?Infinity:+r.cap))/100
 const award=+c.target>0&&+c.spent<+c.target&&+c.spent+spend>=+c.target?+c.bonus||0:0
 const fee=+r.fee||0
 return {c,i,pct,earned,award,fee,skip:r.exclude||pct===null,net:Math.round(100*(earned+award-fee))/100}
}
function calculate(){
 track()
 const ranked=wallet.map((c,i)=>score(c,i)).filter(a=>!a.skip).sort((a,b)=>b.net-a.net)
 const out=$('results'),valid=$('amount').validity.valid
 const missing=wallet.length-ranked.length
 $('routes').innerHTML=!wallet.length||!valid?'':['Direct online','In store','UPI','Bank portal'].map((name,j)=>{
   const rows=wallet.map((c,i)=>score(c,i,j)).filter(a=>!a.skip).sort((a,b)=>b.net-a.net)
   const best=rows[0]
   return '<button data-route="'+j+'" aria-pressed="'+(channel()===j)+'">'+name+'<b>'+(best?money(best.net):'—')+'</b><span>'+(best?esc(best.c.name):'No eligible rate')+'</span><span>'+rows.length+' of '+wallet.length+' ranked</span></button>'
 }).join('')
 const head='<small>'+(sample?'SAMPLE · ':'')+ranked.length+' OF '+wallet.length+' CARDS RANKED</small>'
 leaders=valid?ranked.slice(0,3):[];rankCount=ranked.length;showReader(leaders)
 if(!ranked.length||!valid){
  $('breakdown').textContent=''
  out.innerHTML=head+'<h3>'+(!valid?'Enter a valid purchase amount.':wallet.length?'Enter an eligible rate for this channel.':'Start with your wallet.')+'</h3><button class="text" id="begin">'+(wallet.length?'Review amounts and rules':'Add a card →')+'</button>'
  $('begin').onclick=()=>!valid?$('amount').focus():location.hash='wallet'
  return
 }

}
$('routes').onclick=e=>{
 const b=e.target.closest('[data-route]')
 if(b){$('channel').selectedIndex=+b.dataset.route;calculate();$('compare').scrollIntoView()}
}
document.addEventListener('click',e=>{const row=e.target.closest('[data-edit]');if(row)edit(+row.dataset.edit)})
$('terms').onclick=()=>{location.hash='wallet';if(!wallet.length)$('query').focus({preventScroll:true})}
$('flip').onclick=()=>router3D.flip()
$('amount').oninput=$('channel').onchange=calculate
function track(){
 const i=$('tracker').selectedIndex,c=wallet[i],p=$('progress')
 if(!c){roll(null);p.innerHTML='<a href="#wallet" class="text">Build my wallet →</a>';return}
 const target=+c.target,spent=+c.spent||0,eligible=!rule(c).exclude&&$('amount').validity.valid
 const after=spent+(eligible?+$('amount').value:0)
 roll(target?Math.max(0,target-after):null)
 p.innerHTML=(target?'<div class="big">'+money(Math.max(0,target-after))+'</div><strong>'+(spent>=target?'Already reached':after>=target?'Threshold reached with this purchase':'Remaining after qualifying spend')+'</strong><progress value="'+Math.min(after,target)+'" max="'+target+'"></progress><p>'+money(spent)+' prior spend · '+money(target)+' target · '+money(+c.bonus||0)+' benefit</p>':'<p>Track a spending threshold for '+esc(c.name)+'.</p>')+'<button id="setGoal" class="text">'+(target?'Edit':'Set')+' milestone →</button>'
 $('setGoal').onclick=()=>edit(i,c,true)
}
$('tracker').onchange=track
if(['#optimizer','#product'].includes(location.hash))location.hash='compare'
new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('rise')})).observe($('wallet'))
render()
const highlight=new IntersectionObserver(rows=>{
 for(const row of rows)if(row.isIntersecting)document.querySelectorAll('.nav-link').forEach(a=>a.classList.toggle('current',a.hash==='#'+row.target.id))
},{rootMargin:'-26% 0px -54% 0px'})
document.querySelectorAll('main section,#story').forEach(s=>highlight.observe(s))
