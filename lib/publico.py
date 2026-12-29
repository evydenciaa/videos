"""Inspeciona o conteúdo preparado, sem imprimir valores ou nomes privados."""
from pathlib import PurePosixPath
import re
import subprocess
import sys

PRIVATE = {'.estudio','projetos','build','node_modules','.venv','.env','__pycache__'}
MEDIA = {'.mp4','.wav','.mp3','.mov','.zip','.jpg','.jpeg','.webp','.png','.srt','.webm',
         '.vtt','.dat','.key','.pem','.blend','.m4a','.flac','.pdf','.heic','.csv'}
SENSITIVE = re.compile(
    r'(?i)(?:\b[A-Z]:[\\/]+Users[\\/]+(?!<|%|\$)|/(?:home|Users)/[a-z0-9_.-]+/|'
    r'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|'
    r'\b(?:gh[pousr]_|github_pat_|sk-)[a-z0-9_-]{20,}|'
    r'(?:api_key|access_token|refresh_token|client_secret|password|secret_key)\s*["\x27]?\s*[:=]\s*["\x27]?[a-z0-9_-]{12,}|'
    r'https://(?:drive\.google\.com|docs\.google\.com)/(?:file|drive|document)/|'
    r'\b[0-9a-z._+-]+@[0-9a-z.-]+\.[a-z]{2,}\b)')


def review(name, data):
    path = PurePosixPath(name.lower())
    if PRIVATE.intersection(path.parts) or path.name.startswith('.env') or path.suffix in MEDIA:
        return 'material restrito ou mídia'
    if len(data)>2_000_000 or b'\0' in data:
        return 'arquivo grande ou binário'
    try:
        text = data.decode('utf8')
    except UnicodeError:
        return 'codificação desconhecida'
    if SENSITIVE.search(text):
        return 'possível segredo, referência privada ou caminho pessoal'
    return None


def git(*args):
    return subprocess.check_output(['git', *args])


def check(base=None):
    compare = [base,'HEAD'] if base else ['--cached']
    names = git('diff','--no-renames','--name-only','--diff-filter=ACMT','-z',*compare)
    blocked = 0
    for i, path in enumerate(names.rstrip(b'\0').split(b'\0'),1):
        if not path:
            continue
        name = path.decode('utf8')
        obj = ('HEAD:' if base else ':') + name
        issue = 'arquivo grande' if int(git('cat-file','-s',obj))>2_000_000 else review(name,git('show',obj))
        if issue:
            blocked += 1
            print(f'Item {i} requer revisão privada ({issue}).')
    if blocked:
        sys.exit('Envio bloqueado. Confira localmente o índice e retire o conteúdo restrito.')
    print('Triagem concluída. Confira o diff antes de enviar.')


if __name__ == '__main__':
    check(sys.argv[1] if len(sys.argv)>1 else None)
