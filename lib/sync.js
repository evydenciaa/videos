'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {FPS,assert,json,validate}=require('./story');

// Origem = alignment (texto original) de uma locução única. Não usar normalized_alignment.
function align(data,track) {
  const phrase=data.shots.map(s=>s.fala).join(' ');
  const a=track.alignment, times=a?.character_start_times_seconds;
  assert(a && a.characters.join('')===phrase && times?.length===Array.from(phrase).length,
    'Texto e alinhamento divergentes. Confira voz-tempos.json e o roteiro.');
  assert(times.every((v,i)=>Number.isFinite(v) && v>=0 && (!i || v>=times[i-1])),'Tempos inválidos');
  assert(Number.isFinite(track.segundos) && track.segundos>=times.at(-1),'Duração inválida');
  let index=0;
  const points=data.shots.map(s=>{
    const start=s.i===0?0:Math.floor(times[index]*FPS);
    const words=[];
    for(const match of s.fala.matchAll(/\S+/gu)){
      const pos=index+Array.from(s.fala.slice(0,match.index)).length;
      words.push(times[pos]-start/FPS);
    }
    index+=Array.from(s.fala).length+1;
    return {start,words};
  });
  const story=structuredClone(data.story);
  story.cenas.forEach((s,i)=>{
    s.seg=((points[i+1]?.start ?? Math.ceil(track.segundos*FPS))-points[i].start)/FPS;
    s.palavras=points[i].words;
  });
  validate(story);
  return story;
}
function proposal(p,data){
  const track=JSON.parse(fs.readFileSync(path.join(p.media,'voz-tempos.json'),'utf8'));
  const story=align(data,track);
  fs.mkdirSync(p.out,{recursive:true});
  const file=path.join(p.out,'sincronizada.json');
  fs.writeFileSync(file,json(story));
  console.log('Proposta salva em', file, 'Revise e aplique em historia.json antes de gerar os clipes.');
}
module.exports={proposal,align};
