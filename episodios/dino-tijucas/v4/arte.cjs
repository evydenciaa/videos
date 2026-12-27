// Cinegrafia 3D em 30 quadros por segundo. Veja o LEIA-ME.
const {createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const fs=require('node:fs'),path=require('node:path');
process.chdir(__dirname);
const {execFileSync}=require('node:child_process');

for(const f of ['barlow-condensed/BarlowCondensed_700Bold','dm-sans/DMSans_700Bold','caveat/Caveat_700Bold']){
 let file='../filme3d/fontes-tipograficas/'+f+'.ttf';if(fs.existsSync(file))GlobalFonts.registerFromPath(file);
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
const {N,shots,cues}=require('./corte.json');
const rnd=k=>Math.abs(Math.sin(k*500.31)*34181.82)%1;
let child,older;
const PI=Math.PI, bell=(x,a,r)=>Math.exp(-(((x-a)/r)**2)), E=(t,a,b)=>clamp((t-a)/(b-a)), ease=x=>clamp(x)**2*(3-2*clamp(x)),fade=(t,a,b,d=.21)=>smo((t-a)/d)*smo((b-t)/d)
function grad(y,z,A,B){const gr=g.createLinearGradient(0,y,0,z);gr.addColorStop(0,A);gr.addColorStop(1,B);g.fillStyle=gr;g.fillRect(0,Math.min(y,z),540,Math.abs(z-y))}
function disc(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()}
function glow(x,y,r,c){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,c);gr.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}
function pathAt(pts,f,width,co){
 const k=clamp(f)*(pts.length-1),m=Math.floor(k);if(k<=0)return;const v=pts.slice(0,m+1)
 if(m<pts.length-1)v.push(pts[m].map((z,i)=>z+(pts[m+1][i]-z)*(k-m)))
 line(v,width,co);return v.at(-1)
}
function star(x,y,r,c){block(x,y,0,r,()=>{g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++)g.lineTo(Math.cos(PI*i/4)*(i%2?.23:.8),Math.sin(PI*i/4)*(i%2?.23:1.1));g.closePath();g.fill()})}
function print(img,W,H,x,y,angle,sz,cut=false){
 block(x,y,angle,sz,()=>{
 g.shadowColor='#20102172';g.shadowOffsetY=12;g.shadowBlur=25;
 box(-W/2-11,-H/2-11,W+22,H+43,2,'#fff6df');g.shadowColor='transparent';g.shadowBlur=0;g.shadowOffsetY=0
 if(cut)g.drawImage(img,62,396,478,438,-W/2,-H/2,W,H)
 else g.drawImage(img,-W/2,-H/2,W,H)
 for(const s of [-1,1])block(s*(W*.49-14),-H/2+4,.74*s,1,()=>box(-39,-8,78,16,1,'#f8d788cf'))
 })
}
function vfx(t){
 if(t>5.21&&t<6.48){
  let f=pop(E(t,5.21,5.57)),e=ease(E(t,6.23,6.48))
  print(child,255,234,258+430*e,474+(1-f)*496,-.073+.38*e,.72+.28*f,true)
 }
 if(t>=29.74&&t<32.27){
  let f=smo(E(t,29.74,30.13)),e=ease(E(t,31.97,32.27))
  print(older,385,216.56,263+490*e,321-(1-f)*524,-.067+.024*f+.17*e,.94+.07*f+.047*E(t,30.1,32.1))
 }
 if(t>=48.84&&t<53.97){
  g.save();g.globalAlpha=fade(t,48.84,53.97)
  grad(0,471,'#1021446a','#0d2c4c00')
  for(let i=0;i<207;i++){
   let z=.35+.65*rnd(i+84),x=(rnd(8+i)*689+8600-t*(109+35*z))%640-10,y=(rnd(i+392)+t*(.79+z*1.24))%1*1014-27
   line([[x,y],[x-3*z,y+23*z]],1.7*z,'#daeeff55')
  }
  let l=bell(t,49.31,.06)+.6*bell(t,49.51,.13)
  g.globalAlpha=.35*l;box(0,0,540,960,0,'#ddf5ff');g.restore()
 }
 if(t>55.62&&t<57.23){
  for(let i=0;i<40;i++){
   let x=540*rnd(i+430),y=(rnd(i+32)*1200+t*38)%994
   star(x,y,Math.max(0,Math.sin(t*4+i))**3*8,'#fff7c2')
  }
 }
 if((t>27.94&&t<29.8)||(t>59.22&&t<98.4)||t<4.13){
  let a=t<4.13?.28:t>93?.6:.48
  g.save();g.globalAlpha=a
  glow(475+77*Math.cos(t*1.71),124,276,'#ffd085a3')
  for(let j=0;j<19;j++){let x=(rnd(80+j)*601+t*(14+rnd(j)*25))%584-23,y=940-(t*29+rnd(j+14)*987)%977
   let r=1.1+2*rnd(j+87);disc(x,y,r,'#fff2b1ab');if(j%4==0)glow(x,y,r*4,'#ffdf72a0')}
  g.restore()
 }
 if(t>9.5&&t<20.2 ||t>72.7&&t<88){
  let p=(t*1.5)%1; g.save();g.globalAlpha=.35*Math.sin(p*PI)
  for(let i=0;i<8;i++){
   const x=170*(1-p)+rnd(i)*120,y=593+rnd(i+52)*179
   line([[x-171,y+11],[x-53,y]],1.3+rnd(i)*2,i%2?'#fff6d7b0':'#f6d4929a')
  }g.restore()
 }
 // Viradas de página, tinta e clarão do disparador.
 for(const t0 of [9.53,20.16,36.23,53.94,72.75,84.5,93.14]){
  if(Math.abs(t-t0)<.19){
   const q=E(t,t0-.19,t0+.19),x=-226+991*q
   block(x,498,-.14,1,()=>{for(let j=0;j<8;j++)box(-j*23,-590,29,1180,1,['#ffac4b91','#fff3c2e7','#fdf2dcd2','#fec260a4','#ffb04f60','#ffa03c35','#ff97301c','#ffae4714'][j])})
  }
 }
 for(const at of [3.87,5.24,29.832,94.708,103.16]){
  if(Math.abs(t-at)<.17){
   g.save();g.globalAlpha=.7*bell(t,at,.056);box(0,0,540,960,0,'#fff9e1');g.restore()
  }
 }
}
async function prepare(){
 execFileSync('ffmpeg',['-v','error','-y','-ss','0.65','-i','out/planos/p02.mp4','-vf','scale=540:960','-frames:v','1','out/infancia.png'])
 ;[child,older]=await Promise.all([loadImage('out/infancia.png'),loadImage('../fontes/nilton-dino.webp')])
}
function draw(i,clean,preview=false){
 g.resetTransform();g.clearRect(0,0,w,h);g.scale(2,2)
 const t=i/30
 if(clean||preview)vfx(t)
 if(!clean){titulos(t);legendas(i)}
 return cv
}
async function render(){
 await prepare()
 let clean=process.argv.includes('limpo')
 if(process.argv[2]==='teste'){
  for(let t of process.argv.slice(3))fs.writeFileSync('out/g'+t+'.png',draw(Math.round(t*30),false,true).toBuffer('image/png'));return
 }
 const target=clean?'out/luz.mov':'out/letras.mov'
 const proc=spawn('ffmpeg',['-v','error','-y','-filter_threads','1','-f','rawvideo','-pixel_format','rgba','-video_size',w+'x'+h,'-framerate','30','-i','pipe:0','-pix_fmt','argb','-c:v','qtrle','-threads','1',target],{stdio:['pipe','inherit','inherit'],windowsHide:true})
 const done=once(proc,'close')
 for(let i=0;i<N;i++){
  if(!proc.stdin.write(draw(i,clean).data()))await once(proc.stdin,'drain')
  if(!(i%150))console.log(i)
 }
 proc.stdin.end()
 const [code]=await done;if(code)throw Error('FFmpeg '+code)
}
if(require.main===module)render().catch(e=>{console.error(e);process.exitCode=1})

// As linhas continuam legíveis durante a ênfase por palavra.
const accents=['TIJUCAS!','FOTO','RABINHO?','CARA?','CORTARAM!','DINO!','COMEÇOU?','ESTRADA,','1986.','NILTON,','GORDO,','VAILATI','REUNIÃO','IMPERATRIZ.','ALI,','MATO.','VENDO?','DINOSSAURO!','ESTÁTUA.','ARTISTA.','BEIRA-RIO!','NILTON,','MURILO FURTADO,','PONTA.','CHEQUE!','TEMPO','CARLOS','ESTRUTURA?','MÊS?','TRÊS DIAS!','DIZENDO','DINOSSAURO','TIJUCAS.','2008,','SUBIU.','PÉ.','REI MOMO,','NATAL','MÁSCARA!','NÉ?','2022,','PATRIMÔNIO','TIJUCAS.','GOSTO?','VIAGENS.','VIAJAR?','PÉ DAQUI!','CANELINHA,','SÃO JOÃO BATISTA','NOVA TRENTO','BEIRA-RIO','BR-101.','FLORIANÓPOLIS,','LITORAL...','TRÁS,','PRIMEIRO?','TU?','VEZ,','PRIMEIRO.','AÍ...','CRESCEU.','AQUI.','CONTA...','ESSA FOTO?']
const rows=cues.map(([a,b,s],i)=>{
 const lines=s.toLocaleUpperCase('pt-BR').split('|')
 const weight=lines.join(' ').replaceAll(' ','').length
 let id=0
 return {a,b,lines:lines.map((str,k)=>{
   const hi=accents[i]?str.indexOf(accents[i]):-1
   let size=i>=59?48:lines.length==2?(hi>=0?53:43):[4,17,24,28,56].includes(i)?67:55
   const font=ff
   g.font='bold '+size+'px "'+font+'"'
   size*=Math.min(1,414/g.measureText(str).width);g.font='bold '+size+'px "'+font+'"'
   const W=g.measureText(str).width;let offset=0
   return {W,size,font,words:str.split(' ').map((v,j)=>{
     const x=g.measureText(str.slice(0,offset)).width-W/2
     const w=g.measureText(v).width,hot=hi>=0&&offset>=hi,start=a+(b-a)*id/weight*.89
     offset+=v.length+1;id+=v.length
     return {x:x+w/2,w,v,hot,start}
   })}
 })}
})
function legendas(frame){
 let i=rows.findIndex(o=>frame>=o.a&&frame<o.b); if(i<0)return
 const {a,b,lines}=rows[i],dt=(frame-a)/30,f=pop(dt/.205),two=lines.length>1
 let y=two?695:698
 if(i===0)y=674
 if(i===2)y=394
 if(i===3)y=717
 if(i===4)y=704
 if(i===29)y=686
 if(i>=59&&i<=60)y=735
 if(i>=62)y=698
 const isBig=[4,17,24,28,56].includes(i),isBlue=i>=33&&i<=35
 if(i!==2){grad(y-156,962,'#05182900',isBlue?'#031927a2':'#031d287e')}
 let strength=smo(dt/.116+.42)
 g.save();g.globalAlpha=strength
 block(251,y+(1-f)*14,i===4?-.048:0,.93+.07*f,()=>{
  if(isBig) {
   const wide=lines[0].W+34
   box(-wide/2, -35,wide,75,11,'#03172668')
   box(-wide/2,-39,wide,74,10,i===4?'#db442a':ink)
  }
  lines.forEach(({size,font,words,W},j)=>{
   let yy=two?(j?24:-26):0
   for(let {v,w,x,start,hot} of words){
    let age=(frame-start)/30
    const beat=bell(age,.075,.101)*(i>=59?.36:1)
    block(x,yy-3*beat,0,1+.047*beat,()=>{
     g.font='bold '+size+'px "'+font+'"';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round'
     if(!isBig){g.strokeStyle='#0a1c2ded';g.lineWidth=7.6;g.strokeText(v,0,1.3);g.fillStyle='#081b29';g.fillText(v,0,4)}
     g.fillStyle=hot&&i!==4?(isBlue?'#9fe8ff':gold):cream
     g.fillText(v,0,0)
    })
   }
   if([0,5,29,44,60,63].includes(i)&&j===lines.length-1){
    const l=W*.44,dy=yy+size*.58
    pathAt([[-l,dy+2],[-.26*l,dy-2],[l*.48,dy-1],[l,dy+3]],(dt-.092)/.27,4,'#ff714e')
   }
  })
 })
 g.restore()
}
function badge(t,a,b,top,text,y=134,size=31){
 if(t<a||t>=b)return
 const alpha=fade(t,a,b,.23),p=pop(E(t,a,a+.28))
 g.save();g.globalAlpha=alpha;grad(0,y+159,'#08202e9e','#061c2700')
 block(258,y-17*(1-p),-.012*(1-p),.9+.1*p,()=>{
  let length=Math.min(426,Math.max(132,top.length*9.8+29))
  box(-length/2,-43,length,25,13,ink)
  label(top,-30,13.5,gold,length-19,alt)
  if(text)label(text,7,size,cream,423,ff,true)
 });g.restore()
}
function placa(t,a,b,year,col){
 if(t<a||t>=b)return
 g.save();g.globalAlpha=fade(t,a,b)
 block(99,130,-.056,pop((t-a)/.28),()=>{
  box(-51,-24,102,50,8,ink);box(-50,-28,100,48,8,col)
  label(year,-5,30,ink,85,ff)
 });g.restore()
}
function titulos(t){
 if(t<1.29){
  const e=E(t,0,1.24);g.save();g.globalAlpha=1-ease(E(t,1.03,1.29))
  corners(267,365,467-32*e,505-43*e,1.18)
  disc(71,139,6,'#ff664c');block(118,139,0,1,()=>label('REC',0,18,cream,53,alt,true))
  if(t<.5)burst(142,238,51,smo(t/.49))
  g.restore()
 }
 if(t>=1.32&&t<2.47){
  let f=ease(E(t,1.32,2.4));corners(163+185*f,385+205*f,236-39*f,284-12*f,1,gold)
 }
 if(t>=2.54&&t<3.95){
  const points=[[182,472],[170,498],[173,546],[194,586],[239,615],[275,629],[256,600],[275,629],[238,642]]
  pathAt(points,(t-2.54)/.38,10,ink);pathAt(points,(t-2.54)/.38,5.6,gold)
 }
 if(t>=5.21&&t<6.48){
  let f=pop(E(t,5.21,5.57)),e=ease(E(t,6.23,6.48))
  block(258+430*e,474+(1-f)*496,-.073+.38*e,.72+.28*f,()=>{
   g.setLineDash([7,5]);line([[-124,-110],[124,-110]],3,'#cb352c');g.setLineDash([])
   label('E o meu sorriso?',133,24,ink,229,hand)
  });if(t<5.95)burst(344,374,73,clamp((t-5.21)/.74))
 }
 badge(t,6.55,8.89,'TIJUCAS  •  SC','BEIRA-RIO',114,30)
 badge(t,9.56,12.57,'RECONSTITUIÇÃO  •  1986','A VIAGEM',132,42)
 if(t>9.7&&t<12.46){
  const arr=Array.from({length:38},(_,j)=>[103+8.5*j,211+Math.sin(j/5)*19-.57*j])
  const v=pathAt(arr,E(t,9.7,11.75),4,cream)
  disc(103,211,7,red);if(v){disc(...v,11,ink);disc(...v,6,gold)}
 }
 badge(t,12.58,14.99,'PREFEITO DE TIJUCAS','NILTON JOSÉ FAGUNDES',118,34)
 if(t>=13.91&&t<14.99)block(278,185,-.12,pop((t-13.91)/.25),()=>label('“Gordo”',0,45,gold,190,hand,true))
 badge(t,15.08,16.63,'NA VIAGEM','LUIZ CARLOS VAILATI',127,32)
 badge(t,16.74,20.14,'SANTA CATARINA','SANTO AMARO DA IMPERATRIZ',125,31)
 if(t>20.25&&t<23.46){let q=E(t,20.25,23.44);corners(220+75*q,383-91*q,143+32*q,161+21*q,1.05,cream);if(t>22.45)block(355,197,.15,pop((t-22.46)/.28),()=>label('?',0,74,gold,80,ff,true))}
 if(t>=29.74&&t<32.27){
  const f=smo(E(t,29.74,30.13)),e=ease(E(t,31.97,32.27))
  block(263+490*e,321-(1-f)*524,-.067+.024*f+.17*e,.94+.07*f+.047*E(t,30.1,32.1),()=>label('Nilton Fagundes e o Dino',124,24,ink,345,hand))
 }
 badge(t,32.31,34.79,'O PONTA','MURILO FURTADO',121,31)
 badge(t,34.85,36.16,'RECONSTITUIÇÃO','',141)
 badge(t,36.34,38.64,'ESCULTOR','CARLOS',120,33)
 badge(t,38.77,40.29,'SEGUNDO NILTON','A ESTRUTURA',125,28)
 if(t>=40.46&&t<41.96){
  const f=1-E(t,40.46,41.96)
  block(262,135,0,pop((t-40.46)/.24),()=>{
   box(-116,-30,232,57,29,ink)
   g.beginPath();g.arc(-85,-2,16,-PI/2,-PI/2+2*PI*f);g.lineWidth=3.6;g.strokeStyle=gold;g.stroke()
   block(23,-2,0,1,()=>label('TEU PALPITE?',0,18,cream,157,alt))
  })
 }
 if(t>=42.22&&t<43.32)for(const x of [100,423])burst(x,480,82,E(t,42.22,43.32))
 if(t>=44.52&&t<46.78)for(let s of [-1,1])block(254+s*163,176+13*Math.sin(t*7+s),s*.2,pop(E(t,44.68+.14*s,44.97+.14*s)),()=>label('?',0,73,gold,80,ff,true))
 if(t>49.02&&t<51.9){
  g.save();g.globalAlpha=fade(t,49.02,51.9)
  block(122,137,-.025,pop(E(t,49.02,49.33)),()=>{
   box(-80,-40,160,77,9,ink)
   label('RECONSTITUIÇÃO',-23,12,gold,137,alt)
   label('ENCHENTE',8,32,cream,131)
  });g.restore()
 }
 placa(t,54,55.62,'2010',gold);placa(t,55.72,57.22,'2019','#ffe6aa');placa(t,57.28,59.15,'2020','#9eddf1')
 badge(t,60.9,65.65,'LEI MUNICIPAL Nº 2.913/2022','TIJUCAS  •  SC',129,31)
 if(t>70.88&&t<72.37){
  const e=E(t,70.88,71.49),p=[[115,262],[176,284],[207,333],[207,389],[185,432],[187,401],[185,432],[214,419]]
  pathAt(p,e,9,ink);pathAt(p,e,5,gold)
 }
 if(t>=72.77&&t<76.7){
  const x=E(t,72.8,76.5),p=[[77,176],[182,147],[265,177],[377,143],[457,180]]
  badge(t,72.78,76.71,'VALE DO RIO TIJUCAS','',131)
  let v=pathAt(p,x,4,cream)
  p.forEach(([cx,cy],i)=>{if(x>=i/4){disc(cx,cy,8,ink);disc(cx,cy,4.5,gold)}})
  if(v)disc(...v,6,'#ff6044')
 }
 if(t>=79.04&&t<84.41){
  let e=pop(E(t,79.04,79.42))
  block(254+(1-e)*422,140,-.032,e,()=>{
   box(-155,-42,310,84,9,'#052b359c');box(-155,-48,310,84,9,'#fefbef');box(-151,-44,302,76,6,'#047354')
   box(-140,-34,72,57,5,cream);block(-104,-7,0,1,()=>{label('BR',-14,14,ink,38,alt);label('101',10,31,ink,54)})
   block(17,-6,0,1,()=>{label('Florianópolis',-12,20,cream,150,alt);label('Litoral',13,19,cream,111,alt)})
   line([[101,12],[128,-15],[128,4],[128,-15],[108,-15]],4,cream)
  })
 }
 if(t>84.63&&t<88) {let a=E(t,84.63,88);corners(255+35*Math.sin(a*2*PI),360,382-94*a,364-62*a,.9,gold)}
 if(t>93.18&&t<96.16){let f=fade(t,93.18,96.16);corners(351,594,222,297,f,t<94.71?cream:gold)}
 if(t>=98.38&&t<103.15){
  const e=smo(E(t,98.38,98.81)),z=fade(t,98.38,103.15)
  g.save();g.globalAlpha=z
  block(252,564+44*(1-e),-.035,.97+.03*e,()=>{
   box(-190,-40,380,85,4,'#0a203372');box(-190,-45,380,85,4,cream)
   label('Criação do vídeo por',-26,15,ink,270,alt)
   label('Anderson Marques Vieira',4,36,ink,342,hand)
   pathAt([[-139,26],[-61,24],[41,23],[134,27]],E(t,99,99.94),2.5,red)
  });g.restore()
 }
}
