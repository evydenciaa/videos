"""Retoma a passagem da infância em Cycles com redução de ruído na RTX."""
from pathlib import Path
import bpy,sys
p=Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(p/'entrega/Dino_de_Tijucas_V4.blend'),load_ui=False)
sc=bpy.context.scene
pref=bpy.context.preferences.addons['cycles'].preferences
pref.compute_device_type='OPTIX';pref.get_devices()
for d in pref.devices:d.use=d.type=='OPTIX'
assert any(d.use for d in pref.devices)
sc.cycles.device='GPU'
sc.cycles.denoiser='OPTIX'
sc.cycles.denoising_use_gpu=True
sc.render.threads_mode='FIXED';sc.render.threads=3
sc.render.use_persistent_data=True
folder=p/'out'/'album';folder.mkdir(exist_ok=True)
for fr in range(95,0,-1):
 if (folder/f'{fr:03d}.png').exists():continue
 sc.frame_set(fr)
 sc.render.filepath=str(folder/f'{fr:03d}.png')
 bpy.ops.render.render(write_still=True)
