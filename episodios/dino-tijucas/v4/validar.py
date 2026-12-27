"""Testa os arquivos de entrega sem depender de um editor ou da GPU."""
import hashlib, json, os, re, subprocess as sp, wave
from pathlib import Path
os.chdir(Path(__file__).resolve().parent)
p = Path('entrega')
base = 'Dino_de_Tijucas_V4'
c = json.loads(Path('corte.json').read_text(encoding='utf8'))
n, fps = c['N'], c['fps']
for group in [[(s['a'], s['b']) for s in c['shots']], [(a,b) for a,b,_ in c['cues']]]:
    last = 0
    for a,b in group:
        assert a == last and b > a
        last = b
    assert last == n
def stamp(f):
    t = round(f * 1000 / fps)
    return f'{t//3600000:02}:{t//60000%60:02}:{t//1000%60:02},{t%1000:03}'
srt = (p/(base+'.srt')).read_text('utf8').strip().split('\n\n')
assert len(srt)==len(c['cues'])
for i, (a,b,line) in enumerate(c['cues']):
    assert srt[i] == f'{i+1}\n{stamp(a)} --> {stamp(b)}\n'+line.replace('|','\n')
for k in ('voz','trilha','efeitos','mix'):
    f = p/(base+'_'+k+'.wav')
    with wave.open(str(f),'rb') as w:
        assert (w.getnchannels(),w.getsampwidth(),w.getframerate(),w.getnframes()) == (2,2,48000,n*1600)
    assert f.read_bytes()==Path('som/'+k+'.wav').read_bytes()
def ff(*params):
    return sp.check_output(['ffmpeg','-v','error','-xerror','-nostdin',*params])
def digest(f,track):
    return ff('-i',f,'-map','0:'+track,'-c','copy','-f','hash','-hash','sha256','-')
def video(s):return p/(base+s+'.mp4')
main, clean, mute = map(video, ('','_limpo','_imagem_limpa'))
for path in [main,clean,mute]:
    meta = json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',path]))['streams']
    v = meta[0]
    assert (v['width'],v['height'],v['codec_name'],v['pix_fmt'],v['color_space']) == (1080,1920,'h264','yuv420p','bt709')
    assert v['avg_frame_rate']=='30/1' and int(v['nb_frames'])==n and abs(float(v['duration'])-n/fps)<.001
    assert len(meta)==(1 if path==mute else 2)
    if len(meta)>1:
        a = meta[1]
        assert a['codec_name']=='aac' and a['channels']==2 and a['sample_rate']=='48000'
        assert abs(float(a['duration'])-n/fps)<1/fps
    print(path,n,'quadros OK',flush=True)
assert digest(main,'a')==digest(clean,'a')
assert digest(clean,'v')==digest(mute,'v')
assert digest(main,'v')!=digest(clean,'v')
for path in [main,clean]:
    ff('-threads','5','-i',path,'-f','null','-')
analysis=sp.run(['ffmpeg','-nostats','-hide_banner','-i',main,'-vn','-af','loudnorm=I=-14:TP=-1.2:print_format=json','-f','null','-'],check=True,capture_output=True)
data=json.loads(re.search(rb'\{[^{}]+input_i[^{}]+\}',analysis.stderr).group())
print('AAC',data['input_i'],'LUFS',data['input_tp'],'dBTP',data['input_lra'],'LU')
assert -15.0<=float(data['input_i'])<=-13 and float(data['input_tp'])<=-1
print('SRT, PCM, tempo, áudio comum e vídeo limpo idêntico nas versões com e sem som conferidos.')
