'use strict';
// Exercita o caminho completo com vídeo e áudio sintéticos de ensaio e sem rede.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {project,read,validate,json}=require('../lib/story');
const {render,validateClip}=require('../lib/render');
async function test(){
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'reel-'));
  try {
    const p={dir:tmp,out:path.join(tmp,'build'),media:path.join(tmp,'media')};
    fs.mkdirSync(p.media);
    const story=read(project('exemplo')).story;
    story.cenas=[story.cenas[0],story.cenas[1],story.cenas.at(-1)].map(s=>({...s,seg:2}));
    const d=validate(story,true);
    const make=(src,file)=>execFileSync('ffmpeg',['-v','error','-f','lavfi','-i',src,path.join(p.media,file)]);
    make('testsrc2=s=360x640:r=24:d=2.2','pedido.mp4');
    make('anullsrc=r=48000:cl=mono:d=5.9','voz.wav');
    make('anullsrc=r=48000:cl=stereo:d=6','trilha.wav');
    assert.throws(()=>validateClip(path.join(p.media,'pedido.mp4'),{seg:3,id:'pedido'}),/curto/);
    const preview=await render(p,d);
    assert.equal(preview.vetoriais.length,2);
    assert.equal(preview.audios.length,2);
    const review=path.join(p.out,'revisao.json');
    const approve=(accept=false)=>fs.writeFileSync(review,json({versao:preview.versao,aprovado:true,aceitarVetor:accept}));
    await assert.rejects(render(p,d,true),/aprovada/);
    approve();
    await assert.rejects(render(p,d,true),/vetoriais/);
    approve(true);
    await assert.rejects(render(p,validate({...story,post:'Mudou'}),true),/desatualizada/);
    const master=await render(p,d,true);
    assert.equal(master.largura,1080);assert.equal(master.quadros,180);
    const {cinema}=require('../lib/cinema');
    const base=require('../exemplo/cinema.json');
    const config={...base,palco:'clipes',falas:[[0,1,'Oi?'],[1,3,'Tudo bem?']],
      efeitos:[[0,1,'local','AQUI']],cortes:[{id:'pedido',de:.1,ate:1.43},{id:'pedido',ate:3}]};
    fs.writeFileSync(path.join(tmp,'cinema.json'),json(config));
    fs.unlinkSync(path.join(p.media,'voz.wav'));
    make('sine=frequency=600:sample_rate=48000:duration=3','voz.mp3');
    await cinema(p);
    const qa=JSON.parse(fs.readFileSync(path.join(p.out,'cinema-previa-qa.json')));
    assert.equal(qa.quadros,90);
    assert.equal(qa.estado,'prévia');
    console.log('OK — render híbrido, aprovação e decodificação completa.');
  }finally { fs.rmSync(tmp,{recursive:true,force:true}) }
}
test().catch(e=>{console.error(e);process.exitCode=1});
