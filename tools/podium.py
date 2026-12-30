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
s.render.resolution_x=s.render.resolution_y=900
s.cycles.samples=64
cam.location=(0,-20,6);aim(cam,(0,0,1.45));cam.data.ortho_scale=4.25
for i,(name,h,a) in enumerate([('first',2.48,red),('second',1.57,chrome),('third',1.07,gold)]):
 before=set(s.objects)
 def disc(z,r,d,material):return cyl(0,0,z,r,d,material,(0,0,0))
 disc(.09,1.87,.16,black)
 disc(.2,1.94,.09,gold)
 disc(h/2+.11,1.93,h-.22,a)
 for j in range(120):
  angle=j*m.pi/60
  if abs(angle-m.pi)<.32:continue
  x,y=1.93*m.sin(angle),1.93*m.cos(angle)
  bar=box(x,y,h/2+.08,.066,.07,h-.53,.032,a);bar.rotation_euler.z=-angle
 disc(h-.14,1.96,.052,black)
 disc(h-.044,1.98,.151,a)
 disc(h+.04,1.84,.045,gold if not i else chrome)
 disc(h+.08,1.79,.061,black)
 box(0,0,h+.11,3.15,.23,.13,.061,a)
 b.ops.object.text_add(location=(0,-1.952,h/2+.06),rotation=(m.pi/2,0,0))
 f=b.context.object.data;f.body='0'+str(i+1);f.align_x='CENTER';f.align_y='CENTER';f.size=min(h*.63,.92);f.extrude=.025;f.bevel_depth=.009;f.materials.append(cream)
 s.render.filepath=__import__('os').environ.get('OUT','/tmp')+'/'+name+'.png';b.ops.render.render(write_still=True)
 for ob in set(s.objects)-before:b.data.objects.remove(ob,do_unlink=True)
