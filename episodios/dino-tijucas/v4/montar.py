"""Compõe VFX e tipografia em passes independentes e verifica o filme."""
import argparse,json,subprocess as sp,os,sys,shutil
from pathlib import Path
os.chdir(Path(__file__).resolve().parent)
p=argparse.ArgumentParser()
p.add_argument('--nvenc',action='store_true');p.add_argument('--camadas',action='store_true')
p.add_argument('--checar',action='store_true')
args=p.parse_args()
info=json.load(open('corte.json',encoding='utf8'));N=info['N']
d=Path('entrega');d.mkdir(exist_ok=True)
base='Dino_de_Tijucas_V4'
full=d/(base+'.mp4');clean=d/(base+'_limpo.mp4');silent=d/(base+'_imagem_limpa.mp4')
def run(cmd):print(' '.join(map(str,cmd)),flush=True);sp.run(cmd,check=True)
def info_media(x):return json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',x]))['streams']
if not args.checar:
 if args.camadas:
  for mode in ['limpo','grafismos']:run(['node','arte.cjs',mode])
 run([sys.executable,'render.py','--juntar'])
 for file in ['out/base.mp4','out/luz.mov','out/letras.mov']:
  assert int(info_media(file)[0]['nb_frames'])==N,file
 enc=['-c:v','h264_nvenc','-preset','p5','-rc','vbr','-b:v','0','-cq','16','-spatial-aq','1','-aq-strength','7'] if args.nvenc else ['-c:v','libx264','-threads','5','-crf','16','-preset','fast']
 tags=['-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-metadata','artist=Anderson Marques Vieira','-metadata','title=O Dino de Tijucas • V4','-movflags','+faststart']
 ff=['ffmpeg','-hide_banner','-loglevel','error','-stats_period','10','-stats','-nostdin','-y','-filter_complex_threads','3']
 mix=['-map','3:a:0','-c:a','aac','-b:a','256k','-ar','48000']
 inp=[]
 for name in ['out/base.mp4','out/luz.mov','out/letras.mov','som/mix.wav']:inp+=['-threads','2','-i',name]
 # Os bytes do canvas são RGBA pré-multiplicado.
 f='[0:v]setsar=1,eq=contrast=1.018:saturation=1.02[v];[v][1:v]overlay=alpha=premultiplied:shortest=1:format=yuv420,split=2[clean][b];[b][2:v]overlay=alpha=premultiplied:shortest=1:format=yuv420[reel]'
 run(ff+inp+['-filter_complex',f,'-map','[reel]']+mix+enc+tags+[full,'-map','[clean]']+mix+enc+tags+[clean])
 run(ff+['-i',clean,'-c:v','copy','-an','-movflags','+faststart',silent])
 for stem in ['mix','voz','efeitos','trilha']:shutil.copyfile('som/'+stem+'.wav',d/(base+'_'+stem+'.wav'))
 shutil.copyfile(base+'.srt',d/(base+'.srt'))
for f in (full,clean,silent):
 tracks=info_media(f);v=tracks[0]
 assert v['codec_name']=='h264' and int(v['nb_frames'])==N and v['r_frame_rate']=='30/1' and v['width']==1080 and v['height']==1920
 if f!=silent:
  a=tracks[1];assert a['codec_name']=='aac' and a['channels']==2 and a['sample_rate']=='48000' and abs(float(a['duration'])-N/30)<.034
 else:assert len(tracks)==1
 print(f, v['nb_frames'],v['duration'],flush=True)
run(['ffmpeg','-v','error','-xerror','-threads','4','-i',full,'-f','null','-'])
