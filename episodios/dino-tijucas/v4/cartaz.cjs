// Cartaz vertical com quadro do filme em resolução nativa.
const fs=require('node:fs'),{execFileSync}=require('node:child_process');
const {createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas')
process.chdir(__dirname)
for(const f of ['barlow-condensed/BarlowCondensed_700Bold','dm-sans/DMSans_700Bold','caveat/Caveat_700Bold']){
 GlobalFonts.registerFromPath('../filme3d/fontes-tipograficas/'+f+'.ttf')
}
async function cartaz(){
 const still=execFileSync('ffmpeg',['-v','error','-ss','0.59','-i','out/planos/p02.mp4','-frames:v','1','-f','image2pipe','-vcodec','png','-'],{maxBuffer:16000000})
 const c=createCanvas(1080,1920),g=c.getContext('2d')
 g.drawImage(await loadImage(still),0,0)
 g.scale(3,3);g.textBaseline='middle';g.textAlign='center';g.lineJoin='round'
 const gradient=g.createLinearGradient(0,396,0,640)
 gradient.addColorStop(0,'#00293200');gradient.addColorStop(.53,'#012b34d5');gradient.addColorStop(.93,'#011c28f8')
 g.fillStyle=gradient;g.fillRect(0,396,360,244)
 g.save();g.translate(188,272);g.rotate(-.092)
 g.fillStyle='#05253155';g.fillRect(-75,-15,150,37)
 g.fillStyle='#fff4d7';g.fillRect(-75,-18,150,36)
 g.font='bold 19px "Caveat"';g.fillStyle='#0a3037';g.fillText('Tu tem essa foto?',0,-2,138)
 g.fillStyle='#ff7547';g.fillRect(-26,10,91,1.6);g.restore()
 g.translate(179,497);g.rotate(-.047)
 function word(s,size,width,y,color){
  g.font='bold '+size+'px "Barlow Condensed"';g.lineWidth=6;g.strokeStyle='#032630';g.strokeText(s,0,y+2,width)
  g.fillStyle='#033743';g.fillText(s,0,y+4,width);g.fillStyle=color;g.fillText(s,0,y,width)
 }
 word('O DINO',74,274,-24,'#fff4d7')
 word('DE TIJUCAS',51,275,32,'#ffce4c')
 g.strokeStyle='#ff7248';g.lineWidth=3.6;g.lineCap='round';g.beginPath();g.moveTo(-74,61);g.quadraticCurveTo(40,55,101,62);g.stroke()
 fs.mkdirSync('entrega',{recursive:true})
 fs.writeFileSync('entrega/Capa_Dino_de_Tijucas_V4_Reels.png',c.toBuffer('image/png'))
}
cartaz().catch(e=>{console.error(e);process.exitCode=1})
