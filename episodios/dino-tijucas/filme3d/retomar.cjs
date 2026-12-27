// Montagem a partir dos cortes guardados no Git. Não requer o renderizador 3D.
'use strict';
const fs = require('node:fs');
const {execFileSync} = require('node:child_process');
process.chdir(__dirname);
const flags = new Set(process.argv.slice(2));
for (const flag of flags) {
  if (!['--verificar', '--so-juntar', '--planos-locais'].includes(flag)) {
    throw new Error('Opção desconhecida ' + flag);
  }
}
const frames = [36,37,53,34,32,84,75,76,91,130,87,63,63,99,96,51,84,44,45,45,46,51,69,60,42,53,34,114];
const total = frames.reduce((a,b) => a+b, 0);
const opts = {windowsHide:true, stdio:'inherit'};
function verify(file, count, withAudio=false) {
  const info = JSON.parse(execFileSync(process.env.FFPROBE || 'ffprobe', [
    '-v','error','-show_entries','stream=codec_type,codec_name,width,height,nb_frames,r_frame_rate,duration','-of','json',file
  ], {windowsHide:true,encoding:'utf8'}));
  const video = info.streams.find(s => s.codec_type === 'video');
  const audio = info.streams.find(s => s.codec_type === 'audio');
  if (video?.codec_name !== 'h264' || video.width !== 1080 || video.height !== 1920 ||
      +video.nb_frames !== count || !(Math.abs(+video.duration-count/30) < 0.04) ||
      (count !== total && video.r_frame_rate !== '30/1')) {
    throw new Error('Confira a resolução, os quadros e a duração de ' + file);
  }
  if (withAudio ? (audio?.codec_name !== 'aac' || !(Math.abs(+audio.duration-count/30) < 0.05)) : !!audio) {
    throw new Error('Confira o áudio de ' + file);
  }
}
const list = frames.map((count, i) => {
  const name = 'r' + String(i).padStart(2, '0') + '.mp4';
  const local = flags.has('--planos-locais') && fs.existsSync('out/' + name);
  const file = (local ? 'out/' : 'planos/') + name;
  if (local) console.log('Substituição local', file);
  verify(file, count);
  return "file '../" + file + "'\n" + 'duration ' + (count/30).toFixed(9) + '\n';
}).join('');
console.log(frames.length, 'planos verificados,', total, 'quadros.');
if (flags.has('--verificar')) process.exit(0);
fs.mkdirSync('out', {recursive:true});
fs.writeFileSync('out/lista-retomar.txt', list);
execFileSync(process.env.FFMPEG || 'ffmpeg', [
  '-v','error','-y','-f','concat','-safe','0','-i','out/lista-retomar.txt','-c:v','copy',
  '-an','-movflags','+faststart','out/limpo.parcial.mp4'
], opts);
verify('out/limpo.parcial.mp4', total);
fs.renameSync('out/limpo.parcial.mp4','out/limpo.mp4');
console.log('Imagem sem som e sem textos em out/limpo.mp4');
if (flags.has('--so-juntar')) process.exit(0);
execFileSync(process.execPath, ['montar.cjs','--parcial'], opts);
const file = 'out/Dino_de_Tijucas_3D';
verify(file + '.parcial.mp4', total, true);
fs.renameSync(file + '.parcial.mp4', file + '.mp4');
console.log('Filme com áudio e legendas em ' + file + '.mp4');
