import numpy as np,cv2,subprocess as sp,os,sys,time
from pathlib import Path
os.chdir(Path(__file__).resolve().parent)
times=list(map(float,sys.argv[1:])) or [0,.81,2.96,4.56,7.04,10.97,13.89,20.85,28.82,41.09,53,56.49,64.6,71.2,74.34,77.92,80,82.62,85.57,87,92,96.9,100.84,102.2]
imgs=[];w=270
for s in times:
 rgb=sp.check_output(['out/v4.exe' if os.name=='nt' else 'out/v4',str(w),str(round(s*30)),'1'])
 im=np.frombuffer(rgb,dtype='uint8').reshape(-1,w,3)[:,:,::-1].copy()
 cv2.putText(im,str(s),(8,464),cv2.FONT_HERSHEY_PLAIN,1.25,(230,250,230),2)
 imgs.append(cv2.resize(im,(180,320),interpolation=cv2.INTER_AREA))
while len(imgs)%6:imgs.append(imgs[-1])
cv2.imwrite('out/test.jpg',np.vstack([np.hstack(imgs[j:j+6]) for j in range(0,len(imgs),6)]))
