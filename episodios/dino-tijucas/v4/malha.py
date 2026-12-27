"""Gera a geometria do álbum sem depender do .blend arquivado da V3."""
import os,sys,shutil,subprocess
from pathlib import Path
p=Path(__file__).resolve().parent;os.chdir(p)
src=p.parent/'filme3d';scratch=p/'out/base'
(scratch/'som').mkdir(parents=True,exist_ok=True)
for f in [*src.glob('*.hpp'),src/'geometria.py',src/'album_blender.py']:shutil.copy2(f,scratch/f.name)
import numpy as np
clock=np.loadtxt('som/pose.txt')
for name in ['boca.txt','visemas.txt']:
 old=np.loadtxt(src/'som'/name);new=np.loadtxt('som/'+name)
 for i in range(1551,1646):
  ind=np.flatnonzero((clock[:,2]==44)|(clock[:,2]==45))
  old[i]=new[ind[np.argmin(abs(clock[ind,0]-i/30))]]
 np.savetxt(scratch/'som'/name,old)
subprocess.run([sys.executable,'geometria.py'],cwd=scratch,check=True)
subprocess.run([os.getenv('BLENDER','blender'),'-b','--factory-startup','--python-exit-code','1','-P','album.py'],check=True)
