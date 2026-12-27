'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {project, validate, read, plan, time}=require('../lib/story');
const {align}=require('../lib/sync');
const {generate, getVideo, omniBody, voiceBody}=require('../lib/providers');
const {canvas}=require('../lib/art');
const data=read(project('exemplo'));
const fixture=()=>structuredClone(data.story);

test('relógio sem deriva',()=>{
  assert.equal(data.frames,570);assert.equal(time(data.frames),'00:00:19,000');
  assert.equal(time(1),'00:00:00,033');
  assert.equal(time(1801),'00:01:00,033');
});
test('plano e SRT em português',t=>{
  const out=fs.mkdtempSync(path.join(os.tmpdir(),'tijucas-'));
  t.after(()=>fs.rmSync(out,{recursive:true,force:true}));
  plan({out},data);
  assert.match(fs.readFileSync(path.join(out,'legendas.srt'),'utf8'),/uma avó/i);
  assert.equal(JSON.parse(fs.readFileSync(path.join(out,'plano.json'))).cenas.length,6);
});
test('bloqueia caminhos e IDs repetidos',()=>{
  assert.throws(()=>project('../arquivos'));
  const s=fixture();s.cenas[1].id=s.cenas[0].id;
  assert.throws(()=>validate(s),/repetido/);
});
test('bloqueia fato inexistente e ficção em caso real',()=>{
  const s=fixture();s.cenas[0].fatos=['x'];
  assert.throws(()=>validate(s),/desconhecido/);s.ficticia=false;
  assert.throws(()=>validate(s),/Ficção/);
});
test('fontes pendentes só na prévia',()=>{
  const s=fixture();s.fatos[0].estado='pendente';
  assert.ok(validate(s));assert.throws(()=>validate(s,true),/pendente/);
  s.pendencias=['verificar data'];assert.throws(()=>validate(s,true),/Pendências/);
});
test('duração e pergunta',()=>{
  const s=fixture();s.cenas[0].seg=0;assert.throws(()=>validate(s),/Duração/);
  s.cenas[0].seg=3;s.cenas.at(-1).fala='Curta!';assert.throws(()=>validate(s),/pergunta/);
});
test('espera vídeo vertical e restringe duração por cena',()=>{
  const body=omniBody(data.story,{...data.shots[0],seg:2.5},Buffer.from('teste'));
  assert.equal(body.response_format.duration,'3s');
  assert.equal(body.response_format.aspect_ratio,'9:16');
  assert.equal(body.input[0].type,'image');
  assert.throws(()=>getVideo({status:'failed'}),/MP4/);
  const ok=getVideo({status:'completed',steps:[{type:'model_output',content:[{type:'video',mime_type:'video/mp4',data:'YWI='}]}]});
  assert.equal(ok.toString(),'ab');
});
test('simulação de voz e vídeo sem rede',async()=>{
  const deny=()=>assert.fail('houve envio');
  const p=project('offline');
  await generate(p,data,'voz',null,[],deny);
  await generate(p,data,'omni',data.shots[0].id,[],deny);
});
test('pedido incerto impede cobrança duplicada',async t=>{
  const media=fs.mkdtempSync(path.join(os.tmpdir(),'tijucas-recibo-'));
  t.after(()=>fs.rmSync(media,{recursive:true,force:true}));
  const env=process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY='fake';
  t.after(()=>{if(env===undefined)delete process.env.GEMINI_API_KEY;else process.env.GEMINI_API_KEY=env});
  let n=0;
  const run=()=>generate({media,slug:'offline'},data,'omni',data.shots[0].id,['--enviar'],()=>{n++;throw Error('timeout')});
  await assert.rejects(run,/timeout/);await assert.rejects(run,/registrado/);assert.equal(n,1);
});
test('sincronização por caractere mantém quadros e bloqueia fala alterada',()=>{
  const chars=Array.from(voiceBody(data).text);
  const track={segundos:chars.length*.08,alignment:{characters:chars,character_start_times_seconds:chars.map((_,i)=>i*.08)}};
  const s=align(data,track);
  assert.equal(validate(s).frames,Math.ceil(track.segundos*30));
  assert.equal(s.cenas[0].palavras[0],0);
  s.cenas[0].palavras[0]=-1;
  assert.throws(()=>validate(s),/marcações/);
  chars.pop();assert.throws(()=>align(data,track),/divergentes/);
});
test('todas as artes renderizam e texto excessivo é recusado',()=>{
  const draw=canvas(270);
  for(const arte of ['grafismo','estrada','placa','loja','tempo','papel','telefone']){
    const s={...data.shots[0],arte};
    assert.equal(draw(s,.25,6).height,480);
    assert.equal(draw(s,1,6,true).width,270);
  }
  assert.throws(()=>draw({...data.shots[0],fala:'x'.repeat(300)},1,6),/Encurte/);
});
