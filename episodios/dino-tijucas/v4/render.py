"""Render V4 por planos. python render.py --build --jobs 4 --nvenc"""
from pathlib import Path
import os,sys,subprocess as sp,argparse,json,concurrent.futures as cf,time,shutil
os.chdir(Path(__file__).resolve().parent)
ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument('ids',type=int,nargs='*')
ap.add_argument('--build',action='store_true')
ap.add_argument('--nvenc',action='store_true')
ap.add_argument('--jobs',type=int,default=4)
ap.add_argument('--prova',action='store_true')
ap.add_argument('--juntar',action='store_true')
ap.add_argument('--forcar',action='store_true')
args=ap.parse_args()
info=json.load(open('corte.json',encoding='utf8')); shots=info['shots']
folder=Path('out/prova' if args.prova else 'out/planos')
folder.mkdir(exist_ok=True,parents=True)
exe='out/v4.exe' if os.name=='nt' else 'out/v4'
W=360 if args.prova else 1080
H=W*16//9
def verify(path,n):
 if not path.exists():return False
 try:
  v=json.loads(sp.check_output(['ffprobe','-loglevel','error','-show_streams','-of','json',str(path)]))['streams'][0]
  return int(v['nb_frames'])==n and (v['width'],v['height'])==(W,H) and v['r_frame_rate']=='30/1'
 except Exception:return False
if args.build:
 cxx=os.getenv('CXX') or shutil.which('g++') or shutil.which('clang++') or shutil.which('zig')
 if not cxx:raise SystemExit('Defina CXX para um compilador C++17.')
 sp.run([cxx]+(['c++'] if Path(cxx).stem=='zig' else [])+['-O3','-Wno-narrowing','-std=c++17','-ffast-math','-DNDEBUG','dino.cpp','-o',exe],check=True)
sp.run(['ffmpeg','-v','error','-y','-i','../fontes/nilton-recorte.png','-vf','scale=512:640:flags=lanczos','-f','rawvideo','-pix_fmt','rgba','som/retrato.rgba'],check=True)
archive={11:(9,0,51),12:(9,51,87),13:(9,87,130),15:(10,0,33),16:(10,33,87),17:(11,0,63),18:(12,0,63),19:(13,0,50),21:(13,50,99)}
# A captura de 1986 e os planos com sincronismo labial são calculados na V4.
def path(i):return folder/f'p{i:02}.mp4'
def job(i):
 a,b=shots[i]['a'],shots[i]['b'];n=b-a;target=path(i)
 if not args.forcar and verify(target,n):return 0
 start=time.monotonic()
 tmp=folder/f'p{i:02}.part.mp4'
 cmd=['ffmpeg','-v','error','-nostdin','-y','-filter_threads','1','-threads','1']
 src=None
 if i in archive or (i in [44,45] and not args.prova):
  if i in archive:
   j,l,r=archive[i];cmd+=['-i',f'../filme3d/planos/r{j:02}.mp4']
  else:
   l,r=(0,42) if i==44 else (42,95)
   if not Path('out/album/095.png').exists():raise SystemExit('Rode o álbum Cycles antes dos planos 44 e 45.')
   cmd+=['-framerate','30','-start_number','1','-i','out/album/%03d.png']
  vf=f'trim=start_frame={l}:end_frame={r},setpts=PTS-STARTPTS,scale={W}:{H}:flags=lanczos'
  if n>r-l: vf+=f',tpad=stop=2:stop_mode=clone,minterpolate=fps={30*n/(r-l):.7f}:mi_mode=blend,settb=1/30,setpts=N'
  else:vf+=f',setpts=PTS*{n}/{r-l},fps=30,tpad=stop=2:stop_mode=clone'
  vf+=',eq=contrast=1.035:saturation=1.08:brightness=0.006'
 else:
  src=sp.Popen([exe,str(W),str(a),str(n)],stdout=sp.PIPE)
  cmd+=['-f','rawvideo','-video_size',f'{W}x{H}','-framerate','30','-pix_fmt','rgb24','-i','pipe:0']
  vf='scale=out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int'
 cmd+=['-an','-vf',vf+',format=yuv420p','-r','30','-frames:v',str(n),'-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709']
 cmd+=(['-c:v','h264_nvenc','-preset','p3','-rc','constqp','-qp','15','-bf','0'] if args.nvenc else ['-c:v','libx264','-threads','2','-crf','14','-bf','0','-preset','veryfast'])
 result=sp.run(cmd+[str(tmp)],stdin=src.stdout if src else sp.DEVNULL)
 if src:
  src.stdout.close()
  if src.wait()!=0:raise RuntimeError('render '+str(i))
 result.check_returncode()
 if not verify(tmp,n):raise RuntimeError(f'Contagem ou resolução incorreta em {tmp}')
 tmp.replace(target)
 print(i,shots[i]['name'],n,round(time.monotonic()-start,1),'s',flush=True)
 return n
if args.juntar:
 assert all(verify(path(i),s['b']-s['a']) for i,s in enumerate(shots))
 listing=folder/'concat.txt'
 listing.write_text(''.join(f"file '{path(i).name}'\nduration {(s['b']-s['a'])/30:.9f}\n" for i,s in enumerate(shots)))
 sp.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',str(listing),'-c','copy',str(folder.parent/('previa.mp4' if args.prova else 'base.mp4'))],check=True)
else:
 ids=args.ids or list(range(len(shots)))
 total=sum(shots[i]['b']-shots[i]['a'] for i in ids);tic=time.monotonic()
 with cf.ThreadPoolExecutor(args.jobs) as pool:
  tasks={pool.submit(job,i):i for i in ids};done=0
  for x in cf.as_completed(tasks):
   x.result();s=shots[tasks[x]];done+=s['b']-s['a']
   print(f'{done}/{total} • estimativa restante {(time.monotonic()-tic)*(total-done)/done:.0f}s',flush=True)
