"""Renderiza o filme 3D em cortes independentes. Execute nesta pasta."""
import os,subprocess as sp,sys,concurrent.futures as cf
import argparse,shutil
from pathlib import Path
os.chdir(Path(__file__).resolve().parent)
os.makedirs('out', exist_ok=True)
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('planos',type=int,nargs='*',help='índices de 0 a 27, ou todos')
parser.add_argument('--sem-compilar',action='store_true')
parser.add_argument('--so-compilar',action='store_true')
parser.add_argument('--juntar',action='store_true',help='só concatenar os planos existentes')
args=parser.parse_args()
exe=Path('out/dino.exe' if os.name=='nt' else 'out/dino')
if not args.juntar:
 if not args.sem_compilar:
  cxx=os.environ.get('CXX') or shutil.which('g++') or shutil.which('clang++') or shutil.which('zig')
  if not cxx:sys.exit('Defina CXX com o caminho de g++, clang++ ou zig.')
  cmd=[cxx]+(['c++'] if Path(cxx).stem.lower()=='zig' else [])
  sp.run(cmd+['-std=c++17','-O3','-ffast-math','-Wno-narrowing','-DNDEBUG','dino.cpp','-o',str(exe)],check=True)
 if args.so_compilar:sys.exit(0)
 if not exe.is_file():sys.exit('Renderizador não compilado.')
 sp.run(['ffmpeg','-v','error','-y','-i','../fontes/nilton-recorte.png','-vf','scale=512:640:flags=lanczos','-f','rawvideo','-pix_fmt','rgba','som/retrato.rgba'],check=True)
 if Path('som/retrato.rgba').stat().st_size!=512*640*4:sys.exit('Retrato incompleto.')
os.environ['OMP_NUM_THREADS']='1'
W=int(os.getenv('WIDTH','1260'))
assert W%18==0 and W>=180
starts=[0,36,73,126,160,192,276,351,427,518,648,735,798,861,960,1056,1107,1191,1235,1280,1325,1371,1422,1491,1551,1593,1646,1680,1794]
def job(i):
 f=starts[i]
 n=starts[i+1]-f
 file=f'out/r{i:02}.mp4'
 a=sp.Popen([str(exe),str(W),str(f),str(n)],stdout=sp.PIPE)
 b=sp.run(['ffmpeg','-threads','1','-filter_threads','1','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',str(W)+'x'+str(W*16//9),'-framerate','30','-i','pipe:0','-vf','scale=1080:1920:flags=lanczos:out_color_matrix=bt709,format=yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-c:v','libx264','-threads','1','-preset','veryfast','-crf','13','-an',file],stdin=a.stdout)
 a.stdout.close()
 if a.wait() or b.returncode:raise RuntimeError(f'Falha no plano {i}')
 assert int(sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=nb_frames','-of','csv=p=0',file]))==n
 print('OK',i,n,flush=True)
if not args.juntar:
 if not all(0<=i<len(starts)-1 for i in args.planos):sys.exit('Plano fora dos limites.')
 with cf.ThreadPoolExecutor(max_workers=int(os.getenv('JOBS','5'))) as pool:
  list(pool.map(job,args.planos or range(len(starts)-1)))
 if args.planos:sys.exit(0)
Path('out/lista.txt').write_text(''.join("file 'r%02d.mp4'\n"%i for i in range(len(starts)-1)))
sp.run(['ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i','out/lista.txt','-c','copy','out/limpo.mp4'],check=True)
