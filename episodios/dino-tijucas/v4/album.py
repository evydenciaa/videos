"""Cenografia original do reencontro, iluminação V4 e amostra Cycles."""
import bpy,os,sys,math
from pathlib import Path
from mathutils import Vector
p=Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(p/'out/base/out/Praca_do_Dino.blend'),load_ui=False)
sc=bpy.context.scene
sc.render.engine='CYCLES'
sc.cycles.samples=48
sc.cycles.use_denoising=True
sc.cycles.adaptive_threshold=.055
sc.world.node_tree.nodes['Background'].inputs['Color'].default_value=(.52,.72,1,1)
sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.53
for name,location,pow,sz,col in [('Rebatedor de seda',(1,-4,3),160,3,(1,.86,.72)),('Sol no rio',(-2.8,3.8,5),650,2.4,(1,.58,.28))]:
 bpy.ops.object.light_add(type='AREA',location=location)
 ob=bpy.context.object;ob.name=name;ob.data.shape='DISK';ob.data.size=sz;ob.data.energy=pow
 ob.rotation_euler=(Vector((1,0,1.5))-ob.location).to_track_quat('-Z','Y').to_euler()
 ob.data.color=col
for m in bpy.data.materials:
 if not m.use_nodes: continue
 b=m.node_tree.nodes.get('Principled BSDF')
 if not b:continue
 c=m.diffuse_color
 if c[1]>c[0]*1.6 and c[1]>c[2] and c[2]>.054:
  b.inputs['Subsurface Weight'].default_value=.06
  b.inputs['Subsurface Scale'].default_value=.022
  b.inputs['Coat Weight'].default_value=.105
  b.inputs['Coat Roughness'].default_value=.38
  b.inputs['Roughness'].default_value=.48
# Luz de fim de tarde separada do ambiente que aparece no céu.
nodes=sc.world.node_tree.nodes
links=sc.world.node_tree.links
bg=nodes['Background'];sky=nodes.new('ShaderNodeBackground')
sky.inputs[1].default_value=1.1
coord=nodes.new('ShaderNodeTexCoord');split=nodes.new('ShaderNodeSeparateXYZ')
ramp=nodes.new('ShaderNodeValToRGB')
r=ramp.color_ramp;r.elements[0].position=0;r.elements[0].color=(1,.59,.26,1)
r.elements[1].position=.37;r.elements[1].color=(.065,.32,.62,1)
r.elements.new(.11).color=(.59,.66,.74,1)
links.new(coord.outputs['Normal'],split.inputs[0])
mathnode=nodes.new('ShaderNodeMath');mathnode.operation='MULTIPLY';mathnode.inputs[1].default_value=-1
links.new(split.outputs[2],mathnode.inputs[0]);links.new(mathnode.outputs[0],ramp.inputs[0]);links.new(ramp.outputs[0],sky.inputs[0])
mix=nodes.new('ShaderNodeMixShader');ray=nodes.new('ShaderNodeLightPath')
links.new(ray.outputs[0],mix.inputs[0]);links.new(bg.outputs[0],mix.inputs[1]);links.new(sky.outputs[0],mix.inputs[2]);links.new(mix.outputs[0],nodes.get('World Output').inputs[0])
sc.camera.data.dof.aperture_fstop=1.55
sc.cycles.max_bounces=4
sc.cycles.diffuse_bounces=2
sc.cycles.samples=16
sc.cycles.adaptive_threshold=.08
sc.render.film_transparent=False
sc.render.image_settings.file_format='PNG'
sc.render.filepath='//quadros/reencontro_'
sc.frame_set(20)
sc.render.resolution_percentage=100
sc['versao']='V4 • álbum, animação local de 95 quadros. Corte para adulta no quadro 43.'
sc.render.use_persistent_data=True
sc.view_settings.look='AgX - Medium High Contrast'
bpy.context.preferences.filepaths.save_version=0
target=p/'entrega'/'Dino_de_Tijucas_V4.blend'
target.parent.mkdir(exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(target),compress=True)
bpy.ops.wm.open_mainfile(filepath=str(target),load_ui=False)
sc=bpy.context.scene
pref=bpy.context.preferences.addons['cycles'].preferences
try:
 pref.compute_device_type='OPTIX';pref.get_devices()
 for dev in pref.devices:
  dev.use=dev.type=='OPTIX';print(dev.name,dev.use)
 if any(d.use for d in pref.devices):sc.cycles.device='GPU'
except Exception as e:print(e)
if '--filme' in sys.argv:
 folder=p/'out'/'album';folder.mkdir(exist_ok=True)
 for fr in range(1,96):
  path=folder/f'{fr:03d}.png'
  if path.exists():continue
  sc.frame_set(fr)
  sc.render.filepath=str(path)
  bpy.ops.render.render(write_still=True)
for fr in [42,43]:
 sc.frame_set(fr)
 assert bpy.data.objects['Adulta • o reencontro'].hide_render==(fr<43)
 sc.cycles.samples=5;sc.render.resolution_percentage=40
 sc.render.filepath=str(p/'out'/('prova%d.png'%fr))
 bpy.ops.render.render(write_still=True)
