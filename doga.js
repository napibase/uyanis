// Arazi, deniz, gök, bulut, sis, ağaç, ot ve yer izleri. Hepsi küçük gezegenin eğriliğine uyar.
import { THREE, U, SISV, SISF, DB, YARICAP, YC, V, KAT, mal, golgeMal, SON, ORTAK, ISIK, P4, N4, ikili, indirJ, Suzgec, ortakGeo, kadrajda } from './temel.js?v=75cfa4f4';

// ---------- arazi ----------
// Sisin altında karanın boyu gizlenir, kıyı çizgisi uzaklık alanından gelir: seyrek ağda basamak yapmaz
const ARAZI_V = `
varying vec3 vP,vW; uniform vec4 uKes; varying vec4 vY,vA,vB; varying float vS;
void main(){ vec3 p=position; float e=smoothstep(.12,.72,kesif(p.xz)); if(e<1.) p.y=mix(clamp(texture2D(uYer,kup(p.xz)).g*-.11,-4.,1.4)+max(p.y,0.)*.05+max(p.y-78.,0.)*.95,p.y,e);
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
#ifdef UZAK
varying vec4 vY,vA,vB; varying float vS;
#define vY vY_
#define vA vA_
#define vB vB_
#define vS vS_
#else
varying vec4 vY,vA,vB; varying float vS;
#endif
void main(){
#ifdef UZAK
#undef vY
#undef vA
#undef vB
#undef vS
#ifdef PISIR
  vec2 pu=kup(vQ); vW=vec3(vQ.x,texture2D(uYer,pu).r,vQ.y); vP=vW; vec4 vY_=texture2D(uY1,pu), vA_=texture2D(uQ1,pu), vB_=texture2D(uQ2,pu); float vS_=1.;
#else
  vec4 vY_=vY, vA_=vA, vB_=vB; float vS_=vS;
  if(uZ<=90.){ // yerde yürürken uzak arazi: katman karışımı açılışta bir kez pişirildi, burada yalnız ışığı hesaplanır
    vec4 pk=texture2D(uPis,vW.xz/${DB}.+.5); mediump vec3 g=texture(uRenk,vec3(vW.xz*.0127,21.)).rgb, c=pk.rgb*pk.rgb*(.80+.40*g.g); c*=mix(vec3(1.),vec3(.50,.47,.42),smoothstep(.05,.45,1.-uGunR.r/max(uGunR.b,1e-3))*pk.a); c*=1.-.34*uHava.y*(1.-smoothstep(70.,240.,uZ));
    vec3 up=yukari(vP); vec2 e2=vY_.xy*2.-1.; vec3 n=normalize(vec3(e2.x,0.,e2.y)*(1.+(uAb-1.)*.7)+up*sqrt(max(.03,1.-dot(e2,e2)))); vec3 r=isik(c,n,vP,vS_,vY_.b*.87); r+=vec3(2.6,.42,.04)*(smoothstep(.92,1.,vA_.a)*smoothstep(.62,.8,g.g*.6+g.b*.5)*smoothstep(96.,120.,vW.y)*step(vB_.g,.01)*(1.+uN*1.5));
    float e=smoothstep(.30,.62,kesif(vW.xz)+(g.g-.5)*.16), zr=smoothstep(8.,52.,vW.y)*.80; r=pus(mix(uSis*(.86+.22*g.r),r,max(e,zr)),vP); gl_FragColor=vec4(ton(r),1.); return; }
  if(uZ>90.){ vec2 u=kup(vW.xz); vY_=texture2D(uY1,u); vA_=texture2D(uQ1,u); vB_=texture2D(uQ2,u); vS_=gunesG(vW.xz); }
#endif
#define vY vY_
#define vA vA_
#define vB vB_
#define vS vS_
#endif
#ifdef PISIR
  float uzk=0.; vec3 up=vec3(0.,1.,0.); vec2 e2=vY.xy*2.-1.; float ny=sqrt(max(.03,1.-dot(e2,e2))); vec3 n=normalize(vec3(e2.x,ny,e2.y));
#else
  float uzk=smoothstep(180.,620.,uZ); vec3 up=yukari(vP); vec2 e2=vY.xy*2.-1.; float ny=sqrt(max(.03,1.-dot(e2,e2))); vec3 n=normalize(vec3(e2.x,0.,e2.y)*(1.+(uAb-1.)*.7)+up*ny);
#endif
  mediump vec3 g=texture(uRenk,vec3(vW.xz*.0127,21.)).rgb, g2=texture(uRenk,vec3(vW.xz*.0019+.37,21.)).rgb; float h=vW.y;
  mediump float dik=smoothstep(.84,.70,ny+(g.b-.5)*.14), bereket=smoothstep(.24,.66,vB.r+(g.r-.5)*.5+(g2.g-.5)*.35), orman=smoothstep(.34,.60,vA.r+(g.g-.5)*.5), kurak=smoothstep(.30,.66,vA.g+(g.r-.5)*.35), dag=smoothstep(.22,.70,vB.g+(g.r-.5)*.45);
  mediump float kar=smoothstep(.34,.60,vA.b+(g.g-.5)*.4)*smoothstep(.60,.80,ny+(g.b-.5)*.12), kum=smoothstep(3.3,1.5,h+(g.g-.5)*2.4+(g2.r-.5)*1.2)*(1.-dik*.7), yol=smoothstep(.36,.60,vB.b+(g.b-.5)*.16+(g.g-.5)*.16), tar=smoothstep(.42,.52,vB.a+(g.b-.5)*.1), yan=smoothstep(.2,.6,vA.a+(g.g-.5)*.3);
  mediump vec4 wa=vec4(bereket,1.-bereket,0.,0.), wb=vec4(0.); float t=orman*.86*(1.-uzk); wa*=1.-t; wa.z=t; t=dag*.72; wa*=1.-t; wb.y=t; t=kurak; wa*=1.-t; wb*=1.-t; wb.z=t; t=yan*.9; wa*=1.-t; wb*=1.-t; wb.y+=t; t=tar*.96; wa*=1.-t; wb*=1.-t; wb.z+=t; t=max(kum,yol*.94); wa*=1.-t; wb*=1.-t; wa.w=t; t=kar; wa*=1.-t; wb*=1.-t; wb.w=t;
  float fa=0., fb=0., ma=wa.x, mb=-1.; // en ağır iki katman
#define SEC(v,i) if(v>ma){ mb=ma; fb=fa; ma=v; fa=i; } else if(v>mb){ mb=v; fb=i; }
  SEC(wa.y,1.) SEC(wa.z,2.) SEC(wa.w,3.) SEC(wb.y,5.) SEC(wb.z,6.) SEC(wb.w,7.)
  vec2 uv=vW.xz*.23;
  vec3 T0=vec3(1.06,1.02,.80), T1=vec3(1.02,.98,.86); // çimen kurudukça sararır
  mediump vec3 ka=lin(texture(uRenk,vec3(uv,fa)).rgb); float yu;
#if defined(DUSUK)||defined(UZAK)
  float kk=smoothstep(-.22,.22,ma-mb+(g.b-.5)*.5); mediump vec3 kb=lin(texture(uRenk,vec3(uv,fb)).rgb); vec3 tn=vec3(0.); yu=.5;
#else
  // kabartı yalnız yakında okunur, ikinci katman yalnız payı varsa: sınırda ağırlıkları zaten sıfırdır
  float yak=1.-smoothstep(uZ*.35+13.,uZ*.35+26.,length(vP-uKam)); vec4 ya=vec4(.5,.5,.5,0.), yb=ya; bool iki=mb>.03; mediump vec3 kb=ka; if(iki) kb=lin(texture(uRenk,vec3(uv,fb)).rgb); if(yak>0.){ ya=mix(ya,texture(uYuzey,vec3(uv,fa)),yak); if(iki) yb=mix(yb,texture(uYuzey,vec3(uv,fb)),yak); }
  float ha=ya.b+ma*1.7, hb=yb.b+mb*1.7, mm=max(ha,hb)-.24, kk=max(ha-mm,0.); kk/=kk+max(hb-mm,0.); vec3 tn=vec3(mix(yb.xy,ya.xy,kk)*2.-1.,0.); yu=mix(yb.b,ya.b,kk);
  ka=mix(ka,lin(texture(uRenk,vec3(uv*.137+.31,fa)).rgb),.38);
#endif
  mediump float km=kk; mediump vec3 c=ka*km+kb*(1.-km); float ct=min(fa,fb)<1.5?1.:0.;
  c=mix(vec3(dot(c,vec3(.33,.45,.22))),c,.80); c*=mix(vec3(1.),mix(mix(vec3(1.10,.94,.66),vec3(.96,.92,.70),g2.b),vec3(.66,.75,.58),bereket),ct*(1.-max(kurak,max(kum,kar)))); c*=.74+.44*g2.r;
  c=mix(c,c*vec3(1.02,.94,.86),kurak*.5*(1.-kum)); c=mix(c,vec3(dot(c,vec3(.33)))*vec3(.40,.37,.42),yan*(1.-kum*.5)); c=mix(c,vec3(dot(c,vec3(.4,.4,.2)))*mix(vec3(.74,.60,.45)*(.80+.36*g.g),vec3(.56,.44,.33),tar),max(yol*.92*(1.-kum),tar*.92)*(1.-kurak*.4)); c=mix(c,mix(vec3(dot(c,vec3(.33))),c,.8)*.88,orman*.8*(1.-uzk));
  if(tar>.01){ float s=vW.x*.82+vW.z*.57, o=sin(s*4.6); tn.xy+=vec2(.82,.57)*cos(s*4.6)*.55*tar; c*=mix(1.,.78+.3*o,tar); c=mix(c,vec3(.40,.275,.075)*(.75+.5*g.g),tar*smoothstep(-.35,.75,o+(g.b-.5)*1.2)*.78); }
  c*=mix(1.,.62,smoothstep(.9,.25,h)*step(.0,h)); // ıslak kum
#ifndef PISIR
  c*=mix(vec3(1.),vec3(.50,.47,.42),smoothstep(.05,.45,1.-uGunR.r/max(uGunR.b,1e-3))*max(kum,kar*.45));
#endif
  // ay ışığında kum kar gibi durmasın
  if(uzk>0.){ vec3 kp=mix(vec3(.030,.060,.020),vec3(.050,.085,.026),g.b); float o=smoothstep(.30,.55,vA.r+(g.b-.5)*.5)*(1.-kum)*(1.-kar)*(1.-dik); c=mix(c,kp*(.55+.9*g.g),o*uzk*.92); c*=mix(1.,.74+.52*g.b,uzk*.5); }
  vec3 Tx=vec3(1.,0.,0.),Bz=vec3(0.,0.,1.);
  if(dik>.01){ bool yx=abs(n.x)>abs(n.z); vec3 dx=dFdx(vW),dy=dFdy(vW); vec2 uc=(yx?vW.zy:vW.xy)*.105, gx=(yx?dx.zy:dx.xy)*.105, gy=(yx?dy.zy:dy.xy)*.105; mediump vec3 kc=lin(textureGrad(uRenk,vec3(uc,4.),gx,gy).rgb), k2=lin(textureGrad(uRenk,vec3(uc.yx*3.3+.2,5.),gx*3.3,gy*3.3).rgb); kc=mix(kc,kc*(.35+k2*2.6),.75*(1.-uzk)); float bnt=.5+.5*sin(h*.55+g.r*5.); kc*=mix(vec3(1.),mix(vec3(1.62,.98,.62),vec3(1.34,.72,.44),bnt),kurak); kc*=mix(vec3(1.),vec3(1.10,.98,.90),dag*.6); kc=mix(kc,vec3(dot(kc,vec3(.33)))*vec3(.48,.43,.46),yan); kc*=.78+.44*g2.g;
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
  float ndl=dot(n,uL), s=vS*(uzk<.99?golge(vP,ndl):1.); if(uZ>240.){ vec2 q=vW.xz-uL.xz/max(uL.y,.25)*260.; float bh=texture(uRenk,vec3(q*.00042+uT*.0006,21.)).r*.6+texture(uRenk,vec3(q*.0013+uT*.0010,21.)).g*.4; s*=1.-.62*smoothstep(.60-uHava.x*.2,.72-uHava.x*.2,bh)*smoothstep(240.,600.,uZ); }
  float isl=uHava.y*(1.-kar)*(1.-smoothstep(70.,240.,uZ)), gol=isl*(1.-dik)*smoothstep(.3,1.2,h)*(1.-smoothstep(26.,60.,length(vP-uKam))); if(gol>.01) gol*=smoothstep(.625,.66,texture(uRenk,vec3(vW.xz*.083,21.)).r*.62+texture(uRenk,vec3(vW.zx*.21+.37,21.)).g*.38); c*=1.-.34*isl-.22*gol; n=normalize(mix(n,up,gol*.94));
  float ao=vY.b*(.62+.5*yu); vec3 r=isik(c,n,vP,s,ao); vec3 vv=normalize(uKam-vP); if(isl>.01){ float nv=max(dot(n,vv),0.); r=mix(r,uUfuk*.62+atesI(vP,n)*.12,gol*(.10+.70*pow(max(1.-nv,0.),3.2))); } r+=uGunR*pow(max(dot(n,normalize(uL+vv)),0.),40.)*(.10*kar+.10*smoothstep(1.0,.2,h)+.012)*s;
  if(yan>.5&&vB.g<.01){ float lv=smoothstep(.92,1.,vA.a)*smoothstep(.62,.8,g.g*.6+g.b*.5)*smoothstep(96.,120.,h); r+=vec3(2.6,.42,.04)*lv*(1.+uN*1.5); }
  float e=smoothstep(.30,.62,kesif(vW.xz)+(g.g-.5)*.16), zr=smoothstep(8.,52.,h)*.80; vec3 si=uSis*(.86+.22*g.r); r=mix(si,r,max(e,zr)); r=pus(r,vP);
  if(uKat.x>0.&&h>0.){ vec2 q=vW.xz/64.; vec2 f=abs(fract(q-.5)-.5)/fwidth(q); r=mix(r,vec3(1.,.95,.8)*uGokR.b,(1.-min(1.,min(f.x,f.y)))*.25*uKat.x); }
  gl_FragColor=vec4(ton(r),1.); }`;
/** Bütün dünyanın toprak rengi açılışta bir dokuya pişirilir: uzak arazi her karede on doku okumaz, bir tane okur. Şerit şerit çizilir, ekran kartı uzun süre kilitlenmez */
export async function araziPisir(R, n, bekle) {
  const rt = new THREE.WebGLRenderTarget(n, n, { depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); rt.texture.anisotropy = 4;
  const m = new THREE.ShaderMaterial({ vertexShader: `varying vec2 vQ; void main(){ vQ=position.xy*${DB / 2}.; gl_Position=vec4(position.xy,0.,1.); }`, fragmentShader: ORTAK + ISIK + ARAZI_F, uniforms: { ...U, uPis: { value: null } }, defines: { UZAK: 1, PISIR: 1, GOLGESIZ: 1 }, depthTest: false, depthWrite: false });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const o = new THREE.Mesh(g, m), s = new THREE.Scene(), k = new THREE.Camera(); o.frustumCulled = false; s.add(o); rt.scissorTest = true; const P = 8;
  for (let i = 0; i < P; i++) { rt.scissor.set(0, i * n / P, n, n / P); if (i === P - 1) rt.texture.generateMipmaps = true; R.setRenderTarget(rt); R.render(s, k); R.setRenderTarget(null); await bekle(0); }
  m.dispose(); g.dispose(); U.uPis.value = rt.texture;
}
export const araziYakin = mal(ARAZI_V, ARAZI_F), araziUzak = mal(ARAZI_V, ARAZI_F, {}, { defines: { UZAK: 1 } });

// ---------- deniz ----------
function halkaAg(H, S, ilk, son) { const p = [], ix = []; for (let i = 0; i <= H; i++) { const r = i === 0 ? 0 : ilk * Math.pow(son / ilk, (i - 1) / (H - 1)); for (let j = 0; j < S; j++) p.push(r * Math.cos(j / S * 6.28318), 0, r * Math.sin(j / S * 6.28318)); } for (let i = 0; i < H; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + (j + 1) % S; ix.push(a, b, a + S, b, b + S, a + S); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); return g; }
export function denizKur() {
  const m = mal(`varying vec3 vP; varying vec2 vW; void main(){ vec3 p=vec3(position.x+uF.x,0.,position.z+uF.y); float d=length(position.xz); p.y=(sin(p.x*.21+uT*1.1)*.5+sin(p.z*.27-uT*.9+p.x*.1)*.5)*.10*smoothstep(260.,30.,d)-.02; vW=p.xz; vP=bend(p); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`, `
varying vec3 vP; varying vec2 vW;
vec3 gokY(vec3 r,vec3 up){ float y=max(dot(r,up),0.); vec3 c=mix(uUfuk,uUst,pow(y,.55)); return c+uHale*pow(max(dot(r,uL),0.),12.)*.35; }
void main(){
  bool ic=abs(vW.x)<2046.&&abs(vW.y)<2046.; vec2 hd=ic?texture2D(uYer,kup(vW)).rg:vec2(-26.,300.); float der=max(-hd.x,0.), D=hd.y; float mp=max(length(dFdx(vW)),length(dFdy(vW)));
  vec3 up=yukari(vP), v=normalize(uKam-vP); float uzk=smoothstep(240.,1100.,uZ);
  vec3 g=texture(uRenk,vec3(vW*.0031+uT*.002,21.)).rgb; float ya=smoothstep(3.2,.25,mp);
  vec2 q1=texture(uYuzey,vec3(vW*.057+vec2(uT*.021,uT*.012),20.)).xy*2.-1., q2=texture(uYuzey,vec3(vW.yx*.151-vec2(uT*.03,-uT*.021),20.)).xy*2.-1.; vec2 q3=texture(uYuzey,vec3(vW*.0083+uT*.0035,20.)).xy*2.-1.;
  vec2 dl=(q1*.55+q2*.42)*ya*(.30+.5*uHava.y+.25*g.g)+q3*(.10+.10*uzk); dl*=mix(.45,1.,smoothstep(0.,2.5,der)); vec3 n=normalize(up+vec3(dl.x,0.,dl.y));
  float nv=max(dot(n,v),.001), F=.02+.98*pow(max(1.-nv,0.),5.); F=min(F,mix(.9,.55,uzk));
  float a=1.-exp(-der*mix(.62,.42,uzk)), dr=1.-exp(-der*.16); vec3 sig=vec3(.040,.235,.225), dp=vec3(.0045,.038,.075); vec3 su=mix(sig,dp,dr); su=mix(su,dp*mix(.55,1.25,g.r),smoothstep(24.,170.,D+(g.g-.5)*90.)*.9); su=mix(su,vec3(.05,.30,.27),smoothstep(34.,2.,D+(g.r-.5)*40.)*uzk*.55*step(0.,D));
  float gs=ic?gunesG(vW):1.; if(uZ>240.){ vec2 q=vW-uL.xz/max(uL.y,.25)*260.; float bh=texture(uRenk,vec3(q*.00042+uT*.0006,21.)).r*.6+texture(uRenk,vec3(q*.0013+uT*.0010,21.)).g*.4; gs*=1.-.55*smoothstep(.60-uHava.x*.2,.72-uHava.x*.2,bh)*smoothstep(240.,600.,uZ); }
  float s=gs*(mp<.6?golge(vP,1.):1.); vec3 is=uGunR*max(dot(up,uL),0.)*(.35+.65*s)+uGokR*.85; vec3 c=su*is;
  vec3 r=reflect(-v,n); r=normalize(r+up*max(0.,-dot(r,up))*1.2); vec3 y=gokY(r,up); vec3 hv=normalize(uL+v); float nh=max(dot(n,hv),0.); float pr=pow(nh,mix(420.,26.,uzk))*mix(9.,.55,uzk)+pow(nh,mix(90.,9.,uzk))*mix(.55,.14,uzk); vec3 par=uGunR*pr*s*mix(1.,.55,uzk);
  // köpük: kıyıya vuran üç dalga ve açıkta tek tük köpük başları
  float kp=0.; if(D<26.){ for(int i=0;i<3;i++){ float f=fract(uT*.075+float(i)*.333); float yer=mix(9.5,-.8,f); float b=exp(-pow((D+(g.g-.5)*3.2-yer)*1.05,2.))*smoothstep(0.,.25,f)*smoothstep(1.,.75,f); kp+=b; } float ds=texture(uRenk,vec3(vW*.19+q1*.05,21.)).b*.6+texture(uRenk,vec3(vW*.071-uT*.006,21.)).g*.4; kp=kp*smoothstep(.28,.62,ds)+smoothstep(1.7,.2,D+(ds-.5)*2.2)*.9; kp*=smoothstep(7.,.6,mp); kp=max(kp,uzk*smoothstep(7.,1.,D)*.75); }
  kp+=smoothstep(.80,.97,q1.x*.5+q2.y*.4+g.b*.72)*ya*(.12+.8*uHava.y)*smoothstep(6.,30.,D); kp=clamp(kp,0.,1.);
  c=c*(1.-F)*a+y*F+par; float al=clamp(max(a,F)+kp+pr*.3,0.,1.); vec3 kc=(uGunR*max(dot(up,uL),0.)*.30*(.4+.6*s)+uGokR*.55)*.92; kc=mix(kc,vec3(dot(kc,vec3(.35,.45,.2)))*vec3(.70,.86,1.12)*.80,smoothstep(.05,.45,1.-uGunR.r/max(uGunR.b,1e-3))); c=mix(c,kc,kp*.92); al=max(al,kp);
  if(uKat.x>0.){ vec2 q=vW/256.; vec2 f=abs(fract(q-.5)-.5)/fwidth(q); c=mix(c,vec3(.8,.9,1.)*uGokR.b,(1.-min(1.,min(f.x,f.y)))*.22*uKat.x); }
  c=pus(c/max(al,.02),vP); gl_FragColor=vec4(ton(c),al); }`, {}, { transparent: true, depthWrite: true });
  const o = new THREE.Mesh(halkaAg(52, 96, 4, YARICAP * 3.13), m); o.frustumCulled = false; o.renderOrder = 1; return o;
}

// ---------- gök ----------
export function gokKur() {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const o = new THREE.Mesh(g, mal(`varying vec3 vD; uniform mat4 uIV; void main(){ vec4 a=uIV*vec4(position.xy,1.,1.); vD=a.xyz/a.w-uKam; gl_Position=vec4(position.xy,1.,1.); }`, `
varying vec3 vD; float yildiz(vec3 d){ vec3 a=abs(d); vec2 p=a.x>a.y&&a.x>a.z?d.yz/a.x:a.y>a.z?d.xz/a.y:d.xy/a.z; p*=34.; vec2 id=floor(p); float r=fract(sin(dot(id,vec2(41.3,289.1))+a.x*0.)*43758.5); vec2 q=fract(p)-.5-vec2(fract(r*13.)-.5,fract(r*29.)-.5)*.7; return (1.-smoothstep(.0,.075,length(q)*(1.+r)))*step(.60,r)*(.55+.45*sin(uT*1.3+r*60.)); }
void main(){ vec3 d=normalize(vD); vec3 M=vec3(0.,-uR,0.)-uKam; float b=dot(M,d), en=sqrt(max(dot(M,M)-b*b,0.)); // ışının gezegen merkezine en yakın geçişi
  float y=d.y; vec3 c=mix(uUfuk,uUst,pow(clamp(y*1.35+.02,0.,1.),.62)); float sd=max(dot(d,uL),0.); c+=uHale*(pow(sd,9.)*.42+pow(sd,90.)*.6); float gz=smoothstep(.35,.05,uN);
  c+=uGunR*(smoothstep(.99962,.99985,sd)*14.*gz+smoothstep(.99930,.99950,sd)*6.*(1.-gz)); float yl=0.; if(uN>0.||uUzay>0.){ yl=yildiz(d); c+=vec3(.9,.92,1.)*yl*uN*smoothstep(0.,.25,y)*(1.-uHava.x*.8)*.9; }
  if(y>.012&&uUzay<.98){ vec2 q=d.xz/(y+.10)*.17; float h=texture(uRenk,vec3(q*.55+uT*.0011,21.)).r*.55+texture(uRenk,vec3(q*1.7+uT*.0019,21.)).g*.30+texture(uRenk,vec3(q*5.1-uT*.001,21.)).b*.15; float k=smoothstep(.60-uHava.x*.34,.80-uHava.x*.26,h); float h2=texture(uRenk,vec3((q+uL.xz*.05)*.55+uT*.0011,21.)).r; vec3 bc=(uGunR*(.20+.30*clamp(.6+(h-h2)*3.2,0.,1.))+uGokR*.55)*(1.+pow(sd,12.)*.9); c=mix(c,bc,k*smoothstep(.012,.20,y)*.88); }
  if(uUzay>0.){ vec3 s=vec3(.0025,.004,.010)+vec3(.85,.9,1.)*yl*.75; float a=en-uR, k=exp(-max(a,0.)/(uR*.026)), gn=smoothstep(-.35,.5,dot(normalize(uKam+d*max(b,0.)-vec3(0.,-uR,0.)),uL)); s+=mix(uUst,vec3(.45,.68,1.),.45)*k*(.12+1.05*gn)*step(0.,b); s+=uGunR*smoothstep(.9994,.9998,sd)*6.; c=mix(c,s,uUzay); }
  gl_FragColor=vec4(ton(c),1.); }`, { uIV: { value: new THREE.Matrix4() } }, { depthWrite: false }));
  o.frustumCulled = false; o.renderOrder = 10; return o;
}

// ---------- bulut kabuğu: uzaktan bakınca keşfedilmemiş karaların üstü ve gezen hava ----------
export function bulutKur() {
  const m = mal(`varying vec3 vP; varying vec2 vW; uniform float uKab; void main(){ vec3 p=vec3(position.x+uF.x,uKab,position.z+uF.y); vW=p.xz; vP=bend(vec3(p.x,p.y/uAb,p.z)); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`, `
varying vec3 vP; varying vec2 vW; uniform float uKab;
float gz(vec2 w){ return texture(uRenk,vec3(w*.0016+uT*.00035,21.)).r*.52+texture(uRenk,vec3(w*.0061-uT*.0009,21.)).g*.31+texture(uRenk,vec3(w*.021+uT*.0014,21.)).b*.17; }
float hv(vec2 w){ return texture(uRenk,vec3(w*.00042+uT*.0006,21.)).r*.6+texture(uRenk,vec3(w*.0013+uT*.0010,21.)).g*.4; }
float ort(vec2 w,out float zr){ zr=0.; if(abs(w.x)>2040.||abs(w.y)>2040.) return 0.; vec2 hd=texture2D(uYer,kup(w)).rg; float e=smoothstep(.16,.66,kesif(w)), h=hd.x; zr=h>0.?ucurt(h)*uAb:0.; return smoothstep(26.,-34.,hd.y)*(1.-e); }
void main(){ float zr,zz; vec2 w=vW; float g=gz(w), m=ort(w,zr); vec2 dl=normalize(uL.xz)*mix(16.,46.,smoothstep(300.,2500.,uZ)); float z2, m2=ort(w+dl,z2), g2=gz(w+dl);
  float t=m*.80+g*.62-.36, t2=m2*.80+g2*.62-.36, a=smoothstep(.12,.42,t); a*=smoothstep(-12.,16.,uKab-zr+(g-.5)*26.);
  float isl=clamp(.62+(t-t2)*2.4,.16,1.25); float bh=hv(w), hb=smoothstep(.60-uHava.x*.2,.76-uHava.x*.2,bh+(g-.5)*.22); float b2=hv(w+dl*1.6)+(g2-.5)*.22; float is2=clamp(.72+(bh+(g-.5)*.22-b2)*3.4,.3,1.3);
  float uz=smoothstep(95.,210.,uZ), uz2=smoothstep(320.,900.,uZ); float A=a*uz, H=hb*uz2*.86; float gn=max(dot(yukari(vP),uL),0.); vec3 k1=uGunR*gn*(.12+.26*isl)*(.75+.5*g)+uGokR*(.38+.24*g), k2=uGunR*gn*(.10+.27*is2)+uGokR*.55; float al=A+H*(1.-A); vec3 c=(k1*A*(1.-H)+k2*H)/max(1e-3,A*(1.-H)+H); if(al<.01) discard; c=pus(c,vP); gl_FragColor=vec4(ton(c),min(al,.985)); }`, { uKab: { value: 30 } }, { transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const o = new THREE.Mesh(halkaAg(40, 80, 12, YARICAP * 2.2), m); o.frustumCulled = false; o.renderOrder = 6; o.userData.k = m.uniforms.uKab; return o;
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
    super(sahne, en, DORT()); this.m = new THREE.Mesh(this.g, mal(SISV + `attribute vec4 iA,iB; varying vec2 vU; varying vec3 vP; varying vec4 vB; varying float vE; void main(){ vU=uv; vB=iB; vec3 m=bend(iA.xyz), f=normalize(uKam-m), s=normalize(cross(vec3(0.,1.,0.),f)), y=cross(f,s); float e=kesif(iA.xz), b=1.;
#ifdef SIS
  b=1.-smoothstep(.20,.60,e); b*=smoothstep(6.,26.,length(uKam-m)); vE=b;
#else
  vE=smoothstep(.2,.6,e); if(vB.z>5.){ vB.z-=10.; vE=1.; } // 10 eklenmiş duman sisin ardından da görünür
#endif
  float cs=cos(iB.x),sn=sin(iB.x); vec2 q=(uv-.5)*iA.w; q=vec2(cs*q.x-sn*q.y,sn*q.x+cs*q.y); vP=m+s*q.x+y*q.y*
#ifdef SIS
  .62
#else
  1.
#endif
  ; sisV(vP); gl_Position=b<.01?vec4(0.,0.,9.,1.):projectionMatrix*viewMatrix*vec4(vP,1.); }`, SISF + `varying vec2 vU; varying vec3 vP; varying vec4 vB; varying float vE; void main(){ float d=length(vU-.5)*2.; if(d>1.) discard;
#ifdef SIS
  float g=texture(uRenk,vec3(vU*.42+vB.y*7.3+uT*.006,21.)).g*.6+texture(uRenk,vec3(vU*.9+vB.y*3.1-uT*.004,21.)).r*.4; float a=(1.-smoothstep(.15,1.,d))*smoothstep(.22,.62,g+.34*(1.-d))*vE*.92; vec3 c=uSis*(.80+.34*vU.y+.18*(g-.5)); c+=uGunR*pow(max(dot(normalize(vP-uKam),uL),0.),6.)*.10; c=mix(c,uUfuk,.25*smoothstep(60.,400.,length(vP-uKam)));
#endif
#ifdef DUMAN
  float g=texture(uRenk,vec3(vU*.33+vB.y*5.7,21.)).g*.55+texture(uRenk,vec3(vU*.75+vB.y*2.3+uT*.01,21.)).b*.45; float a=(1.-smoothstep(.1,1.,d))*smoothstep(.28,.66,g+.28*(1.-d))*vB.z*vE; vec3 c=(uGunR*.17+uGokR*.55)*mix(vec3(.62),vec3(.92,.93,.95),vB.w);
#endif
#ifdef KIVILCIM
  float a=(1.-smoothstep(.0,1.,d)); a*=a*vB.z*vE; vec3 c=mix(vec3(6.,1.9,.35),vec3(2.2,3.6,.7),vB.w);
#endif
#ifdef ALEV
  float u=vU.y; vec2 q=vec2((vU.x-.5)*2.,u); float g=texture(uRenk,vec3(vec2(vU.x*.30+vB.y*3.,u*.26-uT*.42),21.)).g; float en=.72*pow(max(0.,1.-u),.62)*smoothstep(0.,.14,u); float a=smoothstep(en,en*.35,abs(q.x+(g-.5)*.9*u))*smoothstep(.18,.52,g+.5*(1.-u)); vec3 c=mix(vec3(4.2,1.9,.42),vec3(2.4,.42,.04),smoothstep(.05,.75,u+abs(q.x)*.4)); c=mix(c,c*vec3(.74,.60,.50),vB.z); a*=vE*.55;
#endif
  if(a<.006) discard;
#if defined(SIS)||defined(DUMAN)
  c=c*vPs.w+vPs.xyz;
#endif
  gl_FragColor=vec4(ton(c),a); }`, {}, { defines: { [tur]: 1 }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: tur === 'KIVILCIM' || tur === 'ALEV' ? THREE.AdditiveBlending : THREE.NormalBlending })); this.m.frustumCulled = false; this.m.renderOrder = tur === 'SIS' ? 4 : 5; sahne.add(this.m);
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
    this.m = new THREE.Mesh(g, mal(`attribute vec4 iA; varying vec2 vU; varying float vE; varying vec3 vP;
void main(){ vU=uv; float R=8.5,H=11.,hz=10.+iA.w*3.; vec2 rz=vec2(uHava.z,uHava.w)*1.5, w0=uF+uKam.xz; float yy=fract(iA.z-uT*hz/H-uKam.y/H)*H; vec2 q=(fract(iA.xy+(rz*(H-yy)/hz-w0)/(2.*R))*2.-1.)*R;
  vec3 m=uKam+vec3(q.x,yy-H*.5,q.y), yon=normalize(vec3(rz.x,-hz,rz.y)), f=normalize(uKam-m), s=normalize(cross(yon,f)); float L=length(uKam-m); vP=m+s*(uv.x-.5)*max(.013,L*.0036)+yon*(uv.y-.5)*.70*iA.w; vE=smoothstep(.7,1.8,L)*(1.-smoothstep(R*.7,R,length(q))); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
`varying vec2 vU; varying float vE; varying vec3 vP; void main(){ float a=(1.-abs(vU.x-.5)*2.)*smoothstep(0.,.3,vU.y)*smoothstep(1.,.55,vU.y)*vE*uHava.y*.72; if(a<.004) discard; vec3 c=(uGokR*1.15+uGunR*.12)*vec3(.84,.92,1.)+atesI(vP,normalize(uKam-vP))*.45; gl_FragColor=vec4(ton(c),a); }`, {}, { transparent: true, depthWrite: false, side: THREE.DoubleSide })); this.m.frustumCulled = false; this.m.renderOrder = 7; this.m.visible = false; sahne.add(this.m);
  }
  koy(n) { this.g.instanceCount = Math.min(n, this.en); this.m.visible = n > 0; }
}

// ---------- ağaçlar ----------
const AGAC_V = P4 + N4 + SISV + `
attribute vec4 iA,iB; attribute vec3 mrk; varying vec3 vP,vN; varying vec2 vU; varying vec4 vC; // vC: gölge payı, renk payı, yaprak mı, modelin payı. mrk: yaprağın ortası
uniform float uBoy; uniform vec4 uDus;
#ifndef GOLGE
uniform vec4 uGoz,uBant;
#endif
void main(){ float yp=step(.5,normal.w), kb=1., du=distance(iA.xz,uF);
#ifndef GOLGE
  kb=1.-clamp((du-uBant.z)/(uBant.w-uBant.z),0.,1.); if(uBant.y>0.&&du<uBant.y) kb=2.+1.-clamp((du-uBant.x)/(uBant.y-uBant.x),0.,1.); if(kb<=.001||kb>=2.999){ gl_Position=vec4(0.,0.,9.,1.); return; }
#endif
  float e=smoothstep(.34,.74,kesif(iA.xz)); float b=e*(1.+.4*sin(e*3.14159)*(1.-e)); vec3 l=position.xyz*16.38350*iA.w*b; float cs=cos(iB.x),sn=sin(iB.x); l.xz=vec2(cs*l.x+sn*l.z,cs*l.z-sn*l.x); vec3 n=normal.xyz; n.xz=vec2(cs*n.x+sn*n.z,cs*n.z-sn*n.x);
#ifndef GOLGE
  if(uGoz.w>0.&&du<34.){ // göz ile oyuncunun arasındaki yapraklar kendi ortasına çekilir, dallar silinir: tacın gerisi yerinde kalır
    vec3 m=mrk*16.38350*iA.w*b; m.xz=vec2(cs*m.x+sn*m.z,cs*m.z-sn*m.x); if(yp<.5) m=l; vec3 M=iA.xyz+m; vec2 f2=M.xz-uF; vec3 g=uGoz.xyz-uKam, q=vec3(f2.x,M.y-dot(f2,f2)*.5/uR,f2.y)-uKam; float t=clamp(dot(q,g)/dot(g,g),0.,1.), s=length(q-g*t);
    if(yp>.5) l=m+(l-m)*smoothstep(1.5,2.9,s); else if(kb<1.5) kb=min(kb,max(smoothstep(1.1,2.3,s),1.-smoothstep(1.3,2.1,m.y))); }
#endif
  float ru=.55+uHava.y*.9, f=l.y*l.y*.0011*ru; vec2 w=vec2(sin(uT*1.05+iA.x*.05+iA.z*.03),cos(uT*.86+iA.z*.05)); l.xz+=w*f*vec2(1.6,1.)+yp*position.w*vec2(sin(uT*2.7+l.x*2.1+l.y*1.7+iA.x),cos(uT*2.3+l.z*2.3+iA.z))*.05*ru;
  if(uDus.z!=0.&&dot(iA.xz-uDus.xy,iA.xz-uDus.xy)<.02){ vec2 d=vec2(sin(uDus.w),cos(uDus.w)); float an=min(uDus.z,1.52),ca=cos(an),sa=sin(an),y=l.y-.38,x=dot(l.xz,d); l.xz+=d*(x*ca+y*sa-x); l.y=y*ca-x*sa+.38; l*=max(0.,min(1.,3.-uDus.z)); x=dot(n.xz,d); y=n.y; n.xz+=d*(x*ca+y*sa-x); n.y=y*ca-x*sa; } // kesilen ağaç: vuruşta titrer, sonunda devrilir
  vec3 k=bend(iA.xyz); vP=bend(iA.xyz+l); vN=n; vU=yp>.5?uv:uv*16.; float h=clamp(l.y/(uBoy*iA.w),0.,1.); vC=vec4(yp>.5?mix(.42,1.,smoothstep(.1,.85,h))*mix(.62,1.,position.w):mix(.55,.9,h),iB.y,yp,kb);
#ifndef GOLGE
  sisV(vP);
#endif
  ${SON} }`;
const AGAC_F = SISF + `
varying vec3 vP,vN; varying vec2 vU; varying vec4 vC; uniform vec3 uTon; uniform float uKabuk;
#ifndef GOLGE
varying float vGu;
#endif
void main(){ vec3 c; float a=1.;
  if(vC.z>.5){ vec4 t=texture2D(uYaprak,vU); vec2 sz=vec2(1024.); vec2 dx=dFdx(vU*sz),dy=dFdy(vU*sz); float mip=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy)))); a=t.a*(1.+mip*.22); if(a<.42) discard; c=lin(t.rgb); }
  else c=lin(texture(uRenk,vec3(vU*vec2(1.,.5),uKabuk)).rgb);
#ifdef GOLGE
  gl_FragColor=vec4(1.);
#else
  if(gecis(vC.w)||pencere(vP)) discard;
  vec3 n=normalize(vN), v=normalize(uKam-vP); float ndl=dot(n,uL), g=golge(vP,ndl)*vGu;
  if(vC.z>.5){ c*=uTon*mix(vec3(.80,.90,.78),vec3(1.22,1.10,.86),vC.y); float d=max(ndl*.72+.28,0.); vec3 r=c*(uGunR*d*(.30+.70*g)*vC.x*.86+mix(uYerR*.62,uGokR*1.12,n.y*.5+.5)*mix(.62,1.,vC.x)+atesI(vP,n)); r+=c*vec3(1.15,1.2,.55)*uGunR*pow(max(dot(-v,uL),0.),3.)*.42*g*vC.x; r+=uGokR*kenar(n,v)*.035; c=r; }
  else c=isik(c,n,vP,g,vC.x);
  gl_FragColor=vec4(ton(c*vPs.w+vPs.xyz),1.);
#endif
}`;
const TABELA_V = SISV + `
attribute vec4 iA,iB; varying vec2 vU; varying vec3 vP; varying vec4 vC; varying float vGu; varying mat3 vM; uniform float uEg; uniform vec4 uBant;
void main(){ float kb=1., du=distance(iA.xz,uF); if(uBant.y>0.&&du<uBant.y) kb=3.-clamp((du-uBant.x)/(uBant.y-uBant.x),0.,1.); if(kb>=2.999){ gl_Position=vec4(0.,0.,9.,1.); return; } float e=smoothstep(.34,.74,kesif(iA.xz)); vec3 m=bend(iA.xyz), f=normalize(uKam-m); vec3 s=normalize(cross(vec3(0.,1.,0.),f)), u=mix(vec3(0.,1.,0.),normalize(cross(f,s)),.85); u=normalize(u); float b=iA.w*e; vec2 q=vec2((uv.x-.5)*iB.z,uv.y*iB.w)*b; vP=m+s*q.x+u*q.y; vP.x+=sin(uT*1.05+iA.x*.05+iA.z*.03)*q.y*q.y*.0011;
  vU=vec2((iB.x+uv.x)/10.,(uEg+uv.y)*.5); vC=vec4(mix(.5,1.,uv.y),iB.y,0.,kb); vGu=gunesG(iA.xz); vM=mat3(s,u,normalize(cross(s,u))); sisV(vP); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const TABELA_F = SISF + `varying vec2 vU; varying vec3 vP; varying vec4 vC; varying float vGu; varying mat3 vM; uniform sampler2D uTR,uTN;
void main(){ vec4 t=texture2D(uTR,vU); vec2 dx=dFdx(vU*vec2(2560.,512.)),dy=dFdy(vU*vec2(2560.,512.)); float mip=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy)))); if(t.a*(1.+mip*.25)<.40) discard; if(gecis(vC.w)||pencere(vP)) discard; vec3 c=t.rgb/max(t.a,.05); c=c*c; vec3 q=texture2D(uTN,vU).rgb/max(t.a,.05)*2.-1.; vec3 n=normalize(vM*q);
  c*=mix(vec3(.80,.90,.78),vec3(1.22,1.10,.86),vC.y); float ndl=dot(n,uL), g=golge(vP,ndl)*vGu, d=max(ndl*.72+.28,0.); vec3 r=c*(uGunR*d*(.3+.7*g)*vC.x+mix(uYerR*.5,uGokR,n.y*.5+.5)*vC.x*.92+atesI(vP,n)); r+=c*vec3(1.2,1.3,.5)*uGunR*pow(max(dot(normalize(vP-uKam),uL),0.),3.)*.4*g; gl_FragColor=vec4(ton(r*vPs.w+vPs.xyz),1.); }`;
// tür: [model adları, renk tonu, kabuk katmanı, boy çarpanı]
export const TURLER = [
  { m: ['servi1', 'servi2'], ton: [.35, .41, .35], kab: KAT.camkabuk }, { m: ['mese1', 'mese2'], ton: [.66, .575, .50], kab: KAT.mesekabuk }, { m: ['cam1', 'cam2'], ton: [.50, .52, .47], kab: KAT.camkabuk },
  { m: ['zeytin'], ton: [.95, .88, .93], kab: KAT.mesekabuk }, { m: ['kavak'], ton: [.50, .57, .52], kab: KAT.siva }, { m: ['cali1'], ton: [.71, .625, .56], kab: KAT.mesekabuk }, { m: ['kuru'], ton: [1, 1, 1], kab: KAT.mesekabuk }, { m: ['cinar'], ton: [.69, .60, .47], kab: KAT.mesekabuk },
];
export async function agacYukle() { const [j, b] = await Promise.all([indirJ('./agac.json'), ikili('./agac.wasm')]); return { liste: Object.fromEntries(j.map(q => [q[0], q.slice(1)])), b }; }
function agacGeo(veri, ad, lod) { // gövde ve yaprak tek geometride
  const P = ['_g_', '_y_'].map(k => veri.liste[ad + k + lod]).filter(Boolean), n = P.reduce((t, q) => t + q[1], 0), ni = P.reduce((t, q) => t + q[3], 0), d = new Uint8Array(n * 16), I = new Uint16Array(ni); let o = 0, oi = 0; for (const [a, k, b, c] of P) { d.set(new Uint8Array(veri.b, a, k * 16), o * 16); const x = new Uint16Array(veri.b, b, c); for (let i = 0; i < c; i++) I[oi + i] = x[i] + o; o += k; oi += c; }
  const g = new THREE.InstancedBufferGeometry(), ib = (T, s) => new THREE.InterleavedBuffer(new T(d.buffer), s); g.setAttribute('pos4', new THREE.InterleavedBufferAttribute(ib(Int16Array, 8), 4, 0, true)); g.setAttribute('nor4', new THREE.InterleavedBufferAttribute(ib(Int8Array, 16), 4, 8, true)); g.setAttribute('uv', new THREE.InterleavedBufferAttribute(ib(Uint16Array, 8), 2, 6, true)); g.setIndex(new THREE.BufferAttribute(I, 1));
  const s = new Int16Array(d.buffer), mr = new Int16Array(n * 4), yb = n - (veri.liste[ad + '_y_' + lod]?.[1] || 0); for (let i = yb; i + 3 < n; i += 4) for (let a = 0; a < 3; a++) { const o = (s[i * 8 + a] + s[i * 8 + 8 + a] + s[i * 8 + 16 + a] + s[i * 8 + 24 + a]) / 4; for (let j = 0; j < 4; j++) mr[(i + j) * 4 + a] = o; } g.setAttribute('mrk', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(mr, 4), 3, 0, true)); let boy = 0, en = 0; for (let i = 0; i < n; i++) { boy = Math.max(boy, s[i * 8 + 1]); en = Math.max(en, Math.abs(s[i * 8]), Math.abs(s[i * 8 + 2])); } let gv = 0; for (let i = 0; i < (P[0]?.[1] || 0); i++) if (s[i * 8 + 1] < 200) gv = Math.max(gv, Math.min(1000, Math.hypot(s[i * 8], s[i * 8 + 2]))); g.userData = { boy: boy / 2000, en: en / 2000, gov: gv / 2000 }; return g;
}
const AG_EN = 900, GOL_PAY = 34; // bir modelden yakın listeye en çok kaç ağaç girer. Güneş alçakken uzaktaki ağacın gölgesi de buraya uzanır
/** Gölge haritasının yetmediği uzaklıkta ağacın yere yatan gölgesi: araziye uyan, güneşe göre uzayan leke */
export class UzakGolge {
  constructor(sahne, en) {
    const g = this.g = new THREE.InstancedBufferGeometry(), P = [], ix = [], n = 4; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) P.push(i / n * 2 - 1, 0, j / n * 2 - 1); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; ix.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(ix); this.s = new Suzgec(en, 2.4, 0);
    this.m = new THREE.Mesh(g, mal(`attribute vec4 iA,iB; varying vec2 vU; varying float vG; uniform vec4 uUz; void main(){ float du=distance(iA.xz,uF), e=smoothstep(.34,.74,kesif(iA.xz)); vG=smoothstep(uUz.x,uUz.y,du)*(1.-smoothstep(uUz.z,uUz.w,du))*e*gunesG(iA.xz); if(vG<.01){ gl_Position=vec4(0.,0.,9.,1.); return; }
  vec2 y=-normalize(uL.xz+vec2(1e-4)); float uz=clamp(length(uL.xz)/max(uL.y,.12),0.,3.2), r=iA.w*.5, L=r+iB.x*.5*uz; vU=position.xz; vec2 l=y*(position.x*L+L-r)+vec2(-y.y,y.x)*position.z*r; vec2 w=iA.xz+l, q=(w+2048.)/4.; float h=textureLod(uYer,(q+.5)/1025.,0.).r; vec3 vP=bend(vec3(w.x,h+.06,w.y)); vP+=normalize(uKam-vP)*.35; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
`varying vec2 vU; varying float vG; void main(){ float d=length(vU); if(d>1.) discard; float s=dot(uGunR,vec3(.33))*uL.y, k=dot(uGokR,vec3(.33)); gl_FragColor=vec4(.008,.012,.022,(1.-pow(k/(s+k),.45))*(1.-smoothstep(.25,1.,d))*vG); }`, { uUz: this.uz = { value: new THREE.Vector4(18, 28, 62, 84) } }, { transparent: true, depthWrite: false })); this.m.frustumCulled = false; this.m.renderOrder = 2; sahne.add(this.m); this.s.kart(g, this.m);
  }
}
export class Orman {
  constructor(sahne, golgeS, veri, R) {
    this.model = []; let no = 0; for (const [t, q] of TURLER.entries()) for (const ad of q.m) { const G = ['a', 'b'].map(l => agacGeo(veri, ad, l)), q_ = G[0].userData, k = new Suzgec(AG_EN, Math.hypot(q_.en, q_.boy / 2) * 1.08, q_.boy / 2), bant = [0, 1].map(() => ({ value: new THREE.Vector4(0, 0, 1e8, 1e9) })); G.forEach((g, i) => { const ek = { uTon: { value: new THREE.Vector3(...q.ton) }, uKabuk: { value: q.kab }, uBoy: { value: g.userData.boy } }, m = new THREE.Mesh(g, mal(AGAC_V.replace('void main(){', 'varying float vGu; void main(){ vGu=gunesG(iA.xz);'), AGAC_F, { ...ek, uBant: bant[i] }, { side: THREE.DoubleSide, defines: { TEKG: 1 } })), gm = new THREE.Mesh(ortakGeo(g), golgeMal(AGAC_V, AGAC_F, ek)); m.frustumCulled = gm.frustumCulled = false; sahne.add(m); gm.userData.duruk = true; golgeS.add(gm); k.kart(g, m).kart(gm.geometry, gm, true); }); k.lod = true; this.model.push({ ad, t, no: no++, s: k, g: G[0], bant, boy: q_.boy, en: q_.en, gov: t === 5 ? 0 : t === 0 ? .42 : q_.gov }); }
    this.tur = TURLER.map((_, t) => this.model.filter(m => m.t === t)); this.tabelaCiz(R); this.uz = new Suzgec(5200, 10, 7); this.uz.g = DORT(); this.uz.m = new THREE.Mesh(this.uz.g, mal(TABELA_V, TABELA_F, { uTR: { value: this.rt[0].texture }, uTN: { value: this.rt[1].texture }, uEg: this.eg = { value: 0 }, uBant: this.bantU = { value: new THREE.Vector4() } }, { side: THREE.DoubleSide, defines: { TEKG: 1 } })); this.uz.m.frustumCulled = false; this.uz.kart(this.uz.g, this.uz.m); this.uz.lod = true; sahne.add(this.uz.m); this.lod = [-1, -1];
  }
  tabelaCiz(R) { // yakın modelleri iki yükseklikten resme çevir: uzak orman bu resimlerle çizilir
    const n = 10, k = 256, sec = { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, format: THREE.RGBAFormat }; this.rt = [0, 1].map(() => new THREE.WebGLRenderTarget(n * k, k * 2, sec)); const s = new THREE.Scene(), cam = new THREE.OrthographicCamera(); const vs = P4 + N4 + `varying vec3 vN; varying vec2 vU; varying vec2 vY; void main(){ vN=normal.xyz; vY=vec2(step(.5,normal.w),position.w); vU=vY.x>.5?uv:uv*16.; gl_Position=projectionMatrix*viewMatrix*vec4(position.xyz*16.38350,1.); }`, fs = `varying vec3 vN; varying vec2 vU; varying vec2 vY; uniform vec3 uTon; uniform float uKabuk,uNm; uniform mat3 uC; void main(){ vec3 c; if(vY.x>.5){ vec4 t=texture2D(uYaprak,vU); if(t.a<.42) discard; c=lin(t.rgb)*uTon*mix(.7,1.,vY.y); } else c=lin(texture(uRenk,vec3(vU*vec2(1.,.5),uKabuk)).rgb)*.8; gl_FragColor=uNm>.5?vec4(normalize(uC*vN)*.5+.5,1.):vec4(sqrt(c),1.); }`;
    const es = R.autoClear; R.autoClear = false; const eskiR = new THREE.Color(); R.getClearColor(eskiR); const ea = R.getClearAlpha(); for (let nm = 0; nm < 2; nm++) { R.setRenderTarget(this.rt[nm]); R.setClearColor(nm ? 0x8080ff : 0x000000, 0); R.clear(); for (const m of this.model) for (let e = 0; e < 2; e++) { const g = m.g.clone(); const mt = new THREE.ShaderMaterial({ vertexShader: ORTAK + vs, fragmentShader: ORTAK + ISIK + fs, side: THREE.DoubleSide, uniforms: { ...U, uTon: { value: new THREE.Vector3(...TURLER[m.t].ton) }, uKabuk: { value: TURLER[m.t].kab }, uNm: { value: nm }, uC: { value: new THREE.Matrix3() } }, defines: { GOLGESIZ: 1 } }); g.instanceCount = 1; const me = new THREE.Mesh(g, mt); me.frustumCulled = false; s.add(me); const eg = e ? .95 : .22, en = m.en * 1.05, boy = m.boy * 1.02, yk = boy * Math.cos(eg) + en * Math.sin(eg); cam.left = -en; cam.right = en; cam.bottom = 0; cam.top = yk; cam.near = .1; cam.far = 200; cam.position.set(0, Math.sin(eg) * 80, Math.cos(eg) * 80); cam.lookAt(0, 0, 0); const kay = e ? en * Math.sin(eg) * .55 : 0; cam.bottom = -kay; cam.top = yk - kay; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); mt.uniforms.uC.value.setFromMatrix4(cam.matrixWorldInverse); m['uz' + e] = [en * 2, yk]; R.setViewport(0, 0, k, k); this.rt[nm].viewport.set(m.no * k, e * k, k, k); R.setRenderTarget(this.rt[nm]); R.render(s, cam); s.remove(me); mt.dispose(); } this.rt[nm].viewport.set(0, 0, n * k, k * 2); } R.setRenderTarget(null); R.setClearColor(eskiR, ea); R.autoClear = es;
  }
  /** Bu ağacın gövde yarıçapı. r: koy() ile aynı seçim sayısı */
  govde(t, r) { const L = this.tur[t]; return L[Math.floor(r * 97) % L.length].gov; }
  /** Ağacın modeli: boyu ve tacının yarı eni */
  olcu(t, r) { const L = this.tur[t]; return L[Math.floor(r * 97) % L.length]; }
  uzakKur(sahne, W, yuk) { this.uzakta = new UzakOrman(sahne, this, W, yuk); }
  bas() { for (const m of this.model) m.s.bas(); this.uz.bas(); }
  /** Ayrıntılı model a metreye, sade model b metreye kadar. Sınıra yaklaşırken iki model birbirine karışır */
  lodKur(a, b) {
    if (Math.abs(a - this.lod[0]) + Math.abs(b - this.lod[1]) < .04) return; this.lod = [a, b]; const p = Math.min(5, a * .3), r = Math.min(9, b * .2), k = q => { q = Math.max(0, q); return q * q; };
    for (const m of this.model) { const iri = m.t === 7, A = iri ? a * 2.2 : a, B_ = iri && b ? 1e4 : b; m.sn = [A, p, B_, r]; const E = m.s.E; E[0].d0 = 0; E[0].d1 = A ? k(A + .6) : 0; E[1].d0 = 0; E[1].d1 = k(A - p / 2); E[2].d0 = k(A - p - .6); E[2].d1 = B_ ? k(B_ + .6) : 0; E[3].d0 = k(A - p / 2); E[3].d1 = k(B_ && B_ + GOL_PAY); m.s.kirli = true; } this.sn = [b, r]; this.bk = -1; this.uz.E[0].d0 = b ? k(b - r - .6) : 0; this.uz.kirli = true;
  }
  /** k: 1 oyuncu yürürken, 0 dururken. Dururken bant daralır: duran görüntüde hiçbir ağaç noktalı kalmaz */
  bantKur(k) {
    if (k === this.bk) return; this.bk = k; const y = (s, g) => { const o = s - g / 2, e = Math.max(.06, g * k) / 2; return s > 0 ? [o - e, o + e] : [0, 0]; };
    for (const m of this.model) { const [A, p, B_, r] = m.sn, a = y(A, p), b = y(B_, r); m.bant[0].value.set(0, 0, a[0], Math.max(a[1], .001)); m.bant[1].value.set(a[0], a[1], b[0], Math.max(b[1], .001)); } const u = y(...this.sn); this.bantU.value.set(u[0], u[1], 0, 0);
  }
  /** u: odağa uzaklık, en: modelle çizilebilecek en uzak yer. Liste sekiz metrede bir yenilenir, aradaki yürüyüş kadar pay bırakılır */
  koy(t, x, y, z, s, d, r, u, en) {
    const L = this.tur[t], m = L[Math.floor(r * 97) % L.length], iri = t === 7; if (u < (iri ? en * 2.2 : en + 9 + (en && GOL_PAY))) m.s.koy(x, y, z, s, d, r); if (iri ? u >= en * 2.2 : u > en * .8 - 10) { const q = this.eg.value ? m.uz1 : m.uz0; this.uz.koy(x, y, z, s, m.no, r, q[0], q[1]); }
  }
  bit(golge) { for (const m of this.model) m.s.bit(golge); this.uz.bit(false); }
}

/** Ufka kadar orman. Ağaçlar 64 metrelik gözlere baştan dizilir; göz kadrajdaysa ve önünde tepe yoksa dizisi olduğu gibi ekran kartına gider */
export class UzakOrman {
  constructor(sahne, orman, W, yuk) {
    this.W = W; this.yuk = yuk; this.goz = new Array(4096).fill(null); this.L = []; this.kirli = true; this.fx = null; let n = 0;
    for (let c = 0; c < 4096; c++) {
      const T = []; W.AG.forEach((q, t) => { if (t !== 5) for (const i of W.kova[t][c]) T.push([t, i]); }); if (!T.length) continue; T.sort((a, b) => (a[1] * 7919 + a[0]) % 97 - (b[1] * 7919 + b[0]) % 97);
      const A = new Float32Array(T.length * 4), Bb = new Float32Array(T.length * 4), B1 = new Float32Array(T.length * 4), K = new Float64Array(T.length); let y = -99, tx = 0, tz = 0, al = 1e9; T.forEach(([t, i], j) => { const q = W.AG[t], r = (i * .37) % 1, M_ = orman.tur[t], m = M_[Math.floor(r * 97) % M_.length], h = yuk(q[i], q[i + 1]); A.set([q[i], h - .12, q[i + 1], q[i + 2]], j * 4); Bb.set([m.no, r, m.uz0[0], m.uz0[1]], j * 4); B1.set([m.no, r, m.uz1[0], m.uz1[1]], j * 4); K[j] = t * 4e6 + i; const u = h + m.boy * q[i + 2]; if (u > y) { y = u; tx = q[i]; tz = q[i + 1]; } if (h < al) al = h; });
      const x = (c % 64 + .5) * 64 - DB / 2, z = (Math.floor(c / 64) + .5) * 64 - DB / 2, g = { c, x, z, y: (y + al) / 2, r: Math.hypot(46, (y - al) / 2 + 4), A, B: Bb, B1, K, boy: null, tx, ty: y, tz, gor: true, u: 0 }; this.goz[c] = g; this.L.push(g); n += T.length;
    }
    this.en = n; const g = this.g = DORT(); g.setAttribute('iA', this.a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); g.setAttribute('iB', this.b = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); this.a.setUsage(THREE.DynamicDrawUsage); this.b.setUsage(THREE.DynamicDrawUsage); g.instanceCount = 0; this.m = new THREE.Mesh(g, orman.uz.m.material); this.m.frustumCulled = false; this.m.visible = false; sahne.add(this.m); this.bak = new Float64Array(3).fill(1e9); this.sira = 0;
  }
  /** Yakın liste tazelendi. r: modelle çizilenlerin sınırı, ufuk: en uzak ağaç, ust: yukarıdan bakış */
  odak(fx, fz, r, ufuk, ust) { this.fx = fx; this.fz = fz; this.r = r; this.ufuk = ufuk; this.ust = ust; this.kirli = true; }
  yakinMi(c) { const x = (c % 64 + .5) * 64 - DB / 2 - this.fx, z = (Math.floor(c / 64) + .5) * 64 - DB / 2 - this.fz; return x * x + z * z < this.r * this.r; }
  /** Kesilen ya da yapı altında kalan ağaçlar uzaktan da görünmez */
  gizle(f) { for (const g of this.L) { let v = false; for (let j = 0; j < g.K.length; j++) { const b = f(g.K[j]); if (b !== 1 && !g.boy) g.boy = g.A.slice(); if (g.boy) { const y = g.boy[j * 4 + 3] * b; if (g.A[j * 4 + 3] !== y) { g.A[j * 4 + 3] = y; v = true; } } } if (v) this.kirli = true; } }
  /** Gözün en yüksek ağacı ile kamera arasına tepe giriyor mu */
  acikMi(g, X, Y, Z) {
    const H = this.W.H, e = .5 / YC.R, dx = g.tx - X, dz = g.tz - Z, L = Math.hypot(dx, dz); if (L < 150) return true; const ty = g.ty + 1.5 - ((g.tx - this.fx) ** 2 + (g.tz - this.fz) ** 2) * e, n = Math.min(46, Math.ceil(L / 20)); let on = 0;
    for (let i = 2; i < n - 1; i++) { const s = i / n, x = X + dx * s, z = Z + dz * s, a = Math.round((x + DB / 2) / 4), b = Math.round((z + DB / 2) / 4); if (a < 0 || b < 0 || a >= V || b >= V) continue; if (H[b * V + a] - ((x - this.fx) ** 2 + (z - this.fz) ** 2) * e > Y + (ty - Y) * s + .6 && ++on > 0) return false; } return true;
  }
  /** Bakış değişince: görünen gözlerin dizilerini uç uca ekler */
  ayikla(yeni, X, Y, Z, hep) {
    if (this.fx === null || !yeni && !this.kirli && !this.sira || hep && !this.kirli) return;
    const L = this.L, b = this.bak; if (hep) { this.sira = 0; b[0] = 1e9; } else if (Math.hypot(X - b[0], (Y - b[1]) * 2, Z - b[2]) > 7) { b[0] = X; b[1] = Y; b[2] = Z; this.sira = L.length; } if (this.sira) { const p = this.kirli ? this.sira : Math.min(this.sira, 160), X_ = b[0], Y_ = b[1], Z_ = b[2]; for (let i = 0; i < p; i++) { const g = L[--this.sira], x = g.x - this.fx, z = g.z - this.fz; g.gor = x * x + z * z < this.ufuk * this.ufuk && this.acikMi(g, X_, Y_, Z_); } }
    this.kirli = false; let n = 0; const A = this.a.array, B = this.b.array; for (const g of L) { const x = g.x - this.fx, z = g.z - this.fz, u = x * x + z * z; if (!hep && !g.gor || u < this.r * this.r || u > this.ufuk * this.ufuk || !kadrajda(g.x, g.y, g.z, g.r)) continue; A.set(g.A, n * 4); B.set(this.ust ? g.B1 : g.B, n * 4); n += g.K.length; }
    this.g.instanceCount = n; this.m.visible = n > 0; if (n) for (const q of [this.a, this.b]) { q.clearUpdateRanges(); q.addUpdateRange(0, n * 4); q.needsUpdate = true; }
  }
}

// ---------- ot: yakında tel tel, uzağa doğru seyrek ve iri; yalnız kadrajdaki öbekler çizilir ----------
const OT_V = P4 + SISV + `attribute float iN; attribute vec2 yan; varying vec3 vP,vC,vN; varying float vG,vA; uniform float uM,uS,uIc,uLim; uniform vec4 uBen,uEv[2]; uniform vec2 uEvK[2];
float rs(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ vec2 id=vec2(mod(iN,uM),floor(iN/uM))-floor(uM*.5)+floor(uF/uS); float r=rs(id), r2=rs(id+7.7), r3=rs(id+3.1); vec2 w=(id+vec2(r,r2))*uS; vec2 q=(w+2048.)/4.; ivec2 k=ivec2(floor(q)); vec2 f=q-vec2(k); float h1,h0=texelFetch(uYer,k,0).r,hx=texelFetch(uYer,k+ivec2(1,0),0).r,hz=texelFetch(uYer,k+ivec2(0,1),0).r; if(f.x+f.y<=1.) h1=h0+(hx-h0)*f.x+(hz-h0)*f.y; else { float h3=texelFetch(uYer,k+ivec2(1,1),0).r; h1=h3+(hz-h3)*(1.-f.x)+(hx-h3)*(1.-f.y); }
  vec2 u=kup(w); vec4 A=texture2D(uQ1,u), B=texture2D(uQ2,u); vec2 nn=texture2D(uY1,u).xy*2.-1.; float ny=sqrt(max(.03,1.-dot(nn,nn))), ds=length(w-uF), lim=uLim;
  float yg=smoothstep(.5,.75,kesif(w))*smoothstep(lim,lim*.72,ds)*smoothstep(1.9,3.1,h1+r2)*smoothstep(.74,.86,ny)*(1.-smoothstep(.25,.55,B.b))*(1.-step(.35,B.a))*(1.-A.b*1.2); float sey=mix(.62,1.,B.r)*(1.-.62*A.r)*(1.-.86*A.g)*(1.-.9*A.a)*(1.-.6*B.g); yg*=step(r3,sey); yg*=smoothstep(42.,29.,uZ); if(uIc>0.) yg*=smoothstep(uIc*.60,uIc*.98,ds); for(int i=0;i<2;i++) if(uEvK[i].y>0.){ vec2 e=abs(w-uF-uEv[i].xy); if(e.x<uEv[i].z-.6&&e.y<uEv[i].w-.6) yg*=1.-min(1.,uEvK[i].y); }
  float t=position.w, bs=1.; if(t>1.4){ bs=step(.945,rs(id+11.))*step(.4,B.r); t=t>1.6?1.:position.y; } float boy=(.20+.34*r2*r2)*mix(.75,1.3,B.r)*mix(1.,.7,A.r); vec3 l=position.xyz*vec3(1.35,1.,1.35)*boy*yg*bs*mix(1.,1.7,step(1.4,position.w)); l.xz+=yan*yg*max(1.15,length(vec3(w.x-uF.x,h1,w.y-uF.y)-uKam)*uPx*62.); float an=r*6.283,cs=cos(an),sn=sin(an); l.xz=vec2(cs*l.x+sn*l.z,cs*l.z-sn*l.x);
  float rg=sin(uT*1.7+w.x*.32+w.y*.21)*.6+sin(uT*3.1+w.x*.9)*.25; l.xz+=vec2(.13,.07)*(rg+.35)*t*t*boy*2.4*(.6+uHava.y); vec2 it=w-uBen.xy; float u2=length(it); l.xz+=it/max(u2,.05)*smoothstep(.75,.1,u2)*t*.34*uBen.w; l.y*=1.-.55*smoothstep(.62,.12,u2)*uBen.w;
  vec3 kuru=mix(vec3(.235,.185,.082),vec3(.165,.150,.058),r2), yas=mix(vec3(.052,.086,.022),vec3(.098,.124,.034),r); float br=smoothstep(.24,.66,B.r+(r3-.5)*.4); vec3 c=mix(kuru,yas,br); c=mix(c,vec3(.33,.22,.09),A.g*.7); c*=.80+.40*fract(yan.x*913.+yan.y*377.); vC=c*mix(.42,1.18,t); if(position.w>1.6){ float z=rs(id+5.); vC=z<.3?vec3(.62,.05,.03):z<.6?vec3(.72,.66,.62):z<.8?vec3(.60,.42,.04):vec3(.26,.16,.50); if(position.w>2.4) vC*=.55; }
  vN=normalize(vec3(nn.x+l.x*.5,ny*1.4,nn.y+l.z*.5)); vA=mix(.45,1.,t); vG=gunesG(w); vP=bend(vec3(w.x,h1-.02,w.y)+l); sisV(vP); gl_Position=yg<.02?vec4(0.,0.,9.,1.):projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const OT_F = SISF + `varying vec3 vP,vC,vN; varying float vG,vA; void main(){ vec3 n=normalize(vN), v=normalize(vP-uKam); float g=golge(vP,1.)*vG, d=max(dot(n,uL)*.8+.2,0.), s=max(dot(v,uL),0.); vec3 r=vC*(uGunR*d*g+mix(uYerR,uGokR,.85)*vA+atesI(vP,n))+vC*vec3(1.1,1.2,.5)*uGunR*(s*s*s*.5*g*vA); gl_FragColor=vec4(ton(r*vPs.w+vPs.xyz),1.); }`;
export class Ot {
  constructor(sahne, R, yay) {
    this.yay = yay; this.H = [[13, .52, 1, true], [8, 1.0, 1.7, false]].map(([yap, yay, kal, cicek], no) => { // [tel sayısı, öbeğin yayılması, telin kalınlığı, çiçek var mı]
      const p = [], yn = [], ix = []; let s = 77 + no * 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < yap; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * yay, x = Math.cos(a) * q, z = Math.sin(a) * q, d = r() * 6.283, g = (.0055 + r() * .006) * kal, b = .35 + r() * .75, e = .10 + r() * .28, B = p.length / 4, cx = Math.cos(d), cz = Math.sin(d); for (const [t, w] of no ? [[0, 1], [1, 0]] : [[0, 1], [.45, .8], [1, 0]]) { const o = e * t * t * b, n = w ? [-1, 1] : [0]; for (const k of n) { p.push(x + cx * o, b * t * (1 - e * t * .4), z + cz * o, t); yn.push(-cz * g * k * w, cx * g * k * w); } } no ? ix.push(B, B + 1, B + 2) : ix.push(B, B + 1, B + 2, B + 1, B + 3, B + 2, B + 2, B + 3, B + 4); }
      if (cicek) { const B = p.length / 4; for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; p.push(Math.cos(a) * .045, .62, Math.sin(a) * .045, 2); yn.push(0, 0); } p.push(0, .60, 0, 2.5); yn.push(0, 0); for (let k = 0; k < 5; k++) ix.push(B + 5, B + (k + 1) % 5, B + k); p.push(-.006, 0, 0, 1.5, .006, 0, 0, 1.5, 0, .61, 0, 1.5); yn.push(0, 0, 0, 0, 0, 0); ix.push(B + 6, B + 7, B + 8); } // tek tük çiçek
      const g = new THREE.InstancedBufferGeometry(); g.setAttribute('pos4', new THREE.Float32BufferAttribute(p, 4)); g.setAttribute('yan', new THREE.Float32BufferAttribute(yn, 2)); g.setIndex(ix); g.instanceCount = 0; const u = { uM: { value: 1 }, uS: { value: .8 }, uIc: { value: 0 }, uLim: { value: 1 } }, a = new THREE.InstancedBufferAttribute(new Float32Array(6144), 1); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iN', a); const m = new THREE.Mesh(g, mal(OT_V, OT_F, u, { side: THREE.DoubleSide, defines: { TEKG: 1 } })); m.frustumCulled = false; sahne.add(m); return { g, a, m, u, ci: 1e9, cj: 1e9 };
    }); this.R = this.Rh = R; this.kur();
  }
  /** R: yakın halkanın yarıçapı; uzak halka onunla büyür. yay: öbeklerin aralığı, oyun sırasında değişmez */
  kur() { const [y, u] = this.H, R = this.R, U_ = R * 2.7; y.u.uS.value = this.yay; y.u.uLim.value = R; y.u.uM.value = Math.ceil(R / this.yay) * 2; u.u.uIc.value = R; u.u.uS.value = 1.05; u.u.uLim.value = U_; u.u.uM.value = Math.ceil(U_ / 1.05) * 2; this.kirli = true; }
  hedef(R, hemen) { this.Rh = R; if (hemen) { this.R = R; this.kur(); } }
  adim(dt) { if (this.R === this.Rh) return; const f = this.Rh - this.R, k = dt * 1.6; this.R = Math.abs(f) <= k ? this.Rh : this.R + Math.sign(f) * k; this.kur(); }
  gor(z) { this.v = z < 42 && this.R > 0; if (!this.v) for (const h of this.H) h.m.visible = false; }
  /** Kadraja giren öbeklerin listesi: bakış değişince ya da odak bir göz ilerleyince yenilenir */
  ayikla(fx, fz, y, yeni) {
    if (!this.v) return; for (const h of this.H) { const M = h.u.uM.value, S = h.u.uS.value, ci = Math.floor(fx / S), cj = Math.floor(fz / S); if (!yeni && !this.kirli && ci === h.ci && cj === h.cj && h.m.visible) continue; h.ci = ci; h.cj = cj; const y2 = M >> 1, L = M * S * .5, L2 = L * L, ic = h.u.uIc.value * .56, I2 = ic * ic, P = h.a.array, r = S * .9 + 1.1; let n = 0;
      for (let j = 0; j < M; j++) { const z = (j - y2 + cj + .5) * S, dz = z - fz, dz2 = dz * dz; if (dz2 > L2) continue; for (let i = 0; i < M; i++) { const x = (i - y2 + ci + .5) * S, dx = x - fx, d = dx * dx + dz2; if (d > L2 || d < I2 || !kadrajda(x, y, z, r + Math.sqrt(d) * .06)) continue; if (n < 6144) P[n++] = j * M + i; } }
      h.g.instanceCount = n; h.m.visible = n > 0; h.a.clearUpdateRanges(); h.a.addUpdateRange(0, n); h.a.needsUpdate = true; } this.kirli = false;
  }
}
