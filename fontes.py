"""Converte materiais locais e, sob demanda, legendas públicas em trechos citáveis."""
import argparse
import json
import re
from pathlib import Path
from urllib.parse import parse_qs, urlparse


def video_id(url):
    parsed = urlparse(url)
    if parsed.scheme != 'https':
        raise ValueError('Use HTTPS')
    if parsed.hostname == 'youtu.be':
        key = parsed.path.strip('/')
    elif parsed.hostname in {'www.youtube.com', 'youtube.com', 'm.youtube.com'} and parsed.path == '/watch':
        key = parse_qs(parsed.query).get('v', [''])[0]
    else:
        raise ValueError('Use a URL pública /watch ou youtu.be')
    if not re.fullmatch(r'[\w-]{11}', key, flags=re.ASCII):
        raise ValueError('Identificador de vídeo inválido')
    return key


def timestamp(seconds):
    hour, rem = divmod(int(seconds), 3600)
    minute, second = divmod(rem, 60)
    return f'{hour:02}:{minute:02}:{second:02}'


def collect(root, youtube=False, local=False, model='small'):
    rows, warnings, asr = [], [], None
    for source in sorted(root.iterdir()):
        if not source.is_file() or source.is_symlink():
            continue
        ext = source.suffix.lower()
        if source.name == 'links.txt':
            for link in source.read_text(encoding='utf-8-sig').splitlines():
                if not link.strip():
                    continue
                try:
                    key = video_id(link.strip())
                    url = 'https://www.youtube.com/watch?v=' + key
                    if not youtube:
                        warnings.append(url + ' — sem consulta. Use --youtube ou uma transcrição local.')
                        continue
                    from youtube_transcript_api import YouTubeTranscriptApi
                    segments = YouTubeTranscriptApi().fetch(key, languages=['pt', 'pt-BR', 'pt-PT'])
                    for seg in segments:
                        rows.append(dict(fonte=url, trecho=timestamp(seg.start), texto=seg.text))
                except Exception as exc:
                    warnings.append(f'{source.name} ({link[:90]}) — {type(exc).__name__}. Confira a transcrição manualmente.')
        elif ext in {'.txt', '.md', '.srt', '.vtt'}:
            current = ''
            for i, line in enumerate(source.read_text(encoding='utf-8-sig').splitlines(), 1):
                if ext in {'.srt', '.vtt'}:
                    if '-->' in line:
                        current = line.split('-->')[0].strip()
                        continue
                    if line.strip().isdigit() or line.startswith('WEBVTT'):
                        continue
                if line.strip():
                    rows.append(dict(fonte=source.name, trecho=current or f'L{i}', texto=line.strip()))
        elif ext in {'.mp4', '.mkv', '.mov', '.wav', '.mp3', '.m4a', '.webm'}:
            if not local:
                warnings.append(source.name + ' — transcrição desligada. Use --transcrever.')
                continue
            from faster_whisper import WhisperModel
            if asr is None:
                asr = WhisperModel(model, device='cpu', compute_type='int8')
            segments, _ = asr.transcribe(str(source), language='pt', vad_filter=True)
            for seg in segments:
                rows.append(dict(fonte=source.name, trecho=timestamp(seg.start), texto=seg.text.strip()))
        else:
            warnings.append(source.name + ' — inspecione manualmente.')
    return dict(trechos=rows, avisos=warnings)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('projeto')
    parser.add_argument('--youtube', action='store_true')
    parser.add_argument('--transcrever', action='store_true')
    parser.add_argument('--modelo', default='small')
    args = parser.parse_args()
    if not re.fullmatch('[a-z0-9][a-z0-9-]{0,60}', args.projeto):
        parser.error('Nome inválido')
    root = Path('projetos') / args.projeto / 'fontes'
    if not root.is_dir():
        parser.error('Crie o projeto primeiro.')
    report = collect(root, args.youtube, args.transcrever, args.modelo)
    out = root.parent / 'evidencias.json'
    out.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    print(out, len(report['trechos']), 'trechos')
    for msg in report['avisos']:
        print(msg)
    if not report['trechos']:
        raise SystemExit('Nenhum trecho. Revise os arquivos e os avisos.')


if __name__ == '__main__':
    main()
