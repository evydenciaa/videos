'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {spawn,execFileSync}=require('node:child_process');
const {pipeline}=require('node:stream/promises');
const {once}=require('node:events');
const {assert,digest,json,FPS,time}=require('../story');
const {verify,probe}=require('../render');
const {titulos}=require('./titulos');
const {cortes,montar}=require('./montagem');
const fields=['nome','post'];
const inputs=['stage.hpp','elenco.hpp','curta.cpp'].map(k=>path.join(__dirname,k));
const run=(cmd,args,opts={})=>execFileSync(cmd,args,{windowsHide:true,...opts});
const ff=(...args)=>run('ffmpeg',['-v','error','-y','-nostdin',...args]);
const version=files=>digest(files.map(f=>digest(fs.readFileSync(f))).join(':'));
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
  assert(last>=1 && last<=120 && p.falas[0][0]<=.5,'Comece já no primeiro segundo e limite a 120 s');
  assert(p.falas.filter(f=>f[0]<4).some(f=>/[?!]/.test(f[2])),'Inclua pergunta ou impacto na abertura');
  assert(p.falas.slice(-2).some(f=>f[2].includes('?')),'Feche com uma pergunta ao público');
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
function amplitudes(floats,n){
  const gain=[];
  for(let i=0;i<n;i++){
    const j=Math.floor(i*16000/FPS),l=Math.max(0,j-200),r=Math.min(j+700,floats.length);
    let sum=0;
    for(let a=l;a<r;a++)sum+=floats[a]**2;
    const rms=Math.sqrt(sum/Math.max(1,r-l));
    gain.push(Math.min(1,Math.max(0,(rms-.008)/.105))**.64);
  }
  assert(gain.some(v=>v>.07),'Voz em silêncio ou muito baixa');
  return gain;
}
function pcm(file,frames){
  const data=run('ffmpeg',['-v','error','-nostdin','-i',file,'-ac','1','-ar','16000','-f','f32le','pipe:1'],{maxBuffer:16*1024*1024});
  return amplitudes(new Float32Array(data.buffer,data.byteOffset,data.length/4),frames);
}
async function buildScene(dir,w,n,levels){
  const exe=path.join(dir,process.platform==='win32'?'curta.exe':'curta');
  const file=path.join(dir,'base-'+w+'.mp4'),env=path.join(dir,'amplitude.txt');
  fs.writeFileSync(env,levels.map(v=>v.toFixed(5)).join('\n')+'\n');
  const key=version([...inputs,env]);
  if(fs.existsSync(file)&&fs.existsSync(file+'.hash')&&fs.readFileSync(file+'.hash','utf8')===key)return file;
  run('g++',['-std=c++17','-O3','-ffast-math','-fopenmp',inputs[2],'-o',exe],{stdio:'inherit'});
  const render=spawn(exe,[String(w),'0',String(n),env],{env:{...process.env,OMP_NUM_THREADS:'2'},stdio:['ignore','pipe','inherit']});
  const enc=spawn('ffmpeg',['-nostdin','-v','error','-f','rawvideo','-pix_fmt','rgb24','-framerate','30','-s',w+'x'+w*16/9,
    '-i','pipe:0','-an','-c:v','libx264','-threads','4','-preset','veryfast','-crf','13','-pix_fmt','yuv420p','-y',file+'.tmp.mp4'],{stdio:['pipe','ignore','inherit']});
  const [[a],[b]]=await Promise.all([once(render,'close'),once(enc,'close'),pipeline(render.stdout,enc.stdin)]);
  assert(!a&&!b && +probe(file+'.tmp.mp4','video').nb_frames===n,'Erro ao criar a cena 3D');
  fs.renameSync(file+'.tmp.mp4',file);fs.writeFileSync(file+'.hash',key);
  return file;
}
function audioMix(wav,music,fx,plan,secs){
  const args=['-i',wav],filters=['[2:a]aresample=48000,highpass=f=75,acompressor=threshold=0.075:ratio=2.6:attack=7:release=95,volume=4.1[v]'];
  let tracks='[v]',n=1;
  if(music){
    args.push('-i',music);n++;tracks+='[m]';
    filters.push('[3:a]aresample=48000,atrim=duration='+secs+',volume=0.44,afade=t=out:st='+(secs-.43)+':d=0.42[m]');
  }
  if(plan.sons.length){
    const dur=probe(fx,'audio').duration;
    args.push('-i',fx);
    plan.sons.forEach(([a,b,pos,gain],i)=>{
      assert(b<=dur+.01,'Efeito de áudio fora da faixa');
      filters.push('['+(music?4:3)+':a]atrim=start='+a+':end='+b+',asetpts=PTS-STARTPTS,aresample=48000,volume='+gain+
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
  const level=pcm(wav,n);
  const scene=plan.palco==='externo'?asset('filme.mp4'):
    plan.palco==='clipes'?montar(p,plan,n,w):await buildScene(p.out,w,n,level);
  const video=probe(scene,'video');
  assert(Math.abs(video.width/video.height-9/16)<.015 && video.duration+1/FPS>=secs,'Revise duração e proporção 9:16 do filme');
  const name=hd?'cinema-hd':'cinema-previa',out=s=>path.join(p.out,name+s);
  const vfilter='[1:v]setpts=PTS-STARTPTS,fps=30,scale='+w+':'+h+':force_original_aspect_ratio=increase,crop='+w+':'+h+',setsar=1[bg];[bg][0:v]overlay=shortest=1[vid]';
  const encoder=spawn('ffmpeg',['-nostdin','-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-framerate','30','-s',w+'x'+h,'-i','pipe:0',
    '-i',scene,...mix.args,'-filter_complex',[vfilter,...mix.filters].join(';'),'-map','[vid]','-map','[a]','-t',String(secs),
    '-c:v','libx264','-preset','veryfast','-crf','16','-threads','4','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-ar','48000','-ac','2','-movflags','+faststart',out('.tmp.mp4')],{stdio:['pipe','ignore','inherit']});
  const closed=once(encoder,'close');
  encoder.stdin.on('error',()=>{});
  try {
    for(let i=0;i<n;i++){
      const pixels=draw(i/FPS).data();
      await new Promise((ok,fail)=>encoder.stdin.write(pixels,e=>e?fail(e):ok()));
    }
  } finally {encoder.stdin.end();}
  assert((await closed)[0]===0,'Falha na pós-produção');
  const result=verify(out('.tmp.mp4'),n,w);
  fs.renameSync(out('.tmp.mp4'),out('.mp4'));
  ff('-ss','0.44','-i',out('.mp4'),'-frames:v','1',out('-capa.png'));
  fs.writeFileSync(out('.srt'),plan.falas.map(([a,b,s],i)=>[i+1,time(Math.round(a*FPS))+' --> '+time(Math.round(b*FPS)),s.replace('|','\n')].join('\n')).join('\n\n')+'\n');
  fs.writeFileSync(out('-post.txt'),plan.post+'\n');
  fs.writeFileSync(out('-qa.json'),json({...result,estado:'prévia',pendencias:plan.pendencias,versao:version([cfg,scene,wav,music,plan.sons.length?fx:null].filter(Boolean))}));
  console.log(out('.mp4'),result,'Prévia para revisão.');
}
module.exports={cinema,checkPlan,amplitudes,audioMix};
