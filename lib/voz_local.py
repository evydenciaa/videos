"""Alinhamento opcional com um modelo já instalado pelo operador."""
from pathlib import Path
import os


def modelo():
    from faster_whisper import WhisperModel
    base = Path(os.environ.get('EM_MODELOS', Path.home()/'.em-tijucas'/'modelos')).resolve()
    model = Path(os.environ.get('EM_WHISPER', base/'turbo'))
    if not (model/'model.bin').is_file():
        raise FileNotFoundError('Defina EM_WHISPER para a pasta local do modelo convertido.')
    device = os.environ.get('EM_DISPOSITIVO', 'cpu')
    bins = [str(p) for p in (base/'gpu'/'nvidia').glob('*/bin')]
    if device == 'cuda' and bins:
        os.environ['PATH'] = os.pathsep.join(bins+[os.environ['PATH']])
        if os.name == 'nt':
            modelo.libs = [os.add_dll_directory(p) for p in bins]
    return WhisperModel(str(model), device=device, compute_type='float16' if device == 'cuda' else 'int8',
                        local_files_only=True)
