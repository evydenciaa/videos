'use strict';
const path=require('node:path');
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const {FPS,assert,json}=require('../story');
const {validateClip,probe}=require('../render');

// Cada corte corresponde a um quadro inteiro da linha do tempo a 30 fps.
function cortes(plan,frames){
  assert(Array.isArray(plan.cortes)&&plan.cortes.length>=2,'Informe dois ou mais cortes');
  const rows=plan.cortes;
  let prev=-1;
  return rows.map(({id,ate,de=0},i)=>{
    assert(typeof id==='string'&&/^[a-z0-9][a-z0-9-]{0,60}$/.test(id),'ID de clipe inválido');
    const end=Math.round(ate*FPS);
    assert(Number.isFinite(ate)&&Number.isFinite(de)&&de>=0&&end>Math.max(0,prev)&&end<=frames,'Tempos de corte inválidos');
    if(i===rows.length-1)assert(end===frames,'O último corte deve terminar junto da última legenda');
    const n=end-Math.max(0,prev);
    prev=end;
    return {id,de,n};
  });
}
function montar(p,plan,n,w){
  const list=cortes(plan,n);
  const inputs=[],filters=[];
  for(const [i,c] of list.entries()){
    const file=path.join(p.media,c.id+'.mp4');
    validateClip(file,{id:c.id,seg:c.de+c.n/FPS});
    inputs.push('-i',file);
    filters.push('['+i+':v]setpts=PTS-STARTPTS,trim=start='+c.de+',setpts=PTS-STARTPTS,fps=30,'+
      'scale='+w+':'+w*16/9+':force_original_aspect_ratio=increase,crop='+w+':'+w*16/9+','+
      'setsar=1,format=yuv420p,tpad=stop_mode=clone:stop_duration=0.05,trim=end_frame='+c.n+',settb=1/30,setpts=N[v'+i+']');
  }
  filters.push(list.map((_,i)=>'[v'+i+']').join('')+'concat=n='+list.length+':v=1:a=0,settb=1/30,setpts=N[filme]');
  const file=path.join(p.out,'montagem-'+w+'.mp4');
  execFileSync('ffmpeg',['-nostdin','-v','error','-y',...inputs,'-filter_complex',filters.join(';'),
    '-map','[filme]','-r','30','-an','-c:v','libx264','-threads','4','-preset','veryfast','-crf','13','-pix_fmt','yuv420p',file],{stdio:'inherit'});
  assert(+probe(file,'video').nb_frames===n,'Revise a duração individual dos clipes');
  return file;
}
function rascunho(data){
  const {story,shots}=data;
  const falas=[];
  const sec=frames=>frames/FPS;
  for(const s of shots){
    const words=s.fala.split(/\s+/);
    const start=i=>sec(s.start)+(s.palavras?.[i]??i*s.seg/words.length);
    for(let i=0;i<words.length;){
      let end=i+1;
      while(end<words.length&&end-i<4 && words.slice(i,end+1).join(' ').length<=17)end++;
      const endTime=end===words.length?sec(s.end):start(end);
      falas.push([i===0?sec(s.start):start(i),endTime,words.slice(i,end).join(' ')]);
      i=end;
    }
  }
  return {palco:'clipes',nome:story.empresa,personagens:[],ganchos:[],
    fontes:story.fatos.map(f=>f.fonte+' • '+f.trecho),pendencias:[...story.pendencias,
      ...story.fatos.filter(f=>f.estado==='pendente').map(f=>'Verificar '+f.id+' '+f.texto)],
    post:story.post,falas,efeitos:[],sons:[],cortes:shots.map(s=>({id:s.id,ate:sec(s.end)}))};
}
function decupar(p,data){
  assert(p.slug!=='exemplo','Crie um projeto privado antes de escrever a decupagem');
  const file=path.join(p.dir,'cinema.json');
  assert(!fs.existsSync(file),'cinema.json já existe. Preserve a edição anterior.');
  fs.writeFileSync(file,json(rascunho(data)),{flag:'wx'});
  console.log(file,'Complete ganchos, personagens e efeitos. Revise os tempos com a voz.');
}
module.exports={cortes,montar,rascunho,decupar};
