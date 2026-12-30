import * as T from 'three'
import mesh from './mesh.js'

function print(name,index){
 const canvas=document.createElement('canvas')
 canvas.width=1024
 canvas.height=646
 const ctx=canvas.getContext('2d')
 const colors=[['#ad496b','#250e22'],['#37958a','#061d21'],['#5276d7','#10183b'],['#596271','#161619'],['#8550ba','#261737'],['#326ea9','#17273c'],['#a29076','#322d23'],['#488b50','#142b20']][index]
 const bg=ctx.createLinearGradient(50,0,900,646)
 colors.forEach((c,i)=>bg.addColorStop(i,c))
 ctx.fillStyle=bg
 ctx.fillRect(0,0,1024,646)
 ctx.save()
 ctx.translate(830,265)
 for(let i=0;i<145;i++){
  ctx.rotate(.019)
  ctx.beginPath()
  ctx.ellipse(0,0,132+i*2.65,65+i*.86,0,0,2*Math.PI)
  ctx.strokeStyle='rgba(255,239,198,'+(.38+.26*Math.sin(i*.13))+')'
  ctx.lineWidth=1.4
  ctx.stroke()
 }
 ctx.restore()
 const foil=ctx.createLinearGradient(60,230,190,340)
 ;['#b19870','#fffbd7','#c89d62','#f2dfbd'].forEach((c,i)=>foil.addColorStop(i/3,c))
 ctx.fillStyle=foil
 ctx.beginPath()
 ctx.roundRect(62,238,132,102,17)
 ctx.fill()
 ctx.strokeStyle='#564634'
 ctx.lineWidth=2
 ctx.stroke(new Path2D('M62 273H194 M62 305H194 M100 238V340 M156 238V340'))
 ctx.fillStyle=foil
 ctx.fillRect(102,266,52,44)
 ctx.strokeRect(102,266,52,44)
 ctx.fillStyle='#fff7ec'
 ctx.font='bold 34px Arial'
 ctx.fillText('CO   /   0'+(index+1),62,94)
 ctx.font='51px Arial'
 ctx.fillText(name,62,566,745)
 ctx.transform(1,0,-.34,1,0,0)
 for(let i=0;i<2;i++)ctx.fillRect(1060+i*44,509,34,57)
 const texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace
 texture.anisotropy=4
 return texture
}
export function mount(host,names,canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.75))
 const scene=new T.Scene()
 const camera=new T.OrthographicCamera(-3.45,3.45,2.8,-2.8,.1,25)
 camera.position.z=10
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(mesh.positions,3))
 geo.setIndex(mesh.indices)
 geo.computeVertexNormals()
 const uv=[]
 for(let i=0;i<mesh.positions.length;i+=3)uv.push(mesh.positions[i]/4+.5,mesh.positions[i+1]/2.52+.5)
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const group=new T.Group()
 scene.add(group,new T.AmbientLight(0xffffff,1.2))
 for(const [x,y,z,power] of [[-4,6,6,2.1],[5,-2,3,1.4],[-5,-2,-1,3]]){
  const light=new T.DirectionalLight(0xfff6e8,power)
  light.position.set(x,y,z)
  scene.add(light)
 }
 const textures=new Map()
 const stack=[0].map(i=>{
  const material=new T.MeshStandardMaterial({metalness:.38,roughness:.36})
  const obj=new T.Mesh(geo,material)
  obj.scale.setScalar(1.19);group.add(obj)
  return obj
 })
 let shift=0,tx=0,ty=0,progress=0,active=false,id=0,last=0
 function show(index){
  stack.forEach((obj,i)=>{
   const n=(index+i)%names.length
   if(!textures.has(n))textures.set(n,print(names[n],n))
   obj.material.map=textures.get(n)
   obj.material.needsUpdate=true
  })
  shift=1
 }
 show(0)
 host.addEventListener('front',e=>show(e.detail))
 host.addEventListener('pointermove',e=>{
  const r=host.getBoundingClientRect()
  tx=(e.clientX-r.left)/r.width-.5
  ty=(e.clientY-r.top)/r.height-.5
 })
 host.addEventListener('pointerleave',()=>tx=ty=0)
 function frame(t){
  id=requestAnimationFrame(frame)
  if(t-last<30)return
  last=t
  const u=t*.001
  progress+=(Math.min(1,Math.max(0,-host.getBoundingClientRect().top/host.clientHeight)) -progress)*.12
  const fan=1-progress*.95
  shift*=.86
  group.rotation.x+=(-.18+ty*.55-group.rotation.x)*.13
  group.rotation.y+=(-.12+tx*.74+.1*Math.sin(u)-group.rotation.y)*.13
  group.position.y=.085*Math.sin(u*1.3)
  stack.forEach((obj,i)=>{
   const n=0
   obj.position.set(n*.55*fan,n*.87*fan-(i===0?shift*.52:0),-n*.32)
   obj.rotation.z=(.24-n*.28)*fan+.025*Math.cos(u+i)
   obj.material.color.setScalar(1-i*.18)
  })
  renderer.render(scene,camera)
  host.classList.add('ready')
 }
 function refresh(){
  cancelAnimationFrame(id)
  if(active&&!document.hidden)id=requestAnimationFrame(frame)
 }
 new ResizeObserver(()=>{if(host.clientWidth)renderer.setSize(host.clientWidth,host.clientHeight,false)}).observe(host)
 new IntersectionObserver(([entry])=>{active=entry.isIntersecting;refresh()}).observe(host)
 document.addEventListener('visibilitychange',refresh)
 canvas.addEventListener('webglcontextlost',()=>{host.classList.remove('ready');active=false;refresh()})
 host.append(canvas)
}
