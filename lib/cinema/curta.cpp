#include "elenco.hpp"
struct Film:World{
 using World::World;
 void street(float t,float shift){
  // Rua estilizada com fachadas, copas de árvores e montanhas em planos independentes.
  T g;
  for(int i=-4;i<=4;i++){
   float x=5*i;
   ball(g.at(x,-1,-18),{6,5+2*sinf(i*7),6},0x339895,.1,18);
   ball(g.at(x+1,5+cosf(i*7),-12),{2,.63,.95},0xfff8dd,.18,14);
   ball(g.at(x,5.3+cosf(i*7),-12),{1,.93,.95},0xfff8dd,.18,14);
  }
  #pragma omp parallel for schedule(static)
  for(int y=0;y<h;y++)for(int x=0;x<w;x++){
   V ray=front+right*((x-w*.5f)/focal)+up*((h*.5f-y)/focal);
   if(ray.y>-.0001f)continue;
   float d=-eye.y/ray.y;V m=eye+ray*d;
   if(d>=zbuf[y*w+x].d)continue;
   float lane=fabs(m.x),z=m.z-shift;
   V c=rgb(0x515978);
   if(lane>3)c=rgb(0xf8c6a5);
   if(fabsf(lane-2)<.06f && frac(z/1.56f)<.52f)c=rgb(butter);
   if(fabsf(lane-2.82f)<.032f)c=rgb(0xf6bc73);
   float shadow=1-.48f*soft(1.56f-sq(m.x*.98f)-sq(m.z*.78f))-.17f*soft(2.1f-sq(m.x*.87f)-sq(m.z*.74f));
   shadow-=.19f*soft(1.42f-sq((lane-.96f)*4.8f)-sq((abs(m.z)-.95f)*3.4f));
   zbuf[y*w+x]={mix(c*shadow,rgb(0xffe0be),sat((d-focus-2)*.037f)),d};
  }
  for(int i=-12;i<9;i++){
   float z=i*1.5f+fmod(shift,1.5f);

   for(float k:{-1,1}){

    if(abs(eye.x)>1.8f && z>1.45f)continue;
    box(g.at(k*3.55,0,z),{.55,.122,.746},.04,0xedb797,.2);
   }
  }
  for(int i=-5;i<=2;i++)for(float side:{-1,1}){
   int c[]={0xf19b58,0x22aab0,0xffcd65,0xe96e54};
   if(4*i+fmod(shift,4.f)>1.5f && eye.x*side>1.9f)continue;
   T b=g.at(side*5.15,0,4*i+fmod(shift,4.f)).ry(-side*pi/2);
   float h=2.55+.9f*sin(i*8.f+side);
   box(b.at(0,h*.5f,0),{1.68f,h*.5f,1.23f},.074,c[(i+8)%4]);
   box(b.at(0,h,0),{1.8,.125,1.43},.095,0xc95035);
   for(int j=-1;j<2;j++){
    box(b.at(j*.93,.82,1.24),{.336,.656,.045},.025,0xfff3ca);
    box(b.at(j*.93,.81,1.28),{.278,.594,.034},.023,0x284a59);
   }
   for(int j=0;j<10;j++)box(b.at(.32*j-1.44,1.56,1.45).rx(.42),{.16,.07,.344},.058,j%2?butter:coral);
   tube(b,{1.8f,0,1.58f},{1.8f,2,1.58f},.086,0x843e2a);
   ball(b.at(1.79,2.35,1.58),{.77,.953,.716},0x288b54,.16,18);
   ball(b.at(1.55,2.05,1.58),{.55,.613,.756},0x59b84d,.16,18);
  }
  for(int i=0;i<8;i++){
   T p=g.at((i-3.5f)*2.7,0,-9.65+sin(i*7.0));
   float h=1.97+.55*cos(i*5.);
   box(p.at(0,h*.5,0),{1.31f,h*.5f,.9f},.07,i%2?0xffb550:0xa8dcbc);
   box(p.at(0,h,0),{1.34,.13,1},.07,0xd15844);
   for(int j=-1;j<2;j++)box(p.at(j*.74,.81,.9),{.22,.46,.035},.025,0x284a59);
  }
 }
 void swipe(float t){
  if(t<9.61||t>12.55)return;
  for(int i=0;i<19;i++){
   float p=(t-9.61f-i*.097f)/.88f;
   if(p<0||p>1)continue;
   T tr=T{}.at((i%2?1:-1)*(.69f+1.54f*p),-1+5*p,2.1f+(i%4)*.14f).rz(7*p+i).rx(8*p+i);
   box(tr,{.377,.463,.009},.005,butter);
   box(tr.at(0,.39,.009),{.37,.073,.01},.004,coral);
   for(int j=-1;j<=1;j++)box(tr.at(0,j*.11,.016),{.233,.012,.004},.002,sea);
  }
 }
 void shoot(float t,float amp) {
  float a=0,d=1;
  V from,aim{0,1,0};float roll=.0f, gaze=.25, ang=0,shift=t*5.2f;
  auto hit=[&](float time,float duration){return soft((t-time)/duration);};
  if(t<1.49){
   a=hit(0,.41);from={-.65f+.86f*a,1.18f+.23f*sin(t*3),4.35f-.56f*a+.35f*t};
   aim={0,.98f,1.15f};d=1.13f;roll=-.14f*(1-a)+.035f*t;
  }else if(t<3.41){
   a=hit(1.49,1.86);from={2.86f-a*2.05f,1.4f+.52f*a,4.46f-.5f*a};
   aim={0,1.03f,.57f};d=1.13f;gaze=.86f-.8f*a;roll=.085f;ang=.18f;
  }else if(t<4.32){
   from={-.28f,1.17f,4.04f+.16f*sin(9*t)};aim={0,.964f,1.34f};d=1.18f;roll=-.055;
  }else if(t<6.16){
   a=hit(4.32,.45);from={-.8f-.25f*cos(t*4),2.11f,5.81f-.76f*a};
   aim={.1f,1.32f,1.91f};d=1.33f;gaze=-.1f;roll=.085*sin(t*5);
  }else if(t<7.78){
   a=hit(6.16,1.58);from={-3.81f+2.34f*a,1.11f+.6f*a,2.81f+1.91f*a};aim={0,1.04f,.1f};d=1.04f;
   gaze=-.9f;ang=.1*sin(t*6);roll=-.12+.12*a;
  }else if(t<9.63){
   a=hit(7.78,1.79);from={.63f-.83f*a,2.86f-1.78f*a,4.68f-.98f*a};aim={0,1.07f,.93f};d=1.18f;roll=-.1f+.13f*a;
   gaze=sin(t*2.55f);
  }else if(t<11.81){
   a=hit(9.63,1.8);from={-1.86f+3.67f*a,2.15f,5.87f};aim={0,1.17f,.18f};d=1.02f;roll=.11f*cos(t*3);ang=.1*sin(t*4);
  }else if(t<14.82){
   a=hit(11.81,2.56);from={3.36f-3.38f*a,1.33f+.86f*a,4.31f+.37f*a};aim={.06f,1.22f,.36f};d=1.06f+.14f*a;
   gaze=.74f;ang=.14f*sin(t*4);roll=.085f*cos(t*3);
  }else if(t<16.81){
   a=hit(14.82,.83);from={-1.94f+1.79f*a,1.32f,4.59f-.54f*a};aim={0,1.11f,.76f};d=1.03f;roll=-.048f;
  }else{
   a=hit(16.81,1.75);from={1.85f-2.5f*a,2.35f-1.17f*a,5.67f-1.49f*a};aim={0,.98f,.4f+.75f*a};d=1.13f;roll=.14f-.28f*a;
   gaze=.57f-.38f*a;
  }
  camera(from,aim,d,roll);
  street(t,shift);
  T g;

  bug(g,t,amp,ang,gaze,13);
  if(t>=4.32&&t<6.16) {
   float v=hit(4.32,.46f)-hit(5.85,.31f);
   T doc=g.at(1.88-2.16*v,1.22+.092*sin(t*8),1.97+.46*v).ry(-.18).rz(.16*sin(t*7)-1.52*(1-v));
   paper(doc,t,v*.82);
  }
  if(t>=11.81&&t<16.81){
   float v=hit(11.81,.57)-hit(15.06,.43);
   paper(g.at(2.68-1.9*v,1.91+.1*sin(t*10),.61).ry(.14).rz(-.24+.12*sin(t*6)).scale(.61),t,.4+.3*cos(t*6));
  }
  swipe(t);
  if(t>=12.45&&t<15.8) for(int i=0;i<78;i++){
   float p=frac(t*.76+i*.3337),x=sin(i*12.4f);
   T tr=g.at(x*2.94,4.8f-p*5+.17*sin(i*2.74),cos(i*4.1)+.55).rz(t*8+i).ry(t*4);
   int colors[]={0xffb319,0xff5233,0x12cb9f,0xfaf3ca};
   box(tr,{.024,.065,.004},.001,colors[i%4]);
  }
  output();
 }
};
int main(int argc,char **argv){
 #ifdef _WIN32
 _setmode(_fileno(stdout),_O_BINARY);
 #endif
 if(argc<5){cerr<<"curta largura quadro_inicial quantidade arquivo_de_amplitudes\n";return 1;}
 int w=atoi(argv[1]),first=atoi(argv[2]),count=atoi(argv[3]);
 if(w<90||w>2160||w%9||first<0||count<1||first+count>570)return 1;
 Film f(w);float amp[570];ifstream track(argv[4]);
 for(float& value:amp)if(!(track>>value))return 2;
 for(int i=first;i<first+count;i++){
  float level=amp[i]*.7f+amp[max(i-1,0)]*.15f+amp[min(i+1,569)]*.15f;
  f.shoot(i/30.f,level);
 }
}
