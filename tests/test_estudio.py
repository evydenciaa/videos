import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'lib'))
import acervo as a
from camadas import stage
from estudio import ranking, search
from publico import review


class StudioTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.drive = self.root/'privado'
        self.drive.mkdir()
        self.work = self.root/'trabalho'
        self.dest = self.root/'recuperado'
        self.old = 'projetos/demo-v1/som/voz.wav'
        self.scene = 'build/demo/planos/c01.mp4'
        self.items = [(self.old,b'voz','som'),(self.scene,b'frames','plano'),
                      ('projetos/demo/voz.wav',b'voz','som')]
        for path,content,_ in self.items:
            f = self.work/path
            f.parent.mkdir(exist_ok=True,parents=True)
            f.write_bytes(content)
        self.doc = a.snapshot(dict(slug='demo',revision='v2',master=self.scene,
                                  files=[dict(path=p,group=g) for p,_,g in self.items]),self.work)

    def test_select_and_repeat(self):
        path = a.archive(self.doc,self.work,self.drive)
        base,doc = a.catalog(self.drive,'demo')
        self.assertEqual(base,path)
        self.assertEqual(len(a.layout(doc)[1]),2)
        self.assertEqual(a.recover(base,doc,self.dest,['plano'])['pacotes'],1)
        self.assertFalse(self.dest.exists())
        a.recover(base,doc,self.dest,paths=[self.old],apply=True)
        self.assertFalse((self.dest/self.scene).exists())
        a.recover(base,doc,self.dest,apply=True)
        self.assertEqual(a.recover(base,doc,self.dest,apply=True)['bytes'],0)
        self.assertEqual(a.archive(doc,self.work,self.drive),path)
        self.assertEqual(a.recover(base,doc,self.dest,verify=True)['pacotes'],2)

    def test_unavailable_or_bad_archive(self):
        path = a.archive(self.doc,self.work,self.drive)
        part = next(path.rglob('*.mp4'))
        part.write_bytes(b'bad')
        with self.assertRaises(ValueError):
            a.recover(path,self.doc,self.dest,apply=True)
        self.assertFalse((self.dest/self.scene).exists())
        part.unlink()
        with self.assertRaises(ValueError):
            a.recover(path,self.doc,self.dest)
        self.assertEqual(a.archive(self.doc,self.work,self.drive),path)
        a.recover(path,self.doc,self.dest,apply=True)
        (self.dest/self.scene).write_bytes(b'local edits')
        with self.assertRaises(ValueError):
            a.recover(path,self.doc,self.dest,apply=True)
        self.assertEqual((self.dest/self.scene).read_bytes(),b'local edits')

    def test_revision_and_source(self):
        old = a.archive(self.doc,self.work,self.drive)
        (self.work/self.scene).write_bytes(b'new')
        with self.assertRaises(ValueError):
            a.archive(self.doc,self.work,self.drive)
        second = a.archive(a.snapshot(self.doc,self.work),self.work,self.drive)
        self.assertNotEqual(old,second)
        with self.assertRaises(ValueError):
            a.catalog(self.drive,'demo')
        self.assertEqual(a.catalog(self.drive,'demo',old.name)[1],self.doc)

    def test_boundaries(self):
        for name in ['../dest','/a','C:/a','projetos/demo/../key','projetos/p/.env',
                     'projetos/demo/CON.txt','build/demo/file:other','build/a/.git/config']:
            with self.assertRaises(ValueError,msg=name):
                a.path_under(self.root,name,True)
        for path in ['projetos/demo/dado.txt','build/demo/cena.mp4','.estudio/a.json','lib/voz.wav']:
            self.assertTrue(review(path,b'abc'))
        for value in ['C:'+'/Users/'+'teste/work','api_'+'key='+'x'*20,'gh'+'p_'+'1'*30]:
            self.assertTrue(review('lib/a.py',value.encode()))
        self.assertIsNone(review('docs/manual.md',b'Exemplo ficticio'))

    def test_hook_and_search(self):
        options = a.read('exemplo/ganchos.json')
        with self.assertRaises(ValueError):
            ranking(options)
        options[1]['verificado'] = True
        self.assertEqual(ranking(options)[0]['fala'],options[1]['fala'])
        file = self.root/'entrevista.srt'
        file.write_text('1\n00:00:01,000 --> 00:00:02,000\nUma memória.\n','utf8')
        self.assertTrue(search([file],'memoria')[0]['tempo'].startswith('00:00:01'))

    def test_cache_by_content(self):
        f = self.work/self.scene
        calls = []
        def run(title):
            def make(dest):
                calls.append(1)
                dest.write_bytes(f.read_bytes())
            return stage(self.root/'cache',{'clip':f},{'title':title},'mp4',make,
                         lambda file:self.assertEqual(file.read_bytes(),f.read_bytes()))
        old,_ = run('A')
        self.assertTrue(run('A')[1])
        self.assertFalse(run('B')[1])
        old.write_bytes(b'incomplete')
        self.assertFalse(run('A')[1])
        f.write_bytes(b'other')
        self.assertFalse(run('A')[1])
        self.assertEqual(len(calls),4)
