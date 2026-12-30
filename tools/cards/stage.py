# From scripts/3d/metal/stage.py in Credit-Card-Co-Pilot, set to render on a processor.
import bpy,sys,math,json,os
from mathutils import Vector,Euler
J=json.load(open(sys.argv[sys.argv.index('--')+1]));S=os.environ['OUT'].rstrip('/')+'/';A=J.get('opt',{})
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;W,H=3.172,2.0;T=.034
def lin(h):
    h=h.lstrip('#');v=[int(h[i:i+2],16)/255 for i in(0,2,4)];return tuple(x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in v)+(1,)
def outline(w,h,r,n=20):
    P=[]
    for cx,cy,s0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(n+1):
            t=math.radians(s0+i*90/n);P.append((cx+r*math.cos(t),cy+r*math.sin(t)))
    return P
def slab(name,w,h,r,t,bev):
    P=outline(w,h,r);n=len(P);me=bpy.data.meshes.new(name);V=[(a,b,t/2) for a,b in P]+[(a,b,-t/2) for a,b in P]
    F=[tuple(range(n)),tuple(reversed(range(n,2*n)))]+[(i,n+i,n+(i+1)%n,(i+1)%n) for i in range(n)]
    me.from_pydata(V,[],F);o=bpy.data.objects.new(name,me);sc.collection.objects.link(o)
    if bev:
        m=o.modifiers.new('b','BEVEL');m.width=bev;m.segments=4;m.limit_method='ANGLE';m.angle_limit=math.radians(50)
        for p in me.polygons:p.use_smooth=len(p.vertices)==4
    return o
def plate(name,w,h,r,z):
    P=outline(w,h,r);me=bpy.data.meshes.new(name);me.from_pydata([(a,b,z) for a,b in P],[],[tuple(range(len(P)))])
    uv=me.uv_layers.new()
    for l in me.loops:
        a,b,_=me.vertices[l.vertex_index].co;uv.data[l.index].uv=(a/W+.5,b/H+.5)
    o=bpy.data.objects.new(name,me);sc.collection.objects.link(o);return o
def new(name):
    m=bpy.data.materials.new(name);m.use_nodes=True;return m,m.node_tree.nodes,m.node_tree.links,m.node_tree.nodes['Principled BSDF']
def plain(name,c,met,ro,coat=0):
    m,n,l,b=new(name);b.inputs['Base Color'].default_value=lin(c);b.inputs['Metallic'].default_value=met;b.inputs['Roughness'].default_value=ro;b.inputs['Coat Weight'].default_value=coat;return m
def tex(n,f,cs='Non-Color'):
    i=n.new('ShaderNodeTexImage');i.image=bpy.data.images.load(S+'tex/'+f+'.png',check_existing=True);i.image.colorspace_settings.name=cs;i.interpolation='Cubic';return i
def face(k,base=None):
    key=k
    if base:k=DEFS[k]['fam'];k=dict(contour='atlas',gem='emerald',wave='mill',steel='steel')[k]
    c=dict(steel=dict(base='#33363D',line='#C9CED8',met=1,ro=.24,lr=.10,lm=1,ns=1,coat=0,cr=.05),atlas=dict(base='#8C0C40',line='#FFD27A',met=.72,ro=.34,lr=.13,lm=1,ns=.9,coat=.22,cr=.10),
           emerald=dict(base='#048A5A',line='#BFF5DC',met=1,ro=.13,lr=.10,lm=1,ns=1,coat=.0,cr=.05),
           mill=dict(base='#2C6FC4',line='#CFE4FF',met=1,ro=.27,lr=.12,lm=1,ns=1,coat=0,cr=.05))[k]
    c=dict(c,base=base or c['base']);m,n,l,b=new(key);li=tex(n,k+'_line');nm=tex(n,k+'_n')
    def mix(x,y,t='RGBA'):
        q=n.new('ShaderNodeMix');q.data_type=t;i=(6,7,2) if t=='RGBA' else (2,3,0);q.inputs[i[0]].default_value=x;q.inputs[i[1]].default_value=y;l.new(li.outputs['Color'],q.inputs[0]);return q.outputs[i[2]]
    l.new(mix(lin(c['base']),lin(c['line'])),b.inputs['Base Color']);l.new(mix(c['met'],c['lm'],'FLOAT'),b.inputs['Metallic']);l.new(mix(c['ro'],c['lr'],'FLOAT'),b.inputs['Roughness'])
    nn=n.new('ShaderNodeNormalMap');nn.inputs['Strength'].default_value=c['ns'];l.new(nm.outputs['Color'],nn.inputs['Color']);l.new(nn.outputs['Normal'],b.inputs['Normal'])
    b.inputs['Coat Weight'].default_value=c['coat'];b.inputs['Coat Roughness'].default_value=c['cr']
    if k=='mill':
        b.inputs['Anisotropic'].default_value=.65
        # heat-tinted titanium: the blue turns violet and teal at a glancing angle
        lw=n.new('ShaderNodeLayerWeight');lw.inputs['Blend'].default_value=.38;r=n.new('ShaderNodeValToRGB');e=r.color_ramp.elements
        e[0].color=lin('#0F50B4');e[1].color=lin('#7A4BE0');x=e.new(.45);x.color=lin('#1287B8')
        if base:
            import colorsys
            q0=[int(base[i:i+2],16)/255 for i in(1,3,5)];hh,sa,va=colorsys.rgb_to_hsv(*q0);hx=lambda h,s,v:'#%02X%02X%02X'%tuple(round(255*z) for z in colorsys.hsv_to_rgb(h%1,min(1,s),min(1,v)));e[0].color=lin(base);x.color=lin(hx(hh-.05,sa,va*1.1));e[-1].color=lin(hx(hh+.12,sa*.8,va*1.25));l.new(lw.outputs['Facing'],r.inputs[0])
        q=n.new('ShaderNodeMix');q.data_type='RGBA';l.new(r.outputs[0],q.inputs[6]);q.inputs[7].default_value=lin(c['line']);l.new(li.outputs['Color'],q.inputs[0]);l.new(q.outputs[2],b.inputs['Base Color'])
    return m
DEFS=J.get('defs',{})
EDGE=dict(atlas=('#F0C987',.16),emerald=('#D8E6DF',.14),mill=('#C9D6E8',.16));font=bpy.data.fonts.load(os.environ['FONT'])
def card(k):
    D=DEFS.get(k);NAMED=not D;kk=k
    if D:k=dict(contour='atlas',gem='emerald',wave='mill',steel='mill')[D['fam']]
    e=bpy.data.objects.new(kk,None);sc.collection.objects.link(e);kids=[]
    o=slab('b'+k,W,H,.13,T,.010);o.data.materials.append(plain('e'+k,EDGE[k][0],1,EDGE[k][1]));kids.append(o)
    f=plate('f'+k,W-.030,H-.030,.117,T/2+.0006);f.data.materials.append(face(kk,D['base']) if D else face(k));kids.append(f)
    bk=plate('k'+k,W-.03,H-.03,.117,0);bk.rotation_euler=(math.pi,0,0);bk.location.z=-T/2-.0006;bk.data.materials.append(f.data.materials[0]);kids.append(bk)
    cx,cy=-1.06,.17;g=plain('chip','#F0D08E',1,.34);d=plain('gap','#4A3413',1,.45);c=slab('c'+k,.46,.36,.07,.014,.004);c.location=(cx,cy,T/2+.006);c.data.materials.append(g);kids.append(c)
    z=T/2+.0136
    if J.get('nochip') and kk in J['nochip']:pass
    for a,b,w,h in((-.15,.055,.16,.007),(.15,.055,.16,.007),(-.15,-.055,.16,.007),(.15,-.055,.16,.007),(-.075,0,.007,.36),(.075,0,.007,.36)):
        q=slab('g',w,h,.003,.001,0);q.location=(cx+a,cy+b,z);q.data.materials.append(d);kids.append(q)
    for i in range(3):  # contactless waves
        cu=bpy.data.curves.new('w','CURVE');cu.dimensions='3D';cu.bevel_depth=.0085;cu.use_fill_caps=True;s=cu.splines.new('POLY');s.points.add(16)
        for j,p in enumerate(s.points):t=math.radians(-42+84*j/16);r=.07+.055*i;p.co=(cx+.30+r*math.cos(t),cy+r*math.sin(t),T/2+.003,1)
        w=bpy.data.objects.new('w',cu);sc.collection.objects.link(w);w.data.materials.append(o.data.materials[0]);kids.append(w)
    tx=bpy.data.curves.new('n','FONT');tx.body='ASHA RAO';tx.font=font;tx.size=.150;tx.space_character=1.12;tx.extrude=.004;tx.bevel_depth=.0015;t=bpy.data.objects.new('n',tx);sc.collection.objects.link(t);t.location=(-1.30,-.79,T/2+.003);t.hide_render=not NAMED;t.data.materials.append(plain('nm'+k,dict(atlas='#FFE0A6',emerald='#EAFBF3',mill='#EAF2FF')[k],.55,.42));NAMED and kids.append(t)
    for q in kids:q.parent=e
    return e
C={k:card(k) for k in J.get('cards',['atlas','emerald','mill'])}
ROOT=bpy.data.objects.new('ROOT',None);sc.collection.objects.link(ROOT)
for o in C.values():o.parent=ROOT
# Studio: long soft strips, so metal has something to reflect. They can slide to make the light travel.
rig=bpy.data.objects.new('rig',None);sc.collection.objects.link(rig)
def strip(loc,sx,sy,en,col=(1,1,1),aim=(0,0,0),soft=1.0):
    # a glowing panel that fades out towards its edges, like a softbox: no hard rectangle in the metal
    me=bpy.data.meshes.new('p');me.from_pydata([(-sx/2,-sy/2,0),(sx/2,-sy/2,0),(sx/2,sy/2,0),(-sx/2,sy/2,0)],[],[(0,1,2,3)]);uv=me.uv_layers.new()
    for l,c in zip(uv.data,((0,0),(1,0),(1,1),(0,1))):l.uv=c
    o=bpy.data.objects.new('p',me);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(aim)-Vector(loc)).to_track_quat('Z','Y').to_euler();o.parent=rig;o.visible_camera=False
    m=bpy.data.materials.new('p');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;n.clear();out=n.new('ShaderNodeOutputMaterial');em=n.new('ShaderNodeEmission');em.inputs[0].default_value=(*col,1);l.new(em.outputs[0],out.inputs[0])
    tc=n.new('ShaderNodeTexCoord');sp=n.new('ShaderNodeSeparateXYZ');l.new(tc.outputs['UV'],sp.inputs[0])
    def fn(op,x,y=None):
        q=n.new('ShaderNodeMath');q.operation=op
        for i,v in enumerate((x,y)):
            if v is None:continue
            if isinstance(v,(int,float)):q.inputs[i].default_value=v
            else:l.new(v,q.inputs[i])
        return q.outputs[0]
    f=lambda c:fn('POWER',fn('SINE',fn('MULTIPLY',c,math.pi)),1.6*soft)
    l.new(fn('MULTIPLY',fn('MULTIPLY',f(sp.outputs[0]),f(sp.outputs[1])),en),em.inputs[1]);o.data.materials.append(m);return o
strip((-3.6,2.4,6.2),2.4,10,8.5,(1,.94,.86));strip((4.6,.8,4.6),1.3,9,13,(.78,.88,1));strip((0,-6,3.6),11,1.6,7,(1,.97,.94));strip((.4,6,3.0),12,2.0,10);strip((0,-7.5,.5),12,3.5,5);strip((7,3,1.5),3,6,5,(.8,.9,1))
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.055,.058,.07,1);w.node_tree.nodes['Background'].inputs[1].default_value=1
cam=bpy.data.cameras.new('c');cam.lens=A.get('lens',85);co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);co.location=(0,0,A.get('cz',14));sc.camera=co
r=sc.render;r.engine='CYCLES';
sc.cycles.samples=A.get('s',64);sc.cycles.use_denoising=True;sc.cycles.max_bounces=6;r.use_persistent_data=True;r.film_transparent=True
if A.get('blur'):r.use_motion_blur=False
r.resolution_x=A.get('w',1200);r.resolution_y=A.get('h',900);r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA';sc.view_settings.view_transform='Khronos PBR Neutral';sc.view_settings.exposure=A.get('ev',.05)
for F in J['frames']:
    if os.path.exists(S+F['out']):continue
    for k,o in C.items():
        q=F['c'].get(k);h=q is None
        for ch in o.children_recursive:ch.hide_render=h
        if q:o.location=q[0];o.rotation_euler=Euler([math.radians(v) for v in q[1]],'XYZ');s=q[2] if len(q)>2 else 1;o.scale=(s,s,s)
    q=F.get('root',[[0,0,0],[0,0,0],1]);ROOT.location=q[0];ROOT.rotation_euler=[math.radians(v) for v in q[1]];ROOT.scale=(q[2],)*3
    rig.location=F.get('rig',(0,0,0));rig.rotation_euler=[math.radians(v) for v in F.get('rr',(0,0,0))]
    if 'cam' in F:co.location=F['cam']
    r.filepath=S+F['out'];bpy.ops.render.render(write_still=True)
