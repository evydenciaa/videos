"""Amostras reduzidas com a camada de composição pré-multiplicada."""
import os,json,sys,cv2,subprocess
from pathlib import Path
import numpy as np
os.chdir(Path(__file__).resolve().parent)
cv2.setNumThreads(1)
c=json.loads(Path('corte.json').read_text(encoding='utf8'))
frames=[];times=sys.argv[1:] or sorted([p.stem[1:] for p in Path('out').glob('g[0-9]*.png')],key=float)
for tx in times:
 t=float(tx);i=round(t*30);shot=next(s for s in c['shots'] if s['a']<=i<s['b'])
 num=shot['i'];name=Path('out/planos')/f'p{num:02d}.mp4'
 def read(name,idx):
  cap=cv2.VideoCapture(str(name),cv2.CAP_FFMPEG,[cv2.CAP_PROP_N_THREADS,1])
  cap.set(1,idx);ok,frame=cap.read();cap.release()
  if ok:return frame
 base=None
 if name.exists():base=read(name,i-shot['a'])
 if base is None and num in (44,45):base=cv2.imread('out/album/095.png')
 if base is None:base=read('../filme3d/out/limpo.mp4',int(float(Path('som/pose.txt').read_text().splitlines()[i].split()[0])*30))
 if base is None:continue
 overlay=cv2.imread(f'out/g{tx}.png',-1)
 w=225;h=400
 layer=cv2.resize(overlay,(w,h),interpolation=cv2.INTER_AREA)
 alpha=layer[:,:,3:]/255
 b=cv2.resize(base,(w,h),interpolation=cv2.INTER_AREA)
 result=(b*(1-alpha)+layer[:,:,:3]*alpha).astype('uint8')
 frames.append(result)
cols=4 if len(frames)>4 else len(frames)
while len(frames)%cols:frames.append(frames[-1])
cv2.imwrite('out/composicao.jpg',np.vstack([np.hstack(frames[k:k+cols]) for k in range(0,len(frames),cols)]))
