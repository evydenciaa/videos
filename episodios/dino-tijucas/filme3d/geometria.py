"""Exportação da passagem de tempo do Reel para o Blender. Não altera o renderizador."""
import shutil,subprocess as sp,os,sys
from pathlib import Path
os.chdir(Path(__file__).resolve().parent)
out=Path('out/geo')
out.mkdir(parents=True,exist_ok=True)
for h in Path('.').glob('*.hpp'):
 s=h.read_text(encoding='utf-8')
 if h.name=='stage.hpp':
  s=s.replace('struct Stage {','struct Stage {\n FILE *store=nullptr; int qual=0;')
  s=s.replace('if(a.y>ceiling)', '''if(store&&qual){
   int k=(int(color.x)<<16)|(int(color.y)<<8)|int(color.z);
   fwrite(&a,sizeof(V),1,store);fwrite(&n,sizeof(V),1,store);fwrite(&k,sizeof(int),1,store);return {};
  }
  if(a.y>ceiling)''')
  s=s.replace('P prev[130],now[130];','''if(store){
   if(qual){a=min(a,qual==1?14:30);b=min(b,qual==1?7:18);fwrite(&a,4,1,store);fwrite(&b,4,1,store);
    for(int j=0;j<=b;j++)for(int i=0;i<=a;i++)vertex(float(i)/a,float(j)/b);}
   return;
  }
  P prev[130],now[130];''')
  s=s.replace('if(tr.vec(norm).dot(eye-tr.o)<-.1f)continue;', 'if(!store&&tr.vec(norm).dot(eye-tr.o)<-.1f)continue;')
 if h.name=='praca.hpp':
  s=s.replace('for(int i=0;i<1580;i++){','for(int i=0;i<0;i++){')
 if h.name=='personagem.hpp':
  # As pupilas recuam ao piscar. As fileiras de dentes conservam todas as
  # faces, inclusive nos quadros de oclusão total dos lábios.
  s=s.replace('if(op>.14){','if(true){').replace('.087*vlook,.166)', '.087*vlook,.166f-.116f*(1-soft((op-.14f)/.25f)))')
 if h.name=='figurantes.hpp':
  s=s.replace('if(op>.24){','if(true){').replace('.017*glance,.025)', '.017*glance,.025f-.072f*(1-soft((op-.24f)/.24f)))')
  s=s.replace('-.017,.029,.044','-.017,.029*op,.044')
 if h.name=='elenco.hpp':
  s=s.replace('if(amp>.17f)mouth','mouth')
 (out/h.name).write_text(s,encoding='utf-8')
(out/'captura.cpp').write_text(r"""
#include "figurantes.hpp"
struct Exportador:Actors{
 using Actors::Actors;
 void capture(int i,float nivel){
  t=i/30.f;amp=nivel;act();
  float a=span(51.7,54.85);
  V eye={2.33f-a*.81f,1.49f+a*.38f,4.86f-.39f*a},aim={1.352f,1.647f+.109f*a,.12f};
  if(t>=53.1f){aim.y+=.138f;eye.y+=.136f;}
  camera(eye,aim,1.63f,.012f*sinf(4*t));
  auto open=[&](string k){store=fopen(("out/geo/"+k+".bin").c_str(),"wb");if(!store)throw runtime_error(k);};
  if(i==1551){
   open("praca");qual=1;env();fclose(store);store=nullptr;
  }
  open("dino"+to_string(i));qual=2;
  fwrite(&eye,sizeof(V),1,store);fwrite(&aim,sizeof(V),1,store);
  reptile(T{});fclose(store);
  open("menina"+to_string(i));menina(i>=1593);fclose(store);store=nullptr;
 }
};
int main(){
 ifstream voice("som/boca.txt");float v[1794];for(float& a:v)if(!(voice>>a))return 2;
 Exportador studio(90);
 for(int i=1551;i<1646;i++)studio.capture(i,v[i]);
}
""",encoding='utf-8')
cxx=os.environ.get('CXX') or shutil.which('g++') or shutil.which('clang++') or shutil.which('zig')
if not cxx:sys.exit('Defina CXX com o caminho de g++, clang++ ou zig.')
exe=out/('captura.exe' if os.name=='nt' else 'captura')
cmd=[cxx]+(['c++'] if Path(cxx).stem=='zig' else [])
sp.run(cmd+['-std=c++17','-O3','-Wno-narrowing','out/geo/captura.cpp','-o',str(exe)],check=True)
sp.run([str(exe)],check=True)
if '--so-malhas' in sys.argv:sys.exit(0)
if os.environ.get('BPY_PYTHON'):
 sp.run([os.environ['BPY_PYTHON'],'album_blender.py'],check=True)
else:
 sp.run([os.environ.get('BLENDER','blender'),'--background','--factory-startup','--python-exit-code','1','--python','album_blender.py'],check=True)
