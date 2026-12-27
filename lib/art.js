'use strict';
// Desenho vetorial em coordenadas 540 × 960. Cada instante é independente.
const {Path2D, GlobalFonts, createCanvas} = require('@napi-rs/canvas');
const ink='#112f38', deep='#09242d', paper='#fff1cc', red='#ff623e', gold='#ffc64d', aqua='#69d8c3';
const fonts = new Set(GlobalFonts.families.map(f=>f.family));
const display = fonts.has('Barlow Condensed')?'Barlow Condensed':fonts.has('Impact')?'Impact':'DejaVu Sans';
const body = fonts.has('DM Sans')?'DM Sans':fonts.has('Arial')?'Arial':'DejaVu Sans';
const tau = 2*Math.PI;
const clamp = x=>Math.max(0,Math.min(1,x));
const ease = x=>1-(1-clamp(x))**3;
const pop = x=>1+2.7*(clamp(x)-1)**3+1.7*(clamp(x)-1)**2;
function painter(c) {
  c.lineCap='round'; c.lineJoin='round'; c.textBaseline='middle'; c.textAlign='center';
  const layer=(x,y,r,s,draw)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);draw();c.restore()};
  function fill(p,color,w=0,edge=ink) {
    if(color){c.fillStyle=color;c.fill(p)}
    if(w){c.lineWidth=w;c.strokeStyle=edge;c.stroke(p)}
  }
  const path=(d,...a)=>fill(new Path2D(d),...a);
  const box=(x,y,w,h,r,...a)=>{const p=new Path2D();p.roundRect(x,y,w,h,r);fill(p,...a)};
  const dot=(x,y,r,color,w=0,edge=ink,ry=r)=>{const p=new Path2D();p.ellipse(x,y,r,ry,0,0,tau);fill(p,color,w,edge)};
  function text(str,x,y,size,color,max=450,font=body) {
    c.font='bold '+size+'px "'+font+'"';
    const ratio=Math.min(1,max/Math.max(1,c.measureText(str).width));
    if (size*ratio<Math.min(18,size*.78)) throw Error('Texto longo demais para a tela: '+str);
    c.font='bold '+size*ratio+'px "'+font+'"';
    c.fillStyle=color;c.fillText(str,x,y);
  }
  function glint(x,y,t,s=1,color=paper) {
    layer(x,y,t*.6,s*(.84+.16*Math.sin(t*7)),()=>path('M0 -21 Q1 -2 16 0 Q1 2 0 21 Q-1 2 -16 0 Q-1 -2 0 -21Z',color));
  }
  function town(t,sky) {
    dot(395,385,100,paper);
    for(let i=0;i<4;i++) {
      const x=((i*241+75+40*t)%750)-110,y=322+(i%3)*33;
      box(x,y,108,13,8,paper);dot(x+31,y,19,paper);dot(x+60,y,12,paper);
    }
    for(let i=0;i<5;i++) dot(i*220-(38*t)%220,540,166,i%2?'#5ab39e':'#449589');
    for(let i=0;i<12;i++){
      const x=i*70-(140*t)%210-75, h=[66,95,79][i%3],y=519-h;
      box(x,y,62,h,2,[paper,'#f59962','#eecc89'][i%3],2.3);
      path('M'+(x-4)+' '+y+' l35 -24 35 24Z',red,2.3);
      for(let j=0;j<3;j++)box(x+8+j*17,y+13,10,17,1,ink);
    }
    box(0,507,540,117,0,ink);box(0,515,540,5,0,sky);
    for(let i=0;i<6;i++) box(i*140-(t*360)%140,585,79,5,2,paper);
  }
  function wheel(t) {
    dot(0,0,37,deep,3);dot(0,0,26,paper);dot(0,0,18,ink);dot(0,0,11,aqua);
    layer(0,0,t*10,1,()=>{for(let i=0;i<5;i++)dot(15*Math.cos(i*tau/5),15*Math.sin(i*tau/5),2,paper)});
  }
  function car(t) {
    dot(0,60,176,deep,0,ink,9);
    layer(0,Math.sin(12*t)*1.7,0,1,()=>{
      path('M-165 24 Q-162 -16 -130 -27 C-96 -64 -82 -93 -23 -95 Q55 -99 85 -31 Q165 -26 166 30 L158 43 H-160Z',red,5);
      path('M-108 -31 Q-76 -84 -30 -82 L-30 -31Z',ink,3);
      path('M-19 -82 Q34 -84 69 -31 H-19Z',ink,3);
      path('M-8 -75 L18 -74 -5 -38 H-15 Z M-80 -39 L-58 -70 -45 -75 -66 -39Z',aqua);
      path('M-24 -23 V30 H58 L72 -23 M-150 -17 H110',null,2.5);
      box(-13,-10,18,4,2,ink);box(-158,14,317,8,4,gold);
      for(const x of [-106,101]){dot(x,32,47,red,4,ink,38);dot(x,38,40,ink)}
      box(-166,30,337,16,5,ink);box(-60,34,120,6,1,paper);
      dot(148,2,13,paper,4);box(-165,1,12,16,3,gold,3);
      box(139,26,39,12,5,paper,3);box(-174,26,24,12,5,paper,3);
      path('M-87 -68 Q-64 -91 -20 -90 M104 -22 L130 -15',null,3,paper);
    });
    for(const x of [-106,101]) layer(x,39,0,1,()=>wheel(t));
    glint(149,-4,t,1.2);
  }
  function paperScene(t) {
    layer(245,482,-.14,pop(t*3.9),()=>{
      box(-117,-100,237,253,6,ink);box(-122,-110,237,250,6,paper,4);
      dot(-74,-65,20,aqua,3);box(-38,-75,120,8,3,ink);box(-38,-57,83,6,3,ink);
      for(let i=0;i<5;i++)box(-90,-20+20*i,i===4?74:176,5,3,'#749590');
      path('M-96 99 q60 -64 25 0 q28 -23 29 -5 h40',null,3,ink);
      if(t>.69)layer(46,63,-.27,1,()=>{dot(0,0,45,null,6,red);dot(0,0,37,null,2,red);path('M-22 0 L-6 16 23 -17',null,9,red)});
    });
    const press=clamp((t-.43)*3.8)-ease((t-.72)*3.9);
    layer(333+26*(1-press),446+90*press+.8*Math.sin(t*7),.16-.5*press,1,()=>{
      box(-22,-90,44,81,19,red,4);dot(0,-87,37,red,4);
      dot(-10,-98,9,paper);box(-62,-30,124,32,10,gold,4);box(-66,0,132,13,4,ink);
    });
  }
  function clock(t) {
    layer(265,473,-.15+.04*Math.sin(t*4),pop(t*4),()=>{
      dot(5,10,134,ink);dot(0,0,134,red,5);dot(0,0,113,paper,5);
      for(let i=0;i<12;i++)layer(0,0,i*tau/12,1,()=>box(-3,-101,6,14,2,ink));
      layer(0,0,t*1.6,1,()=>box(-5,-57,10,60,4,ink));
      layer(0,0,t*9,1,()=>box(-3,-80,6,94,3,red));
      dot(0,0,10,gold,4);
    });
  }
  function phone(t) {
    layer(268,483,Math.sin(t*33)*.035,pop(t*4),()=>{
      path('M-141 77 L-96 -38 Q0 -63 96 -38 L141 77Z',red,6);
      box(-150,74,300,30,10,ink);box(-148,63,296,26,9,red,5);
      dot(0,21,65,paper,5);dot(0,21,34,gold,4);
      for(let i=0;i<10;i++) dot(48*Math.cos(i*tau/10),21+48*Math.sin(i*tau/10),9,ink);
      path('M-126 -63 C-210 -30 -118 51 -192 91',null,7,ink);
      layer(0,-80-15*Math.abs(Math.sin(7*t)),.075*Math.sin(t*16),1,()=>{
        path('M-153 10 Q-148 -40 -85 -43 Q0 -55 85 -43 Q148 -40 153 10 L85 16 Q74 -14 0 -10 Q-74 -14 -85 16Z',red,5);
        for(const i of [-1,1])layer(119*i,13,.28*i,1,()=>box(-39,-8,78,31,10,ink));
        path('M-97 -32 Q0 -48 80 -34',null,5,paper);
      });
      for(const i of [-1,1])layer(155*i,-92,i*.8,1+Math.sin(18*t)*.18,()=>{
        path('M0 -58 V-27 M-25 -45 L-15 -25 M25 -45 L15 -25',null,6,ink)
      })
    });
  }
  function shop(t) {
    layer(270,464,0,pop(t*4),()=>{
      box(-144,-103,288,236,4,paper,5);box(-119,-10,126,116,2,ink,4);
      box(30,-9,84,142,1,ink,4);box(40,5,63,78,0,aqua);
      path('M-104 78 L-54 4 H-37 L-92 88Z M-69 88 L-16 6 V31 L-54 88Z',aqua);
      dot(48,99,5,gold);box(-168,128,336,11,3,ink);
      for(let i=0;i<9;i++){
        const x=i*36-162, col=i%2?paper:red;
        box(x,-84,36,69,14,col,3);box(x,-84,36,46,1,col,2)
      }
      const a=Math.sin(t*5)*.17;
      layer(-49,10,a,1,()=>{path('M-35 39 L0 0 35 39',null,3,paper);box(-46,31,92,34,4,gold,3);text('ABERTO',0,48,17,ink,82)});
    });
  }
  function abstract(t,sign,i) {
    layer(270,475,0,pop(t*4),()=>{
      for(let j=0;j<16;j++)layer(0,0,j*tau/16+t*.7,1,()=>box(-5,110,10,36+10*Math.sin(j+t),5,ink));
      if(sign){
        box(-12,-60,24,222,1,paper,4);
        layer(0,-14,-.08+.05*Math.sin(5*t),1,()=>{box(-175,-60,350,128,16,ink);
          box(-164,-49,328,106,9,null,3,paper);text('TIJUCAS',-18,0,64,paper,218,display);
          path('M105 -14 l14 14 -14 14',null,6,gold)});
      }else{dot(0,0,100,paper,5);text(String(i+1).padStart(2,'0'),0,0,132,ink,165,display)}
    });
  }
  return function draw(s,t,count,video) {
    const bg=[gold,aqua,'#ff946b',gold,aqua,'#ff966b',gold][s.i%7];
    if (!video) {
      box(0,0,540,960,0,bg);
      if(s.arte==='estrada'){
        town(t,bg);layer(267-390*(1-ease((t+.12)/.66))+8*Math.sin(t*3),480,-.012,1.09,()=>car(t));
      } else {
        dot(265,485,179,'#fff1cc5e');
        if(s.arte==='papel')paperScene(t);
        else if(s.arte==='tempo')clock(t);
        else if(s.arte==='telefone')phone(t);
        else if(s.arte==='loja')shop(t);
        else abstract(t,s.arte==='placa',s.i);
        glint(80,399,t,1.1);glint(432,546,t+1,1.2);glint(420,363,t,.72);
      }
      path('M0 617 L540 601 V960 H0 Z',ink);
      path('M0 616 L540 600',null,5,paper);
    } else {
      const fade=c.createLinearGradient(0,0,0,960);
      [[0,'#081e28ed'],[.28,'#081e28a0'],[.42,'#081e2800'],[.55,'#081e2800'],[.71,'#081e28e8'],[1,deep]].forEach(([pos,col])=>fade.addColorStop(pos,col));
      c.fillStyle=fade;c.fillRect(0,0,540,960);
    }
    const fg=video?paper:ink;
    // Marca da série e paginação
    layer(65,104,0,1,()=>{dot(0,-3,10,red,2,fg);path('M-8 3 L0 14 8 3',red);dot(0,-3,3.5,paper)});
    text('TIJUCAS  /  SC',143,105,15,fg,122);
    box(225,104,148,1.8,1,fg);
    text('HISTÓRIAS',430,105,14,fg,96);
    const words=s.titulo.toLocaleUpperCase('pt-BR').split('\n');
    layer(263,words.length===1?218:178,-.029,1,()=>{
      words.forEach((str,i)=>{
        const a=ease((t+.08-.065*i)*4);
        layer(-38*(1-a),78*i,0,.93+.07*a,()=>{
          text(str,2,4,words.length===1?103:91,video?deep:paper,435,display);
          text(str,0,0,words.length===1?103:91,i && video?gold:fg,435,display);
        })
      });
    });
    // Quebra equilibrada da legenda e destaque progressivo por palavra
    const tokens=s.fala.split(/\s+/);
    let size=31, rows;
    for(;size>=21;size--){
      c.font='bold '+size+'px "'+body+'"';
      const w=str=>c.measureText(str).width;
      rows=[s.fala];
      if(w(s.fala)<=414)break;
      let best=Infinity;
      for(let k=1;k<tokens.length;k++){
        const pair=[tokens.slice(0,k).join(' '),tokens.slice(k).join(' ')];
        const cost=Math.max(...pair.map(w));
        if(cost<best){rows=pair;best=cost}
      }
      if(best<=414)break;
    }
    if(size<21) throw Error('Encurte a fala em '+s.id);
    let n=0;
    const active=s.palavras?s.palavras.findLastIndex(v=>v<=t):Math.floor(clamp(t/s.seg)*tokens.length);
    rows.forEach((line,j)=>{
      let x=260-c.measureText(line).width/2;
      for(const token of line.split(' ')){
        const width=c.measureText(token).width;
        const current=n++===active;
        c.fillStyle=current?gold:paper;
        c.fillText(token,x+width/2,691+(j-(rows.length-1)/2)*40-(current?2:0));
        x+=width+c.measureText(' ').width;
      }
    });
    const step=340/count;
    for(let i=0;i<count;i++){
      const x=54+i*step, width=Math.max(1,step-5);
      box(x,769,width,5,2,'#ffffff40');
      const progress=i<s.i?1:i===s.i?t/s.seg:0;
      if(progress>0)box(x,769,width*progress,5,2,aqua);
    }
    text(String(s.i+1).padStart(2,'0')+' / '+String(count).padStart(2,'0'),437,771,15,aqua,76);
  };
}
function canvas(w) {
  const surface=createCanvas(w,w*16/9), c=surface.getContext('2d');
  c.scale(w/540,w/540);
  const draw=painter(c);
  return (s,t,count,video=false)=>{
    c.clearRect(0,0,540,960);draw(s,t,count,video);
    return surface;
  };
}
module.exports={canvas};
