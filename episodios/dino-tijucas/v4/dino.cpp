#include "sequencias.hpp"
struct Movie:Scenes{
 using Scenes::Scenes;
 #include "vale.hpp"
 void shot(float time,float amplitude){
  t=time;amp=amplitude;
  gold=win(9.19,26.62,.2)*.49f+win(45.66,60.3,1.5)*.72f;
  night=win(42.61,44.18,.14);
  storm=win(36.67,41.19,.24);
  haze=mix(mix(mix(rgb(0xffefd2),rgb(0xffbf86),gold),rgb(0x30496e),night),rgb(0xb6c9d9),storm);
  act();
  if(shotId>=35&&shotId<=40)viagem();
  else if(t>=9.2&&t<17.26)drive();
  else if(t>=17.26&&t<21.6)mato();
  else if(t>=21.6&&t<26.6)cheque();
  else if(t>=26.6&&t<32)build();
  else{
   V eye,aim;float lens=1.36f,roll=.012f*sinf(4*t);
   bool pair=false,prop=false;
   auto cu=[&](float lateral,float height,float dist,float offset=.16f){
    aim=face+V{0,-offset,.02};eye=face+V{lateral,height,dist};
   };
   if(shotId==34){eye={1.24f-.59f*progress,.468f+.11f*progress,2.79f};aim={0,.58f,.12f};lens=1.27f;}
   else if(t<1.2f){
     float a=span(.02,1.18);cu(.64f-.61f*a,.23f+.24f*a,1.99f+1.05f*a,.12);roll=-.111f+.19f*a;
   }else if(t<2.43){
     float a=span(1.2,2.431);
     eye={3.63f-.61f*a,.492f+.902f*a,2.57f+1.87f*a};aim={2.77f-1.48f*a,.51f+1.13f*a,.74f-.48f*a};lens=1.01+.23*a;
     pair=true;
   }else if(t<4.2||t>=51.7&&t<54.85){
     pair=true;float a=t<4.2?span(2.43,4.2):span(51.7,54.85);
     eye={2.33f-a*.81f,1.49f+a*.38f,4.86f-.39f*a};aim={1.352f,1.647f+.109f*a,.12f};lens=1.63f;
     if(t>=53.1){aim.y+=.138f;eye.y+=.136f;}
   }else if(t<5.32){
     eye={.482f-.71f*span(4.2,5.3),3.37f,4.41f-.495f*span(4.2,5.3)};aim={0,2.73,.58};prop=true;lens=1.44;
   }else if(t<6.4){
     cu(-.255+.59*span(5.32,6.4),.232,3.3,.66);lens=1.37;
   }else if(t<9.2){
     float a=span(6.4,8.62),b=span(8.76,9.21);
     eye={1.42f-3.1f*a,2.94f+.61f*a,5.07f-.45f*a};aim={head.x*.59f,2.29f+.42f*a,.29f};
     eye=mix(eye,face+V{-.52,.22,1.09},b);aim=mix(aim,face+V{-.275,.216,0},b);lens=1.362f+.23*b;roll=.037f-.11f*b;
   }else if(t<36.9){
     float a=span(32.f,36.87);cu(-1.33f+2.85f*a,.11f+.48f*a,3.33f+.77f*a,.58f);
     if(t>=35.18){float k=span(35.18,36.9);eye={1.07f-.03f*k,3.25f+k,5.11f};aim={0,2.21f-.88f*k,.17};lens=1.29;}
   }else if(t<41.16){
     float a=span(36.9,39.07);eye={2.32f-1.06f*a,.55f+.38f*a,2.84f+a*2.43f};aim={.12f,.656f+1.16f*a,.22};lens=1.24f;
     if(t>39.7){cu(-1.35f+.41f*span(39.7,41.17),.291,3.81f-.51f*span(39.75,41.16),.532);lens=1.38;}
   }else if(t<45.67){
     float a=span(41.16,45.67);eye={-1.23f+2.62f*a,2.99f+.18f*cosf(t*4),5.38f-.73f*a};
     aim={head.x*.55f,2.64f,.34};lens=1.43f;
     if(mask){cu(.486f+.466f*sin(t*2),.501,3.24f-.32f*span(44.14,45.67),.383);}
   }else if(t<47.39){cu(-1.22+.37*span(45.67,47.39),.39,4.07,.71);}
   else if(t<51.7){
     float a=span(47.39,51.7);float x=-.33f+a*.78f;
     eye={5.83f*sinf(x),2.99f-.34f*a,5.83f*cosf(x)};aim={.06f,2.45f,.16f};lens=1.36f;
   }else if(t<56){
     cu(.77f-.395f*span(54.85,56),.36,3.19,.37);
   }else{
     float a=span(56.01,59.8);cu(.577f-.89f*a,.28+.24*a,3.03f-.21f*a,.92f-.19f*a);
   }
   camera(eye,aim,lens,roll);
   env();reptile(T{});
   if(pair)menina(shotId==45);
   if(prop)polaroid(T{}.at(.017,2.38+.116*span(4.2,4.77),1.37).rz(-.09+.16*span(4.4,5.2)).scale(1.16),bump(5.19,.093));
   if(momo)confetti();
  }
  output();
 }
};
int main(int argc,char**argv){
 #ifdef _WIN32
 _setmode(_fileno(stdout),_O_BINARY);
 #endif
 if(argc<4)return 1;
 int w=atoi(argv[1]),i=atoi(argv[2]),n=atoi(argv[3]);
 struct Pose {float t,p;int id;};
 ifstream cut("som/pose.txt"),voice("som/boca.txt");
 vector<Pose> poses;vector<float> amps;
 Pose pose;float amp;
 while(cut>>pose.t>>pose.p>>pose.id)poses.push_back(pose);
 while(voice>>amp)amps.push_back(amp);
 if(i<0||w<90||w%9||i+n>poses.size()||n<1||amps.size()!=poses.size())return 1;
 Movie f(w);
 for(int j=i;j<i+n;j++){
  f.frame=j;f.clockT=j/30.f;f.shotId=poses[j].id;f.progress=poses[j].p;
  f.shot(poses[j].t,amps[j]);
 }
}
