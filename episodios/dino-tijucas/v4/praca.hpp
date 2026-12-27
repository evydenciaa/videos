#pragma once
#include "personagem.hpp"
struct Riverside:Mascote{
 using Mascote::Mascote;
 void tree(T b,int id,bool fir=false){
  pole(b,{0,0,0},{0,4.2,0},.154,.045,0x724033,.08,9);
  if(fir){
   for(int i=0;i<14;i++){
    float w=1.4-.082*i,cy=1.28+i*.379;
    T m=b.at(0,cy,0).ry(i*3.3);
    pole(m,{0,0,0},{0,1.45,0},w,.035,blend(0x124041,0x5aa145,i/14.f),.025,14);
    for(int k=0;k<8;k++){
     T branch=m.ry(k*pi/4).rz(.2);
     ell(branch.at(w*.766,.14,0),w*.426,.176,w*.35,blend(0x105243,0x5d9444,(i+hashf(i*13+k)*4)/17.f),.055,10);
    }
   }return;
  }
  for(int i=0;i<6;i++){
   T k=b.ry(1.91*i+id).at(0,1.6,0).rz(.3+.35*hashf(42*i+id));
   pole(k,{0,0,0},{0,1.84,0},.106,.02,0x663c32,.04,8);
   for(int n=0;n<4;n++){
    T m=k.at(.07*sinf(clockT*1.85+id+n)+.67*hashf(i+71*n)-.29,1.81+hashf(i*8+n),.7*hashf(i*33+n)-.35).rz(i*.4+n);
    int c=blend(id%4?0x146346:0x9f5b19,id%4?0xa4c837:0xffbb30,.91*hashf(i*15+n*41+id));
    ell(m,.655,.91,.82,c,.06,16);
    for(int j=0;j<5;j++){
     float phi=i*2.f+j*2.4f+n;
     T tuft=m.at(.49f*cosf(phi),.45f*sinf(phi*1.1f),.61f*sinf(phi));
     ell(tuft,.31,.34,.29,blend(c,0xbed655,.06f+.1f*hashf(j+n*13)),.067,12);
     if((tuft.o-eye).len()<12.f)for(int q=0;q<7;q++){
      float a=q*2.399f+.21f*sinf(1.8f*clockT+j);
      T leafPose=tuft.at(.33f*cosf(a),.31f*sinf(a),.12f+.12f*sinf(q*4)).rz(a+.5f);
      ell(leafPose,.16,.061,.043,blend(c,0xbed655,.19+.28*hashf(id+q+j)),.025,7);
     }
    }
   }
  }
 }
 void grass(V v,int seed,float sc){
  V l{.033f*sc,0,0};V b=v+V{.053f*sc*sinf(seed),sc*(.04f+.1f*hashf(seed)),.017f};
  V c=rgb(blend(0x4f8c31,0xe4db52,hashf(seed+45)));
  tri(project(v-l,Y,c*.57,.01),project(v+l,Y,c*.57,.01),project(b,Y,c,.07));
 }
 void env(bool rural=false,bool travel=false){
  T g;
  bool flood=t>=36.89&&t<41.16;float seaH=flood?.03f+.292f*span(36.9,39.45):0;
  // Plano do gramado, calçada e rio ondulante em coordenadas de mundo.
  for(int y=0;y<h;y++){
   V ray=front+up*((h*.5f-y)/focal);
   for(int x=0;x<w;x++){
    V r=ray+right*((x-w*.5f)/focal);
    if(r.y>=-.0001)continue;
    float dep=(seaH-eye.y)/r.y;
    if(dep<=0)continue;
    V p=eye+r*dep;
    float X=p.x,Z=p.z;
    float distant=sat((dep-focus-1)*.026f);
    V col;float n=hashf(int(floorf(X*73))*892+int(floorf(Z*104))*617);
    if(flood||(!travel&&!rural&&Z<-3.21&&Z>-19.8)){
     float drift=sinf(X*5.1f+Z*2.29f+t*1.84f)+.3f*sinf(X*13.f+1.39f*t);
     float phase=29*Z+2.3f*sinf(1.8f*X+.92f*t)+1.8f*t+1.28f*drift;
     float wave=sinf(phase)*.39f+.31f*cosf(phase*2+X*.23f)+.295f*cosf(Z*9.42f-X*1.14f+t*2.f);
     float spec=.45+.42*wave+.162*sinf(Z*3.3f+X*.34f);
     col=mix(rgb(flood?0x63554a:0x317d98),rgb(flood?0xb4b1a0:0x86dadd),sat(spec));
     if(flood)col=mix(col,rgb(0x162c38),.4*soft(1.1f-sq(X*.83f)-abs(Z)*.25f));
     col=mix(col,rgb(0xffffcf),soft((spec-.682f)*6)*.89f);
     float glitter=soft((wave+.24f*drift-.71f)*4.1f)*soft(1.25f-sq((X+1.34f+.19f*Z)*.68f));
     col=mix(col,rgb(0xffefbc),glitter*(.44f+.5f*gold));
     if(!flood) col=mix(col,rgb(0x167576),.18f+.14f*sinf(3.6f*X+wave));
     if(flood){float dist=sqrt(sq(abs(X)-.52f)+sq(Z-.137f));float q=frac(dist*2.8f-t*.98f);if(dist> .22f && dist<1.19f)col=mix(col,rgb(0xd6e6e5),soft(1-q*10)*.72f);}
    }else{
     col=mix(rgb(0x70a447),rgb(0xb6bd42),sat(.41f+.28f*sinf(X*1.18+Z*1.76)+.17f*sinf(X*4.1f)+n*.14f));
     col=col*(.894f+.192f*n);
     if(!rural&&!travel&&(Z>2.38||Z< -2.84f||X< -3.4f)){
      col=rgb(0xddbb99)*(.91f+.13f*n);
      if(frac((X+.22f*int(Z*2.5f))*2)<.028f||frac(Z*2.5f)<.034f)col=col*.79;
      if(Z>3.76){
       col=rgb(0x526474)*(.90+.16*n);
       if(Z<3.86||(abs(Z-6.93)<.052f && frac(X*.28f)<.54f))col=rgb(0xf4dc96);
       if(shotId==35||shotId==37||shotId==38)col=col*(1-.58f*soft(2.f-sq((X-(-6.f+progress*12.f))*.52f)-sq((Z-5.34f)*.93f)));
      }
     }
     float ax=X;
     if(travel){
      ax-=1.05*sinf(.34f*Z);
      if(abs(ax)<2.24){col=rgb(0xb9784b)*(.94f+.12f*n);
       if(abs(ax)>2.03||abs(ax)<.057&&frac(Z*.55)<.56)col=rgb(0xffe1a3);}
      float s=soft(2.14-sq(ax*.76f)-sq((Z-(t-12)*5.35)*.62f));col=col*(1-.56*s);
     }else{
      float d=sq((X-.031f)*.95f)+sq((Z-.08f)*1.18f);
      float shade=.41f*soft(1.62f-d);
      float tailz=-.213f+.333f*(X-1.57f)+.239f*sq(X-1.57f);
      if(X>0&&X<3.6)shade=max(shade,.52f*soft(1.34f-sq((Z-tailz)*2.63f)));
      shade=max(shade,.28f*soft(1.4f-sq((X-.88f)*.714f)-sq((Z+.585f)*1.14f)));
      shade=max(shade,.49f*soft(1.18f-sq((abs(X)-.525f)*3.4f)-sq((Z-.164f)*2.4f)));
      // Sombra curta dos dedos e das solas no gramado.
      shade=max(shade,.67f*soft(1.06f-sq((abs(X)-.51f)*3.2f)-sq((Z-.37f)*2.93f)));
      if(!rural && Z<2.4f) shade=max(shade,.27f*soft(1.8f-sq((X-1.36f)*.52f)-sq((Z+.86f)*1.29f)));
      col=col*(1-shade);
     }
    }
    col=col*(V{1,1,1}-V{.38,.23,.11}*storm-V{.72,.67,.29}*night+V{.11,-.05,-.16}*gold);
    zbuf[y*w+x]={mix(col,haze,distant),dep};
   }
  }
  for(int i=-8;i<=8;i++){
   float x=i*5.4;
   int id=i+14;
   ell(g.at(x,-1.9,travel?-33.f:-28.f),7,4.3+hashf(id+7)*4,7,0x245f69,.04,14);
   ell(g.at(x-1.7,-1.79,travel?-28.f:-21.5f),4.7,2.94+hashf(id)*1.97,3,0x387958,.045,14);
   if(!travel){
    for(int k=0;k<3;k++)ell(g.at(x+k*1.8,.14,-18.77),1.44,.59+hashf(i*51+k)*.54,1.1,0x478f4a,.12,10);
   }
   if((i+9)%2){
    float cy=5.4f+3*hashf(i*12);
    T b=g.at(x+.21*t,cy,travel?-26.f:-16.2f);
    for(int a=-2;a<=2;a++)ell(b.at(a*.96,0,0),1.58,.98+hashf(i+a)*.48-.29*abs(a),.86,night>.6f?0x3f5180:0xfffaee,.04,14);
   }
  }
  if(night>.1f)for(int j=0;j<150;j++)orb(g.at(hashf(j+76)*42-21,3+hashf(j+355)*16,-10),.019+.014*hashf(j),0xffe387,-1,8);
  if(rural||travel){
   for(int s:{-1,1})for(int i=-10;i<=10;i++){
     float z=travel?3.7f*i:i*2.8f;
     float x=s*(4.2f+hashf(i+74*s)*2.47f);
     if(z>eye.z-.07f)continue;
     tree(g.at(x,0,z).scale(.64+.48*hashf(i*31+s)),i+65,s>0&&i%3==0);
   }
   if(rural)for(int i=-5;i<6;i++)tree(g.at(2.28*i,0,-3.82-hashf(i)*3).scale(.88+hashf(i)*.66),i+24);
  }else{
   // Casas do outro lado do rio e telhados de cerâmica.
   for(int j=-7;j<=7;j++){
    float x=3.31f*j,ht=.78f+.84f*hashf(j*132+54);
    T home=g.at(x,ht,-17.8f);
    box(home,{1.28f,ht,.94f},.02,blend(0xffd986,0xfff5de,hashf(72+j)),.1);
    for(int s:{-1,1}){
     box(home.at(.69f*s,ht+.18,0).rz(-.32f*s),{.79f,.076f,1.12f},.04,0xa34e35);
     box(home.at(.59f*s,.19f,.954),{.29f,.39f,.046f},.02,night>.5f?0xffdb73:0x266072,.13f);
    }
   }
   // Balaustrada vazada e bancos da Beira-Rio.
   for(int j=-28;j<29;j++){
    float x=j*.72;
    box(g.at(x,.379,-3.075),{.067,.362,.091},.019,0xfbf4d9,.06);
    if(j%4==0)box(g.at(x,.415,-3.075),{.131,.416,.14},.027,0xfff9e6,.09);
   }
   for(int j=-6;j<7;j++)for(float y:{.116f,.744f})box(g.at(2.88*j+1.44,y,-3.075),{1.449,.063,.124},.026,0xfff7e4,.17);
   tree(g.at(3.36,0,-2.44).scale(1.05),19,true);
   tree(g.at(-3.48,0,-1.77).scale(1.32),13);
   for(int j:{-2,-1,1,2}){
    tree(g.at(j*6.5,0,-1.57).scale(1.17),4+j,j==-2);
    lamp(g.at(j*4.95,0,-2.39));
   }
   for(float s:{-1,1}){
    T b=g.at(s*2.55,0,-1.83).ry(-.02*s);
    for(float j:{-1,1}){
     box(b.at(j*.618,.213,0),{.052,.21,.21},.025,0x273534);
     box(b.at(j*.618,.577,-.181).rx(-.128),{.04,.31,.04},.016,0x3a4142);
    }
    for(int i=-1;i<=1;i++){
     box(b.at(0,.426,i*.124),{.813,.035,.052},.013,0xae4d21);
     box(b.at(0,.708+i*.116,-.138-i*.016),{.813,.047,.027},.013,0xa75025);
    }
   }
  }
  for(int i=0;i<1580;i++){
    float x=hashf(19*i+34)*9-3.45;float z=hashf(i+356)*5-2.77;
    if(!travel||abs(x)>2.5)grass({x,0,z},i,.36+.5*hashf(i+83));
  }
  if(!travel&&!flood)for(int i=0;i<126;i++){
    float x=hashf(i+226)*7-3.1,z=hashf(i*3+45)*4.91-2.67;
    if(sq(x)+sq(z)<2.91||x>0&&z>-.7&&z<1.4)continue;
    ell(g.at(x,.067,z),.044,.026,.047,i%3?0xfff7cb:0xffbf18,.1,8);
  }
 }
};
