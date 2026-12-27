'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {spawn, execFileSync} = require('node:child_process');
const {once}=require('node:events');
const {canvas}=require('./art');
const {FPS, assert, json, plan, digest}=require('./story');
const opts={encoding:'utf8',windowsHide:true};
function ffmpeg(args,cwd) {
  return execFileSync('ffmpeg',['-v','error','-nostdin','-y',...args],{...opts,cwd});
}
function check(){
  const encoders=ffmpeg(['-encoders']);
  assert(/\blibx264\b/.test(encoders) && /\baac\b/.test(encoders),'FFmpeg precisa de libx264 e AAC');
  console.log(execFileSync('ffprobe',['-version'],opts).split('\n')[0]);
  console.log('Node '+process.version+', Canvas '+require('@napi-rs/canvas/package.json').version+', libx264 e AAC OK');
}
function probe(file,type){
  const r=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',file],opts));
  const stream=r.streams.find(s=>s.codec_type===type);
  assert(stream,'Mídia sem faixa de '+type+': '+path.basename(file));
  const duration=Number(stream.duration || r.format.duration);
  assert(Number.isFinite(duration) && duration>0,'Duração desconhecida: '+path.basename(file));
  return {...stream,duration};
}
function validateClip(file,s) {
  const meta=probe(file,'video');
  assert(meta.duration+1/FPS>=s.seg,'Clipe curto: '+s.id);
  assert(Math.abs(meta.width/meta.height-9/16)<.015,'Clipe fora de 9:16: '+s.id);
}
function verify(file,frames,w) {
  const v=probe(file,'video'), a=probe(file,'audio');
  assert(v.codec_name==='h264' && v.pix_fmt==='yuv420p' && v.width===w && v.height===w*16/9,'Formato de saída incorreto');
  assert(v.avg_frame_rate===FPS+'/1' && Number(v.nb_frames)===frames,'Quadros ou FPS divergentes');
  assert(a.codec_name==='aac' && Math.abs(a.duration-frames/FPS)<.09,'Duração ou áudio divergente');
  ffmpeg(['-xerror','-i',file,'-f','null','-']);
  return {largura:w,altura:v.height,fps:FPS,quadros:frames,segundos:v.duration,video:v.codec_name,audio:a.codec_name};
}
async function shot(s, count, w, draw, dest, clip) {
  const h=w*16/9;
  const args=['-v','error','-nostdin','-y','-f','rawvideo','-pixel_format','rgba','-video_size',w+'x'+h,'-framerate',String(FPS),'-i','pipe:0'];
  if(clip) args.push('-i',clip,'-filter_complex',
    '[1:v]setpts=PTS-STARTPTS,fps=30,scale='+w+':'+h+':force_original_aspect_ratio=increase,crop='+w+':'+h+',setsar=1[bg];[bg][0:v]overlay=0:0:shortest=1[out]','-map','[out]');
  args.push('-an','-frames:v',String(s.n),'-c:v','libx264','-threads','4','-pix_fmt','yuv420p','-preset',w===540?'ultrafast':'veryfast','-crf','17',dest);
  const enc=spawn('ffmpeg',args,{stdio:['pipe','ignore','inherit'],windowsHide:true});
  const closed=once(enc,'close');
  enc.stdin.on('error',()=>{});
  try {
    for(let frame=0;frame<s.n;frame++){
      const surface=draw(s, frame/FPS, count, Boolean(clip));
      // Aguardar a cópia antes de reutilizar a memória nativa do canvas.
      await new Promise((resolve,reject)=>enc.stdin.write(surface.data(),e=>e?reject(e):resolve()));
    }
  } finally { enc.stdin.end(); }
  assert((await closed)[0]===0, 'Erro ao compor '+s.id);
  assert(Number(probe(dest,'video').nb_frames)===s.n,'Faltam quadros em '+s.id);
}
function sound(p,spec,sec) {
  const input=[],filters=[],audio=[];
  for (const [i,kind] of ['voz','trilha'].entries()){
    const file=spec[kind], d=String(sec);
    if(file){
      const a=probe(file,'audio');
      if(i===0) assert(a.duration<=sec+.05,'Voz ultrapassa o vídeo. Ajuste os tempos antes de renderizar.');
      if(i===1) assert(a.duration+.1>=sec,'Trilha curta. Entregue uma faixa com o tempo total.');
      input.push('-i',file);
    }else input.push('-f','lavfi','-i','anullsrc=r=48000:cl=stereo:d='+d);
    const gain=i===1?(spec.voz?'0.16':'0.85'):'1';
    filters.push('['+(i+1)+':a]aresample=48000,apad,atrim=duration='+d+',volume='+gain+
      (i===1?',afade=t=out:st='+(sec-.4)+':d=0.4':'')+'[a'+i+']');
    if(file)audio.push(path.basename(file));
  }
  filters.push('[a0][a1]amix=inputs=2:normalize=0,alimiter=limit=0.91:latency=1[a]');
  return {input,filter:filters.join(';'),audio};
}
function media(p, name, extensions) {
  const files=extensions.map(ext=>path.join(p.media,name+'.'+ext)).filter(f=>fs.existsSync(f));
  assert(files.length<=1,'Mantenha apenas uma versão em media/ para '+name);
  return files[0];
}
function assets(p,data){
  const obj={};
  for(const s of data.shots){
    const clip=media(p,s.id,['mp4']);
    if(clip){ validateClip(clip,s); obj[s.id]=clip; }
  }
  const audio={voz:media(p,'voz',['wav','mp3']),trilha:media(p,'trilha',['wav','mp3'])};
  const hashes=Object.values({...obj,...Object.fromEntries(Object.entries(audio).map(([k,v])=>['audio-'+k,v]))})
    .filter(Boolean).map(f=>[path.basename(f),digest(fs.readFileSync(f))]);
  return {clips:obj,audio,key:digest(json([data.hash,hashes]))};
}
async function render(p,data,final=false,hd=false) {
  const {shots,frames,seconds}=data, w=(final||hd)?1080:540;
  const warnings=plan(p,data);
  const {clips,audio,key}=assets(p,data);
  const mix=sound(p,audio,seconds);
  const missing=shots.filter(s=>!clips[s.id]).map(s=>s.id);
  if(final){
    const review=JSON.parse(fs.readFileSync(path.join(p.out,'revisao.json'),'utf8'));
    assert(review.versao===key,'Prévia desatualizada. Refaça a prévia e revise.');
    assert(review.aprovado===true,'Prévia ainda não aprovada');
    assert(!missing.length || review.aceitarVetor===true,'Cenas vetoriais sem aprovação: '+missing.join(', '));
    assert(audio.voz || review.semVoz===true,'Falta locução ou aprovação explícita para vídeo sem voz');
  }
  const draw=canvas(w);
  for (const s of shots) draw(s,.8,shots.length,!!clips[s.id]);
  const tmp=fs.mkdtempSync(path.join(p.out,'render-'));
  try {
    for (const s of shots) await shot(s,shots.length,w,draw,path.join(tmp,s.i+'.mp4'),clips[s.id]);
    fs.writeFileSync(path.join(tmp,'lista.txt'),shots.map(s=>"file '"+s.i+".mp4'").join('\n')+'\n');
    ffmpeg(['-f','concat','-safe','1','-i','lista.txt',...mix.input,'-filter_complex',mix.filter,
      '-map','0:v:0','-map','[a]','-t',String(seconds),'-c:v','copy','-c:a','aac','-ar','48000','-ac','2','-b:a','192k','-movflags','+faststart','novo.mp4'],tmp);
    const name=final?'final':'previa', file=path.join(tmp,'novo.mp4');
    const report={...verify(file,frames,w),versao:key,vetoriais:missing,audios:mix.audio,avisos:warnings};
    ffmpeg(['-ss','0.78','-i',file,'-frames:v','1','capa.png'],tmp);
    fs.renameSync(file,path.join(p.out,name+'.mp4'));
    fs.renameSync(path.join(tmp,'capa.png'),path.join(p.out,name+'-capa.png'));
    fs.writeFileSync(path.join(p.out,name+'-qa.json'),json(report));
    if(!final) fs.writeFileSync(path.join(p.out,'revisao.json'),json({versao:key,aprovado:false,aceitarVetor:false,semVoz:false}));
    console.log(path.join(p.out,name+'.mp4'),report);
    return report;
  } finally {fs.rmSync(tmp,{force:true,recursive:true});}
}
module.exports={check, render, probe, verify, validateClip, assets};
