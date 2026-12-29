'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {createHash,randomUUID}=require('node:crypto');
const {execFileSync,spawn}=require('node:child_process');
const {once}=require('node:events');
const {digest,assert,FPS}=require('../story');
const {probe,validateClip}=require('../render');
const {cortes}=require('./montagem');

// Hash com memória limitada mesmo para um mestre de vários GiB.
function hash(file){
  const h=createHash('sha256'),fd=fs.openSync(file,'r'),buf=Buffer.allocUnsafe(1024*1024);
  try {
    for(let n;(n=fs.readSync(fd,buf,0,buf.length,null));)h.update(buf.subarray(0,n));
    return h.digest('hex');
  } finally {fs.closeSync(fd);}
}
function valid(file,key){
  if(!fs.existsSync(file)||!fs.existsSync(file+'.hash'))return false;
  const [source,output]=fs.readFileSync(file+'.hash','utf8').split(' ');
  return source===key && hash(file)===output;
}
function receipt(file,key){
  const tmp=file+'.'+randomUUID();
  fs.writeFileSync(tmp,key+' '+hash(file));
  fs.renameSync(tmp,file+'.hash');
}
function visualKey(plan,source,start,n,w,tools,de){
  const active=([a,b])=>a<(start+n)/FPS&&b>start/FPS;
  // A posição da legenda também define cor e inclinação.
  const falas=plan.falas.flatMap((f,i)=>active(f)?[[i,...f]]:[]);
  return digest(JSON.stringify([tools,source,w,start,n,de,falas,plan.efeitos.filter(active)]));
}
async function compose(draw,clip,w,start,tmp){
  const h=w*16/9;
  const filter='[1:v]setpts=PTS-STARTPTS,fps=30,scale='+w+':'+h+
    ':force_original_aspect_ratio=increase,crop='+w+':'+h+',setsar=1,tpad=stop_mode=clone:stop_duration=0.05[bg];'+
    '[bg][0:v]overlay=shortest=1[vid]';
  const enc=spawn('ffmpeg',['-nostdin','-v','error','-f','rawvideo','-pix_fmt','rgba','-framerate','30',
    '-s',w+'x'+h,'-i','pipe:0','-ss',String(clip.de),'-i',clip.file,'-filter_complex',filter,
    '-map','[vid]','-an','-c:v','libx264','-threads','4','-preset','veryfast','-crf','16',
    '-pix_fmt','yuv420p','-video_track_timescale','90000',tmp],
    {windowsHide:true,stdio:['pipe','ignore','inherit']});
  const closed=once(enc,'close');
  enc.stdin.on('error',()=>{});
  try{
    for(let j=0;j<clip.n;j++){
      const pixels=draw((start+j)/FPS).data();
      await new Promise((ok,fail)=>enc.stdin.write(pixels,e=>e?fail(e):ok()));
    }
  }finally{
    enc.stdin.end();
    assert((await closed)[0]===0,'Falha ao compor a imagem');
  }
  const meta=probe(tmp,'video');
  assert(+meta.nb_frames===clip.n&&meta.width===w&&meta.height===h,'Duração ou resolução incorreta no bloco');
}
function chunks(plan,p,n,scene){
  if(plan.palco==='clipes')return cortes(plan,n).map(c=>({...c,file:path.join(p.media,c.id+'.mp4')}));
  const list=[];
  for(let start=0;start<n;start+=300)list.push({id:'filme',de:start/FPS,n:Math.min(n-start,300),file:scene});
  return list;
}
async function layers(p,plan,scene,n,w,draw){
  const dir=path.join(p.out,'camadas');
  fs.mkdirSync(dir,{recursive:true});
  const tools=[hash(__filename),hash(require.resolve('./titulos')),process.platform,process.arch,
    require('@napi-rs/canvas/package.json').version,
    execFileSync('ffmpeg',['-version'],{encoding:'utf8',windowsHide:true}).split('\n')[0],
    require('./titulos').fontSignature()];
  const sources=new Map(),keys=[];
  let start=0,created=0;
  for(const c of chunks(plan,p,n,scene)){
    if(!sources.has(c.file))sources.set(c.file,hash(c.file));
    const key=visualKey(plan,sources.get(c.file),start,c.n,w,tools,c.de);
    const file=path.join(dir,key+'.mp4');
    if(!valid(file,key)){
      validateClip(c.file,{id:c.id,seg:c.de+c.n/FPS});
      const tmp=path.join(dir,randomUUID()+'.mp4');
      try{
        await compose(draw,c,w,start,tmp);
        fs.renameSync(tmp,file);
        receipt(file,key);
      }finally{fs.rmSync(tmp,{force:true});}
      created++;
    }
    keys.push(key);
    start+=c.n;
  }
  const list=path.join(dir,digest(keys.join(':'))+'.txt');
  fs.writeFileSync(list,keys.map(k=>"file '"+k+".mp4'").join('\n')+'\n');
  return {list,keys,created,tools};
}
module.exports={hash,valid,receipt,visualKey,layers};
