// The card in the edit box: drag to turn it, or flip it.
function createCard3DMarkup(card) {
  return `
    <div class="card-3d ${card.theme}">
      <div class="card-edge e4"></div>
      <div class="card-edge e3"></div>
      <div class="card-edge e2"></div>
      <div class="card-edge e1"></div>
      <div class="card-face front">${card.face}</div><div class="card-face card-back" style="background-image:linear-gradient(#0a0c10a6,#0a0c10cc),url(./metal/${card.finish}.webp)">
        <div class="card-magstripe"></div>
        <div class="card-back-body">
          <div class="zero-access-strip">No card number is stored</div>
          <div class="card-back-meta">
            <span>Saved in this browser</span>
            <span>${card.bank}</span>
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
export const router3D = makeInteractive3D(
  document.getElementById('router-scene'),
  document.getElementById('router-pivot')
);
