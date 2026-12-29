"""Validação técnica reproduzível. Não concede aprovação editorial."""
import json
from pathlib import Path
import re
import subprocess
from fractions import Fraction


def inspect(file, frames=None, full=False):
    result = subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(file)])
    streams = json.loads(result)['streams']
    tracks = {s['codec_type']:s for s in streams}
    if 'video' not in tracks or 'audio' not in tracks:
        raise ValueError('Falta vídeo ou áudio')
    v, a = tracks['video'], tracks['audio']
    n = int(v['nb_frames'])
    if (v['width'],v['height']) not in ((540,960),(1080,1920)):
        raise ValueError('Verifique proporção e resolução')
    if v['codec_name'] != 'h264' or a['codec_name'] != 'aac' or int(a['sample_rate']) != 48000:
        raise ValueError('Esperado H.264, AAC e 48 kHz')
    if abs(float(Fraction(v['avg_frame_rate']))-30) > .001 or (frames is not None and n != frames):
        raise ValueError('Divergência de FPS ou quadros')
    if abs(float(a['duration'])-n/30) > .09 or abs(float(v['duration'])-n/30) > .04:
        raise ValueError('Duração divergente entre áudio e imagem')
    for track in [a,v]:
        if abs(float(track.get('start_time',0))) > .05:
            raise ValueError('Início deslocado')
    report = dict(quadros=n,segundos=n/30,largura=v['width'],altura=v['height'],
                  fps=30,decodificado=False,publicacao='exige revisão e autorização')
    if full:
        args = ['ffmpeg','-nostdin','-hide_banner','-v','info','-nostats','-xerror','-i',str(file),
                '-vf','freezedetect=n=-55dB:d=2','-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json',
                '-f','null','-']
        process = subprocess.run(args,stderr=subprocess.PIPE,check=True)
        log = process.stderr.decode('utf8','replace')
        block = re.search(r'\{\s*"input_i".*?\}',log,re.S)
        if not block:
            raise ValueError('Medição de áudio indisponível')
        loud = json.loads(block[0])
        report.update(decodificado=True,lufs=loud['input_i'],pico_dbtp=loud['input_tp'],
                      revisar_pausas=re.findall(r'freeze_start:\s*([\d.]+)',log),
                      revisar_som=abs(float(loud['input_i'])+14)>1 or float(loud['input_tp'])>-1.5)
    return report
