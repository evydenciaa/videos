'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {spawn,execFileSync}=require('node:child_process');
const {pipeline}=require('node:stream/promises');
const {once}=require('node:events');
const {assert,digest,json,FPS,time}=require('../story');
const {verify,probe}=require('../render');
const {titulos}=require('./titulos');
const {cortes}=require('./montagem');
const {hash,valid,receipt,layers}=require('./cache');
const fields=['nome','post'];
const inputs=['stage.hpp','elenco.hpp','curta.cpp'].map(k=>path.join(__dirname,k));
const run=(cmd,args,opts={})=>execFileSync(cmd,args,{windowsHide:true,...opts});
const ff=(...args)=>run('ffmpeg',['-v','error','-y','-nostdin',...args]);
const version=files=>digest(files.map(hash).join(':'));
function checkPlan(p){
  for(const k of fields)assert(typeof p[k]==='string'&&p[k].trim(),'Preencha '+k);
  for(const k of ['fontes','personagens','ganchos','pendencias','falas','efeitos','sons'])
    assert(Array.isArray(p[k]),'Falta lista '+k);
  for(const k of ['fontes','personagens','ganchos','pendencias'])
    assert(p[k].every(item=>typeof item==='string'&&item.trim()),'Revise '+k);
  assert(p.ganchos.length>=3 && new Set(p.ganchos.map(s=>s.trim().toLowerCase())).size>=3,'Escreva três ganchos diferentes');
  assert(p.fontes.length && p.personagens.length,'Informe fontes e personagens');
  let last=0;
  for(const [start,end,words] of p.falas){
    assert(Number.isFinite(start)&&Number.isFinite(end)&&start>=last&&end>start,'Tempos de legenda inválidos');
    assert(typeof words==='string' && words.trim() && !/[\r\n]/.test(words) && words.split('|').every(l=>l.trim()) && words.split('|').length<=2 && Math.round(end*FPS)>Math.round(start*FPS),'Divida a legenda');
    last=end;
  }
  assert(last>=1 && Number.isSafeInteger(Math.round(last*FPS)) && p.falas[0][0]<=.5,'Confira o início e a duração');
  assert(p.falas.filter(f=>f[0]<4).some(f=>/[?!]/.test(f[2])),'Inclua pergunta ou impacto na abertura');
  assert(p.falas.some(f=>f[2].includes('?')),'Inclua uma pergunta ao público durante a história');
  for(const [a,b,fx,word] of p.efeitos){
    assert(['faixa','pergunta','contagem','explosao','local'].includes(fx)&&typeof word==='string','Efeito inválido');
    if(fx==='contagem')assert(/^\d{1,4}$/.test(word),'Contagem precisa de um inteiro');
    assert(Number.isFinite(a)&&Number.isFinite(b)&&a>=0&&b>a&&b<=last,'Efeito fora do vídeo');
  }
  for(const [a,b,inicio,volume] of p.sons){
    assert([a,b,inicio,volume].every(Number.isFinite)&&a>=0&&b>a&&inicio>=0&&inicio+b-a<=last&&volume>0&&volume<=8,'Recorte sonoro inválido');
  }
  assert(['rua','externo','clipes'].includes(p.palco),'Use rua, externo ou clipes em palco');
  const n=Math.round(last*FPS);
  if(p.palco==='clipes')cortes(p,n);
  assert(p.palco!=='rua'||n===570,'A coreografia rua dura 19 s. Para outra duração use externo e media/filme.mp4');
  return n;
}
function level(data,j){
  const l=Math.max(0,j-200),r=Math.min(j+700,data.length);
  let sum=0;
  for(let i=l;i<r;i++)sum+=data[i]**2;
  return Math.min(1,Math.max(0,(Math.sqrt(sum/Math.max(1,r-l))-.008)/.105))**.64;
}
function audible(gain){
  assert(gain.some(v=>v>.07),'Voz em silêncio ou muito baixa');
  return gain;
}
function amplitudes(floats,n){
  return audible(Array.from({length:n},(_,i)=>level(floats,Math.floor(i*16000/FPS))));
}
async function streamLevels(stream,n){
  let buffer=Buffer.alloc(0),offset=0;
  const gain=[];
  function consume(final){
    const values=new Float32Array(buffer.buffer,buffer.byteOffset,Math.floor(buffer.length/4));
    while(gain.length<n){
      const center=Math.floor(gain.length*16000/FPS)-offset;
      if(!final && center+700>values.length)break;
      gain.push(level(values,center));
    }
    const discard=Math.min(values.length,Math.max(0,Math.floor(gain.length*16000/FPS)-200-offset));
    buffer=buffer.subarray(discard*4);
    offset+=discard;
  }
  for await(const chunk of stream){
    buffer=Buffer.concat([buffer,chunk]);
    consume(false);
  }
  assert(buffer.length%4===0,'Áudio truncado');
  consume(true);
  return audible(gain);
}
async function pcm(file,frames){
  const dec=spawn('ffmpeg',['-v','error','-nostdin','-i',file,'-ac','1','-ar','16000','-f','f32le','pipe:1'],
    {windowsHide:true,stdio:['ignore','pipe','inherit']});
  const [[code],levels]=await Promise.all([once(dec,'close'),streamLevels(dec.stdout,frames)]);
  assert(code===0,'Falha ao decodificar a voz');
  return levels;
}
async function buildScene(dir,w,n,levels){
  const exe=path.join(dir,process.platform==='win32'?'curta.exe':'curta');
  const file=path.join(dir,'base-'+w+'.mp4'),env=path.join(dir,'amplitude.txt');
  fs.writeFileSync(env,levels.map(v=>v.toFixed(5)).join('\n')+'\n');
  const key=version([...inputs,env]);
  if(valid(file,key))return file;
  run('g++',['-std=c++17','-O3','-ffast-math','-fopenmp',inputs[2],'-o',exe],{stdio:'inherit'});
  const render=spawn(exe,[String(w),'0',String(n),env],{env:{...process.env,OMP_NUM_THREADS:'2'},stdio:['ignore','pipe','inherit']});
  const enc=spawn('ffmpeg',['-nostdin','-v','error','-f','rawvideo','-pix_fmt','rgb24','-framerate','30','-s',w+'x'+w*16/9,
    '-i','pipe:0','-an','-c:v','libx264','-threads','4','-preset','veryfast','-crf','13','-pix_fmt','yuv420p','-y',file+'.tmp.mp4'],{stdio:['pipe','ignore','inherit']});
  const [[a],[b]]=await Promise.all([once(render,'close'),once(enc,'close'),pipeline(render.stdout,enc.stdin)]);
  assert(!a&&!b && +probe(file+'.tmp.mp4','video').nb_frames===n,'Erro ao criar a cena 3D');
  fs.renameSync(file+'.tmp.mp4',file);receipt(file,key);
  return file;
}
function audioMix(wav,music,fx,plan,secs){
  const args=['-i',wav],filters=['[0:a]aresample=48000,highpass=f=75,acompressor=threshold=0.075:ratio=2.6:attack=7:release=95,volume=4.1[v]'];
  let tracks='[v]',n=1;
  if(music){
    args.push('-i',music);n++;tracks+='[m]';
    filters.push('[1:a]aresample=48000,atrim=duration='+secs+',volume=0.44,afade=t=out:st='+(secs-.43)+':d=0.42[m]');
  }
  if(plan.sons.length){
    const dur=probe(fx,'audio').duration;
    args.push('-i',fx);
    plan.sons.forEach(([a,b,pos,gain],i)=>{
      assert(b<=dur+.01,'Efeito de áudio fora da faixa');
      filters.push('['+(music?2:1)+':a]atrim=start='+a+':end='+b+',asetpts=PTS-STARTPTS,aresample=48000,volume='+gain+
        ',adelay='+Math.round(pos*1000)+':all=1[s'+i+']');
      n++;tracks+='[s'+i+']';
    });
  }
  filters.push(tracks+'amix=inputs='+n+':normalize=0,apad,atrim=duration='+secs+',alimiter=limit=0.89:latency=1[a]');
  return {args,filters};
}
async function cinema(p,hd=false){
  const cfg=path.join(p.dir,'cinema.json');
  const plan=JSON.parse(fs.readFileSync(cfg,'utf8').replace(/^\uFEFF/,''));
  const n=checkPlan(plan),w=hd?1080:540,h=w*16/9,secs=n/FPS;
  const draw=titulos(w,plan);
  for(const [start,end] of plan.falas.concat(plan.efeitos))draw((start+end)/2);
  const asset=f=>path.join(p.media,f);
  const wav=fs.existsSync(asset('voz.wav'))?asset('voz.wav'):asset('voz.mp3');
  assert(fs.existsSync(wav),'Falta a locução em media/voz.wav ou media/voz.mp3');
  const fx=asset('efeitos.wav'),music=fs.existsSync(asset('trilha.wav'))?asset('trilha.wav'):fs.existsSync(asset('trilha.mp3'))?asset('trilha.mp3'):null;
  const voice=probe(wav,'audio');
  assert(voice.duration<=secs+.05 && voice.duration>=secs-1,'Alinhe a voz à duração do plano');
  if(music)assert(probe(music,'audio').duration>=secs-.02,'Trilha curta');
  fs.mkdirSync(p.out,{recursive:true});
  const mix=audioMix(wav,music,fx,plan,secs);
  const keyVoice=version([wav,__filename])+':'+n;
  const env=path.join(p.out,'voz-'+digest(keyVoice)+'.json');
  let levels;
  if(valid(env,keyVoice))levels=JSON.parse(fs.readFileSync(env,'utf8'));
  else {
    levels=await pcm(wav,n);
    fs.writeFileSync(env,json(levels));
    receipt(env,keyVoice);
  }
  const scene=plan.palco==='rua'?await buildScene(p.out,w,n,levels):asset('filme.mp4');
  const name=hd?'cinema-hd':'cinema-previa',out=s=>path.join(p.out,name+s);
  const {list,keys,created,tools}=await layers(p,plan,scene,n,w,draw);
  const audioKey=version([__filename,wav,music,plan.sons.length?fx:null].filter(Boolean));
  const audioId=digest(JSON.stringify([audioKey,plan.sons,n,tools[5]]));
  const sound=path.join(p.out,'camadas',audioId+'.m4a');
  if(!valid(sound,audioId)){
    const filter=mix.filters.join(';');
    ff(...mix.args,'-filter_complex',filter,'-map','[a]','-c:a','aac','-b:a','192k','-ar','48000','-ac','2',sound);
    assert(Math.abs(probe(sound,'audio').duration-secs)<.09,'Mixagem fora de sincronismo');
    receipt(sound,audioId);
  }
  const key=digest(JSON.stringify([keys,audioId]));
  const reuse=valid(out('.mp4'),key);
  let result;
  if(!reuse){
    ff('-f','concat','-safe','1','-i',list,'-i',sound,'-map','0:v','-map','1:a','-c','copy',
      '-movflags','+faststart',out('.tmp.mp4'));
    result=verify(out('.tmp.mp4'),n,w);
    fs.renameSync(out('.tmp.mp4'),out('.mp4'));
    receipt(out('.mp4'),key);
  }else result=verify(out('.mp4'),n,w);
  if(!reuse||!fs.existsSync(out('-capa.png')))ff('-ss','0.44','-i',out('.mp4'),'-frames:v','1',out('-capa.png'));
  fs.writeFileSync(out('.srt'),plan.falas.map(([a,b,s],i)=>[i+1,time(Math.round(a*FPS))+' --> '+time(Math.round(b*FPS)),s.replace('|','\n')].join('\n')).join('\n\n')+'\n');
  fs.writeFileSync(out('-post.txt'),plan.post+'\n');
  fs.writeFileSync(out('-qa.json'),json({...result,estado:'prévia',pendencias:plan.pendencias,versao:key,blocos:keys.length,novos:created,reutilizado:reuse}));
  console.log(out('.mp4'),{...result,novos:created,reutilizado:reuse},'Prévia para revisão.');
}
async function cinemaLocked(p,hd){
  fs.mkdirSync(p.out,{recursive:true});
  const lock=path.join(p.out,'.cinema.lock');
  const fd=fs.openSync(lock,'wx');
  try{
    fs.writeFileSync(fd,String(process.pid));
    return await cinema(p,hd);
  }finally{ fs.closeSync(fd);fs.unlinkSync(lock); }
}
module.exports={cinema:cinemaLocked,checkPlan,amplitudes,audioMix,streamLevels,pcm};
