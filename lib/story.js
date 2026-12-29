'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const FPS = 30;
const arts = ['estrada', 'papel', 'tempo', 'telefone', 'loja', 'placa', 'grafismo'];
const safe = s => typeof s === 'string' && /^[a-z0-9][a-z0-9-]{0,60}$/.test(s);
const digest = data => createHash('sha256').update(data).digest('hex');
function assert(ok, reason) { if (!ok) throw new Error(reason); }
function project(slug) {
  assert(safe(slug), 'Identificador inválido. Use letras minúsculas, números e hífen.');
  const dir = path.resolve(slug === 'exemplo' ? 'exemplo' : 'projetos/' + slug);
  return {dir, slug, out: path.resolve('build', slug), media: path.join(dir, 'media'),
    source: path.join(dir, 'fontes'), file: path.join(dir, 'historia.json')};
}
const json = obj => JSON.stringify(obj, null, 2) + '\n';
function init(p) {
  assert(p.slug !== 'exemplo' && !fs.existsSync(p.dir), 'Projeto reservado ou existente. Escolha outro nome.');
  for (const sub of [p.source, p.media]) fs.mkdirSync(sub, {recursive: true});
  fs.writeFileSync(p.file, json({empresa:'', estilo:'', fatos:[], cenas:[], pendencias:[], post:''}));
  fs.writeFileSync(path.join(p.dir,'estado.json'), json({slug:p.slug,revision:'v1',step:'apuracao',
    next:'Apurar fontes e comparar três ganchos.',state:'privado · em produção',decisions:[]}));
  fs.copyFileSync('exemplo/ganchos.json',path.join(p.dir,'ganchos.json'));
  fs.writeFileSync(path.join(p.dir,'briefing.md'), fs.readFileSync('docs/briefing.md'));
}
function validate(story, final=false) {
  const check = (s, field) => assert(typeof s === 'string' && s.trim(), 'Preencha ' + field);
  for (const f of ['empresa','estilo','post']) check(story[f], f);
  assert(Array.isArray(story.fatos) && story.fatos.length, 'Faltam fatos e fontes');
  assert(Array.isArray(story.pendencias) && story.pendencias.every(s=>typeof s==='string'), 'Informe pendencias como lista');
  assert(!final || !story.pendencias.length, 'Pendências editoriais em aberto');
  const facts = new Map();
  for (const f of story.fatos) {
    assert(safe(f.id) && !facts.has(f.id), 'ID de fato inválido ou repetido');
    for (const field of ['texto','fonte','trecho']) check(f[field], field + ' em ' + f.id);
    assert(['confirmado','pendente','ficcao'].includes(f.estado), 'Estado inválido em ' + f.id);
    assert(f.estado !== 'ficcao' || story.ficticia === true, 'Ficção em história real');
    facts.set(f.id, f);
  }
  assert(Array.isArray(story.cenas) && story.cenas.length >= 3, 'Use pelo menos três cenas');
  const ids = new Set();
  let frames = 0;
  const shots = story.cenas.map((s,i)=>{
    assert(safe(s.id) && !ids.has(s.id), 'ID de cena inválido ou repetido');
    ids.add(s.id);
    for (const field of ['titulo','fala','acao']) check(s[field], field + ' em ' + s.id);
    assert(arts.includes(s.arte), 'Arte inválida em ' + s.id);
    assert(Number.isFinite(s.seg) && s.seg >= 1.5 && s.seg <= 15, 'Duração inválida em ' + s.id);
    assert(s.titulo.split('\n').length<=2 && !s.fala.includes('\n'), 'Quebra de linha inválida em ' + s.id);
    assert(Array.isArray(s.fatos) && (s.fatos.length || i === story.cenas.length - 1), 'Cite a fonte em ' + s.id);
    for (const id of s.fatos) {
      assert(facts.has(id), 'Fato desconhecido em ' + s.id);
      assert(!final || facts.get(id).estado !== 'pendente', 'Fato pendente em ' + s.id);
    }
    if(s.palavras!==undefined) {
      assert(Array.isArray(s.palavras) && s.palavras.length===s.fala.split(/\s+/).length &&
        s.palavras.every((v,j)=>Number.isFinite(v) && v>=0 && v<s.seg && (!j||v>=s.palavras[j-1])),
        'Revise as marcações de voz em '+s.id);
    }
    const n = Math.round(s.seg * FPS), start=frames;
    frames += n;
    return {...s, i, n, start, end:frames, seg:n/FPS};
  });
  assert(shots.some(s=>s.fala.includes('?')), 'Inclua uma pergunta ao público durante a história');
  return {story, shots, frames, seconds:frames/FPS, hash:digest(json(story))};
}
const read = (p, final=false)=>validate(JSON.parse(fs.readFileSync(p.file,'utf8').replace(/^\uFEFF/,'')),final);
function prompt(story, s) {
  return [story.estilo, 'Plano vertical 9:16. ' + s.acao,
    'Mantenha o assunto no centro, margens livres no topo e no rodapé. ' +
    'Sem texto, tipografia, logotipos, marcas d’água, fala ou música. Sem dados pessoais.'].join('\n');
}
function time(frame) {
  const ms = Math.round(frame*1000/FPS);
  return new Date(ms).toISOString().slice(11,23).replace('.',',');
}
function plan(p, data) {
  const {story,shots,frames,hash}=data;
  fs.mkdirSync(p.out,{recursive:true});
  const save=(file,value)=>fs.writeFileSync(path.join(p.out,file),value);
  const cues=shots.map(s=>(s.i+1)+'\n'+time(s.start)+' --> '+time(s.end)+'\n'+s.fala);
  save('legendas.srt',cues.join('\n\n')+'\n');
  save('narracao.txt',shots.map(s=>s.fala).join('\n'));
  save('post.txt',story.post+'\n');
  const lista = shots.map(s=>({id:s.id, inicio:time(s.start), fim:time(s.end), fala:s.fala,
    titulo:s.titulo, fatos:s.fatos, arquivo:'media/'+s.id+'.mp4', prompt:prompt(story,s)}));
  save('plano.json',json({hash,frames, fps:FPS, cenas:lista}));
  save('direcao.md',['# '+story.empresa, '## Conferência', ...story.fatos.map(f=>
    '- '+f.id+' ('+f.estado+') — '+f.texto+' · '+f.fonte+' · '+f.trecho),
    ...story.pendencias.map(q=>'- Em aberto — '+q), ...lista.map(s=>
      '## '+s.id+' · '+s.inicio+' → '+s.fim+'\n\n'+s.titulo.replace('\n',' ')+'\n\n'+s.fala+
      '\n\nFontes — '+(s.fatos.join(', ') || 'pergunta')+'\n\n'+s.prompt+'\n\nSalvar como `'+s.arquivo+'`')].join('\n\n'));
  return shots.filter(s=>s.fala.length/s.seg>18).map(s=>'Reduza o texto ou amplie o tempo em '+s.id);
}
module.exports={init, project, digest, json, assert, validate, read, prompt, plan, FPS, time, safe};
