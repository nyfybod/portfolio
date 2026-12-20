import bpy, math, mathutils, sys, os,json
from mathutils import Vector,Matrix
from math import sin,cos,pi
base=os.path.abspath('scratch/bake')+'/'
data=json.load(open(base+'mesh.json'))
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
S.render.engine='CYCLES'
S.cycles.samples=6
S.cycles.max_bounces=4
S.cycles.use_denoising=False
S.render.film_transparent=True
S.world=bpy.data.worlds.new('sky')
S.world.use_nodes=True
bg=S.world.node_tree.nodes['Background']
bg.inputs[0].default_value=(1,1,1,1)
bg.inputs[1].default_value=1.04
S.view_settings.view_transform='AgX'
S.view_settings.look='AgX - Medium High Contrast'
S.view_settings.exposure=.22
materials={}
for key,m in data['materials'].items():
 mat=bpy.data.materials.new(key)
 materials[key]=mat
 mat.use_nodes=True
 nodes=mat.node_tree.nodes;L=mat.node_tree.links.new
 bs=nodes['Principled BSDF']
 bs.inputs['Base Color'].default_value=m['color']+[1]
 bs.inputs['Roughness'].default_value=.68
 if key=='#bdd5dc':
  bs.inputs['Alpha'].default_value=.066
 if key=='#fff5b3':
  bs.inputs['Emission Color'].default_value=(1,.66,.28,1)
  bs.inputs['Emission Strength'].default_value=12
 if 'texture' in m:
  t=nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(base+m['texture']+'.png',check_existing=True)
  mix=nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1;mix.inputs[1].default_value=m['color']+[1]
  L(t.outputs[0],mix.inputs[2]);L(mix.outputs[0],bs.inputs[0])
  if m['texture'] in ['cloth','rug']:
   bs.inputs['Sheen Weight'].default_value=.22
def rows(a,n=3):return list(zip(*[iter(a)]*n))
meshes={}
for name,m in data['shapes'].items():
 mesh=bpy.data.meshes.new(name)
 mesh.from_pydata(rows(m['vertices']),[],rows(m['indices']))
 mesh.update()
 uv=mesh.uv_layers.new()
 uv.data.foreach_set('uv',[e for i in m['indices'] for e in m['uv'][i*2:i*2+2]])
 for poly in mesh.polygons:poly.use_smooth=True
 mesh.normals_split_custom_set_from_vertices(rows(m['normals']))
 mesh.materials.append(None)
 meshes[name]=mesh
def link(o):S.collection.objects.link(o);return o
cam=link(bpy.data.objects.new('cam',bpy.data.cameras.new('cam')))
S.camera=cam;cam.data.type='ORTHO'
sun=link(bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN')))
sun.data.angle=.065;sun.data.color=(1,.825,.63)
def point(o,vec):o.rotation_euler=Vector(vec).to_track_quat('Z','Y').to_euler()
R=Matrix.Rotation(pi/2,4,'X')
for j in map(int,sys.argv[sys.argv.index('--')+1:]):
 objs=[]
 for k,m,v in data['scenes'][j]:
  o=link(bpy.data.objects.new(k,meshes[k]))
  o.matrix_world=R@Matrix(rows(v,4)).transposed()
  o.material_slots[0].link='OBJECT';o.material_slots[0].material=materials[m]
  objs.append(o)
 bpy.context.view_layer.update()
 a,e=(data['angle'],data['elevation']) if j==0 else (.55,.32)
 vec=Vector((sin(a)*cos(e),-cos(a)*cos(e),sin(e)))
 point(cam,vec)
 if j==0:
  sun.data.energy=5.1
  point(sun,(-1,.52,.78))
  f=data['frame'];cam.location=Vector((f['cx'],-f['cz'],f['cy']))+vec*30
  width=f['width']*1.004;height=f['height']*1.004
  px=int(os.environ.get('PX',950));S.cycles.samples=int(os.environ.get('SAMPLES',5))
 else:
  sun.data.energy=3.0;sun.data.angle=.61
  point(sun,(-1,-.8,1.55))
  rot=cam.rotation_euler.to_matrix()
  coords=[rot.transposed()@(o.matrix_world@Vector(p)) for o in objs for p in o.bound_box]
  center=Vector([(max(v)+min(v))/2 for v in zip(*coords)])
  width,height,_=[(max(v)-min(v))*1.026 for v in zip(*coords)]
  cam.location=rot@center+vec*30
  px=410;S.cycles.samples=12
 cam.data.ortho_scale=max(width,height)
 S.render.resolution_x=int(px*width/cam.data.ortho_scale);S.render.resolution_y=int(px*height/cam.data.ortho_scale)
 S.render.filepath=base+str(j-1)+'.png'
 bpy.ops.render.render(write_still=True)
 for o in objs:bpy.data.objects.remove(o,do_unlink=True)
