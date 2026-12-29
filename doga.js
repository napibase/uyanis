// Arazi, deniz, gök, bulut, sis, ağaç, ot ve yer izleri. Hepsi küçük gezegenin eğriliğine uyar.
import { THREE, U, SISV, SISF, RUZGAR, YERG, YERG_U, DB, YARICAP, YANSI, mal, SON, ORTAK, ISIK, P4, Suzgec, kadrajda, topla } from './temel.js?v=4cd6bd46'; import { YUZ_G, UZAK_DENIZ, KURE_U } from './kure.js?v=4cd6bd46';

// ---------- arazi ----------
// Sisin altında karanın boyu gizlenir, kıyı çizgisi uzaklık alanından gelir: seyrek ağda basamak yapmaz
const ARAZI_V = `
varying vec3 vP,vW; uniform vec4 uKes; varying vec4 vY,vA,vB; varying float vS;
void main(){ vec3 p=position; float e=max(smoothstep(.12,.72,kesif(p.xz)),.75*smoothstep(800.,1900.,uZ)); if(e<1.) p.y=mix(clamp(texture2D(uYer,kup(p.xz)).g*-.11,-4.,1.4)+max(p.y,0.)*.05+max(p.y-78.,0.)*.95,p.y,e);
  vec2 u=kup(p.xz); vY=texture2D(uY1,u); vA=texture2D(uQ1,u); vB=texture2D(uQ2,u); vS=gunesG(p.xz); vW=p;
#ifdef UZAK
  if(p.x>uKes.x+1.&&p.x<uKes.z-1.&&p.z>uKes.y+1.&&p.z<uKes.w-1.) p.y-=60.;
#endif
  vP=bend(p); ${SON} }`;
const ARAZI_F = `
#ifdef PISIR
varying vec2 vQ; vec3 vP,vW;
#else
varying vec3 vP,vW;
#endif
uniform sampler2D uPis;
#if !defined(DUSUK)&&!defined(UZAK)
${YANSI}
#endif
#ifdef UZAK
varying vec4 vY,vA,vB; varying float vS;
#define vY vY_
#define vA vA_
#define vB vB_
#define vS vS_
#else
varying vec4 vY,vA,vB; varying float vS;
#endif
void main(){ vec2 dW;
#ifdef UZAK
#undef vY
#undef vA
#undef vB
#undef vS
#ifdef PISIR
  dW=dk(vQ); vec2 pu=kup(vQ); vW=vec3(vQ.x,texture2D(uYer,pu).r,vQ.y); vP=vW; vec4 vY_=texture2D(uY1,pu), vA_=texture2D(uQ1,pu), vB_=texture2D(uQ2,pu); float vS_=1.;
#else
  dW=dk(vW.xz); vec4 vY_=vY, vA_=vA, vB_=vB; float vS_=vS;
  if(uZ<=90.){ // yerde yürürken uzak arazi: katman karışımı açılışta bir kez pişirildi, burada yalnız ışığı hesaplanır
    vec4 pk=texture2D(uPis,yr(vW.xz)/${DB}.+.5); mediump vec3 g=texture(uRenk,vec3(dW*.0127,21.)).rgb, c=pk.rgb*pk.rgb*(.80+.40*g.g); c*=.40+.60*dot(texture(uRenk,vec3(vec2(dW.x*.6-dW.y*.8,dW.x*.8+dW.y*.6)*.0531+.37,1.)).rgb,vec3(.73,.95,.42)); c*=mix(vec3(1.),vec3(.50,.47,.42),smoothstep(.05,.45,1.-uGunR.r/max(uGunR.b,1e-3))*pk.a); c*=1.-.34*uIslak.x*(1.-smoothstep(70.,240.,uZ));
    vec3 up=yukari(vP); vec2 e2=vY_.xy*2.-1.; vec3 n=normalize(vec3(e2.x,0.,e2.y)*(1.+(uAb-1.)*.7)+up*sqrt(max(.03,1.-dot(e2,e2)))); { float dg=smoothstep(.20,.55,vB_.g)*smoothstep(24.,56.,vW.y); if(dg>.01){ vec2 uk=(abs(n.x)>abs(n.z)?vW.zy:vW.xy)*vec2(.0120,.0075); mediump float ky=dot(lin(texture(uRenk,vec3(uk,4.)).rgb),vec3(.33)), k2=dot(lin(texture(uRenk,vec3(uk.yx*4.1+.3,5.)).rgb),vec3(.33)); c*=mix(1.,clamp(.22+ky*2.6+k2*1.5,.45,1.65),dg*.85); } } vec3 r=isik(c,n,vP,vS_,vY_.b*.87); r+=vec3(2.6,.42,.04)*(smoothstep(.92,1.,vA_.a)*smoothstep(.62,.8,g.g*.6+g.b*.5)*smoothstep(96.,120.,vW.y)*step(vB_.g,.01)*(1.+uN*1.5));
    float e=smoothstep(.30,.62,kesif(vW.xz)+(g.g-.5)*.16), zr=smoothstep(8.,52.,vW.y)*.80; r=pus(mix(uSis*(.86+.22*g.r),r,max(e,zr)),vP); gl_FragColor=vec4(ton(r),1.); return; }
  if(uZ>90.){ vec2 u=kup(vW.xz); vY_=texture2D(uY1,u); vA_=texture2D(uQ1,u); vB_=texture2D(uQ2,u); vS_=gunesG(vW.xz); }
#endif
#define vY vY_
#define vA vA_
#define vB vB_
#define vS vS_
#else
  dW=dk(vW.xz);
#endif
#ifdef PISIR
  float uzk=0.; vec3 up=vec3(0.,1.,0.); vec2 e2=vY.xy*2.-1.; float ny=sqrt(max(.03,1.-dot(e2,e2))); vec3 n=normalize(vec3(e2.x,ny,e2.y));
#else
  float uzk=smoothstep(180.,620.,uZ); vec3 up=yukari(vP); vec2 e2=vY.xy*2.-1.; float ny=sqrt(max(.03,1.-dot(e2,e2))); vec3 n=normalize(vec3(e2.x,0.,e2.y)*(1.+(uAb-1.)*.7)+up*ny);
#endif
  mediump vec3 g=texture(uRenk,vec3(dW*.0127,21.)).rgb, g2=texture(uRenk,vec3(dW*.0019+.37,21.)).rgb, g3=texture(uRenk,vec3(dW.yx*.117+.13,21.)).rgb; float h=vW.y; /* g3: karış karış oynayan sınır, otun toprağa karıştığı yer */
  mediump float dik=smoothstep(.84,.70,ny+(g.b-.5)*.14), bereket=smoothstep(.24,.66,vB.r+(g.r-.5)*.40+(g2.g-.5)*.35+(g3.r-.5)*.45), orman=smoothstep(.34,.60,vA.r+(g.g-.5)*.5), kurak=smoothstep(.30,.66,vA.g+(g.r-.5)*.35), dag=smoothstep(.22,.70,vB.g+(g.r-.5)*.45);
  mediump float kar=smoothstep(.34,.60,vA.b+(g.g-.5)*.4)*smoothstep(.60,.80,ny+(g.b-.5)*.12), kum=smoothstep(3.3,1.5,h+(g.g-.5)*2.4+(g2.r-.5)*1.2)*(1.-dik*.7), yol=smoothstep(.36,.62,vB.b+(g.b-.5)*.08+(g3.g-.5)*.30+(g3.b-.5)*.16), tar=smoothstep(.42,.52,vB.a+(g.b-.5)*.1), yan=smoothstep(.2,.6,vA.a+(g.g-.5)*.3);
  mediump vec4 wa=vec4(bereket,1.-bereket,0.,0.), wb=vec4(0.); float t=orman*.86*(1.-uzk); wa*=1.-t; wa.z=t; t=dag*.72; wa*=1.-t; wb.y=t; t=kurak; wa*=1.-t; wb*=1.-t; wb.z=t; t=yan*.9; wa*=1.-t; wb*=1.-t; wb.y+=t; t=tar*.96; wa*=1.-t; wb*=1.-t; wb.z+=t; mediump float yl=yol*.97*(1.-kar*.8); wa*=1.-yl; wb*=1.-yl; t=kum; wa*=1.-t; wb*=1.-t; yl*=1.-t; wa.w=t; t=kar; wa*=1.-t; wb*=1.-t; yl*=1.-t; wb.w=t;
  float fa=0., fb=0., ma=wa.x, mb=-1.; // en ağır iki katman
#define SEC(v,i) if(v>ma){ mb=ma; fb=fa; ma=v; fa=i; } else if(v>mb){ mb=v; fb=i; }
  SEC(wa.y,1.) SEC(wa.z,2.) SEC(wa.w,3.) SEC(wb.y,5.) SEC(wb.z,6.) SEC(wb.w,7.) SEC(yl,26.)
  vec2 uv=dW*.23;
#if !defined(DUSUK)&&!defined(UZAK)
  /* eğik bakılan yer: kısa kenara göre okunur, uzun kenar boyunca her karede başka noktadan. Kareler birleşince yer ufka kadar net kalır */
  vec2 gX=dFdx(uv), gY=dFdy(uv); { float a=dot(gX,gX), b=dot(gY,gY), k=clamp(sqrt(max(a,b)/max(min(a,b),1e-14)),1.,7.); bool x=a>b; uv+=(x?gX:gY)*((1.-1./k)*(esik()-.5)); if(x) gX/=k; else gY/=k; float m=exp2(uMb); gX*=m; gY*=m; }
#endif
  vec3 T0=vec3(1.06,1.02,.80), T1=vec3(1.02,.98,.86); // çimen kurudukça sararır
  mediump vec3 ka; float yu;
#if defined(DUSUK)||defined(UZAK)
  ka=lin(texture(uRenk,vec3(uv,fa)).rgb);
  float kk=smoothstep(-.22,.22,ma-mb+(g.b-.5)*.5); mediump vec3 kb=lin(texture(uRenk,vec3(uv,fb)).rgb); vec3 tn=vec3(0.); yu=.5;
#ifdef UZAK
  if(uZ>60.){ /* yukarıdan bakınca karo tekrarı desen olur: aynı yüzey bir de döndürülüp dört kat büyük okunur, ikisi karışır */
    vec2 u2=vec2(dW.x*.6-dW.y*.8,dW.x*.8+dW.y*.6)*.0573+.37; float w=smoothstep(60.,130.,uZ); mediump vec3 oa=lin(textureLod(uRenk,vec3(uv,fa),9.).rgb), ob=lin(textureLod(uRenk,vec3(uv,fb),9.).rgb), sa=lin(texture(uRenk,vec3(u2,fa)).rgb), sb=lin(texture(uRenk,vec3(u2,fb)).rgb); ka=mix(ka,mix(ka,sa,.62)*.62+oa*.38,w); kb=mix(kb,mix(kb,sb,.62)*.62+ob*.38,w); }
#endif
#else
  // kabartı yalnız yakında okunur, ikinci katman yalnız payı varsa: sınırda ağırlıkları zaten sıfırdır
  float yak=1.-smoothstep(uZ*.35+13.,uZ*.35+26.,length(vP-uKam)); vec4 ya=vec4(.5,.5,.5,0.), yb=ya; bool iki=mb>.03; ka=lin(textureGrad(uRenk,vec3(uv,fa),gX,gY).rgb); mediump vec3 kb=ka; if(iki) kb=lin(textureGrad(uRenk,vec3(uv,fb),gX,gY).rgb); if(yak>0.){ ya=mix(ya,textureGrad(uYuzey,vec3(uv,fa),gX,gY),yak); if(iki) yb=mix(yb,textureGrad(uYuzey,vec3(uv,fb),gX,gY),yak); }
  float ku=.22*g.b+.12*g2.g, ha=ya.b*.75+(fa==3.||fa==26.?ku:.12)+ma*1.6, hb=yb.b*.75+(fb==3.||fb==26.?ku:.12)+mb*1.6, mm=max(ha,hb)-.20, /* çakıl ve ot sınırda yüksekliğine göre öne çıkar */ kk=max(ha-mm,0.); kk/=kk+max(hb-mm,0.); vec3 tn=vec3(mix(yb.xy,ya.xy,kk)*2.-1.,0.);  yu=mix(yb.b,ya.b,kk);
  { float uzd=smoothstep(22.,60.,length(vP-uKam)); if(uzd>0.){ /* uzakta karo tekrarı desen olmasın: aynı yüzeyin döndürülmüş iri ölçülüsü karışır */ mat2 dn=mat2(.6,.8,-.8,.6)*.2309; vec2 u2=dn*uv+.37, g2x=dn*gX, g2y=dn*gY; ka=mix(ka,lin(textureGrad(uRenk,vec3(u2,fa),g2x,g2y).rgb),uzd*.45); if(iki) kb=mix(kb,lin(textureGrad(uRenk,vec3(u2,fb),g2x,g2y).rgb),uzd*.45); else kb=ka; } }
  { mediump vec3 iri=textureLod(uRenk,vec3(uv*.137+.31,fa),4.4).rgb/max(textureLod(uRenk,vec3(uv,fa),9.).rgb,vec3(.05)); ka*=.40+.60*iri*iri; } // iri leke: karo tekrarı göze batmaz, ince ayrıntı solmaz
#endif
  mediump float km=kk; mediump vec3 c=ka*km+kb*(1.-km); float ct=min(fa,fb)<1.5?1.:0.;
  c=mix(vec3(dot(c,vec3(.33,.45,.22))),c,.92); c*=mix(vec3(1.),mix(mix(vec3(1.00,.93,.78),vec3(.92,.92,.80),g2.b),vec3(.74,.80,.62),bereket),ct*(1.-max(max(kurak,yol),max(kum,kar)))); c*=.76+.42*g2.r; c*=mix(1.,.80+.40*g3.r,ct);
  c*=1.-.10*kum*(1.-uN); c=mix(c,c*vec3(1.02,.94,.86),kurak*.5*(1.-kum)); c=mix(c,vec3(dot(c,vec3(.33)))*vec3(.40,.37,.42),yan*(1.-kum*.5)); c=mix(c,vec3(dot(c,vec3(.4,.4,.2)))*mix(vec3(.74,.60,.45)*(.80+.36*g.g),vec3(.56,.44,.33),tar),tar*.92*(1.-kurak*.4)); c=mix(c,mix(vec3(dot(c,vec3(.33))),c,.8)*.88,orman*.8*(1.-uzk));
  if(tar>.01){ float s=dW.x*.82+dW.y*.57, o=sin(s*4.6); tn.xy+=vec2(.82,.57)*cos(s*4.6)*.55*tar; c*=mix(1.,.78+.3*o,tar); c=mix(c,vec3(.40,.275,.075)*(.75+.5*g.g),tar*smoothstep(-.35,.75,o+(g.b-.5)*1.2)*.78); }
  { vec3 ik=textureLod(uIk,yr(vW.xz)/${DB}.+.5,0.).rgb*1.992; c*=mix(ik,vec3(1.),max(max(kar,kum*(1.-kurak*.6)),max(tar,yol*.6))); } // iklimin tonu
  c*=mix(1.,.62,smoothstep(.9,.25,h)*step(.0,h)); // ıslak kum
#ifndef PISIR
  c*=mix(vec3(1.),vec3(.50,.47,.42),smoothstep(.05,.45,1.-uGunR.r/max(uGunR.b,1e-3))*max(kum,kar*.45));
#endif
  // ay ışığında kum kar gibi durmasın
  if(uzk>0.){ vec3 kp=mix(vec3(.030,.060,.020),vec3(.050,.085,.026),g.b); float o=smoothstep(.30,.55,vA.r+(g.b-.5)*.5)*(1.-kum)*(1.-kar)*(1.-dik); c=mix(c,kp*(.55+.9*g.g),o*uzk*.92); c*=mix(1.,.74+.52*g.b,uzk*.5); }
  vec3 Tx=vec3(1.,0.,0.),Bz=vec3(0.,0.,1.);
  if(dik>.01){ vec3 wD=vec3(dW.x,vW.y,dW.y); bool yx=abs(n.x)>abs(n.z); vec3 dx=dFdx(vW),dy=dFdy(vW); vec2 uc=(yx?wD.zy:wD.xy)*.105, gx=(yx?dx.zy:dx.xy)*.105, gy=(yx?dy.zy:dy.xy)*.105; float mb=exp2(uMb); gx*=mb; gy*=mb; mediump vec3 kc=lin(textureGrad(uRenk,vec3(uc,4.),gx,gy).rgb), k2=lin(textureGrad(uRenk,vec3(uc.yx*3.3+.2,5.),gx*3.3,gy*3.3).rgb); kc=mix(kc,kc*(.35+k2*2.6),.75*(1.-uzk)); float bnt=.5+.5*sin(h*.55+g.r*5.); kc*=mix(vec3(1.),mix(vec3(1.62,.98,.62),vec3(1.34,.72,.44),bnt),kurak); kc*=mix(vec3(1.),vec3(1.10,.98,.90),dag*.6); kc=mix(kc,vec3(dot(kc,vec3(.33)))*vec3(.48,.43,.46),yan); kc*=.78+.44*g2.g;
#if !defined(DUSUK)&&!defined(UZAK)
    vec3 yc=textureGrad(uYuzey,vec3(uc,4.),gx,gy).rgb; tn.xy*=1.-dik; vec3 Tc=normalize(cross(up,n)+vec3(1e-4)), Bc=cross(n,Tc); n=normalize(n+(Tc*(yc.x*2.-1.)+Bc*(yc.y*2.-1.))*dik*1.1*(1.-uzk*.8)); yu=mix(yu,yc.b,dik);
#endif
    c=mix(c,kc,dik); }
#ifdef PISIR
  gl_FragColor=vec4(sqrt(clamp(c,0.,1.)),clamp(max(kum,kar*.45),0.,1.)); return;
#endif
#if !defined(DUSUK)&&!defined(UZAK)
  n=normalize(n+(Tx*tn.x+Bz*tn.y)*(1.15-.9*uzk));
#endif
  #ifdef UZAK
  float ndl=dot(n,uL), s=vS; vec3 yg=vec3(1.,0.,1.); if(uZ>=130.&&uZ<900.) s*=mix(1.,golge(vP,ndl),smoothstep(900.,650.,uZ));
#else
  vec3 yg=uZ>=130.?vec3(uZ<900.?mix(1.,golge(vP,dot(n,uL)),smoothstep(900.,650.,uZ)):1.,0.,1.):uzk<.99?yerGolge(vP):vec3(1.,0.,1.); float ndl=dot(n,uL), s=vS*yg.x;
#endif
   if(uZ>240.){ vec2 q=dW-uL.xz/max(uL.y,.25)*260.; float bh=texture(uRenk,vec3(q*.00042+uT*.0006,21.)).r*.6+texture(uRenk,vec3(q*.0013+uT*.0010,21.)).g*.4; s*=1.-.62*smoothstep(.60-uHava.x*.2,.72-uHava.x*.2,bh)*smoothstep(240.,600.,uZ); }
  /* ıslak toprak: gözenekli olan daha çok koyulur ve parlar; su, toprağın kendi çukurunda birikir, çakılın ve kesek başının çevresinden dolanır */
  vec3 vv=uKam-vP; float uzak_=length(vv); vv/=uzak_; float isl=uIslak.x*(1.-kar)*(1.-smoothstep(70.,240.,uZ)), gol=0., drn=0.; mediump float toz=clamp(yl+wb.z*.7+tar+kum*.5,0.,1.);
  if(isl>.01){ if(uIslak.y>.02){ float ck=texture(uRenk,vec3(dW*.047,21.)).r*.56+texture(uRenk,vec3(dW.yx*.145+.37,21.)).g*.44+(.5-yu)*.10, es_=mix(.755,.590,toz)+.10*(1.-uIslak.y); gol=smoothstep(es_-.003,es_+.016,ck)*smoothstep(.955,.988,ny)*(1.-dik)*smoothstep(.3,1.2,h)*(1.-smoothstep(60.,120.,uzak_)); drn=clamp((ck-es_)*9.,0.,1.); isl=min(1.,isl*(1.+.35*smoothstep(es_-.10,es_,ck))); }
    c*=1.-isl*mix(.24,.44,toz); c=mix(c,c*c/max(dot(c,vec3(.33)),.02),isl*.30); c*=mix(vec3(1.),vec3(.62,.60,.54),gol*(.35+.65*drn)); n=normalize(mix(n,up,gol)); }
  float ao=vY.b*(.62+.5*yu)*yg.z; vec3 r=isik(c,n,vP,s,ao); if(isl>.01){ r+=uGokR*(.012+.42*kenar(n,vv))*isl*(1.-gol)*ao*mix(.35,1.,toz);
    if(gol>.01){ vec2 dl=(texture(uYuzey,vec3(dW*.27+uT*vec2(.021,.013),20.)).xy*2.-1.)*.020*(1.+uHava.y);
#if !defined(DUSUK)&&!defined(UZAK)
      if(uHava.y>.04&&uzak_<34.) dl+=(damla(dW*2.1,uT*1.5)+damla(dW*1.37+.41,uT*1.2))*min(uHava.y,1.)*.30*smoothstep(34.,12.,uzak_);
#endif
      vec3 ns=normalize(up+vec3(dl.x,0.,dl.y)), rf=reflect(-vv,ns); rf.y=abs(rf.y); vec3 gk=gokR(rf); float fr=.045+.955*pow(max(1.-max(dot(ns,vv),0.),0.),4.4);
#if !defined(DUSUK)&&!defined(UZAK)
      gk=yansi(vP,rf,gk,.10+.006*uzak_);
#endif
      gk+=atesI(vP,ns)*.10+uGunR*pow(max(dot(ns,normalize(uL+vv)),0.),380.)*7.*s; r=mix(r,gk,gol*fr); } } r+=uGunR*pow(max(dot(n,normalize(uL+vv)),0.),40.)*(.10*kar+.10*smoothstep(1.0,.2,h)+.012)*s;
  if(yan>.5&&vB.g<.01){ float lv=smoothstep(.92,1.,vA.a)*smoothstep(.62,.8,g.g*.6+g.b*.5)*smoothstep(96.,120.,h); r+=vec3(2.6,.42,.04)*lv*(1.+uN*1.5); }
  float e=smoothstep(.30,.62,kesif(vW.xz)+(g.g-.5)*.16), zr=smoothstep(8.,52.,h)*.80; vec3 si=uSis*(.86+.22*g.r)*gunduz(vP); r=mix(si,r,max(max(e,zr),.86*smoothstep(700.,1900.,uZ))); r=pus(r,vP);
  if(uKat.x>0.&&h>0.){ vec2 q=dW/64.; vec2 f=abs(fract(q-.5)-.5)/fwidth(q); r=mix(r,vec3(1.,.95,.8)*uGokR.b,(1.-min(1.,min(f.x,f.y)))*.25*uKat.x); }
  gl_FragColor=vec4(ton(r),1.); }`;
/** Bütün dünyanın toprak rengi açılışta bir dokuya pişirilir: uzak arazi her karede on doku okumaz, bir tane okur. Şerit şerit çizilir, ekran kartı uzun süre kilitlenmez */
let PIS = null; const PIS_U = ['uE', 'uY1', 'uY2', 'uQ1', 'uQ2', 'uYer', 'uIk', 'uPw'];
export async function araziPisir(R, n, bekle, D = U, P = 8) {
  const rt = new THREE.WebGLRenderTarget(n, n, { depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); rt.texture.anisotropy = 4;
  if (!PIS) { // gereç bir kez kurulur: yeni pencerede derleme beklenmez
    const m = topla(new THREE.ShaderMaterial({ vertexShader: `uniform vec4 uPw; varying vec2 vQ; void main(){ vQ=position.xy*${DB / 2}.+vec2(uPw.x,0.); gl_Position=vec4(position.xy,0.,1.); }`, fragmentShader: ORTAK + ISIK + ARAZI_F, uniforms: { ...U, uPis: { value: null }, ...Object.fromEntries(PIS_U.map(k => [k, { value: null }])) }, defines: { UZAK: 1, PISIR: 1, GOLGESIZ: 1 }, depthTest: false, depthWrite: false }));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const o = new THREE.Mesh(g, m), s = new THREE.Scene(); o.frustumCulled = false; s.add(o); PIS = { m, s, k: new THREE.Camera() }; }
  const uy = PIS_U.map(k => [k, (D[k] || U[k]).value]); rt.scissorTest = true; rt.texture.generateMipmaps = false;
  for (let i = 0; i < P; i++) { for (const [k, v] of uy) PIS.m.uniforms[k].value = v; rt.scissor.set(0, i * n / P, n, n / P); if (i === P - 1) rt.texture.generateMipmaps = true; R.setRenderTarget(rt); R.render(PIS.s, PIS.k); R.setRenderTarget(null); await bekle(0); } return rt;
}
export const araziYakin = mal(ARAZI_V, ARAZI_F), araziUzak = mal(ARAZI_V, ARAZI_F, {}, { defines: { UZAK: 1 } });

// ---------- deniz ----------
function halkaAg(H, S, ilk, son) { const p = [], ix = []; for (let i = 0; i <= H; i++) { const r = i === 0 ? 0 : ilk * Math.pow(son / ilk, (i - 1) / (H - 1)); for (let j = 0; j < S; j++) p.push(r * Math.cos(j / S * 6.28318), 0, r * Math.sin(j / S * 6.28318)); } for (let i = 0; i < H; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + (j + 1) % S; ix.push(a, b, a + S, b, b + S, a + S); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); return g; }
/** Odağın çevresindeki halka: köşe odaktan yeryüzü uzaklığıdır (metre). L: pencere ekseninde yön */
const HALKA_G = `
vec3 halkaD(vec2 q,out vec3 L){ float l=length(q), a=l/2831., s=sin(a), h=sin(a*.5); vec2 k=l>1e-4?q/l:vec2(0.); vec3 D=vec3(k.x*s,-2.*h*h,k.y*s); L=(vec4(D+vec3(0.,1.,0.),0.)*uCev).xyz; return D; }
vec2 pencYer(vec3 L){ if(L.y<.2) return vec2(9e4); float w=1.-L.y; return L.xz*(2831.*(1.+w*(.33333+w*(.13333+w*(.05714+w*(.0254+w*.0115))))))+vec2(uPw.x,0.); }
`;
export function denizKur() {
  const m = mal(`varying vec3 vP,vG; varying vec2 vW; ${HALKA_G} ${YUZ_G} void main(){ vec3 L; vec3 D=halkaD(position.xz,L); vec3 p=vec3(pencYer(L),0.).xzy; vec2 w_=dk(p.xz); float d=length(position.xz); p.y=(sin(w_.x*.21+uT*1.1)*.5+sin(w_.y*.27-uT*.9+w_.x*.1)*.5)*.10*smoothstep(260.,30.,d)-.02; vW=p.xz; vG=(vec4(L,0.)*uWb).xyz; vP=egD(D,p.y); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`, `
varying vec3 vP,vG; varying vec2 vW; ${YUZ_G} ${UZAK_DENIZ}
#ifndef DUSUK
${YANSI}
#endif
vec3 gokY(vec3 r,vec3 up){ float s=max(dot(r,uGs),0.); s*=s; s*=s; return texture2D(uGokT,vec2(gokU(r.xz),sqrt(max(dot(r,up),0.)))).rgb+uHale*(s*s*.16+s*s*s*s*.24); }
void main(){
  vec2 y_=yr(vW), dW=dk(vW); bool ic=abs(y_.x)<2046.&&abs(y_.y)<2046.; vec3 G_=normalize(vG); vec2 hd; if(ic) hd=texture2D(uYer,kup(vW)).rg; else { vec3 u_=yuzUV(G_); hd.x=min(kodH(textureLod(uGY,u_,0.).a),.5); hd.y=max(0.,-hd.x*8.); if(hd.x>.3) discard; } /* pencerenin dışında derinlik gezegenin kendisinden */ float der=max(-hd.x,0.), D=hd.y; float mp=max(length(dFdx(vW)),length(dFdy(vW)));
  vec3 up=yukari(vP), v=normalize(uKam-vP); float uzk=smoothstep(240.,1100.,uZ);
  vec3 g=texture(uRenk,vec3(dW*.0031+uT*.002,21.)).rgb; float ya=smoothstep(3.2,.25,mp);
  vec2 q1=texture(uYuzey,vec3(dW*.057+vec2(uT*.021,uT*.012),20.)).xy*2.-1., q2=texture(uYuzey,vec3(dW.yx*.151-vec2(uT*.03,-uT*.021),20.)).xy*2.-1.; vec2 q3=texture(uYuzey,vec3(dW*.0083+uT*.0035,20.)).xy*2.-1.;
  vec2 dl=(q1*.55+q2*.42)*ya*(.30+.5*uHava.y+.25*g.g)+q3*(.10+.10*uzk); dl*=mix(.45,1.,smoothstep(0.,2.5,der)); vec3 n=normalize(up+vec3(dl.x,0.,dl.y));
  float nv=max(dot(n,v),.001), F=.02+.98*pow(max(1.-nv,0.),5.); F=min(F,mix(.9,.55,uzk));
  float a=1.-exp(-der*mix(.62,.42,uzk)), dr=1.-exp(-der*.16); vec3 sig=vec3(.040,.235,.225), dp=vec3(.0045,.038,.075); vec3 su=mix(sig,dp,dr); su=mix(su,dp*mix(.55,1.25,g.r),smoothstep(24.,170.,D+(g.g-.5)*90.)*.9); su=mix(su,vec3(.05,.30,.27),smoothstep(34.,2.,D+(g.r-.5)*40.)*uzk*.55*step(0.,D)); su=mix(su,vec3(.105,.092,.074)*(.75+.5*g.g),uKul*.86);
  float gs=ic?gunesG(vW):1.; if(uZ>240.){ vec2 q=dW-uL.xz/max(uL.y,.25)*260.; float bh=texture(uRenk,vec3(q*.00042+uT*.0006,21.)).r*.6+texture(uRenk,vec3(q*.0013+uT*.0010,21.)).g*.4; gs*=1.-.55*smoothstep(.60-uHava.x*.2,.72-uHava.x*.2,bh)*smoothstep(240.,600.,uZ); }
  float s=gs*(mp<.6?golge(vP,1.):1.); float gd=gunduz(vP); vec3 is=(uGunR*max(dot(up,uL),0.)*(.35+.65*s)+uGokR*.85)*gd; is=mix(is,vec3(dot(is,vec3(.3,.5,.2)))*vec3(.62,.86,1.10)*.46,uN); vec3 c=su*is; F*=1.-.45*uKul;
  vec3 r=reflect(-v,n); r=normalize(r+up*max(0.,-dot(r,up))*1.2); vec3 y=gokY(r,up)*gd;
#ifndef DUSUK
  if(uzk<=0.){ float lu=length(uKam-vP); if(lu<420.) y=yansi(vP,r,y,.2+.012*lu); }
#endif
  vec3 hv=normalize(uL+v); float nh=max(dot(n,hv),0.); float pr=pow(nh,mix(420.,26.,uzk))*mix(9.,.55,uzk)+pow(nh,mix(90.,9.,uzk))*mix(.55,.14,uzk); vec3 par=uGunR*pr*s*mix(1.,.55,uzk)*(1.-.62*uN)*smoothstep(-.02,.10,dot(up,uL)); y=mix(y,y*vec3(.75,.72,.62),uN*(1.-nv*.2));
  // köpük: kıyıya vuran üç dalga ve açıkta tek tük köpük başları
  float kp=0.; if(D<26.){ for(int i=0;i<3;i++){ float f=fract(uT*.075+float(i)*.333); float yer=mix(9.5,-.8,f); float b=exp(-pow((D+(g.g-.5)*3.2-yer)*1.05,2.))*smoothstep(0.,.25,f)*smoothstep(1.,.75,f); kp+=b; } float ds=texture(uRenk,vec3(dW*.19+q1*.05,21.)).b*.6+texture(uRenk,vec3(dW*.071-uT*.006,21.)).g*.4; kp=kp*smoothstep(.28,.62,ds)+smoothstep(1.7,.2,D+(ds-.5)*2.2)*.9; kp*=smoothstep(7.,.6,mp); kp=max(kp,uzk*smoothstep(7.,1.,D)*.75); }
  kp+=smoothstep(.80,.97,q1.x*.5+q2.y*.4+g.b*.72)*ya*(.12+.8*uHava.y)*smoothstep(6.,30.,D); kp=clamp(kp,0.,1.);
  c=c*(1.-F)*a+y*F+par; float al=clamp(max(a,F)+kp+pr*.3,0.,1.); vec3 kc=(uGunR*max(dot(up,uL),0.)*.30*(.4+.6*s)+uGokR*.55)*.92*gd; kc=mix(kc,vec3(dot(kc,vec3(.35,.45,.2)))*vec3(.70,.86,1.12)*.80,smoothstep(.05,.45,1.-uGunR.r/max(uGunR.b,1e-3))); kc*=1.-.50*uN; c=mix(c,kc,kp*.92); al=max(al,kp);
  if(uKat.x>0.){ vec2 q=dW/256.; vec2 f=abs(fract(q-.5)-.5)/fwidth(q); c=mix(c,vec3(.8,.9,1.)*uGokR.b,(1.-min(1.,min(f.x,f.y)))*.22*uKat.x); }
  c/=max(al,.02); if(uzk>.01){ float u=smoothstep(.0,.85,uzk); c=mix(c,uzakDeniz(der,up,v,G_),u); al=mix(al,mix(.55,1.,1.-exp(-der*.6)),u); } c=pus(c,vP); gl_FragColor=vec4(ton(c),al); }`, { ...KURE_U }, { transparent: true, depthWrite: true });
  const o = new THREE.Mesh(halkaAg(52, 96, 4, YARICAP * 3.13), m); o.frustumCulled = false; o.renderOrder = 1; return o;
}

// ---------- bulut kabuğu: uzaktan bakınca keşfedilmemiş karaların üstü ve gezen hava ----------
export function bulutKur() {
  const m = mal(`varying vec3 vP,vG,vL; uniform float uKab; ${HALKA_G} ${YUZ_G} void main(){ vec3 D=halkaD(position.xz,vL); vG=(vec4(D+vec3(0.,1.,0.),0.)*uKg).xyz; vP=egD(D,uKab); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`, `
varying vec3 vP,vG,vL; uniform float uKab; ${HALKA_G} ${YUZ_G}
/* Desen gezegenin kendi eksenlerinden okunur: iki yön karışır, hiçbir yerde dikiş yapmaz */
vec4 ikiY(vec3 G,out float k){ vec3 a=abs(G), p=G*2831.; vec2 x=p.zy,y=p.xz,z=p.xy; vec2 A,Bk; float ka,kb; if(a.x<=a.y&&a.x<=a.z){ A=y; Bk=z; ka=a.y; kb=a.z; } else if(a.y<=a.z){ A=x; Bk=z; ka=a.x; kb=a.z; } else { A=x; Bk=y; ka=a.x; kb=a.y; } float f=smoothstep(-.12,.12,kb-ka); k=f; return vec4(A,Bk+vec2(91.,37.)); }
float gz(vec4 q,float k){ vec2 t=vec2(uT*.00035,uT*.0009); float A=0.,C=0.; if(k<.99) A=texture(uRenk,vec3(q.xy*.0016+t.x,21.)).r*.52+texture(uRenk,vec3(q.xy*.0061-t.y,21.)).g*.31+texture(uRenk,vec3(q.xy*.021+t.y,21.)).b*.17; if(k>.01) C=texture(uRenk,vec3(q.zw*.0016+t.x,21.)).r*.52+texture(uRenk,vec3(q.zw*.0061-t.y,21.)).g*.31+texture(uRenk,vec3(q.zw*.021+t.y,21.)).b*.17; return mix(A,C,k); }
float hv(vec4 q,float k){ float A=0.,C=0.; if(k<.99) A=texture(uRenk,vec3(q.xy*.00042+uT*.0006,21.)).r*.6+texture(uRenk,vec3(q.xy*.0013+uT*.0010,21.)).g*.4; if(k>.01) C=texture(uRenk,vec3(q.zw*.00042+uT*.0006,21.)).r*.6+texture(uRenk,vec3(q.zw*.0013+uT*.0010,21.)).g*.4; return mix(A,C,k); }
float ort(vec3 L,vec3 G,out float zr){ zr=0.; vec2 w=pencYer(L); vec2 y=yr(w); if(abs(y.x)<2040.&&abs(y.y)<2040.){ vec2 hd=texture2D(uYer,kup(w)).rg; float e=smoothstep(.16,.66,kesif(w)), h=hd.x; zr=h>0.?ucurt(h)*uAb:0.; return smoothstep(26.,-34.,hd.y)*(1.-e); }
  vec3 u=yuzUV(G); float h=kodH(textureLod(uGY,u,0.).a), k=textureLod(uGY,u,2.5).a, e=smoothstep(.16,.66,textureLod(uGE,u,0.).r); zr=h>0.?ucurt(h)*uAb:0.; return smoothstep(.20,.27,k)*(1.-e); }
void main(){ float zr,z2; vec3 G=normalize(vG), L=normalize(vL); float qk,qk2; vec4 q=ikiY(G,qk); float g=gz(q,qk), m=ort(L,G,zr); float dl=mix(16.,46.,smoothstep(300.,2500.,uZ)); vec3 dF=normalize(vec3(uL.x,0.,uL.z)+1e-4)*(dl/2831.); vec3 G2=normalize(G+(vec4(dF,0.)*uKg).xyz), L2=normalize(L+(vec4(dF,0.)*uCev).xyz); vec4 q2=ikiY(G2,qk2); float m2=ort(L2,G2,z2), g2=gz(q2,qk2);
  float t=m*.80+g*.62-.36, t2=m2*.80+g2*.62-.36, a=smoothstep(.12,.42,t); a*=smoothstep(-12.,16.,uKab-zr+(g-.5)*26.);
  float isl=clamp(.62+(t-t2)*2.4,.16,1.25); float bh=hv(q,qk), hb=smoothstep(.60-uHava.x*.2,.76-uHava.x*.2,bh+(g-.5)*.22); float b2=hv(q2,qk2)+(g2-.5)*.22; float is2=clamp(.72+(bh+(g-.5)*.22-b2)*3.4,.3,1.3);
  float uz=smoothstep(95.,210.,uZ), uz2=smoothstep(320.,900.,uZ); float A=a*uz*mix(1.,.34,smoothstep(700.,1900.,uZ)), H=hb*uz2*.86; float gn=max(dot(yukari(vP),uL),0.); vec3 k1=uGunR*gn*(.12+.26*isl)*(.75+.5*g)+uGokR*(.38+.24*g), k2=uGunR*gn*(.10+.27*is2)+uGokR*.55; float al=A+H*(1.-A); vec3 c=(k1*A*(1.-H)+k2*H)/max(1e-3,A*(1.-H)+H)*gunduz(vP); if(al<.01) discard; c=pus(c,vP); gl_FragColor=vec4(ton(c),min(al,.985)); }`, { uKab: { value: 30 }, ...KURE_U }, { transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const o = new THREE.Mesh(halkaAg(40, 80, 12, YARICAP * 2.2), m); o.frustumCulled = false; o.renderOrder = 8; o.userData.k = m.uniforms.uKab; return o;
}

// ---------- yakın sis: ayak basılmamış yerin sınırında yumuşak bulut yastıkları ----------
const DORT = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(12), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
class Orneksel { // örneklenen dörtgenler için ortak dizi
  constructor(sahne, en, g) { this.en = en; this.g = g; this.A = new Float32Array(en * 4); this.Bb = new Float32Array(en * 4); this.n = 0; g.setAttribute('iA', this.a = new THREE.InstancedBufferAttribute(this.A, 4)); g.setAttribute('iB', this.b = new THREE.InstancedBufferAttribute(this.Bb, 4)); this.a.setUsage(THREE.DynamicDrawUsage); this.b.setUsage(THREE.DynamicDrawUsage); g.instanceCount = 0; }
  bas() { this.n = 0; }
  koy(x, y, z, s, d = 0, r = .5, w = 0, q = 0) { const n = this.n; if (n >= this.en) return; const i = n * 4; this.A[i] = x; this.A[i + 1] = y; this.A[i + 2] = z; this.A[i + 3] = s; this.Bb[i] = d; this.Bb[i + 1] = r; this.Bb[i + 2] = w; this.Bb[i + 3] = q; this.n++; }
  yaz(i, ...v) { const n = this.n; this.n = i; this.koy(...v); this.n = n; }
  bit() { this.g.instanceCount = this.n; this.a.needsUpdate = this.b.needsUpdate = true; if (this.m) this.m.visible = this.n > 0; }
}
export class Parcacik extends Orneksel { // kameraya bakan yumuşak parçacık: sis, duman, kıvılcım, su sıçraması
  constructor(sahne, en, tur) {
    super(sahne, en, DORT()); this.m = new THREE.Mesh(this.g, mal(SISV + `attribute vec4 iA,iB; varying vec2 vU; varying vec3 vP; varying vec4 vB; varying float vE,vYu; void main(){ vU=uv; vB=iB; vec3 m=bend(iA.xyz), f=normalize(uKam-m), s=normalize(cross(vec3(0.,1.,0.),f)), y=cross(f,s); float e=kesif(iA.xz), b=1.;
#ifdef SIS
  b=1.-smoothstep(.20,.60,e); b*=smoothstep(6.,26.,length(uKam-m)); vE=b;
#else
  vE=smoothstep(.2,.6,e); if(vB.z>5.){ vB.z-=10.; vE=1.; b=2.; } // 10 eklenmiş duman sisin ardından da görünür, uzak pusta erimez
#endif
  float cs=cos(iB.x),sn=sin(iB.x); vec2 q=(uv-.5)*iA.w; q=vec2(cs*q.x-sn*q.y,sn*q.x+cs*q.y); vP=m+s*q.x+y*q.y*
#ifdef SIS
  .62
#else
  1.
#endif
  ; vYu=1.;
#ifdef DUMAN
  vYu=iA.y-max(texture2D(uYer,kup(iA.xz)).r,0.)+vP.y-m.y; // yere değen duman yerin üstünde kesik durmaz, incelir
#endif
  sisV(vP); if(b>1.5) vPs=mix(vPs,vec4(0.,0.,0.,1.),.46); gl_Position=b<.01?vec4(0.,0.,9.,1.):projectionMatrix*viewMatrix*vec4(vP,1.); }`, SISF + `varying vec2 vU; varying vec3 vP; varying vec4 vB; varying float vE,vYu; void main(){ float d=length(vU-.5)*2.; if(d>1.) discard;
#ifdef SIS
  float g=texture(uRenk,vec3(vU*.42+vB.y*7.3+uT*.006,21.)).g*.6+texture(uRenk,vec3(vU*.9+vB.y*3.1-uT*.004,21.)).r*.4; float a=(1.-smoothstep(.15,1.,d))*smoothstep(.22,.62,g+.34*(1.-d))*vE*.92; vec3 c=uSis*(.80+.34*vU.y+.18*(g-.5)); c+=uGunR*pow(max(dot(normalize(vP-uKam),uL),0.),6.)*.10; c=mix(c,uUfuk,.25*smoothstep(60.,400.,length(vP-uKam)));
#endif
#ifdef DUMAN
  float g=texture(uRenk,vec3(vU*.33+vB.y*5.7,21.)).g*.55+texture(uRenk,vec3(vU*.75+vB.y*2.3+uT*.01,21.)).b*.45; float a=(1.-smoothstep(.1,1.,d))*smoothstep(.28,.66,g+.28*(1.-d))*vB.z*vE*smoothstep(-.05,.95,vYu); vec3 c=(uGunR*.17+uGokR*.55)*mix(vec3(.62),vec3(.92,.93,.95),vB.w);
#endif
#ifdef KIVILCIM
  float a=(1.-smoothstep(.0,1.,d)); a*=a*vB.z*vE; vec3 c=mix(vec3(6.,1.9,.35),vec3(2.2,3.6,.7),vB.w);
#endif
#ifdef ALEV
  float u=vU.y, x=(vU.x-.5)*2., n1=texture(uRenk,vec3(vec2(vU.x*.13+vB.y*3.1,u*.17-uT*.21),21.)).g-.5, n2=texture(uRenk,vec3(vec2(vU.x*.37+vB.y*1.7,u*.30-uT*.47),21.)).r-.5; x+=(n1*1.9+n2*.75)*u*(.55+u);
  float en=.035+.58*pow(max(0.,1.-u*1.03),.74)*smoothstep(-.03,.15,u), ip=texture(uRenk,vec3(vec2(x*.24+vB.y*5.3,u*.15-uT*.66),21.)).b, I=1.-abs(x)/max(en,.002)-(.10+u*.95)*(1.05-ip)*1.05, h=I*(1.16-u*.80); float a=smoothstep(.0,.20,I)*smoothstep(.98,.74,u);
  vec3 c=mix(vec3(.21,.026,.012),vec3(.71,.092,.020),smoothstep(.02,.16,h)); c=mix(c,vec3(1.12,.27,.0),smoothstep(.10,.36,h)); c=mix(c,vec3(1.38,.66,.0),smoothstep(.32,.62,h)); c=mix(c,vec3(2.0,1.35,.0),smoothstep(.60,.98,h)); c=mix(c,c*vec3(.80,.66,.60),vB.z)/uPoz; a*=vE;
#endif
  if(a<.006) discard;
#if defined(SIS)||defined(DUMAN)
  c=c*vPs.w+vPs.xyz;
#endif
  gl_FragColor=vec4(ton(c),a);
#ifdef ALEV
  gl_FragColor=vec4(ton(c)*a,a*.88);
#endif
}`, {}, { defines: { [tur]: 1 }, transparent: true, depthWrite: false, side: THREE.DoubleSide, premultipliedAlpha: tur === 'ALEV', blending: tur === 'KIVILCIM' ? THREE.AdditiveBlending : THREE.NormalBlending })); this.m.frustumCulled = false; this.m.renderOrder = tur === 'SIS' ? 4 : 5; sahne.add(this.m);
  }
}

// ---------- yere yatık lekeler: ayak izi, seçim halkası, hedef, dalga ----------
const YER_V = `attribute vec4 iA,iB; varying vec2 vU; varying float vY,vR; varying vec3 vP; void main(){ vU=uv; vY=iB.w; vR=iA.w; float cs=cos(iB.x),sn=sin(iB.x); vec2 l=(uv-.5)*iB.yz; l=vec2(cs*l.x+sn*l.y,cs*l.y-sn*l.x); float e=smoothstep(.4,.7,kesif(iA.xz)); vec3 p=vec3(iA.x+l.x*e,iA.y+.05,iA.z+l.y*e); vec2 u=kup(p.xz); vP=bend(p); vP+=normalize(uKam-vP)*.10; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
export class Yer {
  constructor(sahne, en, frag, ek) { const g = DORT(); g.setIndex([0, 2, 1, 0, 3, 2]); this.en = en; this.A = new Float32Array(en * 4); this.Bb = new Float32Array(en * 4); this.g = g; g.setAttribute('iA', this.a = new THREE.InstancedBufferAttribute(this.A, 4)); g.setAttribute('iB', this.b = new THREE.InstancedBufferAttribute(this.Bb, 4)); this.m = new THREE.Mesh(g, mal(YER_V, `varying vec2 vU; varying float vY,vR; varying vec3 vP; ${frag}`, ek, { transparent: true, depthWrite: false, side: THREE.DoubleSide })); this.m.frustumCulled = false; this.m.renderOrder = 2; sahne.add(this.m); g.instanceCount = 0; }
  koy(i, x, y, z, d, en, boy, w = 0, r = 0) { i *= 4; this.A[i] = x; this.A[i + 1] = y; this.A[i + 2] = z; this.A[i + 3] = r; this.Bb[i] = d; this.Bb[i + 1] = en; this.Bb[i + 2] = boy; this.Bb[i + 3] = w; }
  bit(n) { this.g.instanceCount = n; this.a.needsUpdate = this.b.needsUpdate = true; this.m.visible = n > 0; }
}
export const TEMAS = `void main(){ float d=length(vU-.5)*2.; gl_FragColor=vec4(.01,.012,.02,(1.-smoothstep(.1,1.,d))*vY); }`;
export const IZ = `uniform float uOmur; void main(){ vec2 q=(vU-.5)*2.; float t=length((q-vec2(0.,-.42))/vec2(.60,.50)), b=length((q-vec2(0.,.45))/vec2(.76,.48)); float a=1.-smoothstep(.55,1.05,min(t,b)); float y=(uT-vY)/uOmur, op=.42; vec3 c=vec3(.035,.026,.018); if(vR>.5){ float vq=floor(vR+.5); vec3 r=lin(vec3(floor(vq/1024.),floor(mod(vq,1024.)/32.),mod(vq,32.))/31.); vec2 k=vec2(q.x,q.y*2.1); float m=abs(fract(k.y+abs(k.x)*.9)-.5); c=mix(r*1.9+.02,vec3(.72,.62,.44),smoothstep(.36,.42,m)*.8); c*=1.-.6*smoothstep(.62,.98,min(t,b)); a=min(1.,a*2.2); op=.88; } gl_FragColor=vec4(c,a*op*(1.-smoothstep(.35,1.,y))*step(0.,y)); }`;
export const HALKA = `void main(){ float d=length(vU-.5)*2., f=fwidth(d); float a=smoothstep(.80-f,.80+f,d)*(1.-smoothstep(.90-f,.90+f,d)); float ac=atan(vU.y-.5,vU.x-.5); a*=smoothstep(.18,.24,abs(fract(ac*.9549+uT*.12)-.5)*2.); a=max(a*.95,(1.-smoothstep(.2,.8,d))*.10); gl_FragColor=vec4(1.,.86,.52,a*(1.-vY)); }`;
export const HEDEF = `void main(){ float d=length(vU-.5)*2., f=fwidth(d), s=fract(uT*.9), r=mix(.95,.35,s); float a=(1.-smoothstep(.05,.05+f*1.5,abs(d-r)))*(1.-s)*.9+(1.-smoothstep(.10,.10+f*1.5,d))*.95; gl_FragColor=vec4(1.,.90,.62,a); }`;
export const DALGA = `void main(){ float d=length(vU-.5)*2.; float y=vY; float a=smoothstep(y-.16,y-.02,d)*(1.-smoothstep(y,y+.02,d))*(1.-y)*(1.-y); gl_FragColor=vec4(vec3(1.,.82,.45),a*.8); }`;
export const DAMLA = `void main(){ float d=length(vU-.5)*2., y=vY; float a=smoothstep(y-.34,y-.06,d)*(1.-smoothstep(y,y+.05,d))*(1.-y); a=max(a,(1.-smoothstep(.0,.22,d))*(1.-smoothstep(.0,.35,y))); if(a<.01) discard; gl_FragColor=vec4(ton((uGokR*1.25+uGunR*.12)*vec3(.86,.93,1.)+atesI(vP,vec3(0.,1.,0.))*.35),a*.62); }`;
// ---------- yağmur: kameranın çevresinde düşen ince çizgiler; dünyada durur, kamerayla sürüklenmez ----------
export class Yagmur {
  constructor(sahne, en) {
    const g = this.g = DORT(), T = new Float32Array(en * 4); for (let i = 0; i < en; i++) { T[i * 4] = (i * .7548777) % 1; T[i * 4 + 1] = (i * .5698403) % 1; T[i * 4 + 2] = (i * .3819660 + (i % 7) * .13) % 1; T[i * 4 + 3] = .6 + ((i * .6180340) % 1) * .6; }
    g.setAttribute('iA', new THREE.InstancedBufferAttribute(T, 4)); g.instanceCount = 0; this.en = en;
    this.m = new THREE.Mesh(g, mal(`attribute vec4 iA; uniform mediump float uKul; varying vec2 vU; varying float vE; varying vec3 vP;
void main(){ vU=uv; float kl=max(step(.02,uKul),step(.5,uKarY)), R=8.5,H=11.,hz=mix(10.+iA.w*3.,.55+iA.w*.5,kl); vec2 rz=vec2(uHava.z,uHava.w)*mix(1.5,.42,kl), w0=uF+uKam.xz; float yy=fract(iA.z-uT*hz/H-uKam.y/H)*H; vec2 q=(fract(iA.xy+(rz*(H-yy)/hz-w0)/(2.*R))*2.-1.)*R;
  vec3 m=uKam+vec3(q.x,yy-H*.5,q.y), yon=normalize(vec3(rz.x,-hz,rz.y)), f=normalize(uKam-m), s=normalize(cross(yon,f)); float L=length(uKam-m); if(kl>.5){ m.xz+=vec2(sin(uT*.9+iA.w*40.),cos(uT*.8+iA.x*37.))*.16; yon=normalize(vec3(sin(iA.w*70.+uT*1.3),cos(iA.y*50.+uT*1.1),.4)); f=normalize(uKam-m); s=normalize(cross(yon,f)); vP=m+(s*(uv.x-.5)+yon*(uv.y-.5)*(.55+.45*iA.w))*max(.062*iA.w,L*.0066); vU.y+=2.*step(.55,fract(iA.x*7.3+iA.w*5.1)); } else vP=m+s*(uv.x-.5)*max(.0075,L*.0021)+yon*(uv.y-.5)*.46*iA.w; vE=smoothstep(.7,1.8,L)*(1.-smoothstep(R*.7,R,length(q))); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
`varying vec2 vU; varying float vE; varying vec3 vP; void main(){ float kr=step(.5,uKarY)*(1.-step(.02,uKul)); if(kr>.5){ float ak=(1.-smoothstep(.35,1.,length(vec2(vU.x-.5,fract(vU.y*.5)*2.-.5))*2.))*vE*min(1.,uHava.y*1.25); if(ak<.01) discard; gl_FragColor=vec4(ton((uGokR*.95+uGunR*.30)*vec3(.96,.99,1.04)),ak); return; } float kl=step(.02,uKul), ac=kl*step(1.5,vU.y), a=kl>.5?(1.-smoothstep(.55,1.,length(vU-vec2(.5,.5+2.*ac))*2.))*vE*uKul*.94:(1.-abs(vU.x-.5)*2.)*smoothstep(0.,.3,vU.y)*smoothstep(1.,.55,vU.y)*vE*min(uHava.y,1.3)*.56; if(a<.004) discard; vec3 c=kl>.5?(uGokR*.60+uGunR*.22)*mix(vec3(.26,.25,.24),vec3(1.02,1.,.97),ac)+atesI(vP,normalize(uKam-vP))*.10:(uGokR*1.15+uGunR*.12)*vec3(.84,.92,1.)+atesI(vP,normalize(uKam-vP))*.45; gl_FragColor=vec4(ton(c),a); }`, {}, { transparent: true, depthWrite: false, side: THREE.DoubleSide })); this.m.frustumCulled = false; this.m.renderOrder = 7; this.m.visible = false; sahne.add(this.m);
  }
  koy(n) { this.g.instanceCount = Math.min(n, this.en); this.m.visible = n > 0; }
}

// ---------- ot: yakında tel tel, uzağa doğru seyrek ve iri; yalnız kadrajdaki öbekler çizilir ----------
const OT_V = P4 + SISV + RUZGAR + YERG_U + YERG + `attribute float iN; attribute vec2 yan; varying vec2 vU; varying vec3 vP,vC,vN; varying float vG,vA; uniform mediump float uKul; uniform float uM,uS,uIc,uLim; uniform vec4 uBen,uEv[2]; uniform vec2 uEvK[2];
uniform sampler2D uPis; float rs(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ vec2 id=vec2(mod(iN,uM),floor(iN/uM))-floor(uM*.5)+floor(dk(uF)/uS); float r=rs(id), r2=rs(id+7.7), r3=rs(id+3.1); vec2 w=(id+vec2(r,r2))*uS-uPw.zw; vec2 q=(yr(w)+2048.)/4.; ivec2 k=ivec2(floor(q)); vec2 f=q-vec2(k); float h1,h0=texelFetch(uYer,k,0).r,hx=texelFetch(uYer,k+ivec2(1,0),0).r,hz=texelFetch(uYer,k+ivec2(0,1),0).r; if(f.x+f.y<=1.) h1=h0+(hx-h0)*f.x+(hz-h0)*f.y; else { float h3=texelFetch(uYer,k+ivec2(1,1),0).r; h1=h3+(hz-h3)*(1.-f.x)+(hx-h3)*(1.-f.y); }
  vec2 u=kup(w); vec4 A=texture2D(uQ1,u), B=texture2D(uQ2,u); vec2 nn=texture2D(uY1,u).xy*2.-1.; float ny=sqrt(max(.03,1.-dot(nn,nn))), ds=length(w-uF), lim=uLim;
  float yg=smoothstep(.72,.90,kesif(w))*smoothstep(lim,lim*.72,ds)*smoothstep(1.9,3.1,h1+r2)*smoothstep(.74,.86,ny)*(1.-smoothstep(.25,.55,B.b))*(1.-step(.35,B.a))*(1.-A.b*1.2); float sey=mix(.62,1.,B.r)*(1.-.62*A.r)*(1.-.86*A.g)*(1.-.9*A.a)*(1.-.6*B.g); if(uIc>0.) sey*=mix(1.,.42,smoothstep(uIc*1.2,uLim,ds)); yg*=step(r3,sey); yg*=smoothstep(42.,29.,uZ); if(uIc>0.) yg*=smoothstep(uIc*.60,uIc*.98,ds); for(int i=0;i<2;i++) if(uEvK[i].y>0.){ vec2 e=abs(w-uF-uEv[i].xy); if(e.x<uEv[i].z-.6&&e.y<uEv[i].w-.6) yg*=1.-min(1.,uEvK[i].y); }
  /* kart: taranmış ottan çekilmiş öbek resmi. Göz: boylu çimen, kısa çim, başaklı ot, yaban otu */
  float t=position.w, boy=(.20+.34*r2*r2)*mix(.75,1.3,B.r)*mix(1.,.7,A.r), olc=(.62+boy*1.25)*(uIc>0.?1.75:1.), goz=r3*3.; { float s=rs(id+5.); goz=B.r<.30?(s<.20?3.:goz<1.?0.:2.):s<.05?5.:s<.11?4.:s<.44?6.+step(.5,r2):floor(goz); } vU=vec2((mod(goz,4.)+yan.x*.985+.0075)*.25,(floor(goz*.25)+yan.y*.97+.015)*.5);
  vec3 l=position.xyz*vec3(1.,1.,1.)*olc*yg; float an=r*6.283,cs=cos(an),sn=sin(an); l.xz=vec2(cs*l.x+sn*l.z,cs*l.z-sn*l.x); l.y-=.02*olc; { vec2 kd=w-uF-uKam.xz; float ku=length(kd); l.xz+=kd/max(ku,.1)*(t*olc*yg*.44)*.55*smoothstep(.15,.75,uKam.y/max(length(uKam),.1)); } // yukarıdan bakınca kart geriye yatar, öbek dolu görünür
  float gz=ruzG(), es=esinti(w), rg=sin(uT*2.1+w.x*.52+w.y*.37)*.6+sin(uT*3.7+w.x*1.3-w.y*.8)*.3; l.xz+=uHava.zw*((es*1.15*gz+.10+rg*(.10+.22*es)*gz)*t*boy); l.y*=1.-.30*es*gz*t; vec2 it=w-uBen.xy; float u2=length(it); l.xz+=it/max(u2,.05)*smoothstep(.75,.1,u2)*t*.34*uBen.w; l.y*=1.-.55*smoothstep(.62,.12,u2)*uBen.w;
  vec3 kuru=mix(vec3(.235,.185,.082),vec3(.165,.150,.058),r2), yas=mix(vec3(.050,.076,.020),vec3(.092,.108,.032),r); float br=smoothstep(.24,.66,B.r+(r3-.5)*.4); vec3 c=mix(kuru,yas,br); c=mix(c,vec3(.33,.22,.09),A.g*.7); { vec3 tp=textureLod(uPis,yr(w)/4096.+.5,1.).rgb; tp*=tp; c=mix(c,tp*vec3(.98,1.02,.90)+c*.12,mix(.34,.80,smoothstep(4.,22.,ds))); } c=mix(vec3(dot(c,vec3(.30,.55,.15))),c,mix(.62,.86,br))*mix(.82,1.,br); c*=(.86+.28*r2)*(1.+.18*(es-.4)*t)*mix(vec3(1.),textureLod(uIk,yr(w)/4096.+.5,0.).rgb*1.992,.35); vC=mix(c,vec3(.29,.28,.262),uKul*.72);
  vN=normalize(vec3(nn.x+l.x*.5,ny*1.4,nn.y+l.z*.5)); vec3 gy=yerGolge(bend(vec3(w.x,h1,w.y))); vA=mix(.46,1.05,t)*mix(.45,1.,gy.z); vG=gunesG(w)*gy.x; vP=bend(vec3(w.x,h1-.02,w.y)+l); sisV(vP); gl_Position=yg<.02?vec4(0.,0.,9.,1.):projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const OT_F = SISF + `varying vec2 vU; varying vec3 vP,vC,vN; varying float vG,vA; uniform sampler2D uOt;
void main(){ vec4 q=texture2D(uOt,vU); vec2 b=vU*vec2(2048.,512.), dx=dFdx(b), dy=dFdy(b); float mip=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy)))), a=q.a*(1.+min(mip,5.)*.20); a=clamp((a-.38)/max(fwidth(a),.08)+.5,0.,1.); if(ortme(a)) discard;
  mediump vec3 c=lin(q.rgb); c=mix(c*1.35,vC*c*8.3,.55)*.80; /* otun kendi rengi ile bastığı yerin rengi yarı yarıya */ vec3 n=normalize(vN), v=normalize(vP-uKam); c*=1.-.15*uIslak.x; float g=vG, d=max(dot(n,uL)*.8+.2,0.), s=max(dot(v,uL),0.); vec3 r=c*(uGunR*d*g+mix(uYerR,uGokR,.85)*vA*(1.75-.65*g)+atesI(vP,n))+c*vec3(1.05,1.12,.62)*uGunR*(s*s*s*.30*g*vA); gl_FragColor=vec4(ton(r*vPs.w+vPs.xyz),1.); }`;
export class Ot {
  constructor(sahne, R, yay) {
    this.yay = yay; this.H = [2, 2].map((kart, no) => { // öbek başına kart: kesişen, hafif yatık yüzeyler
      const p = [], yn = [], ix = []; for (let i = 0; i < kart; i++) { const d = i / kart * Math.PI + .35, cx = Math.cos(d), cz = Math.sin(d), e = (i ? -1 : 1) * .10, B = p.length / 4; for (const [x, y] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { p.push(cx * x * .44 - cz * e * y, y * .44, cz * x * .44 + cx * e * y, y); yn.push(x * .5 + .5, 1 - y); } ix.push(B, B + 1, B + 2, B + 1, B + 3, B + 2); }
      const g = new THREE.InstancedBufferGeometry(); g.setAttribute('pos4', new THREE.Float32BufferAttribute(p, 4)); g.setAttribute('yan', new THREE.Float32BufferAttribute(yn, 2)); g.setIndex(ix); g.instanceCount = 0; const u = { uM: { value: 1 }, uS: { value: .8 }, uIc: { value: 0 }, uLim: { value: 1 } }, a = new THREE.InstancedBufferAttribute(new Float32Array(6144), 1); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iN', a); const m = new THREE.Mesh(g, mal(OT_V, OT_F, u, { side: THREE.DoubleSide, defines: { TEKG: 1 } })); m.frustumCulled = false; sahne.add(m); return { g, a, m, u, ci: 1e9, cj: 1e9 };
    }); this.R = this.Rh = R; this.kur();
  }
  /** R: yakın halkanın yarıçapı; uzak halka onunla büyür. yay: öbeklerin aralığı, oyun sırasında değişmez */
  kur() { const [y, u] = this.H, R = this.R * (this.zk ?? 1), U_ = R * 3.5; this.zs = this.zk ?? 1; y.u.uS.value = this.yay; y.u.uLim.value = R; y.u.uM.value = Math.ceil(R / this.yay) * 2; u.u.uIc.value = R; u.u.uS.value = 1.02; u.u.uLim.value = U_; u.u.uM.value = Math.ceil(U_ / 1.02) * 2; this.kirli = true; }
  hedef(R, hemen) { this.Rh = R; if (hemen) { this.R = R; this.kur(); } }
  adim(dt) { if (this.R === this.Rh) return; const f = this.Rh - this.R, k = dt * 1.6; this.R = Math.abs(f) <= k ? this.Rh : this.R + Math.sign(f) * k; this.kur(); }
  /** z: kameranın uzaklığı. On üç metreden sonra tek tek ot seçilmez, halka daralır; yirmi altıdan sonra çizilmez */
  gor(z) { const k = 1 - .78 * Math.min(1, Math.max(0, (z - 12) / 9)) ** 1.2; this.zk = k; if (Math.abs(k - (this.zs ?? 1)) > .05 || k === 1 && this.zs !== 1) this.kur(); this.v = z < 26 && this.R > 0; if (!this.v) for (const h of this.H) h.m.visible = false; }
  /** Kadraja giren öbeklerin listesi: bakış değişince ya da odak bir göz ilerleyince yenilenir */
  ayikla(fx, fz, y, yeni) {
    if (!this.v) return; for (const h of this.H) { const M = h.u.uM.value, S = h.u.uS.value, kx = U.uPw.value.z, kz = U.uPw.value.w, ci = Math.floor((fx + kx) / S), cj = Math.floor((fz + kz) / S); if (!yeni && !this.kirli && ci === h.ci && cj === h.cj && h.m.visible) continue; h.ci = ci; h.cj = cj; const y2 = M >> 1, L = M * S * .5, L2 = L * L, ic = h.u.uIc.value * .56, I2 = ic * ic, P = h.a.array, r = S * .9 + 1.1; let n = 0;
      for (let j = 0; j < M; j++) { const z = (j - y2 + cj + .5) * S - kz, dz = z - fz, dz2 = dz * dz; if (dz2 > L2) continue; for (let i = 0; i < M; i++) { const x = (i - y2 + ci + .5) * S - kx, dx = x - fx, d = dx * dx + dz2; if (d > L2 || d < I2 || !kadrajda(x, y, z, r + Math.sqrt(d) * .06)) continue; if (n < 6144) P[n++] = j * M + i; } }
      h.g.instanceCount = n; h.m.visible = n > 0; h.a.clearUpdateRanges(); h.a.addUpdateRange(0, n); h.a.needsUpdate = true; } this.kirli = false;
  }
}
