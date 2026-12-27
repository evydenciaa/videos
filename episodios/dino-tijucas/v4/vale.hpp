// Viagem de férias. A janela da família espelha a descoberta de 1986.
// Incluído dentro de Movie; todas as distâncias estão em metros.
void perua(T b,bool detalhe){
 T k=b.at(0,.018f*sin(13*clockT),0).rz(.011f*sin(5*clockT));
 int azul=0x157c96,leite=0xffe8b4;
 box(k.at(0,.692,0),{2.10,.433,.864},.239,azul,.89);
 box(k.at(-.204,1.831,0),{1.657,.103,.906},.099,leite,.82);
 box(k.at(1.49,1.05,0),{.558,.109,.81},.105,azul,.92);
 box(k.at(-.23,1.08,-.78),{1.54,.18,.08},.063,0x104258,.1);
 box(k.at(-.21,1.47,-.827),{1.57,.322,.036},.061,0x376877,.45);
 box(k.at(1.344,1.454,0).rz(.451),{.055,.42,.78},.043,0x31607a,.83);
 for(int s:{-1,1}){
  for(float x:{-1.815f,-.274f,1.351f})
   tube(k,{x+.095f,1.09f,.823f*s},{x-(x>1?.144f:0.f),1.825f,.823f*s},.061,leite,.54);
  box(k.at(-.21,1.77,.827*s),{1.599,.042,.034},.032,0x382d31,.15);
  box(k.at(-.146,1.084,.851*s),{1.875,.041,.032},.03,leite,.73);
  box(k.at(0,.411,.862*s),{1.99,.044,.029},.016,metal,.73);
  for(int j:{-1,1}){
   if(!detalhe)wheel(b.at(j*1.357,.388,s*.831).ry(s*pi/2*-1),s*progress*30.6);
   box(k.at(.795*j-.46,.922,.877*s),{.134,.024,.026},.02,metal,.91);
   box(k.at(2.09*j,.57,0),{.074,.074,.913},.072,metal,.94);
   box(k.at(2.076*j,.917,s*.54),{.065,.093,.225},.058,j==1?0xffeca5:0xde3932,.66);
   box(k.at(.73*j-.12,1.39,-.58),{.118,.284,.254},.08,0x24374c,.14);
  }
  box(k.at(-.27,.757,.868*s),{.011,.295,.012},.01,0x0d4256,.21);
  tube(k,{1.31,1.16,.84f*s},{1.242,1.22,1.014f*s},.027,metal);
  box(k.at(1.196,1.28,1.03*s),{.077,.078,.152},.062,azul,.86);
  box(k.at(-.67,1.962,.58*s),{.971,.034,.044},.027,metal,.96);
 }
 // Bagagem, prancha, listras e fitas.
 box(k.at(-.684,2.097,0),{.74,.157,.51},.088,0xfba638,.27);
 ell(k.at(-.04,2.281,0),1.953,.067,.429,0xfc6041,.54,52);
 for(float x:{-1.09f,-.26f})box(k.at(x,2.19,0),{.033,.172,.518},.021,0x62394a,.1);
 // Poltrona e acabamentos das portas.
 for(float s:{-1.f,1.f}){
  box(k.at(.61,1.28,-.172),{.30,.25,.128},.07,0x37313a);
  box(k.at(-1.26,.946,.874*s),{.205,.036,.025},.017,0x174258,.42);
  for(int i=0;i<3;i++)box(k.at(-1.75+i*.078,.772,.865*s),{.016,.083,.013},.01,0x10384a);
  tube(k,{-.21f,1.11f,.856f*s},{-.21f,1.74f,.856f*s},.02f,0x152b37);
  box(k.at(0,.535,.864*s),{1.2,.014,.014},.01,0xf7b658,.72);
 }
 // Passageira de amarelo na janela. Banco e cinto ficam no mesmo referencial.
 box(k.at(-.94,1.225,-.15),{.46,.372,.11},.09,0x274358);
 menina(false,k.at(-.981,.905,.285).scale(.696f),true);
 tube(k,{-.777f,1.289f,.451f},{-1.147f,1.039f,.475f},.025,0x343044);
 // Motorista visto de costas, sem distração ao volante.
 T d=k.at(.615,1.464,.148).ry(pi*.5f);
 ell(d.at(0,-.295,0),.285,.271,.20,0x67364b,.16,26);
 ell(d,.187,.201,.201,0xe49666,.14,26);
 ell(d.at(0,.078,-.038),.19,.151,.191,0x41283c,.15,26);
}
void viagem(){
 float u=progress;
 gold=.68f;night=storm=0;
 float x=-6+12*u;
 V cam,aim;float lens=1.21;
 T carro=T{}.at(x,0,5.34);
 if(shotId==35){cam={x+3.84f,2.11f+.61f*u,11.59f};aim={x,1.42f,5.01f};lens=1.42f;}
 else if(shotId==36){cam={x-.395f-1.02f*u,1.65f,7.8f-.51f*u};aim={x-.94f,1.44f,5.754f};lens=1.42;}
 else if(shotId==37){cam={2.35f+1.17f*u,5.42f-2.24f*u,13.35f};aim={x*.44f,1.49f,3.33f};lens=1.18;}
 else if(shotId==38){cam={x+4.93f,1.19f+.58f*u,10.75f};aim={x-.02f,1.28f,5.14f};lens=1.35;}
 else if(shotId==39){cam={x,1.43f,5.95f};aim={x*.66f,2.16f,0};lens=1.05f;}
 else {cam={3.65f-7.2f*u,1.44f,4.9f};aim={.28f,2.29f,.1f};lens=1.264;}
 camera(cam,aim,lens,.014f*sinf(clockT*3));env();reptile(T{});
 if(shotId<39)perua(carro,shotId==36);
 if(shotId==39){
  T m=T{}.at(x,0,5.08);
  box(m.at(0,.88,0),{1.75,.186,.062},.039,0x122d3a,.38);
  box(m.at(0,2.04,0),{1.75,.136,.062},.061,0x1c3b45,.13);
  for(float s:{-1,1})box(m.at(s*.485,1.53,0).rz(-s*.08),{.066,.61,.062},.05,0x152837);
  box(m.at(0,1.063,0),{1.74,.017,.07},.011,0xeab46c,.56);
 }
}
