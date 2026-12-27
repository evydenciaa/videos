'use strict';
// Uma requisição por invocação. Nenhum SDK, daemon, upload ou retry em segundo plano.
const fs = require('node:fs');
const path = require('node:path');
const {assert,json,digest,prompt} = require('./story');
const {validateClip,probe} = require('./render');
const omniModel = 'gemini-omni-1.2-flash';
function omniBody(story,s,reference) {
  const input=[];
  if(reference) input.push({type:'image',mime_type:'image/png',data:reference.toString('base64')});
  input.push({type:'text',text:prompt(story,s)});
  return {model:omniModel,input,response_format:{
    type:'video',aspect_ratio:'9:16',resolution:'720p',duration:Math.max(3,Math.ceil(s.seg))+'s'
  }};
}
function getVideo(r) {
  const data=r.steps?.filter(step=>step.type==='model_output').flatMap(step=>step.content||[])
    .find(part=>part.type==='video' && part.mime_type==='video/mp4')?.data;
  assert(r.status==='completed' && data,'Sem MP4 concluído. Consulte a operação no provedor antes de repetir.');
  return Buffer.from(data,'base64');
}
function voiceBody(data) {
  return {text:data.shots.map(s=>s.fala).join(' '),model_id:'eleven_multilingual_v2',language_code:'pt'};
}
async function request(url,headers,body){
  const response=await fetch(url,{method:'POST',headers:{'content-type':'application/json',...headers},
    body:JSON.stringify(body),signal:AbortSignal.timeout(600000),redirect:'error'});
  assert(response.ok,'Provedor retornou HTTP '+response.status+'. Confira o painel antes de repetir.');
  return response.json();
}
async function generate(p,data,mode,id,flags,send=request) {
  assert(p.slug!=='exemplo','Para gerar, use um projeto privado.');
  const voice=mode==='voz';
  const s=data.shots.find(x=>x.id===id);
  assert(voice || (mode==='omni' && s),'Informe um ID de cena existente');
  assert(!voice || !flags.includes('--referencia'),'Referência visual só vale para omni.');
  const ref=flags.includes('--referencia')?fs.readFileSync(path.join(p.media,'referencia.png')):null;
  const body=voice?voiceBody(data):omniBody(data.story,s,ref);
  const name=voice?'voz.mp3':s.id+'.mp4';
  const dest=path.join(p.media,name);
  const info={arquivo:name,modelo:body.model_id||body.model,caracteres:voice?body.text.length:undefined,
    duracao:body.response_format?.duration,referencia:Boolean(ref),chamadas:1};
  if(!flags.includes('--enviar')) {
    console.log('Simulação local. Nenhuma chamada.',info,voice?body.text:body.input.at(-1).text);
    return info;
  }
  const {GEMINI_API_KEY, ELEVENLABS_API_KEY, ELEVENLABS_VOICE_ID}=process.env;
  assert(!fs.existsSync(dest) && !(voice && fs.existsSync(path.join(p.media,'voz.wav'))),'Mídia já existente. Arquive antes de gerar outra.');
  if(voice) assert(ELEVENLABS_API_KEY && /^[a-zA-Z0-9_-]+$/.test(ELEVENLABS_VOICE_ID||''),'Configure ELEVENLABS_API_KEY e ELEVENLABS_VOICE_ID.');
  else assert(GEMINI_API_KEY,'Configure GEMINI_API_KEY.');
  const receipt=dest+'.pedido.json';
  const record={...info,status:'aguardando',hora:new Date().toISOString(),roteiro:data.hash,entrada:digest(json(body))};
  assert(!fs.existsSync(receipt),'Há um pedido registrado. Consulte o provedor antes de arquivar ou repetir.');
  fs.writeFileSync(receipt,json(record),{flag:'wx'});
  const result=voice
    ?await send('https://api.elevenlabs.io/v1/text-to-speech/'+ELEVENLABS_VOICE_ID+'/with-timestamps',
      {'xi-api-key':ELEVENLABS_API_KEY},body)
    :await send('https://generativelanguage.googleapis.com/v1beta/interactions',
      {'x-goog-api-key':GEMINI_API_KEY},body);
  const bytes=voice?Buffer.from(result.audio_base64,'base64'):getVideo(result);
  const tmp=dest+'.recebido';
  fs.writeFileSync(tmp,bytes,{flag:'wx'});
  if(voice) {
    const meta=probe(tmp,'audio');
    fs.writeFileSync(path.join(p.media,'voz-tempos.json'),json({texto:body.text,segundos:meta.duration,alignment:result.alignment}));
    if (meta.duration>data.seconds) console.warn('Locução longa. Ajuste os tempos com voz-tempos.json.');
  }else validateClip(tmp,s);
  fs.renameSync(tmp,dest);
  fs.writeFileSync(receipt,json({...record,status:'recebido',id:result.id,sha256:digest(bytes)}));
  console.log('Arquivo validado:',name);
}
module.exports={generate,omniBody,getVideo,voiceBody};
