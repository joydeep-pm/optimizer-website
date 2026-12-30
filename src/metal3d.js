// Real metal: each card is one mesh with its engraving, chip and lettering cut into a normal map,
// lit by the same soft strips as the app's Blender studio.
import * as T from 'three'
const PW=1536,PH=968,W=3.172,H=2
const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src})
const sheet=()=>{const c=document.createElement('canvas');c.width=PW;c.height=PH;return [c,c.getContext('2d',{willReadFrequently:true})]}
function letters(g,text,x,y,size,track,end){
 g.font='500 '+size+'px Satoshi, "Instrument Sans", Arial'
 const wide=[...text].map(ch=>g.measureText(ch).width+size*track)
 let at=end?x-wide.reduce((a,b)=>a+b,0)+size*track:x
 ;[...text].forEach((ch,i)=>{g.fillText(ch,at,y);at+=wide[i]})
}
function rounded(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
// Everything that is cut or raised, in white on clear.
function words(g,c){
 g.fillStyle='#fff'
 letters(g,c.name.toUpperCase(),112,850,50,.2)
 letters(g,c.bank.toUpperCase(),PW-112,850,29,.2,true)
}
function waves(g){
 g.strokeStyle='#fff';g.lineWidth=7;g.lineCap='round'
 for(let i=0;i<3;i++){g.beginPath();g.arc(396,402,34+27*i,-.72,.72);g.stroke()}
}
const chip={x:143,y:315,w:223,h:174}
function chipLines(g){
 const {x,y,w,h}=chip;g.beginPath()
 for(const [a,b,c,d] of [[0,.35,.34,.35],[0,.65,.34,.65],[.66,.35,1,.35],[.66,.65,1,.65],[.34,0,.34,1],[.66,0,.66,1]]){g.moveTo(x+a*w,y+b*h);g.lineTo(x+c*w,y+d*h)}
 g.stroke()
}
// Slopes at the rim of a shape, written over the normal map. depth<0 cuts in, >0 stands out.
function relief(normal,draw,box,depth,soft){
 const [,g]=sheet();draw(g)
 const [x,y,w,h]=box,a=g.getImageData(x,y,w,h).data,hgt=new Float32Array(w*h),tmp=new Float32Array(w*h)
 for(let i=0;i<w*h;i++)hgt[i]=a[i*4+3]/255
 for(let pass=0;pass<2;pass++){
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){let s=0;for(let k=-soft;k<=soft;k++)s+=hgt[j*w+Math.min(w-1,Math.max(0,i+k))];tmp[j*w+i]=s/(2*soft+1)}
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){let s=0;for(let k=-soft;k<=soft;k++)s+=tmp[Math.min(h-1,Math.max(0,j+k))*w+i];hgt[j*w+i]=s/(2*soft+1)}
 }
 const out=normal.getImageData(x,y,w,h),d=out.data
 for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){
  const k=j*w+i,gx=(hgt[k+1]-hgt[k-1])*depth,gy=(hgt[k+w]-hgt[k-w])*depth,flat=Math.min(1,hgt[k]*1.3+Math.abs(gx)+Math.abs(gy))
  if(flat<.02)continue
  let nx=(d[k*4]/127.5-1)*(1-flat)-gx,ny=(d[k*4+1]/127.5-1)*(1-flat)+gy
  const l=Math.hypot(nx,ny,1)
  d[k*4]=(nx/l+1)*127.5;d[k*4+1]=(ny/l+1)*127.5;d[k*4+2]=(1/l+1)*127.5
 }
 normal.putImageData(out,x,y)
}
function skin(c,line,normalImg,gl){
 const [map,m]=sheet(),[orm,o]=sheet(),[nor,n]=sheet(),[ink,k]=sheet()
 // Engraved lines
 k.drawImage(line,0,0,PW,PH);k.globalCompositeOperation='source-in';k.fillStyle=c.line;k.fillRect(0,0,PW,PH)
 m.fillStyle=c.base;m.fillRect(0,0,PW,PH);m.drawImage(ink,0,0)
 // Clear a quiet patch for the lettering
 const [veil,v]=sheet(),fade=v.createLinearGradient(0,PH*.72,0,PH*.84);fade.addColorStop(0,c.base+'00');fade.addColorStop(1,c.base+'cc')
 v.fillStyle=fade;v.fillRect(0,0,PW,PH);m.drawImage(veil,0,0)
 const [foil,f]=sheet();words(f,c);waves(f);f.globalCompositeOperation='source-in'
 const shine=f.createLinearGradient(0,0,PW,0);[c.line,'#fffdf6',c.line].forEach((x,i)=>shine.addColorStop(i/2,x));f.fillStyle=shine;f.fillRect(0,0,PW,PH);m.drawImage(foil,0,0)
 rounded(m,chip.x,chip.y,chip.w,chip.h,34);m.fillStyle='#efcf8c';m.fill();m.strokeStyle='#5a4018';m.lineWidth=4;chipLines(m)
 // Green: roughness. Blue: metal.
 o.fillStyle='rgb(0,'+({contour:92,wave:70,steel:62}[c.cut])+',255)';o.fillRect(0,0,PW,PH)
 k.globalCompositeOperation='source-in';k.fillStyle='rgb(0,30,255)';k.fillRect(0,0,PW,PH);o.drawImage(ink,0,0)
 f.fillStyle='rgb(0,92,150)';f.fillRect(0,0,PW,PH);o.drawImage(foil,0,0)
 rounded(o,chip.x,chip.y,chip.w,chip.h,34);o.fillStyle='rgb(0,84,255)';o.fill()
 n.drawImage(normalImg,0,0,PW,PH)
 const calm=n.createLinearGradient(0,PH*.74,0,PH*.86);calm.addColorStop(0,'rgba(128,128,255,0)');calm.addColorStop(1,'rgba(128,128,255,.72)');n.fillStyle=calm;n.fillRect(0,0,PW,PH)
 relief(n,g=>words(g,c),[90,770,PW-180,110],-1.1,2)
 relief(n,waves,[380,290,150,225],-3,2)
 relief(n,g=>{rounded(g,chip.x,chip.y,chip.w,chip.h,34);g.fillStyle='#fff';g.fill()},[chip.x-16,chip.y-16,chip.w+32,chip.h+32],3.2,3)
 const tex=(canvas,colour)=>{const t=new T.CanvasTexture(canvas);if(colour)t.colorSpace=T.SRGBColorSpace;t.anisotropy=gl.capabilities.getMaxAnisotropy();return t}
 return {map:tex(map,true),orm:tex(orm),normal:tex(nor)}
}
function outline(w,h,r){
 const s=new T.Shape(),x=-w/2,y=-h/2
 s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,Math.PI*1.5)
 return s
}
function studio(gl){
 const s=new T.Scene();s.background=new T.Color(.05,.053,.066)
 const soft=document.createElement('canvas');soft.width=soft.height=64
 const g=soft.getContext('2d'),d=g.createImageData(64,64)
 for(let y=0;y<64;y++)for(let x=0;x<64;x++){const v=255*(Math.sin(Math.PI*(x+.5)/64)*Math.sin(Math.PI*(y+.5)/64))**1.5,i=4*(y*64+x);d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}
 g.putImageData(d,0,0)
 const glow=new T.CanvasTexture(soft)
 const strip=(p,w,h,e,c=[1,1,1])=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:glow,color:new T.Color(...c).multiplyScalar(e),side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false}));m.position.set(...p);m.lookAt(0,0,0);s.add(m)}
 strip([-5.4,-.4,6.4],14,12,.9,[1,.97,.93]);strip([-6.9,2.2,4.4],1.7,11,7.5,[1,.95,.88]);strip([-1.7,3.2,6.6],1.5,9,5,[1,.94,.86]);strip([4.6,.8,4.6],1.5,9,19,[.8,.89,1]);strip([0,-6,3.6],11,1.8,8,[1,.97,.94]);strip([.4,6,3],12,2.2,15);strip([0,-7.5,.5],12,3.5,5);strip([7,3,1.5],3,6,7,[.8,.9,1]);strip([-7,0,0],2,8,9,[1,.9,.8]);strip([0,2,-8],10,3,3)
 const p=new T.PMREMGenerator(gl),t=p.fromScene(s,.012).texture;p.dispose();return t
}
export async function mount(host,cards,still){
 const canvas=host.querySelector('canvas')
 const gl=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
 gl.toneMapping=T.NeutralToneMapping;gl.toneMappingExposure=1.02
 gl.setPixelRatio(Math.min(devicePixelRatio,2))
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(27,1,.1,60);camera.position.z=13
 scene.environment=studio(gl);scene.fog=new T.Fog('#4a0d29',13.5,23)
 await document.fonts.load('500 46px Satoshi').catch(()=>{})
 const cuts={}
 await Promise.all([...new Set(cards.map(c=>c.cut))].map(async k=>{cuts[k]=await Promise.all([load('./engrave/'+k+'-line.webp'),load('./engrave/'+k+'-normal.webp')])}))
 const shape=outline(W,H,.13),body=new T.ExtrudeGeometry(shape,{depth:.026,bevelEnabled:true,bevelThickness:.007,bevelSize:.007,bevelSegments:3,curveSegments:20});body.translate(0,0,-.013)
 const face=new T.ShapeGeometry(outline(W-.012,H-.012,.124),20),uv=face.attributes.uv,pos=face.attributes.position
 for(let i=0;i<uv.count;i++)uv.setXY(i,pos.getX(i)/W+.5,pos.getY(i)/H+.5)
 const deck=cards.map(c=>{
  const s=skin(c,...cuts[c.cut],gl),g=new T.Group()
  const m=new T.MeshPhysicalMaterial({map:s.map,normalMap:s.normal,roughnessMap:s.orm,metalnessMap:s.orm,metalness:1,roughness:1,normalScale:new T.Vector2(1,1),clearcoat:c.cut==='contour'?.25:0,clearcoatRoughness:.12})
  g.add(new T.Mesh(body,new T.MeshStandardMaterial({color:c.line,metalness:1,roughness:.2})))
  const front=new T.Mesh(face,m);front.position.z=.0212;g.add(front)
  const back=new T.Mesh(face,m);back.position.z=-.0212;back.rotation.y=Math.PI;g.add(back)
  scene.add(g)
  return {id:c.id,g,p:new T.Vector3(),r:new T.Vector3(),s:1,tp:new T.Vector3(),tr:new T.Vector3(),ts:1,spin:0}
 })
 let win=null,W0=1,H0=1,phone=false,tx=0,ty=0,px=0,py=0,frame=0,last=0,on=true,wheel=0
 const fog=new T.Color('#4a0d29')
 function place(){
  // Half the width and height the camera sees at the card's distance
  const hh=13*Math.tan(27*Math.PI/360),hw=hh*W0/H0
  const rest=deck.filter(d=>d.id!==win)
  deck.forEach(d=>{
   if(d.id===win){
    if(phone){d.ts=hw*1.72/W;d.tp.set(0,hh*.4,0);d.tr.set(-.1,-.2,.05)}
    else {d.ts=Math.min(hw*.98/W,hh*1.32/H);d.tp.set(hw*.43,hh*.06,0);d.tr.set(-.06,-.34,.05)}
   }else{
    const i=rest.indexOf(d),n=rest.length
    if(phone){d.ts=hw*1.15/W;d.tp.set((i-(n-1)/2)*hw*.62,hh*.68+.12*i,-4-i*1.1);d.tr.set(-.05,-.75,.03)}
    else {d.ts=hh*.92/H;d.tp.set(hw*((win?.36:.1)+.44*i),hh*(win?.5:.12)+.1*i,win?-4.4-i*1.3:-1.6-i*1.1);d.tr.set(-.04,-.82,.02)}
   }
  })
 }
 function draw(now){
  frame=0
  const dt=Math.min(.05,(now-last)/1000);last=now
  const k=still.matches?1:1-Math.exp(-dt*4.6),t=now/1000
  px+=(tx-px)*Math.min(1,dt*5);py+=(ty-py)*Math.min(1,dt*5)
  const sway=still.matches?0:1
  deck.forEach((d,i)=>{
   d.p.lerp(d.tp,k);d.r.lerp(d.tr,k);d.s+=(d.ts-d.s)*k;if(!d.held)d.spin+=(0-d.spin)*(still.matches?1:1-Math.exp(-dt*3.4))
   const front=d.id===win?1:.25
   d.g.position.copy(d.p);d.g.position.y+=sway*.05*Math.sin(t*.8+i)
   d.g.rotation.set(d.r.x+front*(py*.32)+sway*front*.035*Math.sin(t*.6),d.r.y+d.spin+front*(px*.5)+sway*front*.11*Math.sin(t*.45),d.r.z)
   d.g.scale.setScalar(d.s)
  })
  scene.environmentRotation.set(py*.5,px*.9+sway*.2*Math.sin(t*.33)+wheel*.8,0)
  scene.fog.color.lerp(fog,k)
  gl.render(scene,camera)
  if(on&&!still.matches)wake()
 }
 function wake(){if(!frame&&on&&!document.hidden){frame=requestAnimationFrame(draw)}}
 const poke=()=>{last=performance.now();wake()}
 function size(){W0=host.clientWidth;H0=host.clientHeight;phone=W0<900;gl.setSize(W0,H0,false);camera.aspect=W0/H0;camera.updateProjectionMatrix();place();poke()}
 new ResizeObserver(size).observe(host)
 host.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;tx=e.clientX/W0-.5;ty=(e.clientY-host.getBoundingClientRect().top)/H0-.5;wake()})
 host.addEventListener('pointerleave',()=>{tx=ty=0})
 addEventListener('scroll',()=>{if(on)wheel=-host.getBoundingClientRect().top/H0},{passive:true})
 new IntersectionObserver(([e])=>{on=e.isIntersecting;poke()}).observe(host)
 document.addEventListener('visibilitychange',poke)
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();host.classList.remove('live');host.classList.add('flat')})
 // Drag to turn it. A swipe up or down still scrolls.
 let grab=null
 host.addEventListener('pointerdown',e=>{if(!e.target.closest('button,a'))grab=e.clientX})
 addEventListener('pointermove',e=>{
  if(grab===null)return
  const d=deck.find(x=>x.id===win);if(d){d.spin+=(e.clientX-grab)*.011;d.held=1}
  grab=e.clientX;wake()
 })
 for(const k of ['pointerup','pointercancel'])addEventListener(k,()=>{grab=null;deck.forEach(d=>{if(d.held){d.held=0;d.spin=d.spin-Math.round(d.spin/(2*Math.PI))*2*Math.PI}})})
 size()
 await gl.compileAsync(scene,camera)
 return {pick(id,first){
  win=id;const c=cards.find(x=>x.id===id);fog.set(c?c.room:'#17181b');place()
  const d=deck.find(x=>x.id===id)
  if(first||still.matches)deck.forEach(x=>{x.p.copy(x.tp);x.r.copy(x.tr);x.s=x.ts})
  if(first&&d&&!still.matches){d.p.x+=2.5;d.p.z-=5;d.spin=Math.PI}
  else if(d&&!still.matches)d.spin=Math.PI*2
  poke()
 }}
}
