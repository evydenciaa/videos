"""Acervo privado de produção. Apenas biblioteca padrão, sem login embutido."""
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import tempfile
import zipfile

MIB = 1024 * 1024
ROOTS = {'projetos', 'build', 'episodios'}
NAME = re.compile(r'[a-z0-9][a-z0-9-]{0,79}')
SHA = re.compile(r'[0-9a-f]{64}')


def require(ok, message):
    if not ok:
        raise ValueError(message)


def reserved(s):
    return re.fullmatch(r'(?i)CON|PRN|AUX|NUL|CONIN\$|CONOUT\$|(?:COM|LPT)[1-9¹²³]',
                        s.partition('.')[0].rstrip())


def key(s):
    require(isinstance(s, str) and NAME.fullmatch(s) and not reserved(s),
            'Identificador inválido')
    return s


def path_under(root, name, project=False):
    require(isinstance(name, str) and not re.search(r'[\\:\x00-\x1f*?"<>|]', name), 'Caminho inválido')
    parts = name.split('/')
    require(all(p and p == p.rstrip(' .') and not reserved(p)
                for p in parts), 'Caminho inseguro')
    if project:
        require(len(parts) >= 3 and parts[0] in ROOTS, 'Fora das raízes privadas de trabalho')
        require(not any(p.lower() in {'.git', '.ssh', 'node_modules', '__pycache__', '.github'}
                        or p.lower().startswith('.env') for p in parts)
                and not re.search(r'(?i)\.(pem|key|pfx|p12|exe|dll|pyc)$', name),
                'Configuração, binário ou segredo fora do acervo')
    root = Path(root).resolve()
    result = root
    for part in parts:
        result /= part
        require(not result.is_symlink() and not getattr(result, 'is_junction', lambda: False)(),
                'Link não permitido no acervo')
    require(result.resolve().is_relative_to(root), 'Fora da raiz')
    return result


def fingerprint(stream):
    h = hashlib.sha256()
    for chunk in iter(lambda: stream.read(MIB), b''):
        h.update(chunk)
    return h.hexdigest()


def sha(file):
    with Path(file).open('rb') as stream:
        return fingerprint(stream)


def matches(file, row):
    return file.is_file() and file.stat().st_size == row['size'] and sha(file) == row['sha256']


def read(file):
    return json.loads(Path(file).read_text('utf-8-sig'))


def encode(data):
    return (json.dumps(data, sort_keys=True, ensure_ascii=False, indent=1) + '\n').encode()


def publish(tmp, dest):
    # rename em Windows recusa colisão. Em POSIX, link é atômico e exclusivo.
    if os.name == 'nt':
        os.rename(tmp, dest)
    else:
        os.link(tmp, dest)


def install(dest, writer, check):
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.exists():
        require(check(dest), f'Conflito, mantido intacto: {dest}')
        return
    with tempfile.NamedTemporaryFile(dir=dest.parent, prefix='.entrada-', delete=False) as f:
        tmp = Path(f.name)
    try:
        writer(tmp)
        require(check(tmp), f'Falha de integridade: {dest.name}')
        publish(tmp, dest)
    finally:
        tmp.unlink(missing_ok=True)


def write_once(dest, data):
    install(dest, lambda tmp: tmp.write_bytes(data), lambda f: f.read_bytes() == data)


def validate(doc):
    key(doc['slug'])
    key(doc['revision'])
    seen = set()
    for row in doc['files']:
        path_under(Path.cwd(), row['path'], True)
        key(row['group'])
        require(SHA.fullmatch(row['sha256']) and type(row['size']) is int and row['size'] >= 0,
                'Tamanho ou SHA-256 inválido')
        normalized = row['path'].casefold()
        require(normalized not in seen, 'Caminho duplicado')
        seen.add(normalized)
    require(any(r['path'] == doc['master'] for r in doc['files']), 'Falta o filme de referência')


def snapshot(config, work):
    """Gera o inventário de uma lista explícita e revisável. Sem varrer pastas ignoradas."""
    rows = []
    for item in config['files']:
        f = path_under(work, item['path'], True)
        rows.append(dict(path=item['path'], group=key(item['group']), size=f.stat().st_size, sha256=sha(f)))
    doc = {**config, 'files': rows}
    validate(doc)
    return doc


def layout(doc):
    validate(doc)
    # Mesmos bytes ficam em um só lugar por edição. Os planos permanecem acessíveis individualmente.
    sources, bundles = {}, {}
    for r in doc['files']:
        if r['sha256'] in sources:
            continue
        group = r['group']
        if r['size'] < 8*MIB and not r['path'].lower().endswith('.mp4'):
            pack = f'{group}/materiais.zip'
        else:
            pack = f"{group}/{r['sha256'][:16]}-{Path(r['path']).name}"
        sources[r['sha256']] = pack
        bundles.setdefault(pack, []).append(r)
    return sources, bundles


def check_bundle(file, rows):
    with zipfile.ZipFile(file) as z:
        return len(z.infolist()) == len(rows) and all(check_member(z, row) for row in rows)


def check_member(z, row):
    require(z.getinfo(row['path']).file_size == row['size'], 'Tamanho incorreto no pacote')
    with z.open(row['path']) as source:
        return fingerprint(source) == row['sha256']


def archive(doc, work, vault):
    _, bundles = layout(doc)
    data = encode(doc)
    revision = doc['revision'] + '-' + hashlib.sha256(data).hexdigest()[:12]
    target = path_under(vault, doc['slug'] + '/' + revision)
    # Verificar todos os insumos antes de iniciar uma nova revisão.
    missing = sum(sum(r['size'] for r in rows) for part, rows in bundles.items()
                  if not path_under(target, part).exists())
    require(shutil.disk_usage(vault).free > missing + MIB, 'Sem espaço para a revisão')
    for row in doc['files']:
        require(matches(path_under(work, row['path'], True), row), 'Ausente ou alterado: '+row['path'])
    for part, rows in bundles.items():
        packed = part.endswith('/materiais.zip')

        def write(tmp):
            if not packed:
                shutil.copyfile(path_under(work, rows[0]['path'], True), tmp)
                return
            with zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED, compresslevel=2) as z:
                for row in rows:
                    z.write(path_under(work, row['path'], True), row['path'])

        install(path_under(target, part), write,
                lambda f: check_bundle(f, rows) if packed else matches(f, rows[0]))
    # O catálogo só aparece em montagens completas. Nunca substituir uma revisão anterior.
    write_once(path_under(target,'acervo.json'), data)
    return target


def catalog(vault, slug, revision=None):
    d = path_under(vault, key(slug))
    candidates = [p for p in d.iterdir() if (not revision or p.name == key(revision))
                  and p.is_dir() and (p/'acervo.json').is_file()]
    require(len(candidates) == 1, 'Indique --rev. Revisões completas: '+', '.join(sorted(p.name for p in candidates)))
    base = path_under(vault, slug+'/'+key(candidates[0].name))
    manifest = path_under(base, 'acervo.json')
    doc = read(manifest)
    validate(doc)
    require(doc['slug'] == slug and base.name == doc['revision'] + '-' + sha(manifest)[:12],
            'Ficha divergente da revisão')
    return base, doc


def recover(base, doc, work, groups=(), paths=(), apply=False, verify=False):
    sources, bundles = layout(doc)
    wanted = [r for r in doc['files'] if not (groups or paths)
              or r['group'] in groups or r['path'] in paths]
    require(set(groups).issubset({r['group'] for r in wanted}) and
            set(paths).issubset({r['path'] for r in wanted}) and wanted, 'Seleção desconhecida')
    needed, existing = {}, 0
    for row in wanted:
        dest = path_under(work, row['path'], True)
        if not verify and dest.exists():
            require(matches(dest, row), 'Edição local diferente. Use pasta limpa: '+row['path'])
            existing += 1
            continue
        part = sources[row['sha256']]
        needed.setdefault(part, []).append((row, dest))
    files = {p: path_under(base, p) for p in needed}
    for part, file in files.items():
        require(file.is_file(), 'Pacote ausente: '+part)
    total = sum(f.stat().st_size for f in files.values())
    if apply or verify:
        for part, targets in needed.items():
            file = files[part]
            if verify:
                ok = check_bundle(file, bundles[part]) if part.endswith('/materiais.zip') else matches(file, bundles[part][0])
                require(ok, 'Pacote danificado: '+part)
                continue
            for row, dest in targets:
                def copy(tmp):
                    if part.endswith('/materiais.zip'):
                        with zipfile.ZipFile(file) as z:
                            src = next(r for r in bundles[part] if r['sha256'] == row['sha256'])
                            require(z.getinfo(src['path']).file_size == row['size'], 'Pacote inconsistente')
                            with z.open(src['path']) as inp, tmp.open('wb') as out:
                                shutil.copyfileobj(inp, out, MIB)
                    else:
                        shutil.copyfile(file, tmp)
                install(dest, copy, lambda f: matches(f, row))
    return dict(selecionados=len(wanted), locais=existing, pacotes=len(needed), bytes=total,
                modo='verificação local' if verify else 'recuperação' if apply else 'simulação')
