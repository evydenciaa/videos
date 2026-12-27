"""Sessão de mixagem. Uso normal: python som.py. As entradas públicas são os três stems finais."""
import numpy as np,os,sys,json,re,subprocess,math
from pathlib import Path
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
from scipy.ndimage import gaussian_filter1d
os.chdir(Path(__file__).resolve().parent)
sr=48000
n=json.load(open('corte.json',encoding='utf8'))['N']*1600
S=Path('som')
def ler(p):
 r,x=wavfile.read(p)
 assert r==sr and x.ndim==2 and x.shape[1]==2
 return x.astype('float32')/32768
def gravar(k,x):
 assert x.shape==(n,2) and np.isfinite(x).all()
 wavfile.write(S/(k+'.wav'),sr,np.rint(np.clip(x,-.999,.999)*32767).astype('int16'))
voz=ler(S/'voz.wav')
def montar(origem):
 old=Path('../filme3d/som')
 music=ler(old/'trilha.wav');fx=ler(old/'efeitos.wav')
 tema=ler(next(origem.glob('music-38s*.wav')))
 foley=ler(next(origem.glob('music-35s*.wav')))
 m=np.zeros_like(voz);s=np.zeros_like(voz)
 def clip(dst,src,t,a,b,rms,rampa=.024,pan=0,rate=1):
  y=src[round(sr*a):round(sr*b)].copy()
  if rate!=1:
   index=np.arange(0,len(y)-1,rate)
   y=np.column_stack([np.interp(index,np.arange(len(y)),ch) for ch in y.T])
  i=round(sr*t);y=y[:n-i]
  w=min(round(sr*rampa),len(y)//2);env=np.sin(np.linspace(0,np.pi/2,w))**2
  y[:w]*=env[:,None];y[-w:]*=env[::-1,None]
  y*=min(.57/(np.max(abs(y))+1.e-6),rms/(np.sqrt(np.mean(y*y))+1.e-6))
  y*=np.array([math.sqrt(1-pan),math.sqrt(1+pan)])
  dst[i:i+len(y)]+=y
 # Os temas reaparecem na viagem da família e no reconhecimento.
 for at,start,end,g,f,src in [
  (0,0,9.4,.053,.17,music),(8.96,9.18,20.4,.077,.36,music),
  (19.74,0,6.7,.058,.38,tema),(26,20,31.65,.062,.45,music),
  (36.08,0,6.97,.044,.43,tema),(41.86,29.32,37,.064,.2,music),
  (48.86,36.9,41.2,.037,.42,music),(53.57,41.1,46.86,.069,.24,music),
  (58.93,45.65,53.63,.054,.44,music),(65.6,0,7.53,.056,.42,tema),
  (72.5,7.33,37.99,.080,.4,tema)]:
  clip(m,src,at,start,end,g,f)
 # Ajustar música à interpretação e abrir espaço para os nomes e as pausas.
 mag=np.sqrt((voz.reshape(-1,480,2)**2).mean((1,2)))
 env=np.clip(gaussian_filter1d(mag,12)/.09,0,1)
 t=np.arange(len(env))/100
 rides=np.interp(t,[0,3,3.8,4.1,5.35,6.5,19,21,23,24,38,40,41.7,42,48,49.7,52,54,60,72.4,73,82,87,89,90,95,99,103.19],
 [1,1,.76,.14,.42,1,1,.71,.82,1,1,.55,.08,1,1,.63,.58,1,1,1,.93,.9,1,.58,.9,1.06,.66,.05])
 m*=np.repeat((1-.48*env)*rides,480)[:,None]
 # Entradas de efeitos relacionados à ação em vez de um som por palavra.
 def novo(at,a,b,vol,pan=0,speed=1,fade=.015):clip(s,foley,at,a,b,vol,fade,pan,speed)
 def antes(at,a,b,vol,pan=0,speed=1):clip(s,fx,at,a,b,vol,.032,pan,speed)
 def fly(at,pan=0,vol=.052,speed=1):novo(at,3.19,3.88,vol,pan,speed)
 def click(at,pan=0):novo(at,.065,.84,.076,pan)
 for at,pan in [(0,-.2),(3.74,.21),(5.1,-.07),(29.81,.15),(94.52,0),(102.89,0)]:click(at,pan)
 for at,pan in [(1.28,.3),(5.13,-.32),(8.85,.4),(13.09,.29),(17.05,-.3),(22.95,.42),(26.12,-.44),(28.13,.14),(34.5,-.12),(42.05,.2),(64.98,-.08),(68.95,.32),(72.28,-.41),(78.78,.48),(83.91,-.38),(87.75,.07)]:fly(at,pan,.042,1.12)
 for at in [0,6.46,27.94,43.92,60.85,65.96,84.41,90.46,95.78]:novo(at,12,15,.012,-.26,.94, .17)
 antes(.46,.49,2.41,.022);antes(3.94,4.2,6.36,.039);antes(8.87,8.56,9.77,.044)
 antes(9.4,9.21,17.2,.045);novo(9.4,6.03,8.16,.055,-.19,.89);novo(14.18,8.11,9.28,.042,.27,1.19)
 novo(17.24,6.08,8.19,.055,.25,.84);novo(19.84,14.96,15.96,.046,-.31,.82);novo(21.71,12.1,13.9,.022,.32)
 novo(23.28,16.26,17.7,.056,-.21,1.1);antes(24.73,18.85,20.11,.046)
 antes(29.79,21.62,23.14,.037);antes(31.55,23.3,26.48,.048);novo(34.45,15.07,15.62,.049)
 antes(36.1,26.59,31,.041);novo(37.6,20.95,22.12,.028,-.21);novo(40.43,21.89,24.81,.055,.08)
 antes(42.23,30.19,31.97,.046);antes(48.81,36.89,41.15,.044)
 novo(48.53,24.97,30.24,.062,0,.92,.3);antes(53.85,41.11,42.78,.067);antes(55.65,42.73,44.08,.044);antes(57.19,44.11,45.63,.038)
 novo(62.68,23.41,24.75,.047);antes(65.62,46.3,47.36,.025)
 novo(72.45,6.05,8.14,.041,-.33,1.15);novo(74.76,30.81,32.52,.046,.31)
 for j,at in enumerate([76.8,80.79,83.28,86.1]):
  novo(at,6.03,8.08,.022,(-1)**j*.39,1.2-j*.08,.13)
 antes(92.88,51.62,53.03,.025);antes(96.31,54.29,55.77,.026);antes(98.53,56.16,58.33,.025)
 # Passe de ar estéreo nas mudanças de perspectiva, cauda com atraso e toque do visor.
 rng=np.random.default_rng(1986)
 for i,at in enumerate([.16,1.3,2.4,4.99,6.43,9.43,11.78,13.15,15.04,19.91,23.4,27.91,31.3,36.13,41.87,48.94,53.9,60.61,72.64,76.61,79,80.98,84.4,86.1,88.02,92.95,94.68,98.37,102.8]):
  n0=round(sr*.48);t=np.arange(n0)/sr
  noise=sosfilt(butter(2,[170,2100+i%4*400],fs=sr,btype='bandpass',output='sos'),rng.normal(size=n0))
  air=noise*np.exp(-((t-.165)/.083)**2)*.133
  bass=np.sin(2*np.pi*(106*t-89*t*t))*np.exp(-((t-.18)/.079)**2)*.077
  pic=round((at-.15)*sr)
  for ch in [0,1]:
   f=(t/.48 if (i+ch)%2 else 1-t/.48)
   s[pic:pic+n0,ch]+=air*(.44+f)+bass
 for i,at in enumerate([2.59,3.04,6.52,20.36,22.61,40.33,41.14,41.78,55.9,56.12,56.29,73.57,74.4,75.68,87.96,91.37]):
  k=round(at*sr);t=np.arange(16000)/sr;hz=[587,740,880,1108][i%4]
  signal=(np.sin(2*np.pi*hz*t)+.18*np.sin(2*np.pi*(2.011*hz)*t))*(1-np.exp(-t*900))*np.exp(-t*18)
  s[k:k+len(t)]+=signal[:,None]*.056
 gravar('efeitos',s);gravar('trilha',m)
# Uma única passada sobre o stem recém-criado. O WAV público já inclui as curvas.
if '--estudio' in sys.argv or '--aplicar-automacao' in sys.argv:
 if '--estudio' in sys.argv: montar(Path(sys.argv[sys.argv.index('--estudio')+1]))
 fx=ler(S/'efeitos.wav')
 t=np.arange(n)/sr
 for l,r,db in [(9.68,12.52,-3),(12.53,17.22,-6),(17.25,19.95,-4),(20.15,21.03,-4),
               (29.83,32.35,-2.8),(33.59,35.97,-2.3),(41.97,43.98,-4.1),
               (49.03,52.86,-6.5),(55.71,57.35,-3.1),(72.78,77.13,-3.8),(80.97,86.67,-2.1)]:
  w=np.interp(t,[l-.105,l+.035,r-.05,r+.18],[0,1,1,0])
  fx*=np.power(10.,w[:,None]*(db/20))
 gravar('efeitos',fx)
mix=voz+ler(S/'trilha.wav')+ler(S/'efeitos.wav')
gravar('mix',.911*np.tanh(mix*1.14))
cmd=['ffmpeg','-v','info','-i','som/mix.wav','-af','loudnorm=I=-14:TP=-1.25:LRA=9:print_format=json','-f','null','-']
report=json.loads(re.search(r'\{[^{}]+input_i[^{}]+\}',subprocess.run(cmd,capture_output=True,text=True).stderr).group())
print(report)
gain=-14-float(report['input_i'])
mix=ler(S/'mix.wav')*10**(gain/20)
from scipy.ndimage import maximum_filter1d
from scipy.signal import resample_poly
# Medir também picos entre amostras com margem para a codificação AAC.
peak=np.zeros(n,'float32')
for a in range(0,n,480000):
 b=min(n,a+480000)
 y=resample_poly(mix[a:b],4,1,axis=0)
 peak[a:b]=np.max(abs(y.reshape(-1,8)),axis=1)
peak=maximum_filter1d(peak,size=1561)
lim=np.minimum(1,.764/np.maximum(.001,peak))
from scipy.ndimage import uniform_filter1d
mix*=uniform_filter1d(lim,size=691)[:,None]
gravar('mix',mix)
