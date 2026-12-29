"""Interface local do Em Tijucas. As fichas e mídias permanecem privadas."""
import argparse
import json
import os
from pathlib import Path
import sqlite3
import shutil
import subprocess
import sys
import unicodedata
import zipfile

from acervo import (archive, catalog, encode, key, path_under, read, recover,
                    require, snapshot, write_once)
from qualidade import inspect

HOME = Path('.estudio')
GUIDES = {'apuracao':'apurar-historia','roteiro':'roteirizar-reel','cinema':'dirigir-cinema-3d',
          'revisao':'produzir-reel'}
ACTIONS = ['status','listar','ficha','arquivar','simular','recuperar','conferir','buscar',
           'gancho','qa','diagnostico']


def emit(data):
    print(json.dumps(data, ensure_ascii=False, indent=1))


def resume(doc):
    step = doc['step']
    rows = doc.get('files', [])
    return dict(episodio=doc['slug'], revisao=doc['revision'], etapa=step, estado=doc['state'],
                proxima=doc['next'], guia=f'.agents/skills/{GUIDES[step]}/SKILL.md',
                filme=doc.get('master'), grupos=sorted({row['group'] for row in rows}),
                decisoes=doc.get('decisions', []))


def ranking(options):
    require(isinstance(options,list) and len(options)>=3, 'Compare três aberturas')
    seen = set()
    scored = []
    for opt in options:
        for field in ('fala','imagem','som','fonte','resposta','motivo'):
            require(isinstance(opt[field],str) and opt[field].strip(), 'Preencha '+field)
        name = opt['fala'].strip().casefold()
        require(name not in seen, 'Repita menos, varie a primeira fala')
        seen.add(name)
        grades = [opt[k] for k in ['fidelidade','surpresa','sem_som','movimento','entrega']]
        require(all(type(i) is int and 0<=i<=2 for i in grades), 'Use notas de 0 a 2')
        if grades[0] == 2 and grades[-1] and opt.get('verificado') is True:
            scored.append(dict(pontos=sum(grades),fala=opt['fala'],motivo=opt['motivo'],
                               resposta=opt['resposta']))
    require(scored,'Nenhuma opção com fonte verificada, fidelidade plena e resposta')
    return sorted(scored,key=lambda item:-item['pontos'])


def normalize(text):
    return ''.join(c for c in unicodedata.normalize('NFKD',text.casefold())
                   if not unicodedata.combining(c))


def lines(f):
    stamp = ''
    with f.open(encoding='utf-8-sig',errors='replace') as stream:
        for i,line in enumerate(stream,1):
            if '-->' in line:
                stamp = line.strip()[:45]
            if f.suffix.lower() == '.jsonl':
                stamp = ''
                try:
                    item = json.loads(line)
                    if isinstance(item,list) and len(item)>=3:
                        stamp = f'{item[0]}–{item[1]} s'
                        line = str(item[2])
                    elif isinstance(item,dict) and 'text' in item:
                        stamp = f"{item.get('start', '?')}–{item.get('end', '?')} s"
                        line = str(item['text'])
                except ValueError:
                    pass
            yield i,stamp,line,normalize(line)


def search(files, term, limit=5, db=':memory:'):
    words = normalize(term).split()
    require(words,'Informe --termo')
    conn = sqlite3.connect(db)
    try:
        with conn:
            conn.execute('CREATE TABLE IF NOT EXISTS docs(path TEXT PRIMARY KEY, stamp TEXT)')
            conn.execute('CREATE TABLE IF NOT EXISTS refs(path TEXT, line INTEGER, t TEXT, src TEXT, norm TEXT)')
            conn.execute('CREATE INDEX IF NOT EXISTS path_line ON refs(path,line)')
            active = set()
            for f in files:
                if not f.is_file() or f.suffix.lower() not in {'.srt','.vtt','.txt','.md','.jsonl','.csv'}:
                    continue
                name = os.path.relpath(f)
                active.add(name)
                stat = f.stat()
                stamp = f'{stat.st_size}:{stat.st_mtime_ns}'
                if conn.execute('SELECT stamp FROM docs WHERE path=?',(name,)).fetchone() == (stamp,):
                    continue
                conn.execute('DELETE FROM refs WHERE path=?',(name,))
                conn.executemany('INSERT INTO refs VALUES(?,?,?,?,?)',((name,*row) for row in lines(f)))
                conn.execute('REPLACE INTO docs VALUES(?,?)',(name,stamp))
            for (old,) in conn.execute('SELECT path FROM docs').fetchall():
                if old not in active:
                    conn.execute('DELETE FROM refs WHERE path=?',(old,))
                    conn.execute('DELETE FROM docs WHERE path=?',(old,))
        query = 'SELECT * FROM refs WHERE '+' AND '.join(['instr(norm,?)>0']*len(words))
        hits = []
        for f,i,t,line,text in conn.execute(query+' ORDER BY path,line LIMIT ?',(*words,limit)):
            start = max(0,text.index(words[0])-65)
            hits.append(dict(fonte=f,linha=i,tempo=t,trecho=line[start:start+200].strip()))
        return hits
    finally:
        conn.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=ACTIONS)
    parser.add_argument('episode', nargs='?')
    parser.add_argument('--drive',default=os.getenv('EM_ACERVO'))
    parser.add_argument('--rev')
    parser.add_argument('--grupo',action='append',default=[])
    parser.add_argument('--arquivo',action='append',default=[])
    parser.add_argument('--destino',type=Path,default=Path('.'))
    parser.add_argument('--termo')
    parser.add_argument('--completo',action='store_true')
    parser.add_argument('--quadros',type=int)
    args = parser.parse_args()
    op = args.action
    if op == 'diagnostico':
        result = {}
        for cmd in ['node','ffmpeg','ffprobe','git','g++','antigravity-ide','agy']:
            result[cmd] = bool(shutil.which(cmd))
        result.update(python=sys.version.split()[0],acervo=bool(args.drive and Path(args.drive).is_dir()))
        emit(result)
        return
    if op == 'qa':
        require(args.episode,'Indique o MP4')
        emit(inspect(args.episode,args.quadros,args.completo))
        return
    if op == 'listar':
        require(args.drive, 'Defina EM_ACERVO para a pasta privada')
        for f in sorted(Path(args.drive).glob('*/*/acervo.json')):
            print(f.parent.parent.name, f.parent.name)
        return
    slug = key(args.episode)
    project = Path('projetos')/slug
    local = HOME/(slug+'.json')
    if args.rev and op in ('ficha','arquivar'):
        local = HOME/'revisoes'/slug/(key(args.rev)+'.json')
    if op == 'ficha':
        config = read(project/'acervo.json')
        require(config['slug']==slug, 'Episódio incorreto')
        require(not args.rev or args.rev==config['revision'],'Use a revisão indicada na seleção.')
        doc = snapshot(config,Path.cwd())
        write_once(local,encode(doc))
        emit(resume(doc))
        return
    if op == 'gancho':
        emit(ranking(read(project/'ganchos.json')))
        return
    if op == 'buscar':
        sources = []
        if local.is_file():
            sources = [path_under(Path.cwd(),r['path'],True) for r in read(local)['files']
                       if r['group']=='fontes']
        if not sources:
            sources = sorted((project/'fontes').rglob('*'))
        HOME.mkdir(exist_ok=True)
        emit(search(sources,args.termo or '',db=HOME/(slug+'.sqlite3')))
        return
    if op == 'status' and not args.rev:
        if local.exists():
            emit(resume(read(local)))
            return
        if (project/'estado.json').is_file():
            emit(resume(read(project/'estado.json')))
            return
        if project.is_dir() and not args.drive:
            emit(dict(episodio=slug,proxima='Identifique a revisão e crie a ficha privada antes da montagem.'))
            return
    require(args.drive, 'Defina EM_ACERVO ou --drive. Acesso local não comprova sincronização.')
    vault = Path(args.drive).resolve()
    require(vault.is_dir() and not vault.is_relative_to(Path.cwd().resolve()),
            'Selecione uma pasta de acervo existente fora do Git')
    if op == 'arquivar':
        doc = read(local)
        require(doc['slug']==slug, 'Episódio incorreto')
        target = archive(doc,Path.cwd(),vault)
        emit(dict(revisao=target.name,estado='Cópia local verificada. Conferir sincronização remota.'))
        return
    base, doc = catalog(vault, slug, args.rev)
    if op == 'status':
        emit(resume(doc))
        return
    dest = args.destino.resolve()
    require(not dest.is_relative_to(vault),'Restaure em uma área de trabalho fora do acervo')
    if op == 'recuperar':
        dest.mkdir(parents=True, exist_ok=True)
        state = path_under(dest,'.estudio/'+slug+'.json')
        if state.exists():
            require(read(state)==doc, 'Revisão local diferente. Use --destino com nova pasta.')
    result = recover(base,doc,dest,args.grupo,args.arquivo,apply=op=='recuperar',verify=op=='conferir')
    if op == 'recuperar' and not state.exists():
        write_once(state,encode(doc))
    emit(result)


if __name__ == '__main__':
    try:
        main()
    except (KeyError,TypeError,ValueError,OSError,subprocess.CalledProcessError,zipfile.BadZipFile) as exc:
        sys.exit(f'Estúdio: {exc}')
