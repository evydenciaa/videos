// Cinegrafia 3D em 30 quadros por segundo. Veja o LEIA-ME.
const {createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const fs=require('node:fs'),path=require('node:path');
process.chdir(__dirname);
const destino=process.argv.includes('--parcial')?'out/Dino_de_Tijucas_3D.parcial.mp4':'out/Dino_de_Tijucas_3D.mp4';

for(const f of ['barlow-condensed/BarlowCondensed_700Bold','dm-sans/DMSans_700Bold','caveat/Caveat_700Bold']){
 let file='fontes-tipograficas/'+f+'.ttf';if(fs.existsSync(file))GlobalFonts.registerFromPath(file);
}
const w=1080,h=1920, cv=createCanvas(w,h), g=cv.getContext('2d');
const ff='Barlow Condensed', alt='DM Sans', hand='Caveat';
const ink='#09282a', cream='#fff9e9', gold='#ffda6c', red='#fa7046';
const clamp=a=>Math.min(1,Math.max(a,0)),smo=a=>(1-(1-clamp(a))**3),pop=a=>1+2.6*(clamp(a)-1)**3+1.6*(clamp(a)-1)**2;
const block=(x,y,d,s,fn)=>{g.save();g.translate(x,y);g.rotate(d);g.scale(s,s);fn();g.restore()};
function box(x,y,W,H,r,c){g.fillStyle=c;g.beginPath();g.roundRect(x,y,W,H,r);g.fill()}
function line(points,width,co){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.lineWidth=width;g.strokeStyle=co;g.lineCap='round';g.lineJoin='round';g.stroke()}
function label(t,y,s,col,m=443,font=ff,stroke=false){
 g.font='bold '+s+'px "'+font+'"';s*=Math.min(1,m/g.measureText(t).width);g.font='bold '+s+'px "'+font+'"';
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 if(stroke){g.lineWidth=6;g.strokeStyle=ink;g.strokeText(t,0,y+1)}
 g.fillStyle=col;g.fillText(t,0,y);
}
function corners(x,y,W,H,s,col=cream){
 for(const i of [1,-1])for(const j of [1,-1]){
 const a=x+W/2*i,b=y+H/2*j;
 line([[a-26*s*i,b],[a,b],[a,b-26*s*j]],3,col)}
}
function burst(x,y,r,p){
 for(let i=0;i<7;i++){let a=-Math.PI+.46*i;
 let l=r*(1-.5*Math.cos(3*i))*(1-p);let R=r*(.3+1.2*p);
 line([[x+Math.cos(a)*R,y+Math.sin(a)*R],[x+Math.cos(a)*(R+l),y+Math.sin(a)*(R+l)]],4.5,i%2?cream:gold)}
}
const {execFileSync}=require('node:child_process');
// Trabalhe com os tempos já revisados no SRT e preserve o arquivo em disco.
const cues=fs.readFileSync('Dino_de_Tijucas.srt','utf8').trim().split(/\r?\n\s*\r?\n/).map(chunk=>{
 const [,times,...words]=chunk.split(/\r?\n/);
 const frames=times.split(' --> ').map(s=>{
  const [h,m,ss]=s.replace(',','.').split(':').map(Number);
  return Math.round((3600*h+60*m+ss)*30);
 });
 return [...frames,words.join('|').toLocaleUpperCase('pt-BR')];
});
const rnd=k=>Math.abs(Math.sin(k*500.31)*34181.82)%1;
function oval(x,y,r,c){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()}
function fade(t,a,b){return Math.min(smo((t-a+.024)/.17),smo((b-t)/.12))}
function gradient(y0,y1,stops){
 const gr=g.createLinearGradient(0,y0,0,y1);
 for(const [k,col] of stops)gr.addColorStop(k,col);
 g.fillStyle=gr;g.fillRect(0,Math.min(y0,y1),540,Math.abs(y1-y0));
}
// Mesma assinatura gráfica para datas, lugares, nomes e fontes.
function title(t,a,b,main,over='',opts={}){
 if(t<a||t>=b)return;
 const u=fade(t,a,b),y=opts.y||142;
 g.save();g.globalAlpha=u;
 gradient(0,y+122,[[0,'#031d29bc'],[.53,'#051d29a6'],[1,'#041b2800']]);
 block(262,y+(1-u)*9,0,1,()=>{
  if(over)label(over,-31,14.5,gold,390,alt);
  label(main,0,opts.size||31,cream,411,ff,true);
  const l=29*smo((t-a)/.29);
  if(l>0)line([[-l,24],[l,24]],2.5,gold);
 });
 g.restore();
}
function year(t,a,b,text){
 if(t<a||t>=b)return;
 const f=fade(t,a,b);
 g.save();g.globalAlpha=f;
 block(91-15*(1-f),125,0,1,()=>{
  box(-43,-21,86,42,6,'#06262ceb');
  box(-43,-19,3,38,1.5,gold);
  label(text,0,26,cream,72);
 });g.restore();
}
function motionStroke(pts,t,a,b,wid,co){
 let f=clamp((t-a)/(b-a))*(pts.length-1);
 if(f<=0)return;
 let p=pts.slice(0,Math.floor(f)+1);if(f<pts.length-1){let a=p.at(-1),b=pts[p.length];p.push([a[0]+(b[0]-a[0])*(f%1),a[1]+(b[1]-a[1])*(f%1)])}
 line(p,wid,co)
}
let child,older;
function matte(img,x,y,r,W,H,m=10){
 block(x,y,r,1,()=>{
 g.shadowBlur=28;g.shadowOffsetY=9;g.shadowColor='#0d183880';box(-W/2-m,-H/2-m,W+2*m,H+2*m,2,cream);g.shadowColor='transparent';g.shadowBlur=0;g.shadowOffsetY=0;
 g.drawImage(img,-W/2,-H/2,W,H);
 });
}
function fx(t){
 if(t>=36.9&&t<41.16){
  for(let j=0;j<132;j++){
    let x=(rnd(j+23)*1080+1300-t*91)%580;if(x<0)x+=580;let y=((rnd(j+561)+t*(.9+rnd(j+42)*.96))%1)*990-22;
    line([[x,y],[x-2-.6*rnd(j),y+13*rnd(j+82)+9]],.48+.79*rnd(j+52),'#eafcfe50');
  }
 }
 if(t>=42.66&&t<44.14){
  for(let j=0;j<26;j++){
   let x=rnd(j+12)*520,y=(rnd(j+11)*1060+t*56)%993;
   let k=Math.abs(Math.sin(t*4+j))*4;line([[x-k,y],[x+k,y]],.8,'#ffee9eb3');line([[x,y-1.4*k],[x,y+1.4*k]],.9,'#fff8c0d1');
  }
 }
 if(t>=47.4&&t<51.72||t>=54.82){
  let fade=smo((t-(t<52?47.4:54.82))/.5);
  g.save();g.globalAlpha=fade;
  let x=486+48*Math.cos(t*1.8),y=168+6*Math.sin(t*1.7);
  let gl=g.createRadialGradient(x,y,0,x,y,212);gl.addColorStop(0,'#fff1ac58');gl.addColorStop(1,'#ffb13600');g.fillStyle=gl;g.fillRect(x-214,y-214,428,428);
  for(let j=0;j<14;j++){let xx=(rnd(j+81)*570+19*t)%559,yy=902-(t*27+rnd(j+83)*906)%902;oval(xx,yy,1.13+1.72*rnd(j),'#ffe681bb')}
  g.restore();
 }
 // O visor e a foto reaparecem no reencontro e fecham a história.
 if(t<1.16){
  const k=smo(t/.3);
  corners(269,341,480-30*k,481-26*k,.96);
  if(t<.42)burst(120,246,45,smo(t/.43));
 }
 if(t>=1.2&&t<2.42){
  let k=smo((t-1.2)/1.23);
  corners(168+197*k,415+163*k,186-21*k,301-34*k,.87,gold);
 }
 if(t>=2.58&&t<4.1){
  const pts=[[132,549],[132,582],[145,617],[171,642],[216,651],[196,630],[216,651],[190,665]];
  motionStroke(pts,t,2.58,2.93,8,ink);
  motionStroke(pts,t,2.58,2.93,4,gold);
 }
 if(t>=5.28&&t<6.45){
  const a=pop((t-5.28)*4.73),exit=smo((t-6.25)/.2);
  block(268+480*exit,445+(1-a)*470,-.076+.346*exit,.76+.24*a,()=>{
   box(-148,-157,296,314,4,cream);
   g.drawImage(child,61,384,478,438,-138,-147,276,253);
   g.setLineDash([9,6]);line([[-134,-135],[134,-135]],3,red);g.setLineDash([]);
   label('Cadê a cabeça?',130,29,ink,253,hand);
  });
  if(t<5.91)burst(334,326,65,clamp((t-5.28)/.62));
 }

 if(t>=6.45&&t<8.82){
  g.save();g.globalAlpha=fade(t,6.45,8.82);
  block(255,797,0,1,()=>label('PRAÇA HENRIQUE JOSÉ TERNES',0,16,cream,340,alt,true));g.restore();
 }
 title(t,9.2,11.67,'A VIAGEM','TIJUCAS  •  1986',{y:128});
 if(t>=9.38&&t<11.66){
  const pts=Array.from({length:26},(_,j)=>[126+11*j,207+21*Math.sin(.21*j)-13*j/25]);
  motionStroke(pts,t,9.51,11.08,6,'#18332e99');motionStroke(pts,t,9.51,11.08,3,cream);
  oval(126,207,6,red);oval(126,207,2.7,cream);
  if(t>11.04){const [x,y]=pts.at(-1),r=pop((t-11.04)/.21);oval(x,y,10*r,red);oval(x,y,4*r,cream)}
 }
 title(t,11.67,13.66,'SANTA CATARINA','RECONSTITUIÇÃO');
 // A aparição do passageiro pertence ao plano 3D, sem retrato duplicado.
 title(t,14.33,15.85,'NILTON JOSÉ FAGUNDES','PREFEITO DE TIJUCAS',{size:35,y:149});
 if(t>=15.02&&t<15.85){
  const k=pop((t-15.02)/.19);
  g.save();g.globalAlpha=fade(t,15.02,15.85);
  block(262,204,-.06,.9+.1*k,()=>label('“Gordo”',0,36,gold,158,hand,true));
  g.restore();
 }
 title(t,15.87,17.42,'LUIZ CARLOS VAILATI');
 if(t>=17.47&&t<18.91){
  const k=pop((t-17.47)/.2);
  block(398,205+6*Math.sin(5*t),.14,k,()=>label('?',0,79,gold,68,ff,true));
 }
 title(t,19.07,21.52,'RECONSTITUIÇÃO','',{size:21,y:116});
 // O retrato de arquivo identifica o autor do relato, antes de Murilo.
 if(t>=21.6666&&t<23){
  const u=fade(t,21.6666,23),k=smo((t-21.6666)/.23);
  g.save();g.globalAlpha=u;
  block(256,223-(1-k)*37,-.044+(1-k)*.07,.965+.035*k,()=>{
   matte(older,0,0,0,332,186.75,8);
   box(-174,96,348,36,2,cream);
   label('Nilton Fagundes e o Dino',112,25,ink,309,hand);
  });
  g.restore();
 }
 if(t>=24.82&&t<25.32)burst(256,400,48,smo((t-24.82)/.50));
 title(t,26.85,28.50,'CARLOS','ESCULTOR',{size:28,y:128});
 title(t,28.55,30.28,'FERRO + CIMENTO','',{size:25,y:117});
 if(t>=32.43&&t<34.92){
  for(let j of [-1,1]){
   const k=pop((t-32.43-(j+1)*.072)*4);
   block(259+j*173,206+13*Math.sin(4.6*t+j),j*.2,k,()=>label('?',0,j<0?61:80,cream,72,ff,true));
  }
 }
 title(t,36.91,39.69,'ENCHENTE DE 2008','RECONSTITUIÇÃO',{size:27,y:123});
 year(t,41.16,42.66,'2010');year(t,42.66,44.13,'2019');year(t,44.13,45.67,'2020');
 title(t,47.47,51.66,'HISTÓRICO E CULTURAL','LEI MUNICIPAL Nº 2.913/2022',{size:27,y:129});
 if(t>=51.71&&t<54.77){
  const k=smo((t-51.7)/.26);
  corners(356,602,206+17*k,286+27*k,.84*k,t<53.1?cream:gold);
 }
 if(t>=56&&t<59.74){
  const a=smo((t-56)/.28),e=smo((t-59.54)/.2);
  g.save();g.globalAlpha=a*(1-e);
  block(257,565+43*(1-a),-.025+.035*(1-a),.97+.03*a,()=>{
   g.shadowBlur=17;g.shadowOffsetY=7;g.shadowColor='#00161985';
   box(-185,-45,370,90,3,cream);g.shadowColor='transparent';g.shadowBlur=0;g.shadowOffsetY=0;
   label('C R I A Ç Ã O',-24,12.5,ink,209,alt);
   g.save();g.beginPath();g.rect(-180,-13,360*smo((t-56.11)/.79),55);g.clip();
   label('Anderson Marques Vieira',6,36,ink,337,hand);g.restore();
   motionStroke([[-130,31],[-44,28],[53,30],[134,27]],t,56.44,57.13,2.6,red);
  });
  g.restore();
 }
 // Só o obturador motiva o clarão. A legenda permanece legível.
 for(let at of [3.85,5.32,53.10,59.68]){
  if(t>=at&&t<at+.12){
   g.fillStyle='rgba(255,248,224,'+.41*(1-(t-at)/.12)+')';g.fillRect(0,0,540,960);
  }
 }
 caption(Math.round(t*30));
}
// Largura e destaque medidos uma só vez para cada frase.
const accents=['TIJUCAS!','FOTO','RABINHO?','CARA?','CORTARAM!','DINO!','AQUI?','1986,','DA IMPERATRIZ,','NILTON,','GORDO,','VAILATI','DINOSSAURO','ESTÁTUA!','AQUI TAMBÉM!','NILTON,','PONTA,','CHEQUE!','CARLOS','ESTRUTURA','','TRÊS DIAS!','','NÃO TINHA','TIJUCAS.','2008,','SUBIU.','DE PÉ.','REI MOMO,','NATAL','MÁSCARA!','NÉ?','2022,','PATRIMÔNIO','TIJUCAS!','TU','CRESCEU.','AQUI.','CONTA…','ESSA FOTO?'];
const layouts=cues.map(([start,end,txt],i)=>{
 const lines=(i===2?txt.replace('|',' '):txt).split('|');
 const pair=lines.length>1;
 const rows=lines.map((line,j)=>{
  const cut=accents[i]?line.indexOf(accents[i]):-1;
  const primary=cut!==-1;
  const target=i===4?359:i===2?382:414;
  g.font='bold 60px "'+ff+'"';
  const size=Math.min(target*60/g.measureText(line).width,pair?(primary?58:48):i===4?67:61);
  const font='bold '+size+'px "'+ff+'"';
  g.font=font;
  const width=g.measureText(line).width;
  const accent=primary?g.measureText(line.slice(0,cut)).width:width;
  return {line,font,width,accent,dy:pair?(j?24:-27):0};
 });
 return {start,end,rows};
});
function caption(frame){
 const i=layouts.findIndex(c=>frame>=c.start&&frame<c.end);
 if(i<0)return;
 const {start,rows}=layouts[i],age=(frame-start)/30;
 const between=frame>=73&&frame<126;
 const car=frame>=276&&frame<518;
 const y=between?384:car?735:frame>=1551&&frame<1646?720:frame>=1680?699:688;
 if(!between)gradient(467,960,[[0,'#04141d00'],[.43,'#0317214a'],[.74,'#03172167'],[1,'#03172189']]);
 const dramatic=[0,4,13,17,21,39].includes(i),f=dramatic?pop(age/.214):smo(age/.154);
 block(256,y+10*(1-f),i===4?-.045:0,1-(1-f)*(dramatic?.14:.05),()=>{
  for(const [j,row] of rows.entries()){
   const {line,font,width,accent,dy}=row;
   const rise=1-smo((age-j*.034)/.18);
   block(0,dy+4*rise,0,1-.02*rise,()=>{
    if(i===4)box(-width/2-16,-34,width+32,72,6,'#c84226');
    g.font=font;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
    g.lineWidth=i===4?0.5:6;
    g.strokeStyle=i===4?'#c84226':ink;
    g.strokeText(line,0,1.8);g.strokeText(line,0,0);
    g.fillStyle=cream;g.fillText(line,0,0);
    if(accent<width&&i!==4){
     g.save();g.beginPath();g.rect(-width/2+accent-2,-50, width-accent+7,100);g.clip();
     g.fillStyle=i>=25&&i<=27?'#b9edff':gold;
     g.fillText(line,0,0);g.restore();
    }
   });
  }
  if([0,13,21,39].includes(i)){
   const a=rows.at(-1),bar=a.dy+34;
   const l=(a.width-a.accent)/2,c=a.accent/2;
   motionStroke([[c-l,bar],[c-.3*l,bar-3],[c+.6*l,bar-2],[c+l,bar]],age,.061,.283,3.7,red);
  }
 });
}
function draw(t){g.resetTransform();g.clearRect(0,0,w,h);g.scale(2,2);fx(t);return cv}
const ffmpeg=process.env.FFMPEG||'ffmpeg';
async function prepare(){
 const source='out/limpo.mp4';
 const photo=execFileSync(ffmpeg,['-v','error','-ss','3.913333','-i',source,'-frames:v','1','-vf','scale=540:960','-f','image2pipe','-vcodec','png','pipe:1'],{windowsHide:true,maxBuffer:4*1024*1024});
 [child,older]=await Promise.all([loadImage(photo),loadImage('../fontes/nilton-dino.webp')]);
 return source;
}
async function main(){
 const source=await prepare();
 fs.mkdirSync('out',{recursive:true});
 if(process.argv.includes('teste')){
  for(const k of process.argv.slice(3).filter(k=>Number.isFinite(+k)))fs.writeFileSync('out/layer'+k+'.png',draw(+k).toBuffer('image/png'));return;
 }
 const proc=spawn(ffmpeg,['-loglevel','error','-y','-filter_complex_threads','3','-threads','2','-i',source,'-f','rawvideo','-pixel_format','rgba','-video_size','1080x1920','-framerate','30','-i','pipe:0','-i','som/mix.wav','-filter_complex','[0:v][1:v]overlay=shortest=1:format=yuv420:alpha=premultiplied[out]','-map','[out]','-map','2:a:0','-af','volume=1dB','-c:v','libx264','-threads','5','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-crf','16','-preset','veryfast','-c:a','aac','-b:a','224k','-movflags','+faststart',destino],{stdio:['pipe','inherit','inherit'],windowsHide:true});
 const done=once(proc,'close');
 try{
  for(let i=0;i<1794;i++){
   if(!proc.stdin.write(draw(i/30).data()))await once(proc.stdin,'drain');
   if(i%300===0)console.log(i);
  }
 }finally{proc.stdin.end()}
 const [code]=await done;
 if(code!==0)throw new Error('A montagem terminou com código '+code);
}
if(require.main===module)main().catch(err=>{console.error(err);process.exitCode=1});
