"""Resultados locais por conteúdo, com validação e gravação exclusiva por execução."""
import hashlib
from pathlib import Path
import json
import os
import tempfile


def digest(path):
    h = hashlib.sha256()
    with Path(path).open('rb') as f:
        for block in iter(lambda: f.read(1024**2), b''):
            h.update(block)
    return h.hexdigest()


def stage(cache, files, settings, extension, producer, validate):
    """producer(tmp) grava só tmp. validate(tmp) lança exceção para saída inválida."""
    if not extension.isalnum():
        raise ValueError('Extensão inválida')
    manifest = {'files': [(name, digest(path)) for name, path in sorted(files.items())],
                'settings': settings}
    data = json.dumps(manifest, sort_keys=True, ensure_ascii=False, allow_nan=False).encode()
    directory = Path(cache) / hashlib.sha256(data).hexdigest()
    directory.mkdir(parents=True, exist_ok=True)
    out = directory / ('produto.' + extension)
    receipt = directory / 'resultado.json'
    if out.is_file() and receipt.is_file():
        try:
            record = json.loads(receipt.read_bytes())
            if record['sha256'] == digest(out):
                return out, True
        except (KeyError, ValueError, TypeError):
            pass
    with tempfile.TemporaryDirectory(dir=directory) as work:
        tmp = Path(work) / out.name
        producer(tmp)
        validate(tmp)
        if any(digest(files[name]) != h for name, h in manifest['files']):
            raise ValueError('Entradas alteradas durante a produção. Repita a etapa.')
        meta = Path(work) / 'resultado.json'
        meta.write_text(json.dumps(dict(manifest, sha256=digest(tmp)), ensure_ascii=False), 'utf8')
        os.replace(tmp, out)
        os.replace(meta, receipt)
    return out, False
