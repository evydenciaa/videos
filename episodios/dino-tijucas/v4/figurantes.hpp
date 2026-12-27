#pragma once
#include "praca.hpp"
struct Actors:Riverside{
 using Riverside::Riverside;
 void menina(bool adult=false,T assento={},bool viagem=false){
  int hair=0x532338,skin=0xffac74,shade=0xc64f32,shirt=0xffb012,jeans=0x2865a1,denim=0x3b87ba,shoe=0xe6383b;
  float size=adult?1.14:.78,bob=.023*sinf(5*t);
  T b=T{}.at(1.781,.598,-.044).ry(-.18).scale(size);
  if(viagem)b=assento;
  T tr=b.at(0,.055,0).rx(.035f-.074f*sin(t*3.2f)).rz(.039*sinf(t*4.8f));
  float ht=adult?.783:.6;
  ell(b.at(0,.026,0),.238,.189,.218,jeans,.15,30);
  T torso=tr.at(0,ht*.49+bob,0);
  if(adult){shirt=0xffba49;jeans=0x245074;denim=0x427e9f;hair=0x482637;}
  ell(torso,.239,ht*.55,.179,shirt,.12,32);
  box(torso.at(0,-.06,.143),{.159,.182,.045},.04,jeans);
  box(torso.at(0,-.092,.192),{.104,.061,.012},.01,denim);
  for(float k:{-1,1}){
   T strap=torso.at(k*.142,.132,.116).rx(-.18).rz(-.084*k);
   box(strap,{.034,.14,.037},.016,denim);
   orb(strap.at(0,-.078,.048),.023,0xffd461,.28,14);
   if(!viagem){
   T leg=b.at(.129*k,.045,.088).ry(k*.14);
   float phase=sin(6.6*t+k*1.54), kneeZ=adult?.416:.337;
   limb(leg,{0,0,0},{0,-.005,kneeZ},.111,.101,jeans,18);
   T shin=leg.at(0,-.01,kneeZ).rx(-.26-.21*phase);
   limb(shin,{0,0,0},{0,-.339f,.02},.103,.073,jeans,18);
   pole(shin,{0,-.266f,.019},{0,-.314f,.02},.09,.089,denim,.12,18);
   T foot=shin.at(0,-.41,.026).rx(.16);
   ell(foot.at(0,0,.041),.098,.091,.192,adult?cream:shoe,.22,28);
   ell(foot.at(0,-.043,.052),.105,.061,.204,0xffe4be,.11,28);
   for(int i=0;i<3;i++)tube(foot,{-.055f,.072f-.012f*i,.054f+i*.032f},{.055f,.072f-.012f*i,.054f+i*.032f},.009,cream);
   }
   float wave=0;
   if(k>0)wave=viagem?(.65+.35*sinf(clockT*5)):win(2.42,4.4,.48)+win(51.61,53.16,.39)+win(53.16,55,.39);
   T arm=tr.at(.224*k,ht*.74+bob,0);
   V elbow{.135f*k,-.263f+.235f*wave,.05f+.033f*sinf(t*2)};
   V hand{(.106f+.185f*wave+wave*.1f*sinf(t*13))*k,-.466f+.813f*wave,.211f};
   limb(arm,{0,0,0},elbow,.077,.063,skin,16);limb(arm,elbow,hand,.062,.055,skin,16);
   limb(arm,{0,0,0},elbow*.38,.105,.096,shirt,20);
   T m=arm.at(hand.x,hand.y,hand.z).rz((1-wave)*k*2.78+wave*.293*sin(t*13));
   ell(m,.08,.083,.047,skin);
   for(int u=-1;u<2;u++)limb(m,{.032f*u,.047,0},{.056f*u,.138f-.02f*abs(u),0},.019,.018,skin);
   limb(m,{-.055f*k,.012f,0},{-.099f*k,.061f,0},.029,.02,skin);
  }
  limb(torso,{0,.154,0},{0,.395,0},.08,.075,skin);
  float glance=win(2.19,3.77,.49)+win(51.43,52.98,.41)+win(53.28,54.32,.3);
  if(viagem)glance=.3f+.29f*cosf(clockT*4);
  T h=tr.at(0,ht+.264+bob,.017).ry(-.07f-.67f*glance+.1f*sinf(4.22*t)).rx(-.31*glance+.057*sinf(t*4.5)).rz(-.094f+.098f*sinf(t*4)).scale(adult?.81:1);
  ell(h.at(0,.032,-.073),.41,.422,.374,hair,.18,40);
  ell(h,adult?.338f:.361f,adult?.401f:.381f,.345,skin,.1,42);
  if(adult){
   // Brincos, franja e o mesmo macacão da infância na silhueta adulta.
   for(float k:{-1,1}) {
    ell(h.at(.33*k,-.14,.014),.049,.071,.022,0xffcd65,.71,24);
    ell(h.at(.33*k,-.14,.031),.028,.044,.016,0x177874,.33,18);
    ell(h.at(.265*k,-.295,-.261).rz(-.21*k),.173,.411,.249,hair,.16,30);
    for(int j=0;j<3;j++){
     float a=.30f+j*.048f;
     curve(h,{k*.29f,.28f,-.015},{k*.47f,.11f,-.036},{k*a,-.35f,.024},{k*.389f,-.551f,-.111f},
        .018f,.006f,0x6e3940,18,.17f,9);
    }
   }
  }
  float smile=.24f+.35f*waveHi()+.11f*sinf(t*6);
  ell(h.at(0,-.071,.333),.048,.035,.029,0xf68b60,.17);
  grin(h.at(0,-.151,.31).scale(.514),smile,.38);
  for(float k:{-1,1}){
   orb(h.at(.352*k,-.039,-.01),.069,skin);
   orb(h.at(.358*k,-.099,.026),.025,0xffcd52,.6);
   T eye=h.at(.137*k,.011,.291).ry(k*.325);
   float op=blink(t,3.473f)*blink(t,52.12f)*blink(t,54.08f);
   ell(eye,adult?.079:.091,(adult?.096:.111)*op,.046,cream,.1,26);
   if(op>.24){
    T pupil=eye.at(-.015*k-.016*glance,.017*glance,.025);
    ell(pupil,adult?.059:.066,(adult?.074:.085)*op,.041,0x51202b,.12,26);
    ell(pupil.at(0,.003,.016),adult?.046:.053,(adult?.059:.069)*op,.031,0x23172a,.13,22);
    orb(pupil.at(-.017,.029,.044),.017,0xffffff,-1,14);
   }
   curve(eye,{-.079,.13,.001},{-.051,.165,.024},{.026,.164,.014},{.068,.134,-.007},.013,.011,hair);
   ell(eye.at(.037*k,-.112,-.006),.061,.031,.017,0xfa8063,.06,18);
   if(!adult){
    T pony=h.at(k*.33,.057,-.129).rz(.16*k*sin(t*7));
    orb(pony,.104,shoe);
    for(int j=0;j<4;j++)ell(pony.at(k*(.136+.024*sin(j*1.6)),-j*.072,-.025*j),.149-.016*j,.141,.135,hair,.16,20);
   }else{
    ell(h.at(.29*k,-.09,-.151),.15,.364,.246,hair,.13,24);
    ell(h.at(.276*k,-.347,-.124).rz(-.4*k),.155,.248,.187,hair,.175,24);
   }
   T fringe=h.at(.20*k,.223,.177).rz(-.615*k);
   ell(fringe,.125,.218,.126,hair,.18,26);
  }
  ell(h.at(-.068,.313,.169).rz(.36),.259,.122,.169,hair,.2,30);
  if(adult)orb(h.at(.019,.386,-.166),.219,hair,.15,30);
 }
 float waveHi(){return win(2.49,4.27,.5)+win(51.61,54.83,.7);}
 void polaroid(T b,float motion){
  int coral=0xff572d;
  box(b,{.48,.33,.192},.095,coral,.32);
  box(b.at(0,-.03,.146),{.463,.246,.07},.064,0xff8b4b,.16);
  box(b.at(.276,.198,.184),{.16,.093,.054},.027,cream);
  box(b.at(.279,.199,.205),{.135,.062,.048},.023,0x19334a);
  box(b.at(-.271,.235,.177),{.114,.055,.041},.021,0xffefb7,-1);
  box(b.at(0,-.276,.199),{.355,.018,.032},.014,coal);
  orb(b.at(-.328,.332-.04*motion,.024),.071,0xffcd42,.35);
  T lens=b.at(-.041,-.018,.272+.062*motion);
  for(int j=0;j<5;j++)ell(lens.at(0,0,j*.038),.24f-.032*j,.24f-.032*j,.083,j==0?cream:j==1?coal:j==2?0x355b65:j==3?0x081833:0x1a384b,.54,40);
  orb(lens.at(-.054,.058,.216),.026,0xfff5c9,-1,16);
  orb(lens.at(.014,.013,.238),.013,0xffde81,-1,14);
  for(float s:{-1,1})for(int j=0;j<3;j++){
   T f=b.at(s*(.437+.017*sin(8*t+j)),.084-.102*j,.125);
   ell(f.ry(.41*s),.118,.058,.121,jade,.12,18);
   ell(f.at(-.053*s,-.02,.081),.049,.027,.039,warm,.09);
  }
 }
};
