#pragma once
#include "acessorios.hpp"
struct Mascote:Atelier{
 using Atelier::Atelier;
 V head,face;
 float neckLean,tilt,dx,duck,turn,tiltHead,blinkV,angry,look,vlook,shrug;
 bool momo=false,light=false,mask=false,stone=false;
 // Uma pose por quadro. O movimento do corpo segue o acento da frase,
 // enquanto boca, língua e lábios seguem articulações mais rápidas.
 struct Fala {float bico=0,largo=0,fecha=0,lingua=0,acento=0;};
 Fala fala;
 float sorriso=0,curioso=0;
 Fala articulacao(){
  static const auto poses=[](){
   ifstream file("som/visemas.txt");
   vector<Fala> v;
   Fala a;
   while(file>>a.bico>>a.largo>>a.fecha>>a.lingua>>a.acento)v.push_back(a);
   return v;
  }();
  int i=frame;
  if(i>=0&&i<int(poses.size()))return poses[i];
  return {0,0,0,0,amp};
 }
 void act(){
  fala=stone?Fala{}:articulacao();
  float sad=win(32,41.2,.5), whim=win(4.2,6.4,.21)+win(45.7,47.5,.22);
  float pose=win(1.2,4.45,.46)+win(51.35,54.97,.55);
  sorriso=stone?0:sat(.16f+.59f*pose+.37f*win(41.16,45.7)+.47f*win(54.5,60)-.28f*sad-.2f*whim);
  curioso=stone?0:sat(bump(.22,.29)+bump(4.62,.3)+bump(8.7,.29)+bump(53.19,.4)+bump(58.36,.49));
  float toss=bump(.35)+bump(5.53)+bump(6.7)+bump(8.23)+bump(20.15)+bump(32.15)+bump(35.2)+bump(41.5)+bump(46.65)+bump(49.48)+bump(56.67)+bump(58.15);
  momo=t>=41.16&&t<42.66;light=t>=42.66&&t<44.14;mask=t>=44.14&&t<45.65;
  float beat=(momo||light)?sinf(t*9):0;
  shrug=.1f+.12f*sinf(t*4.6)+.34*toss+.27*whim+.24*beat-.21*sad;
  dx=.17f*sinf(t*2.12f+.64f)+.11f*cosf(t*3.4f)+.92f*pose+.22f*beat;
  duck=.22f+.08f*sinf(t*4.1f)+.58f*pose+.28f*sad+.22f*whim-.16f*toss;
  neckLean=.12f*sinf(t*1.56f)+.35f*whim-.17f*beat;
  head={dx,4.08f-duck+.052f*fala.acento,.32f+neckLean+.11f*sinf(t*3.1f)};
  tiltHead=.07f*sinf(t*2.53f)-.18f*whim+.15f*toss-.18f*pose+.11f*beat;
  turn=.29f*sin(t*2.25f+.6f)+.25f*whim+.55f*pose-.14f*beat;
  tilt=.2f+.07f*cosf(t*4.45f)+.09f*sad+.43f*pose-.135f*toss;
  blinkV=1;for(float k:{.86f,2.17f,3.99f,5.04f,6.28f,7.77f,8.98f,20.89f,31.7f,33.22f,35.45f,37.97f,39.57f,41.11f,42.62f,43.96f,45.56f,46.45f,48.65f,50.39f,52.35f,53.45f,55.12f,56.9f,58.26f})blinkV*=blink(t,k);
  angry=whim-.55f*sad;
  look=.22f*sinf(t*3.17f)+.39f*pose;vlook=-.29f*pose-.18*sad+.12f*sin(t*4);
  if(t<1.22){turn=-.22f+.44f*span(.25,1.26);tilt=.22-.12*toss;look=-.12;}
  if(t>=4.15&&t<5.34){turn=-.36f+.25f*span(4.2,5.22);tilt=.28f;vlook=-.29;}
  if(t>=6.4&&t<9.2)turn=.31f-.66f*span(6.49,9.2);
  if(t>=56){turn=.16f*sin(t*1.75); tilt=.17f-.08f*toss;tiltHead-=.09f;look=0;vlook=0;}
  if(t>6.39f&&t<9.2f)tilt=.295f+.035f*cosf(t*5);
  if(t>=47.39f&&t<=51.7f)tilt=.311f+.044f*sinf(t*6);
  // O olhar chega antes do gesto no reencontro e volta à lente na pergunta.
  vlook-=.16f*win(51.61,53.26,.25);
  look+=.14f*win(51.58,54.54,.27)-.09f*win(56.3,57.64,.4);
  tiltHead+=.052f*curioso-.035f*win(53.1,54.7,.34);
  if(!stone){
   float tick=clockT;
   float beat2=fala.acento;
   head.y+=.067f*beat2-.036f*cosf(4.1f*tick);
   tiltHead+=.045f*sinf(3.6f*tick)+.041f*beat2;
   neckLean+=.035f*sinf(4*tick);
   look+=.071f*sinf(6.1f*tick)+.037f*sinf(18.2f*tick);
   vlook+=.044f*cosf(7*tick);
   if(shotId==0){turn=.25f-.32f*span(.03,.97);look=.12f;tilt=.115f-.07f*toss;tiltHead-=.06f;}
   if(shotId==4){head.y-=.19f*bump(5.81,.26);turn-=.24f;angry=1.05f;look=-.18f;}
   if(shotId>=35&&shotId<=40){
    float sweep=smooth(85.96,87.89,clockT);
    turn=shotId==40?.78f-1.48f*sweep:.08f+.24f*sinf(clockT*2);
    look=shotId==40?.6f-1.2f*smooth(86.1,87.35,clockT):.05f;
    vlook=-.23f;tilt=.365f;head.x+=.22f*sinf(clockT*1.9f);shrug+=.36f+.23f*cosf(7*clockT);
   }
   if(shotId==41||shotId==42||shotId==32||shotId==20){turn=.12f-.3f*progress;look=.01f;curioso=.85f;tiltHead+=.13f*(1-progress);}
   if(shotId>=44){sorriso=.76f;tiltHead+=.04f*sin(clockT*3);}
  }
  if(stone){head={0,3.95,.25};turn=.35;tilt=-.05;tiltHead=.1;blinkV=1;look=angry=shrug=amp=vlook=0;}
  face=head+T{}.ry(turn).rx(tilt).rz(tiltHead).vec({0,0,.39});
 }
 void dEye(T h,float side,int main){
  float op=blinkV*(1-.2f*max(angry,0.f)-.089f*sorriso+.075f*curioso);
  if(side>0 && !stone)op*=blink(t,59.25);
  T b=h.at(.286*side,.251,.24).ry(.53*side).rx(-.12);
  ell(b.at(0,.022,-.031),.236,.282,.21,main,.2,32);
  ell(b.at(0,0,.033),.216,.228,.168,cream,.34,48);
  op=sat(op);
  if(op>.025){
    T p=b.at((look-.82*side)*.093,.084*vlook-.012,.161);
    ell(p,.132,.158,.053,0x531d21,.15,48);
    ell(p.at(0,-.009,.008),.116,.141,.055,0xe95726,.18,96);
    ell(p.at(0,.021*op,.027),.088,.106,.046,0x230f21,.39,56);
    ell(p.at(-.048,.056*op,.059),.048,.061*op,.016,0x53334a,.38,24);
    ell(p.at(-.032,.075*op,.067),.037,.038*op,.014,0xffffff,-1,20);
    ell(p.at(.055,-.018*op,.065),.013,.014*op,.008,cream,-1,16);
  }
  // Pálpebras deslizam por um arco externo à córnea. O olho mantém o volume.
  for(float s:{-1.f,1.f}){
   float cut=(s>0?1.03f:.78f)*op;
   grid(52,15,[&](float a,float u){
    float lat=s*(cut+(pi*.5f-cut)*u),phi=(a-.5f)*pi*1.08f;
    V n={sinf(phi)*cosf(lat),sinf(lat),cosf(phi)*cosf(lat)};
    V v=V{.224f,.235f,.240f}*n+V{0,0,.018f};
    return project(b.pos(v),b.vec(n),rgb(u<.047f?pine:main),.19f);
   });
  }
  float y=.218+.023*side*angry+.021*fala.acento+curioso*(.029f+.022f*side);
  curve(b,{-.146f*side,y+.08f*angry,.075},{-.06f*side,y+.084f,.145},{.11f*side,y+.09f,.145},{.156f*side,y-.023f,.07},.035,.017,0x08392f);
 }
 void crown(T h){
  T c=h.at(0,.395,-.04).rz(-.19);
  pole(c,{0,-.025,0},{0,.183,0},.375,.405,0xffac18,.63,32);
  ell(c.at(0,.122,0),.381,.213,.381,0xd01b49,.24,34);
  for(int j=0;j<9;j++){
   T p=c.ry(j*2*pi/9);
   int color=j%2?0x00b8d4:0xff3466;
   pole(p,{0,.11,.366},{0,.392,.432},.116,.024,0xffc62b,.5,10);
   orb(p.at(0,.4,.435),.043,warm);
   orb(p.at(0,.093,.382),.042,color,.7);
  }
 }
 // Dois arcos tridimensionais acompanham as bordas do focinho e da mandíbula.
 void labio(T tr,bool inferior,float largura,float avanco,int skin){
  grid(42,10,[&](float u,float v){
   float a=(u-.5f)*pi,b=2*pi*v,c=cosf(a),s=sinf(a);
   V n{s*cosf(b),sinf(b),c*cosf(b)};
   float r=(inferior?.053f:.043f)*(.72f+.28f*c);
   V p{.364f*s*largura,(inferior?-.068f:-.067f)+(.031f*sorriso+.016f*fala.largo)*s*s,
       .585f+(.419f+avanco)*c};
   return project(tr.pos(p+n*r),tr.vec(n),rgb(skin),.16f);
  });
 }
 void mouth(T h,int skin){
  float bico=fala.bico, largo=fala.largo, junta=fala.fecha;
  float largura=1.f-.126f*bico+.043f*largo;
  float avanco=.051f*bico+.012f*junta;
  float open=stone?.29f:.004f+.400f*amp-.030f*junta;
  float ponta=fala.lingua*soft(amp*4.f);
  T jaw=h.at(0,-.086f+.012f*junta,.003).rx(open);
  ell(h.at(0,.095,-.045),.424,.391,.442,skin,.17,48);
  ell(h.at(0,.052,.367),.426-.01*bico,.217,.568,skin,.23,52);
  ell(h.at(0,.074,.685+avanco*.7),.42*largura,.195,.372,skin,.21,48);
  ell(h.at(0,-.084,.479),.388*largura,.082,.522+avanco,0x51182a,.11,42);
  ell(jaw.at(0,-.13,.439),.399*largura,.125,.579+avanco,skin,.16,46);
  ell(jaw.at(0,-.16,.468),.383*largura,.112,.518+avanco,0xffe6a9,.13,42);
  ell(jaw.at(0,-.072,.489),.377*largura,.062,.51+avanco,0x50172c,.11,40);
  T tongue=jaw.at(0,-.049f+.018f*ponta-.027f*junta,.687f+.037f*ponta-.037f*bico).rx(-.22f*ponta);
  ell(tongue,.255*largura,.055,.237,0xf57178,.18,40);
  ell(tongue.at(0,.001,.04),.221*largura,.061,.151,0xfc8982,.15,30);
  labio(h,false,largura,avanco,skin);
  labio(jaw,true,largura,avanco,skin);
  grid(26,4,[&](float a,float b){
   float q=(a-.5)*pi;V p{.354f*sinf(q),-.124f,.12f+.302f*cosf(q)};
   V k=mix(h.pos(p),jaw.pos(p+V{0,.007,.034}),b);
   return project(k,h.z,rgb(0x3e0e26),.0);});
  for(float side:{-1,1}){
   dEye(h,side,skin);
   T n=h.at(side*.195*largura,.184,.922+avanco*.7).ry(side*.33).rx(-.59);
   ell(n,.077,.063,.026,0x0b6957,.17,24);
   ell(n.at(0,0,.012),.049,.042,.02,0x073333,.08,24);
   for(int j=0;j<3;j++)orb(h.at(side*(.344+.024*j)*largura,.052+(j%2)*.04,.893-.053*j+avanco*.7),.018,0xb1dc74,.09,12);
   for(int j=0;j<5;j++){
    float a=(.5f+j)*.29f,x=side*.326f*sinf(a)*largura,z=.538+.409*cosf(a),y=-.103f;
    float len=(.061f+.012f*(j==2))*(.35f+.65f*soft(amp*5));
    pole(h,{x,y,z},{x,y-len,z-.01f},.038f,.009f,cream,.14,14);
    if(j==3||j==1)pole(jaw,{x,-.045f,z-.016f},{x,.017f,z-.018f},.043,.008,cream,.15,12);
   }
   ell(h.at(.335*side,-.068+.02*sorriso,.161),.110,.106+.022*sorriso,.192,skin,.13,38);
   ellipseMask(h,side);
  }
  if(mask){
   box(h.at(0,-.08,.885).rx(-.02),{.488,.295,.231},.144,0x55c9eb,.11);
   for(float i:{-.23f,-.12f,0.f,.12f})tube(h,{-.363f,i-.024f,1.118f},{.363f,i-.024f,1.118f},.011,0xb5f3ff,.06);
  }
  if(momo)crown(h);
 }
 void ellipseMask(T h,float s){
  if(!mask)return;
  for(float j:{-.22f,.125f})curve(h,{s*.45f,j,.828f},{s*.53f,j,.416f},{s*.478f,j*.59f,-.04f},{s*.279f,.04,-.24},.016,.018,cream);
 }
 V neck(float u){return bez({0,1.38,0},{-.07f,2.15f,.079f},{head.x*.48f-.18f,head.y-.1f,head.z-.572f},head,u);}
 float radius(float u){return .238f+.437f*sq(1-u)+.076f*soft((u-.78f)*5);}
 void reptile(T m,float fill=1){
  int skin=stone?0x8fb997:jade;
  float breath=.016*sinf(3.78*clockT);
  T torso=m.at(0,1.25,0).rx(.072);
  ell(torso,.696+breath,1.045,.632+breath,skin,.12,46);
  V tailA{0,.91f,-.19f},tailB{.83f,-.19f,-.88f},tailC{2.84f,.31f,.13f},tailD{3.5f,.091f,1.46f};
  float flick=win(1,2.46)*.21+.056*sin(4*clockT);tailD.y+=flick;tailD.z+=.096f*sinf(2.9f*clockT);tailC.y+=.054f*sinf(2.9f*clockT-.55f);
  grid(40,56,[&](float i,float u){
   V p=bez(tailA,tailB,tailC,tailD,u);T ax=basal(p,bez(tailA,tailB,tailC,tailD,u+.002f),Y);
   float a=i*2*pi,r=.039f+.39f*(1-u)+.047f*sin(pi*u);
   V n=ax.x*cosf(a)+ax.z*sinf(a);
   P q=project(m.pos(p+n*r),m.vec(n),rgb(blend(skin,leaf,.42f*u)),.1f);
   q.uvw={cosf(a)*.28f,sinf(a)*.28f,u*4};return q;
  });
  orb(m.at(tailD.x,tailD.y,tailD.z),.04,leaf);
  for(int i=1;i<9;i++){
   float u=.1f*i;V p=bez(tailA,tailB,tailC,tailD,u);
   float r=.039f+.39f*(1-u)+.047f*sin(pi*u);
   ell(m.at(p.x,p.y+.965*r,p.z),.115*(1-.65*u),.048*(1-.5*u),.086*(1-.68*u),moss,.1,14);
  }
  grid(60,44,[&](float i,float u){
   V p=neck(u);
   T axis=basal(neck(u-.002),neck(u+.002));
   float a=(i-.5f)*2*pi;
   V n=axis.x*sinf(a)+axis.z*cosf(a);
   int col=abs(a)<.835?warm:skin;
   P q=project(m.pos(p+n*radius(u)),m.vec(n+axis.y*(.27f*(1-u))),rgb(col),.115f);
   q.uvw={sinf(a)*radius(u),u*2.7f,cosf(a)*radius(u)};return q;
  });
  ell(torso.at(0,-.03,.313),.528+breath,.879,.397+breath,warm,.105,48);
  for(float s:{-1,1}){
   for(int j=0;j<8;j++){
    float u=.198f+.083f*j;
    V p=neck(u);T ax=basal(neck(u-.001),neck(u+.001));
    V q=p+ax.x*(s*radius(u)*.926f)+ax.z*(.32f*radius(u));
    float rr=(j%2?.034:.055);
    ell(m.at(q.x,q.y,q.z),rr*.55,rr*1.5,rr,moss,.095,14);
   }
   T foot=m.at(s*.442,0,.041);
   ell(foot.at(0,.637,-.019),.294,.557,.347,skin,.14,30);
   limb(foot,{0,.565,0},{s*.083f,.155f,.071},.207,.152,skin);
   ell(foot.at(s*.074,.127,.17),.241,.135,.372,skin,.16,28);
   for(int j=-1;j<=1;j++)ell(foot.at(s*.075+j*.135,.096,.439-.041*abs(j)),.083,.074,.143,warm,.11,18);
   if(t>=4.2f && t<5.32f){limb(m,{.38f*s,1.78f,.18f},{.72f*s,1.85f,.68f},.142,.126,skin,16);limb(m,{.72f*s,1.85f,.68f},{.491f*s,2.441f,1.456f},.128,.085,skin,16);continue;}
   T sh=m.at(.446*s,1.844,.076).rz(s*(.08+shrug*.9+.11*s*sin(t*3.6)));
   float lift=.14*s*sin(clockT*4.2)+.128f*fala.acento+(shotId==40&&s>0?.47f:0.f);
   V elbow{.391f*s,-.174f,.097};
   V paw{.634f*s,.05f+lift,.429};
   limb(sh,{0,0,0},elbow,.137,.108,skin,18);limb(sh,elbow,paw,.115,.094,skin,18);
   T hand=sh.at(paw.x,paw.y,paw.z).rz(s*.18).ry(s*.29).rx(.35+lift);
   ell(hand,.155,.097,.149,skin,.19);
   for(int j=-1;j<2;j++){
    T f=hand.at(.097*j,0,.079).ry(.26*j);
    limb(f,{0,0,0},{0,-.086f,.129f},.056,.048,skin);
    pole(f,{0,-.079f,.12f},{0,-.154f,.158f},.048,.005,warm);
   }
  }
  for(int i=1;i<11;i++){
   float u=i*.083;V p=neck(u);float r=radius(u);
   ell(m.at(p.x,p.y,p.z-r*.956),.088,.109,.104,moss,.12,18);
  }
  if(momo){
    T collar=m.at(0,2.19,.08);
    grid(36,22,[&](float a,float b){
     float angle=(a-.5f)*4.63f,r=.43f+b*(.81f+.088f*cosf(a*pi*14));
     V n{sinf(angle),.34f,-cosf(angle)};
     V q=n*r; q.y=.09-b*1.87+.09*sin(a*13+t*9)*b*b;
     return project(collar.pos(q),collar.vec(n),rgb(b>.94||a<.03||a>.97?0xffc122:0xcf1351),.14);});
    for(int j=0;j<26;j++)orb(collar.ry(j*2*pi/26).at(0,.045,.5),.066,0xffba2a,.73);
    orb(collar.at(0,.01,.561),.123,0xffb618,.72);orb(collar.at(0,.022,.609),.082,0x1bd4ea);
  }
  if(light){
   for(int i=0;i<94;i++){
    float u=i/94.f;float a=32*u;
    float r=.846-.496*u;V p=neck(u);
    p.y=.64f+u*3.05f;p.z*=u*.6f; p.x*=u;
    int cs[]={0xff434b,0xfff4aa,0x3dffff,0xff9f35};
    orb(m.at(p.x+r*sinf(a),p.y,p.z+r*cosf(a)),.046+.016*sin(t*13+i*7),cs[i%4],-1,12);
   }
  }
  T h=m.at(head.x,head.y,head.z).ry(turn).rx(tilt).rz(tiltHead);
  mouth(h,skin);
 }
};
