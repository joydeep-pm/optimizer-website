import bpy, math, json
# ISO ID-1 proportions, with a slightly thicker rim for legibility
pts=[]
for i,(x,y) in enumerate([(1.84,1.1),(-1.84,1.1),(-1.84,-1.1),(1.84,-1.1)]):
 for k in range(13):
  a=math.pi/2*(i+k/12)
  pts.append((x+.16*math.cos(a),y+.16*math.sin(a)))
n=len(pts)
mesh=bpy.data.meshes.new('Brushed card')
mesh.from_pydata([(x,y,z) for z in [-.027,.027] for x,y in pts],[],[list(reversed(range(n))),list(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)])
obj=bpy.data.objects.new('Card',mesh)
bpy.context.collection.objects.link(obj)
mod=obj.modifiers.new('Machined edge','BEVEL')
mod.width=.012
mod.segments=3
mod.angle_limit=.5
m=obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
m.calc_loop_triangles()
data={'positions':[round(a,5) for v in m.vertices for a in v.co],'indices':[i for t in m.loop_triangles for i in t.vertices]}
open('src/mesh.js','w').write('export default '+json.dumps(data))
