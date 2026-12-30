import bpy as b,math as m,mathutils as mu
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES';s.cycles.samples=64;s.cycles.use_denoising=True
s.render.resolution_x=1350;s.render.resolution_y=960;s.render.resolution_percentage=100
s.render.film_transparent=True;s.render.image_settings.color_mode='RGBA'
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
s.world=b.data.worlds.new('Studio');s.world.color=(.48,.42,.39)
def mat(name,c,metal=0,rough=.21,coat=0):
 a=b.data.materials.new(name);a.use_nodes=True
 k=a.node_tree.nodes.get('Principled BSDF').inputs
 for key,val in [('Base Color',(*c,1)),('Roughness',rough),('Metallic',metal),('Coat Weight',coat),('Coat Roughness',.1)]: k[key].default_value=val
 return a
red=mat('Lacquer',(.76,.056,.016),.25,.24,.7);gold=mat('Satin champagne',(.78,.58,.33),.9);chrome=mat('Steel',(.76,.71,.65),.96,.16);black=mat('Rubber',(.014,.009,.007),.16,.46);cream=mat('Ivory',(.92,.79,.6),.12)
def box(x,y,z,w,d,h,r,a):
 b.ops.mesh.primitive_cube_add(location=(x,y,z));o=b.context.object;o.dimensions=(w,d,h);b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 o.data.materials.append(a)
 for f in o.data.polygons:f.use_smooth=True
 mod=o.modifiers.new('Rim','BEVEL');mod.width=r;mod.segments=8;mod.harden_normals=True
 mod=o.modifiers.new('Normals','WEIGHTED_NORMAL')
 return o
def cyl(x,y,z,r,d,a,rot=(0,m.pi/2,0)):
 b.ops.mesh.primitive_cylinder_add(vertices=256,radius=r,depth=d,location=(x,y,z),rotation=rot);o=b.context.object;o.data.materials.append(a)
 for f in o.data.polygons:f.use_smooth=len(f.vertices)==4
 mod=o.modifiers.new('Bevel','BEVEL');mod.width=min(.03,d*.3);mod.segments=5;mod.harden_normals=True
 return o
def aim(o,p):o.rotation_euler=(mu.Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add(location=(4.8,-20,8.5));cam=b.context.object;aim(cam,(.16,0,2.28));s.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=8.65
for pos,w,h,power in [((-5,-5,8),6,2,720),((3,2,8),5,4,940),((7,-1,3),1,6,500),((-3,-5,2),.18,4,95),((0,-1,9),8,.4,340)]:
 b.ops.object.light_add(type='AREA',location=pos);o=b.context.object;o.data.shape='RECTANGLE';o.data.size=w;o.data.size_y=h;o.data.energy=power;aim(o,(0,0,.8))
for typ in ['sorter','reader']:
 before=set(s.objects)
 file=typ=='sorter'
 d=3.45 if file else 1.68
 h=1.85 if file else 1.48
 box(0,0,.12,6.08,d-.35,.22,.1,black)
 box(0,0,h/2+.16,6.55,d,h,.36,red)
 box(0,0,h+.157,5.96,d-.52,.055,.026,gold)
 box(0,0,h+.19,5.84,d-.62,.024,.012,black)
 for x,r,w,a in [(3.28,.58,.14,black),(3.39,.61,.16,chrome),(3.6,.58,.29,red if file else gold),(3.774,.55,.08,chrome),(3.82,.46,.04,red if file else gold)]:
  cyl(x,-.08,h*.51+.15,r,w,a)
 for i in range(72):
  t=i*m.pi/36;o=box(3.6,-.08+.58*m.sin(t),h*.51+.15+.58*m.cos(t),.29,.026,.036,.009,red if file else gold);o.rotation_euler.x=-t
 for i in range(9):
  box(2.48,-d/2-.004,.5+i*.105,.18 if i%4==0 else .082,.012,.013,.005,black)
 for i in range(2):
  o=box(-2.52+i*.22,-d/2-.015,h*.5+.14,.115,.03,.39,.014,black);o.rotation_euler.y=.41 if i==0 else -.41
 if file:
  for x in [-1.72,1.72]:
   cyl(x,-d/2-.08,1.04,.3,.24,chrome,(m.pi/2,0,0))
   box(x,-d/2-.23,1.05,.37,.26,.92,.12,chrome)
  cyl(0,-d/2-.36,1.06,.115,4.84,chrome)
  for x in [-2.41,2.41]:cyl(x,-d/2-.36,1.06,.17,.12,gold)
 else:
  box(-.15,-d/2-.005,.91,2.45,.016,.26,.008,black)
  for i in range(3):box(-1.18+i*.23,-d/2-.019,.91,.145,.02,.06,.008,cream)
 s.render.filepath=__import__('os').environ.get('OUT','/tmp')+'/'+typ+'.png';b.ops.render.render(write_still=True)
 for obj in set(s.objects)-before:b.data.objects.remove(obj,do_unlink=True)
