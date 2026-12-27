"""Mapa do corte, legendas e articulação do Dino. Rode antes de renderizar."""
import re,json,os,sys,unicodedata
from pathlib import Path
import numpy as np, pyphen
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
ROOT=Path(__file__).resolve().parent
os.chdir(ROOT)
Path('out').mkdir(exist_ok=True);Path('som').mkdir(exist_ok=True)
sys.path.insert(0,str(ROOT.parent/'filme3d'))
import audio as v3
FPS=30
def marca(t):return int(float(t)*FPS+.5)
def srt(f):
 m=round(f*1000/FPS)
 return f'{m//3600000:02}:{m//60000%60:02}:{m//1000%60:02},{m%1000:03}'
lines=[(marca(t),line) for t,line in [x.split(' ',1) for x in Path('fala.txt').read_text('utf8').splitlines() if x.strip()]]
N=lines[-1][0]
cues=[(a,b,str(s)) for (a,s),(b,_) in zip(lines,lines[1:])]
assert all(a<b for a,b,s in cues)
Path('Dino_de_Tijucas_V4.srt').write_text('\n\n'.join(f'{i}\n{srt(a)} --> {srt(b)}\n'+s.replace('|','\n') for i,(a,b,s) in enumerate(cues,1))+'\n','utf8')
Path('locucao.txt').write_text('\n'.join(s.replace('|',' ') for _,_,s in cues)+'\n','utf8')
rows=[x.split() for x in Path('planos.txt').read_text('utf8').splitlines() if x and x[0]!='#']
shots=[];clock=[]
for i,(a,u,v,name) in enumerate(rows):
 A=marca(a);B=marca(rows[i+1][0]) if i<len(rows)-1 else N
 assert B>A
 shots.append(dict(i=i,a=A,b=B,name=name))
 for t in range(A,B):
  p=(t-A)/(B-A)
  clock.append((float(u)+(float(v)-float(u))*p,p,i))
assert len(clock)==N
Path('corte.json').write_text(json.dumps(dict(fps=FPS,N=N,shots=shots,cues=cues),ensure_ascii=False,indent=1),'utf8')
np.savetxt('som/pose.txt',clock,fmt='%.7f %.7f %d')
if '--estudio' in sys.argv:
 clips=Path(sys.argv[sys.argv.index('--estudio')+1])
 def take(w):
  rate,data=wavfile.read(next(clips.glob('music-'+w+'s-*.wav')))
  assert rate==48000
  return data.mean(1).astype(float)/32768
 v=take('103.2');first=take('20.3')
 # Correção de Vailati com o mesmo personagem, durante o silêncio de transição.
 ix=round(20.115*48000)
 v[:ix]=first[:ix];v[ix-500:ix]*=np.linspace(1,0,500);v[ix:ix+500]*=np.linspace(0,1,500)
 v=sosfilt(butter(2,75,btype='highpass',fs=48000,output='sos'),v)
 # Compressão por frase com ganho interpolado e controle de sibilância.
 from scipy.ndimage import gaussian_filter1d
 rms=np.sqrt(np.mean(v.reshape(-1,480)**2,1))
 gain=np.clip((.119/np.maximum(.011,gaussian_filter1d(rms,18)))**.71,.50,2.0)
 v*=np.repeat(gain,480)
 sib=sosfilt(butter(2,5800,btype='highpass',fs=48000,output='sos'),v)
 level=np.sqrt(np.mean(sib.reshape(-1,480)**2,1))
 v-=sib*np.repeat(np.clip((gaussian_filter1d(level,1.2)-.023)*10,0,.45),480)
 v=.78*np.tanh(v*1.72)
 wavfile.write('som/voz.wav',48000,np.repeat((v*32767).astype('int16')[:,None],2,axis=1))
rate,v=wavfile.read('som/voz.wav')
assert rate==48000 and len(v)==N*1600
v=v.mean(1)/32768.
sil=pyphen.Pyphen(lang='pt_BR')
def mapa(txt):
 for num,ext in [('1986','mil novecentos e oitenta e seis'),('2008','dois mil e oito'),('2022','dois mil e vinte e dois'),('BR-101','bê erre cento e um')]:txt=txt.replace(num,ext)
 v=[]
 for word in re.findall(r'[a-zà-ú]+',txt.lower()):
  for s in sil.inserted(word).split('-'):
   s=''.join(c for c in unicodedata.normalize('NFD',s) if c.isascii())
   if s.startswith(('ch','x','j')):s='j'+s[1:]
   if s.startswith(('c','z','s')):s='s'+s[1:]
   if any(c in 'aeiou' for c in s):v.append(s)
 return ' '.join(v)
v3.MAPA=[mapa(t) for a,b,t in cues];v3.FRAMES=N
v3.SAMPLES=N*1600
r=v3.curvas(v,[(a/30,b/30) for a,b,_ in cues])
np.savetxt('som/boca.txt',r[:,0],fmt='%.5f')
np.savetxt('som/visemas.txt',r[:,1:],fmt='%.5f')
print(len(rows),'planos,',N,'quadros,',len(cues),'legendas')
