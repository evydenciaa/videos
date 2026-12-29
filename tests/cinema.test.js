'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {checkPlan,amplitudes}=require('../lib/cinema');
const {titulos}=require('../lib/cinema/titulos');
const {cortes,rascunho}=require('../lib/cinema/montagem');
const {read,project,digest}=require('../lib/story');
const plan=require('../exemplo/cinema.json');

test('plano de cinema com locução, três alternativas e pergunta final',()=>{
  assert.equal(checkPlan(plan),570);
  const check=(update,err)=>assert.throws(()=>checkPlan({...plan,...update}),err);
  check({ganchos:['Olá','olá ','Outra']},/três/);
  check({fontes:['  ']},/fontes/);
  check({sons:[[0,4,17,1]]},/sonoro/);
  check({efeitos:[[1,5,'contagem','-5']]},/inteiro/);
  check({falas:[[0,3,'Um?'],[2.5,19,'Dois?']]},/Tempos/);
  check({falas:[[0,3,'Um.'],[5,19,'Dois?']]},/impacto/);
  check({falas:[[0,2,'Já!'],[2,8,'Oi'],[9,19,'Tchau']]},/pergunta/);
  check({efeitos:[],falas:[[0,3,'Oi?'],[5,17,'Já?']]},/19 s/);
});
test('a boca fecha no silêncio e reage ao sinal',()=>{
  const pcm=new Float32Array(16000);
  assert.throws(()=>amplitudes(pcm,30),/silêncio/);
  pcm.fill(.5,7500,8300);
  const a=amplitudes(pcm,30);
  assert.equal(a[0],0);assert.equal(a[15],1);assert.equal(a[29],0);
});
test('títulos animados com acentos e tempo independente da ordem de renderização',()=>{
  const draw=titulos(540,plan),frame=t=>digest(draw(t).data());
  const a=frame(3.7);
  assert.notEqual(a,frame(9.8));
  assert.equal(a,frame(3.7));
  for(const [start,end] of plan.falas)draw((start+end)/2);
});
test('decupagem usa tempos do roteiro, conta quadros e protege os caminhos',()=>{
  const d=read(project('exemplo')),p=rascunho(d);
  assert.equal(p.palco,'clipes');
  assert.equal(p.falas.at(-1)[1],d.seconds);
  assert.equal(cortes(p,d.frames).reduce((n,c)=>n+c.n,0),d.frames);
  assert.throws(()=>cortes({cortes:[{id:'../x',ate:1},{id:'fim',ate:19}]},570),/ID/);
  assert.throws(()=>cortes(p,d.frames+1),/último/);
  assert.throws(()=>cortes({cortes:[{id:'a',ate:1},{id:'b',ate:1}]},30),/Tempos/);
  assert.equal(checkPlan({...plan,palco:'clipes',cortes:p.cortes}),570);
});

test('filme único e homenagem depois da pergunta',()=>{
  const extra={...plan,palco:'externo',sons:[],efeitos:[]};
  assert.equal(checkPlan({...extra,falas:[[0,1,'Quem?'],[200,201,'Ele.'],[355,356.7,'Obrigado.']]}),10701);
  assert.equal(checkPlan({...extra,falas:[[0,1,'Quem?'],[101,103.2,'Até logo.']]}),3096);
});
test('PCM preserva janelas sobrepostas e blocos de bytes incompletos',async()=>{
  const {streamLevels}=require('../lib/cinema');
  const signal=Float32Array.from({length:32103},(_,i)=>Math.sin(i/17)*.06);
  const raw=Buffer.from(signal.buffer);
  async function* chunks(){
    for(let i=0;i<raw.length;i+=777)yield raw.subarray(i,i+777);
  }
  assert.deepEqual(await streamLevels(chunks(),64),amplitudes(signal,64));
  await assert.rejects(streamLevels([raw.subarray(0,1023)],10),/truncado/);
});
test('mudança de letreiro preserva blocos fora do intervalo',()=>{
  const {visualKey}=require('../lib/cinema/cache');
  const p=structuredClone(plan);
  p.efeitos=[[0,1,'local','ANTES']];
  const code=start=>visualKey(p,'source',start,30,540,'tools',0);
  const pre=[code(0),code(30)];
  p.efeitos[0][3]='DEPOIS';
  assert.notEqual(code(0),pre[0]);
  assert.equal(code(30),pre[1]);
});
