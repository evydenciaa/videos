"""Empacota somente arquivos versionados, os 49 planos e a cena editável da V4."""
from pathlib import Path
import zipfile,subprocess as sp,sys,hashlib,os,json
base=Path(__file__).resolve().parent
root=base.parents[2]
os.chdir(root)
out=base/'entrega'
if '--somas' in sys.argv:
    def digest(p):
        with open(p,'rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
    files=sorted(p for p in out.iterdir() if p.is_file() and p.name!='SHA256SUMS.txt')
    assert len(files)==16,[p.name for p in files]
    (out/'SHA256SUMS.txt').write_bytes(''.join(f'{digest(p)}  {p.name}\n' for p in files).encode('ascii'))
    print('Somas de',len(files),'arquivos')
    sys.exit()
rel=base.relative_to(root).as_posix()
paths=[p for p in sp.check_output(['git','ls-files','-z']).decode('utf8').split('\0') if p]
paths=[p for p in paths if not p.endswith('Praca_do_Dino.blend')]
assert not any(p.startswith(('projetos/','build/','node_modules/','.env')) or p.endswith(('.key','.pem','.log','.dat','.rgba')) for p in paths)
assert len([p for p in paths if p.endswith('.wav')])==8
extra=[f'{rel}/entrega/Dino_de_Tijucas_V4.blend']
c=json.loads((base/'corte.json').read_text('utf8'))
assert len(c['shots'])==49
extra.extend(f"{rel}/out/planos/p{s['i']:02}.mp4" for s in c['shots'])
target=out/'Dino_de_Tijucas_V4_Projeto.zip'
tmp=base/'out'/'montagem.zip.part'
with zipfile.ZipFile(tmp,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=4) as z:
    for file in paths+extra:
        if file.endswith(('.blend','.mp4','.png','.webp','.jpg')):z.write(file,file,zipfile.ZIP_STORED)
        else:z.write(file,file)
with zipfile.ZipFile(tmp) as z:
    assert z.testzip() is None
    assert len(z.namelist())==len(set(paths+extra))
    assert all(k in z.namelist() for k in ['package.json','package-lock.json',rel+'/montar.py',rel+'/README.md'])
tmp.replace(target)
print(target,len(paths+extra),'arquivos verificados',target.stat().st_size)
