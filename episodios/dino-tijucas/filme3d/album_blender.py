from pathlib import Path
import bpy, math,struct, numpy as np
from mathutils import Vector, Quaternion
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
geo=Path(__file__).resolve().parent/'out'/'geo'
materials={}
def linear(a):
 return (a/255.)**2.2
def palette(c):
 c=int(c)
 if c not in materials:
  m=bpy.data.materials.new('Tijucas • %06X'%c)
  m.diffuse_color=tuple(linear((c>>e)&255) for e in [16,8,0])+(1,)
  m.use_nodes=True
  b=m.node_tree.nodes.get("Principled BSDF")
  b.inputs['Base Color'].default_value=m.diffuse_color
  # Valores, relevos e reflexos distintos por superfície. As coordenadas
  # geradas pelo Blender acompanham a malha durante a animação.
  enamel=c in (0x159879,0xffe6b6,0x71c989,0x147868,0xb1dc74,0xffe6a9)
  fabric=c in (0xffb012,0xffba49,0x2865a1,0x3b87ba,0x245074,0x427e9f)
  hair=c in (0x532338,0x482637,0x6e3940)
  eye=c in (0xffffff,0x230f21,0x53334a,0x531d21,0xe95726,0x23172a,0x51202b)
  water=c==0x46a2b2
  gold=c in (0xffcd65,0xffcd52,0xffd461)
  rough=.48 if enamel else .81 if fabric else .36 if hair else .19 if eye or water else .29 if gold else .62
  b.inputs['Roughness'].default_value=rough
  if gold:b.inputs['Metallic'].default_value=.75
  if water or enamel or eye:
   b.inputs['Coat Weight'].default_value=.26 if water or eye else .09
   b.inputs['Coat Roughness'].default_value=.17 if eye else .28
  if fabric:b.inputs['Sheen Weight'].default_value=.22
  if enamel or fabric or hair or water or c==0x94b64a:
   tree=m.node_tree
   noise=tree.nodes.new('ShaderNodeTexNoise')
   noise.location=(-740,70)
   noise.inputs['Scale'].default_value=71 if enamel else 140 if fabric else 38 if water else 54
   noise.inputs['Detail'].default_value=3.5
   bump=tree.nodes.new('ShaderNodeBump')
   bump.location=(-460,20)
   bump.inputs['Distance'].default_value=.004 if enamel else .017 if water else .002 if hair or fabric else .03
   bump.inputs['Strength'].default_value=.15 if enamel else .24
   tree.links.new(noise.outputs['Fac'],bump.inputs['Height'])
   tree.links.new(bump.outputs['Normal'],b.inputs['Normal'])
  materials[c]=m
 return materials[c]
def conv(a):
 return (a[0],-a[2],a[1])
signatures={}
def parse(file,base):
 data=memoryview(file.read_bytes());i=0
 if file.stem.startswith('dino'):
  i=24
  a=conv(struct.unpack_from('fff',data,0));b=conv(struct.unpack_from('fff',data,12))
  fr=int(file.stem[4:])-1550
  cam.location=a
  roll=.012*math.sin(4*(fr+1550)/30)
  cam.rotation_euler=((Vector(b)-Vector(a)).to_track_quat('-Z','Y') @ Quaternion((0,0,1),roll)).to_euler()
  cam.data.dof.focus_distance=(Vector(b)-Vector(a)).length
  cam.data.dof.keyframe_insert(data_path='focus_distance',frame=fr)
  cam.keyframe_insert(data_path='location',frame=fr);cam.keyframe_insert(data_path='rotation_euler',frame=fr)
 verts=[];loops=[];cols=[];n0=0;shape=[]
 while i<len(data):
  w,h=struct.unpack_from('ii',data,i);i+=8;size=(w+1)*(h+1)
  if not 1<=w<=130 or not 1<=h<=130:raise ValueError(f'Malha inválida em {file}, byte {i}')
  parts=np.frombuffer(data,dtype=[('co','<f4',3),('no','<f4',3),('col','<u4')],count=size,offset=i)
  shape.append((w,h,int(parts['col'][0])))
  i+=28*size
  verts.append(parts['co'])
  if base:
   root=np.arange(size).reshape(h+1,w+1)[:-1,:-1].flatten()
   f=np.column_stack([root,root+1,root+w+2,root+w+1])
   v=parts['co']
   flip=np.einsum('ij,ij->i',np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,3]]-v[f[:,0]]),parts['no'][root])<0
   f[flip]=f[flip][:,::-1]
   loops.append(f+n0);cols.append(parts['col'][root])
  n0+=size
 a=np.concatenate(verts)
 group='dino' if file.stem.startswith('dino') else 'menina' if file.stem.startswith('menina') else 'praca'
 if base:signatures[group]=shape
 elif signatures[group]!=shape:raise ValueError('Mudança de topologia ou cor em '+file.name)
 if not np.isfinite(a).all():raise ValueError('Vértice inválido em '+file.name)
 v=np.column_stack((a[:,0],-a[:,2],a[:,1])).copy()
 if not base:return v
 return v,np.concatenate(loops),np.concatenate(cols)
def add(name,path):
 verts,loops,colors=parse(path,True)
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts.tolist(),[],loops.tolist());mesh.update()
 vals,index=np.unique(colors,return_inverse=True)
 for color in vals:mesh.materials.append(palette(color))
 mesh.polygons.foreach_set('material_index',index.astype(np.int32))
 mesh.polygons.foreach_set('use_smooth',np.ones(len(loops),dtype=bool))
 ob=bpy.data.objects.new(name,mesh);sc.collection.objects.link(ob);return ob
def animate(pattern,start,end,name):
 frames=range(start,end+1)
 obj=add(name,geo/(pattern+str(start)+'.bin'));obj.shape_key_add(name='Base')
 for j,fr in enumerate(frames[1:],1):
  key=obj.shape_key_add(name='Pose %03d'%(fr-1550),from_mix=False)
  xyz=parse(geo/(pattern+str(fr)+'.bin'),False)
  if len(xyz)!=len(key.data):raise ValueError('Contagem de vértices em '+str(fr))
  key.data.foreach_set('co',xyz.ravel())
  key.value=0;key.keyframe_insert(data_path='value',frame=frames[j-1]-1550)
  key.value=1;key.keyframe_insert(data_path='value',frame=fr-1550)
  if j<len(frames)-1:key.value=0;key.keyframe_insert(data_path='value',frame=frames[j+1]-1550)
 if pattern=='menina':
  for frame,hidden in [(1,start!=1551),(43,start==1551)]:
   obj.hide_viewport=hidden;obj.hide_render=hidden
   for k in ['hide_render','hide_viewport']:obj.keyframe_insert(data_path=k,frame=frame)
 return obj
def plane(name,loc,scale,c):
 bpy.ops.mesh.primitive_cube_add(size=2,location=loc);ob=bpy.context.object
 ob.name=name;ob.scale=scale;ob.data.materials.append(palette(c))
sc.world=bpy.data.worlds.new('Céu • Beira-Rio');sc.world.color=(.34,.59,.91)
sc.world.use_nodes=True;sc.world.node_tree.nodes['Background'].inputs['Color'].default_value=(.57,.68,.94,1)
sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.42
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.render.resolution_x=1080;sc.render.resolution_y=1920;sc.render.resolution_percentage=100;sc.render.fps=30
sc.render.engine='CYCLES';sc.cycles.samples=64;sc.cycles.use_denoising=True
sc.cycles.use_adaptive_sampling=True;sc.cycles.adaptive_threshold=.023
sc.render.filepath='//quadros/album_'
sc.frame_start=1;sc.frame_end=95
bpy.ops.object.camera_add();cam=bpy.context.object;cam.name='Câmera do álbum';sc.camera=cam
cam.data.sensor_fit='HORIZONTAL';cam.data.lens=1.63*36
cam.data.dof.use_dof=True;cam.data.dof.aperture_fstop=5.6
for s in (bpy.context.screen.areas if bpy.context.screen else []):
 if s.type=='VIEW_3D':
  s.spaces.active.region_3d.view_perspective='CAMERA';s.spaces.active.shading.color_type='MATERIAL'
  s.spaces.active.overlay.show_overlays=False
plane('Gramado',(0,0,-.052),(15,3.15,.052),0x94b64a)
plane('Rio Tijucas',(0,11,-.17),(33,8,.11),0x46a2b2)
plane('Margem oposta',(0,20,-.18),(33,1.6,.24),0x488d55)
add('Praça Henrique José Ternes',geo/'praca.bin')
animate('dino',1551,1645,'Dino • pescoço, olhar e mandíbula')
animate('menina',1551,1592,'Infância • no rabinho')
animate('menina',1593,1645,'Adulta • o reencontro')
for n,fr in [('Olha tu aí',1),('Tu cresceu',43),('Eu continuei aqui',84)]:sc.timeline_markers.new(n,frame=fr)
def light(name,kind,location,power,color,size):
 bpy.ops.object.light_add(type=kind,location=location)
 obj=bpy.context.object;obj.name=name;obj.data.color=color;obj.data.energy=power
 if kind=='SUN':obj.data.angle=size
 else:obj.data.shape='DISK';obj.data.size=size
 obj.rotation_euler=(Vector((1,0,1.8))-obj.location).to_track_quat('-Z','Y').to_euler()
light('Sol do fim de tarde','SUN',(-5,-3,6),3.1,(1,.76,.51),.12)
light('Luz suave do céu','AREA',(3,-4,4.5),310,(.78,.89,1),4.6)
light('Recorte dourado','AREA',(2,2.5,5),480,(1,.64,.38),3.1)
sc.frame_set(24)
bpy.ops.object.select_all(action='DESELECT')
bpy.context.view_layer.objects.active=bpy.data.objects['Dino • pescoço, olhar e mandíbula']
target=geo.parent/'Praca_do_Dino.blend'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(target),compress=True)
bpy.ops.wm.open_mainfile(filepath=str(target),load_ui=False)
scene=bpy.context.scene
for frame in range(1,96):
 scene.frame_set(frame)
 for name,hidden in [('Infância • no rabinho',frame>=43),('Adulta • o reencontro',frame<43)]:
  ob=bpy.data.objects[name]
  if ob.hide_render!=hidden or ob.hide_viewport!=hidden:raise ValueError(f'Visibilidade incorreta em {frame}')
 if not scene.camera or not scene.camera.data.dof.use_dof:raise ValueError('Câmera sem foco')
print('Cena reaberta e validada, quadros 1 a 95, corte no quadro 43.',flush=True)
