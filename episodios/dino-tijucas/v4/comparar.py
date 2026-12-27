"""Gera comparativo autocontido a partir dos dois filmes. Uso: python comparar.py filme-v3.mp4"""
import sys, os, subprocess as sp,base64,html
from pathlib import Path
v3=Path(sys.argv[1]).resolve()
os.chdir(Path(__file__).resolve().parent)
v4=Path('entrega/Dino_de_Tijucas_V4.mp4')
pares=[
('O primeiro olhar',.5,.5,'O visor entra com o disparo. O close começa mais perto e o recuo da câmera abre espaço para a pergunta.'),
('Foto no rabinho',3.11,3.14,'O gesto da menina e a seta apontam a lembrança antes da resposta do Dino.'),
('O sorriso cortado',5.8,5.85,'O retrato impresso vira a piada. O corte esconde o sorriso que o Dino acabou de mostrar.'),
('Na estrada',10.8,10.96,'A curva, os reflexos e a bagagem situam a viagem de 1986. Carro e paisagem são reconstituições.'),
('Gordo na janela',15.15,14.31,'O recorte colorido de Nilton José Fagundes acompanha a janela. Compare o contorno dos ombros e a moldura da porta.'),
('Do mato à ideia',19.33,24.07,'Trecho da V3 reaproveitado. A pausa deixa tempo para procurar a figura antes de ouvir que era uma estátua.'),
('Uma foto de arquivo',22.38,30.61,'A mesma fotografia de Nilton com o Dino entra sobre o cheque. A borda, a fita e a sombra dão profundidade ao papel.'),
('O esqueleto da escultura',29.21,39.48,'Material da V3 retimado. A pergunta abre espaço para um palpite. O prazo mencionado se refere à estrutura.'),
('A enchente',38.6,50.56,'Luz fria, água, chuva e pausa. O título lateral deixa a expressão livre.'),
('Rei Momo',42.03,54.77,'Coroa e confetes voltam com a indicação do ano do registro municipal.'),
('Natal',43.48,56.41,'A paleta passa do dourado ao azul. As lâmpadas recebem reflexos pontuais.'),
('O caminho das famílias',None,75.1,'Uma perua com prancha e bagagem passa pela Beira-Rio. Os pontos no alto são uma representação simbólica do caminho.'),
('O banco de trás',None,77.84,'O olhar da menina na janela prepara o reencontro. A disputa de quem enxerga primeiro foi dramatizada.'),
('O caminho da BR-101',None,80.04,'O Dino fica na praça enquanto a família segue para o litoral.'),
('O álbum se abre',52.7,94.23,'A mesma cena retorna renderizada em Cycles com outra luz e com o ambiente separado do céu.'),
('Anos depois',54.1,95.74,'Um flash conecta as duas idades. O gesto da personagem adulta responde ao olhar do Dino.'),
('Quem bateu a foto?',58.47,101.6,'A pergunta final e a assinatura ficam em áreas diferentes. O som de câmera retoma a abertura.')]
def quadro(p,t):
 if t is None:return '<aside>Sequência inédita<br>na V4</aside>'
 x=sp.check_output(['ffmpeg','-v','error','-threads','2','-ss',str(t),'-i',str(p),'-frames:v','1','-vf','scale=450:800:flags=lanczos','-c:v','mjpeg','-q:v','3','-f','image2pipe','pipe:1'])
 v='V3' if p==v3 else 'V4'
 return f'<figure><figcaption>{v} · {t:.2f} s</figcaption><img width="450" height="800" alt="{v} aos {t:.2f} segundos" src="data:image/jpeg;base64,'+base64.b64encode(x).decode()+'"></figure>'
p=['''<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>O Dino de Tijucas • V3 e V4</title>
<style>
*{box-sizing:border-box}body{background:#092829;color:#fff7e4;margin:0;font:18px/1.55 system-ui}main{max-width:850px;margin:auto;padding:5% 4%}h1,h2{line-height:1.06;letter-spacing:-.035em}h1{font-size:clamp(40px,8vw,78px);margin:24px 0}h2{font-size:clamp(24px,4vw,38px);margin:0 0 16px}small,figcaption{color:#ffd56d;font-size:.8rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase}header{display:flex;gap:.75rem;flex-wrap:wrap;align-items:center}a{color:inherit;text-underline-offset:5px}p{max-width:65ch;color:#d4e8df}section{border-top:1px solid #3d5f5a;padding:36px 0 24px;margin-top:28px;break-inside:avoid}article{display:grid;grid-template-columns:1fr 1fr;gap:2%}figure{margin:0}img{display:block;width:100%;height:auto;margin-top:10px}aside{display:grid;place-content:center;text-align:center;background:#103938;color:#ffda77;font-weight:600;font-size:clamp(14px,2.9vw,22px)}b{color:#ff9066;margin-right:12px}footer{border-top:1px solid #3d5f5a;padding:25px 0}select{padding:10px 14px;font:inherit;border:0;border-radius:5px;color:#092829;background:#ffda77;max-width:100%}@media print{body{background:white;color:#123}p,figcaption,small{color:#123}article{max-width:16cm}header{display:none}section{break-before:page}}
</style><main><small>Tijucas • Santa Catarina</small><h1>O Dino de Tijucas</h1>
<p>Compare os mesmos momentos da história. A V3 tem 28 planos em 59,8 s. A V4 tem 49 planos em 103,2 s. Os quadros vieram dos filmes publicados, em escala reduzida, com a minutagem de cada versão.</p>
<header><label for="cena">Ir para a cena</label><select id="cena" onchange="if(this.value)location.hash=this.value"><option value="">Escolha um momento</option>''']
for i,(nome,*_) in enumerate(pares,1):p.append(f'<option value="c{i}">{i:02} · {nome}</option>')
p.append('</select></header>')
for i,(nome,a,b,nota) in enumerate(pares,1):
 p.append(f'<section id="c{i}"><h2><b>{i:02}</b>{html.escape(nome)}</h2><article>'+quadro(v3,a)+quadro(v4,b)+'</article><p>'+html.escape(nota)+'</p><a href="#">Voltar ao início ↑</a></section>')
p.append('<footer>Criação do vídeo por Anderson Marques Vieira</footer></main></html>')
Path('entrega/Comparativo_V3_V4.html').write_text(''.join(p),'utf8')
