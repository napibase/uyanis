// Uyanış Adası: ortak ışık, gölge, gezegen eğriliği ve doku takımı.
import * as THREE from './three.module.min.js?v=c8692da0'; import { GR, EV } from './gezegen.js?v=4cd6bd46';
THREE.ColorManagement.enabled = false;
export { THREE };
/** Ekranın eni ve boyu. Tarayıcıya her karede sorulmaz: her soru sayfa düzenini yeniden hesaplatır */
export const EK = { w: innerWidth, h: innerHeight, bak() { const w = innerWidth, h = innerHeight, d = w !== EK.w || h !== EK.h; EK.w = w; EK.h = h; return d; } }; addEventListener('resize', EK.bak);
export const DB = 4096, YARICAP = GR, V = 1025; // dünya kenarı, gezegen yarıçapı (metre), yükseklik ızgarası
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// Doku katmanları (renk.webp ve yuzey.webp içindeki sıra)
export const KAT = ['cimen', 'cayir', 'yaprak', 'kum', 'ucurum', 'taslik', 'kurak', 'kar', 'siva', 'kiremit', 'tahta', 'tasduvar', 'mesekabuk', 'camkabuk', 'saz', 'dokuma', 'kilim', 'kece', 'demir', 'hasir', 'su', 'gurultu', 'kiris', 'moloz', 'kesme', 'kerpic', 'toprak', 'kalas', 'kale', 'deri'].reduce((o, a, i) => (o[a] = i, o), {});

// Bütün malzemelerin paylaştığı değerler
export const U = {
  uF: { value: new THREE.Vector2() }, uF0: { value: new THREE.Vector2() }, uCev: { value: new THREE.Matrix4() }, uPw: { value: new THREE.Vector4() }, uEg: { value: 0 }, uTer: { value: 0 }, uKarY: { value: 0 }, uIk: { value: null }, // odak, odağın penceredeki yeri, pencereden göze dönüş, pencere kayması (x) ve doku kayması (z, w), 1: gerçek küre, iklim rengi
  uR: { value: YARICAP }, uT: { value: 0 }, uN: { value: 0 }, uZ: { value: 20 }, uPx: { value: .001 }, uAb: { value: 1 }, uKam: { value: v3(0, 10, 10) },
  uL: { value: v3(.5, .6, .5).normalize() }, uGunR: { value: v3(3, 2.8, 2.5) }, uGokR: { value: v3(.4, .5, .7) }, uYerR: { value: v3(.25, .22, .18) }, uUfuk: { value: v3(.6, .7, .8) }, uUst: { value: v3(.2, .4, .8) }, uHale: { value: v3(1, .8, .5) }, uSis: { value: v3(.8, .85, .9) },
  uPoz: { value: 1 }, uPusK: { value: .001 }, uPusA: { value: 1 }, uKure: { value: 0 }, uUzay: { value: 0 }, uHava: { value: new THREE.Vector4(.3, 0, 0, 0) }, /** yüzeylerin ıslaklığı ve çukurlarda biriken su */ uIslak: { value: new THREE.Vector2() }, /** geçen karenin rengi, derinliği, dünyadan o karenin ekranına geçiş; x: hazır mı, y ve z: derinliği metreye çeviren iki sayı */ uGecR: { value: null }, uGecD: { value: null }, uGecM: { value: new THREE.Matrix4() }, uGecA: { value: new THREE.Vector4() }, // bulutluluk, yağmur, rüzgâr x, z
  uOt: { value: null }, uLt: { value: null }, uE: { value: null }, uYer: { value: null }, uY1: { value: null }, uY2: { value: null }, uQ1: { value: null }, uQ2: { value: null }, uRenk: { value: null }, uYuzey: { value: null }, uYaprak: { value: null }, uYzR: { value: null }, uYzE: { value: null }, uGyD: { value: null },
  uGolge: { value: null }, uGolgeO: { value: null }, uYerG: { value: null }, uYerU: { value: null }, uGM2: { value: new THREE.Matrix4() }, uSal: { value: new THREE.Vector4() }, uPis: { value: null }, uGM: { value: new THREE.Matrix4() }, uGB: { value: 1024 }, uGA: { value: 1 }, /** gölge haritasında bir noktanın boyu, derinliğin payı olarak */ uGTx: { value: 1e-4 }, uGoz: { value: new THREE.Vector4(0, 1, 0, 0) }, uIsg: { value: 0 }, uLk: { value: new THREE.Vector2() }, uBen: { value: new THREE.Vector4(0, 0, 0, 0) }, uDus: { value: new THREE.Vector4(1e6, 0, 0, 0) }, uKes: { value: new THREE.Vector4() }, uEv: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uEvK: { value: [new THREE.Vector2(), new THREE.Vector2()] }, // önü kapatan yapı: yer, yarı en ve boy | kesim yüksekliği, ne kadar açık
  uAt: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, -999, 0, 1)) }, uAtG: { value: 0 }, uTit: { value: 0 }, uMb: { value: 0 }, uKat: { value: new THREE.Vector4(0, 0, 0, 0) }, // harita katmanları
  uGs: { value: v3(.5, .6, .5).normalize() }, uKul: { value: 0 }, uGokT: { value: null }, uBulT: { value: null }, uBulR: { value: v3(1, 1, 1) }, uSisY: { value: new THREE.Vector4(0, .08, 0, 0) }, // güneşin gerçek yeri (gece ufkun altında), göğün dokusu, bulut, alçak sis (gözdeki yoğunluk, 1/boy)
};

export const ORTAK = `
precision highp sampler2DArray; precision highp sampler2DShadow;
uniform vec2 uF,uF0; uniform mat4 uCev; uniform vec4 uPw; uniform float uEg,uTer,uKarY,uR,uT,uN,uZ,uPx,uAb; uniform vec3 uKam,uL,uGs; uniform sampler2D uIk,uE,uYer,uY1,uY2,uQ1,uQ2,uGokT; uniform vec4 uHava,uSisY;
/* Gezegen gerçek bir küredir, yarıçapı 2831 m. Pencere (4 km'lik düz kare) çapasından küreye değer. Fark çokterimliyle bulunur: yakında titremez */
vec3 egD(vec3 D,float y){ if(uEg>.5) return D*(2831.+y)+vec3(0.,y,0.); if(D.y<-2.) return vec3(0.,-9e4,0.); // D: odağa göre birim fark. Yerde yürürken ufuk uzaklaşsın diye küre açılır
  float w=-D.y; vec2 q=D.xz*(2831.*(1.+w*(.33333+w*(.13333+w*(.05714+w*(.0254+w*.0115)))))); float b=dot(q,q)/(uR*uR), s=1.-b*(.166667-b*(.0083333-b*.000198)), c=b*(.5-b*(.0416667-b*.0013889)); return vec3(q.x*s*(1.+y/uR),y-c*(uR+y),q.y*s*(1.+y/uR)); }
vec3 birD(vec2 p){ vec2 d=p-uF; float a=dot(uF0,uF0)*1.24772e-7, e=(2.*dot(uF0,d)+dot(d,d))*1.24772e-7, t=a+e; if(t>2.2||t<-.1) return vec3(0.,-9.,0.); // öteki pencerenin yeri: görünmez
  float s=1.-t*(.166666667-t*(.00833333333-t*(.000198412698-t*2.75573e-6))), t2=t*t,a2=a*a, ks=-.166666667+(t+a)*.00833333333-(t2+t*a+a2)*.000198412698+(t+a)*(t2+a2)*2.75573e-6, kc=-.5+(t+a)*.0416666667-(t2+t*a+a2)*.00138888889+(t+a)*(t2+a2)*2.48015873e-5; vec2 h=(d*s+uF0*(e*ks))*3.5323207e-4; return (uCev*vec4(h.x,e*kc,h.y,1.)).xyz; }
vec3 bend(vec3 p){ p.y*=p.y>0.?uAb:1.; return egD(birD(p.xz),p.y); }
vec2 yr(vec2 p){ return vec2(p.x-uPw.x,p.y); } // penceredeki yer
vec2 dk(vec2 p){ return p+uPw.zw; } // doku yeri: pencere değişince desen kaymaz
float kesif(vec2 p){ return texture2D(uE,yr(p)/${DB}.+.5).r; }
vec2 kup(vec2 p){ return (yr(p)/4.+512.5)/1025.; }
float gunesG(vec2 p){ vec3 h=texture2D(uY2,kup(p)).rgb*1.5, w=max(vec3(uL.x,uL.z,-uL.x),0.); w/=w.x+w.y+w.z+1e-4; float t=uL.y/max(length(uL.xz),.05); float m=dot(h,w)*uAb; return smoothstep(m-.05,m+.11,t); }
float gokU(vec2 d){ return sqrt(clamp(.5-.5*dot(d,uGs.xz)/max(length(d)*length(uGs.xz),1e-4),0.,1.)); }
mediump vec3 gokR(vec3 d){ return texture2D(uGokT,vec2(gokU(d.xz),sqrt(max(d.y,0.)))).rgb; } // göğün o yöndeki rengi
float gunduz(vec3 p){ return uTer>0.?mix(1.,.075+.925*smoothstep(-.13,.17,dot(normalize(p+vec3(0.,uR,0.)),uGs)),uTer):1.; } // uzaydan bakışta gece çizgisi
float ucurt(float y){ return min(y,1.4+y*.05)+max(y-78.,0.)*.95; } // keşfedilmemiş kara: düzleşir, yalnız zirveler bulutun üstünde kalır
`;
const SISN = `
/* Uzak pus ile alçak sis. Dönen: rgb eklenen ışık, a cisimden göze kalan pay */
vec4 sisN(vec3 p,mediump vec3 hale,mediump vec3 ust,float pk,float pa,float kr){ vec3 v=p-uKam; float d=max(length(v),1e-3); v/=d; float dp=d*pk, f=(1.-exp(-dp*sqrt(dp)))*pa, q=clamp((p.y+dot(p.xz,p.xz)*.5/uR-uKam.y)*uSisY.y,-6.,6.), th=uSisY.x*max(d-7.,0.)*(abs(q)>.02?(1.-exp(-q))/q:1.-q*.5), fy=1.-exp(-th), T=(1.-f)*(1.-fy);
  float hs=max(dot(v,uGs),0.), h4=hs*hs; h4*=h4; mediump vec3 s=texture2D(uGokT,vec2(gokU(v.xz),mix(.34,.15,smoothstep(0.,.5,f+fy)))).rgb; s=mix(s,vec3(dot(s,vec3(.3,.5,.2))),.30*fy)+hale*(h4*h4*.10+h4*h4*h4*h4*.16); vec4 o=vec4(s*(1.-T),T);
  if(kr>0.){ float k=1.-max(dot(normalize(p+vec3(0.,uR,0.)),-v),0.), z=min(.92,k*k*k*1.15)*kr; o=vec4(o.xyz*(1.-z)+ust*z,o.w*(1.-z)); } o.xyz*=gunduz(p); return o; }
`;
/** Yerin pişmiş gölgesi. Dönen: güneşin payı, gölgeyi düşürenin yüksekliği (24 metreye oranı), göğün payı (temas, saçak ve taç altı) */
export const YERG = `
#ifndef GOLGESIZ
#ifdef DUSUK
float oynayanG(vec3 s,float t){ return .02+.98*texture(uGolgeO,vec3(s.xy,s.z-.0011)); }
#else
float oynayanG(vec3 s,float t){ s.z-=.0011; return .02+.3267*(texture(uGolgeO,s+vec3(1.15,.45,0.)*t)+texture(uGolgeO,s+vec3(-.95,.80,0.)*t)+texture(uGolgeO,s+vec3(-.20,-1.25,0.)*t)); }
#endif
vec3 yerGolge(vec3 p){ if(uGA<.5) return vec3(1.,0.,1.); vec2 f=(uGM2*vec4(p,1.)).xy*.5+.5, fk=min(f,1.-f); float kf=min(fk.x,fk.y), uz=kf>0.?mix(1.,texture2D(uYerU,f).r,smoothstep(0.,.10,kf)):1.;
  vec3 s=(uGM*vec4(p,1.)).xyz*.5+.5; vec2 k=min(s.xy,1.-s.xy); float kn=min(k.x,k.y); if(kn<=0.) return vec3(uz,0.,1.); vec4 a=texture2D(uYerG,s.xy);
#ifndef DUSUK
  float h=a.g*24.; if(h>1.){ vec2 o=uSal.xy*(h*h)+vec2(sin(uT*1.7+s.x*61.+s.y*23.),cos(uT*1.45+s.y*57.-s.x*19.))*(uSal.z*h); a.r=texture2D(uYerG,s.xy+o).r; } // dal sallandıkça gölgesi de sallanır
#endif
  float g=a.r; if(s.z<1.) g=min(g,oynayanG(s,1./uGB)); float m=smoothstep(0.,.17,kn); return vec3(mix(uz,g,m),a.g*m,mix(1.,a.b,m)); }
#endif
`, YERG_U = 'uniform mat4 uGM,uGM2; uniform sampler2DShadow uGolgeO; uniform sampler2D uYerG,uYerU; uniform float uGA,uGB; uniform vec4 uSal;\n';
/** Suya vuran görüntü: yansıyan ışın geçen karenin derinliğinde adım adım aranır, adımlar uzadıkça büyür. Bir şeye değmezse gök (g) görünür. e: ilk adım */
export const YANSI = `
uniform sampler2D uGecR; uniform highp sampler2D uGecD; uniform highp mat4 uGecM; uniform highp vec4 uGecA;
vec3 yansi(vec3 p,vec3 r,vec3 g,float e){ if(uGecA.x<.5||r.y<.004) return g; vec4 a=uGecM*vec4(p,1.), b=uGecM*vec4(r,0.); vec2 B=vec2(textureSize(uGecD,0)), s=vec2(0.); float j=esik(), t=e, v=0., k=0.; bool var_=false;
  for(int i=0;i<12;i++){ v=t*(1.+.45*j); vec4 c=a+b*v; if(c.w<.05) break; s=c.xy/c.w*.5+.5; if(s.x<=0.||s.x>=1.||s.y<=0.||s.y>=1.) break; k=c.w-uGecA.z/(texelFetch(uGecD,ivec2(s*B),0).r*2.-1.+uGecA.y); if(k>.02+.010*v&&k<.45+v*.55){ var_=true; break; } t*=1.45; }
  if(!var_) return g; float d=v*.155; v-=d;
  for(int i=0;i<4;i++){ vec4 c=a+b*v; s=c.xy/c.w*.5+.5; k=c.w-uGecA.z/(texelFetch(uGecD,ivec2(s*B),0).r*2.-1.+uGecA.y); d*=.5; v+=k>.02?-d:d; }
  vec3 q=textureLod(uGecR,s,0.).rgb; q*=q; q/=max(vec3(1.)-q,vec3(.012))*uPoz; vec2 w=smoothstep(vec2(0.),vec2(.07),s)*smoothstep(vec2(0.),vec2(.07),1.-s); return mix(g,q,w.x*w.y); }
/* yağmur damlasının suda açtığı halka: hücre başına bir damla, her damla yeni yere düşer */
vec2 damla(vec2 p,float t){ vec2 i=floor(p), f=fract(p)-.5; float r=fract(sin(dot(i,vec2(127.1,311.7)))*437.585), u=t+r, n=floor(u); u-=n; vec2 m=(fract(sin(vec2(dot(i+n,vec2(12.98,78.23)),dot(i+n,vec2(39.34,11.13))))*437.585)-.5)*.5, d=f-m; float L=length(d), y=u*.46, w=sin((L-y)*60.)*smoothstep(.085,.0,abs(L-y))*(1.-u)*(1.-u); return d/max(L,.03)*w; }
`;
export const ISIK = SISN + `
uniform mediump vec2 uIslak; uniform mediump vec3 uGunR,uGokR,uYerR,uUfuk,uUst,uHale,uSis; uniform mediump float uKul; uniform float uPoz,uPusK,uPusA,uKure,uUzay,uGB,uGA,uGTx,uAtG,uTit,uMb; uniform mat4 uGM,uGM2; uniform sampler2DShadow uGolge,uGolgeO; uniform sampler2D uYerG,uYerU; uniform vec4 uSal,uAt[4],uGoz,uKat,uEv[2]; uniform vec2 uEvK[2]; uniform sampler2DArray uRenk,uYuzey,uYaprak;
mediump vec3 lin(mediump vec3 c){ return c*c*(c*.305+.695); }
mediump vec3 ton(mediump vec3 c){ c=clamp(c*uPoz,vec3(0.),vec3(200.)); return sqrt(c/(c+1.)); } // ışık ekrana değil, parlağı da saklayan bir düzene yazılır; ekranın rengini son geçiş tablodan okur (renkduzen.webp)
mediump float kenar(vec3 n,vec3 v){ mediump float k=1.-clamp(dot(n,v),0.,1.); k*=k; return k*k; } // yüzeyin kenarı. Eksiye düşen sayının üssü bazı telefonlarda siyah nokta basar
vec3 yukari(vec3 p){ return normalize(p+vec3(0.,uR,0.)); }
float golge(vec3 p,float ndl){
#ifdef GOLGESIZ
  return 1.;
#else
  if(uGA<.5) return 1.; vec3 s=(uGM*vec4(p,1.)).xyz*.5+.5; vec2 k=min(s.xy,1.-s.xy); float kn=min(k.x,k.y); if(kn<=0.||s.z>1.) return 1.; s.z-=uGTx*(1.3+1.5*min(3.6,sqrt(max(0.,1.-ndl*ndl))/max(ndl,.16))); float t=1./uGB,r;
#if defined(DUSUK)||defined(TEKG)
  r=texture(uGolge,s);
#elif defined(TEL)
  float a=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))+uTit)*3.1416; vec2 y=vec2(cos(a),sin(a))*1.15*t; r=.5*(texture(uGolge,s+vec3(y,0.))+texture(uGolge,s-vec3(y,0.)));
#else
  float a=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))+uTit)*1.5708, c=cos(a)*1.35*t, q=sin(a)*1.35*t; r=.25*(texture(uGolge,s+vec3(c,q,0.))+texture(uGolge,s+vec3(-q,c,0.))+texture(uGolge,s+vec3(-c,-q,0.))+texture(uGolge,s+vec3(q,-c,0.)));
#endif
  r=min(r,texture(uGolgeO,s)); return mix(1.,r,smoothstep(0.,.17,kn));
#endif
}
${YERG}
/* Gölge düşüren, gölge haritasına derinliğini yazar. y: yaprak mı */
vec4 golgeYaz(float y){ float z=gl_FragCoord.z*255.; return vec4(floor(z)/255.,fract(z),y,1.); }
mediump vec3 atesI(vec3 p,mediump vec3 n){ mediump vec3 o=vec3(0.); if(uAtG<=.001) return o; for(int i=0;i<4;i++){ vec3 d=uAt[i].xyz-p; float l=length(d), a=max(0.,1.-l/uAt[i].w); o+=vec3(1.,.44,.13)*(a*a*(.3+.7*max(dot(n,d/max(l,.01)),0.))); } return o*uAtG*(.9+.1*sin(uT*11.)+.06*sin(uT*23.)); }
/* Yanardağ külü: göğe bakan yüze gri bir örtü serer, saçak ve taç altı temiz kalır */
mediump vec3 kulR(mediump vec3 c,mediump float y,vec3 p,mediump float ao){ if(uKul<=0.) return c; vec2 q=dk(p.xz+uF); float l=clamp(log2(max(length(p-uKam)*.16,1.)),0.,7.); mediump float d=textureLod(uRenk,vec3(q*.13,21.),l).g*.55+textureLod(uRenk,vec3(q.yx*.57,21.),l+2.).b*.45; return mix(c,vec3(.365,.352,.335)*(.64+.58*d),smoothstep(.34,.86,y+(d-.5)*.5)*clamp(uKul*1.45-(1.-d)*.75,0.,1.)*(.30+.65*ao)); }
mediump vec3 isik(mediump vec3 c,mediump vec3 n,vec3 p,mediump float g,mediump float ao){ mediump vec3 Lm=uL, yu=yukari(p); c=kulR(c,dot(n,yu),p,ao); mediump float d=max(dot(n,Lm),0.), y=dot(n,yu)*.5+.5; return c*((uGunR*d*g+mix(uYerR,uGokR,y)*ao)*gunduz(p)+atesI(p,n)); }
mediump vec3 pus(mediump vec3 c,vec3 p){ vec4 s=sisN(p,uHale,uUst,uPusK,uPusA,uKure); return c*s.w+s.xyz; }
vec3 tasNrm(vec3 n,vec3 T,vec3 B,vec2 t){ return normalize(n+T*t.x+B*t.y); }
float esik(){ return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uTit); } // eşik her karede kayar: kareler birleşince noktalı geçiş pürüzsüz olur
bool pencereK(vec3 p,float k){ if(uGoz.w<=0.) return false; vec3 g=uGoz.xyz-uKam, q=p-uKam; float L=length(g), t=dot(q,g)/(L*L); if(t<.02||(1.-t)*L<.45) return false; float d=length(q-g*t)/t; return d<(uGoz.w*.72+min(uGoz.w*.22,.28)*esik())*k; }
bool pencere(vec3 p){ return pencereK(p,1.); }
bool yakinda(vec3 p){ if(uGoz.w<=0.) return false; float d=length(p-uKam); return d<3.&&esik()>smoothstep(1.2,3.,d); } // merceğe yapışan dam ekranı kapatmaz
/** Oyuncunun önüne giren yapı bel hizasından yukarısını açar. Dönen: 0 dokunma, 1 at, 2 kesitin altında kalan duvar */
int damAc(vec3 p){ for(int i=0;i<2;i++){ if(uEvK[i].y<=0.) continue; vec2 d=abs(p.xz-uEv[i].xy); if(d.x<uEv[i].z&&d.y<uEv[i].w){ if(p.y>uEvK[i].x){ if(esik()<uEvK[i].y) return 1; } else if(uEvK[i].y>.5) return 2; } } return 0; }
// k: modelin payı. 1'e kadar noktalar açılır, 2'den sonrası bir önceki modelin bıraktığı noktalardır: iki model birbirine karışarak değişir
/* Tek örnekli çizimde kısmi örtme: nokta ya çizilir ya çizilmez, kareler birleşince yumuşak kenar olur */
bool ortme(float a){ return a<=fract(esik()+.37); }
float gecis(float k){ if(k>=.999&&k<=1.5) return 1.; float g=k>1.5?3.-k:k; return clamp(g+(esik()-.5)*.25*step(.002,g)*step(g,.998),0.,1.); } // iki biçim birbirine karışırken bunun örtme payı
`;
/** Sis köşede bir kez hesaplanır: küçük yüzeylerde (yaprak, ot, duman) nokta nokta hesaplananla göz ayırt etmez. Renk = renk * vPs.w + vPs.xyz */
export const SISV = `
#ifndef GOLGE
uniform mediump vec3 uUst,uHale; uniform float uPusK,uPusA,uKure; varying vec4 vPs;
${SISN}
void sisV(vec3 p){ vPs=sisN(p,uHale,uUst,uPusK,uPusA,uKure); }
#endif
`, SISF = `
#ifndef GOLGE
varying mediump vec4 vPs;
#endif
`;
/** Rüzgâr: haritada gezen esinti (saniyede on bir metre ilerler), ağır gövde, orta dal, hızlı yaprak. Ot, bez ve duman da aynı esintiyi okur */
export const RUZGAR = `
float esinti(vec2 p){ p=dk(p); vec2 d=uHava.zw; float u=dot(p,d), k=dot(p,vec2(-d.y,d.x)), a=sin(u*.055-uT*.62+1.6*sin(k*.023+uT*.07)), b=sin(u*.021-uT*.23+k*.017+2.1*sin(u*.008)); return smoothstep(-.35,1.,a*.6+b*.55); }
float ruzG(){ return .34+.36*uHava.x+.95*uHava.y; }
/* l: ağacın kendi düzeninde yer, yp: yaprağın oynaklığı, es: esneklik */
vec3 agacRuz(vec3 l,vec2 yer,float yp,float es){ float g=ruzG(), e=esinti(yer)*g, h=max(l.y,0.), R=length(l.xz), z=dot(dk(yer),vec2(.31,.17)); vec2 y=uHava.zw; vec3 w=vec3(0.);
  w.xz=y*((e*1.25+.18*g*sin(uT*.95+z))*h*h*.0016*es)+vec2(-y.y,y.x)*(sin(uT*.71+z*1.3)*h*h*.00035*g*es); // gövde: ağır
  float d=(.22*g+e)*min(R,4.)*.028*min(1.,h*.5), f=uT*1.7+dot(l,vec3(.55,.35,.45))+z; w.xz+=y*(sin(f)*d*.7); w.y+=cos(f*1.13)*d; // dal
  if(yp>0.){ float k=yp*(.008*g+.05*e); w+=vec3(sin(uT*6.3+dot(l,vec3(3.1,2.3,1.7))),cos(uT*5.1+dot(l,vec3(1.9,2.9,3.3))),sin(uT*7.2+dot(l,vec3(2.3,1.1,4.1))))*k; } return w; }
`;
/** Aynı esinti, hesap tarafında. Dönen: 0-1 */
export const esinti = (x, z, t = U.uT.value) => { x += U.uPw.value.z; z += U.uPw.value.w; const d = U.uHava.value, u = x * d.z + z * d.w, k = -x * d.w + z * d.z, a = Math.sin(u * .055 - t * .62 + 1.6 * Math.sin(k * .023 + t * .07)), b = Math.sin(u * .021 - t * .23 + k * .017 + 2.1 * Math.sin(u * .008)); let q = Math.max(0, Math.min(1, (a * .6 + b * .55 + .35) / 1.35)); return q * q * (3 - 2 * q); }, ruzG = () => .34 + .36 * U.uHava.value.x + .95 * U.uHava.value.y;
/** Gölgelendirici paketini kuran araç bütün malzemeleri buradan toplar (arac_wgpu/topla.py) */
export const topla = m => { window.malListe?.push(m); return m; };
const liste = []; let ozellik = {};
/** Ortak malzeme kurucusu. Kalite değişince bütün malzemeler yeniden derlenir. */
/** Yüzey dokuları ekranın gerçek çözünürlüğüne göre okunur: sahne küçük çizildiği için doku bir iki basamak daha keskin alınır (uMb) */
const DOKU_K = /\btexture(?:2D)?\(\s*(?:uRenk|uYuzey|uYaprak|uPis|uYzR|uYzE|uGyD|uKm|uTR|uTN|uOt)\s*,/g;
export const keskinOku = s => { let o = '', i = 0, m; DOKU_K.lastIndex = 0; while (m = DOKU_K.exec(s)) { let d = 0, j = m.index; for (; j < s.length; j++) { if (s[j] === '(') d++; else if (s[j] === ')' && !--d) break; } o += s.slice(i, j) + ',uMb'; i = DOKU_K.lastIndex = j; } return o + s.slice(i); };
export function mal(vs, fs, ek = {}, o = {}) {
  fs = keskinOku(fs); const ORT_I = keskinOku(ORTAK + ISIK);
  const m = new THREE.ShaderMaterial({ vertexShader: ORTAK + vs, fragmentShader: ORT_I + fs, uniforms: { ...U, ...ek }, ...o }); m.userData.taban = { ...(o.defines || {}) }; m.defines = { ...m.userData.taban, ...ozellik }; liste.push(m); return topla(m);
}
export function golgeMal(vs, fs, ek = {}, o = {}) { // gölge haritası için aynı köşe gölgelendirici
  const m = new THREE.ShaderMaterial({ vertexShader: ORTAK + 'uniform mat4 uGM;\n' + vs, fragmentShader: ORTAK + ISIK + fs, uniforms: { ...U, ...ek }, side: THREE.DoubleSide, ...o }); m.defines = { ...(o.defines || {}), GOLGE: 1 }; return topla(m);
}
export function kaliteTanim(d) { ozellik = d; for (const m of liste) { m.defines = { ...m.userData.taban, ...d }; m.needsUpdate = true; } }
// Köşe gölgelendiricinin sonu: kameraya ya da gölge haritasına
export const SON = `
#ifdef GOLGE
  gl_Position=uGM*vec4(vP,1.);
#else
  gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
#endif
`;

// ---------- dokular ----------
/** Dosyanın baytları. İstek çoğu kez index.html'de başlamıştır, buradan devralınır */
export const indir = ad => window.indir ? window.indir(ad) : fetch(new URL(ad, import.meta.url)).then(r => { if (!r.ok) throw Error(ad + ' ' + r.status); return r.arrayBuffer(); }), indirJ = ad => indir(ad).then(b => JSON.parse(new TextDecoder().decode(b)));
async function resim(yol, sec) { const b = new Blob([await indir(yol)], { type: 'image/webp' }); try { return await createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...sec }); } catch { return createImageBitmap(b); } }
/** 6 sütunlu atlası katmanlı dokuya çevirir */
async function katmanli(yol, n, t, aniso) {
  const im = await resim(yol), k = im.width / 6, c = document.createElement('canvas'); c.width = c.height = t; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; const d = new Uint8Array(t * t * 4 * n);
  for (let i = 0; i < n; i++) { x.drawImage(im, (i % 6) * k, Math.floor(i / 6) * k, k, k, 0, 0, t, t); d.set(x.getImageData(0, 0, t, t).data, i * t * t * 4); if (i % 4 === 3) await new Promise(r => setTimeout(r)); }
  im.close?.(); const T = new THREE.DataArrayTexture(d, t, t, n); T.format = THREE.RGBAFormat; T.wrapS = T.wrapT = THREE.RepeatWrapping; T.magFilter = THREE.LinearFilter; T.minFilter = THREE.LinearMipmapLinearFilter; T.generateMipmaps = true; T.anisotropy = aniso; T.needsUpdate = true; T.onUpdate = () => { T.image.data = null; }; return T;
}
/** Ekran kartının açmadan okuduğu dokular (ASTC): 244 MB yerine 15 MB. Yüklenince her katmandan bir nokta okunup beklenen renkle karşılaştırılır, tutmazsa null döner ve webp yolu kullanılır */
async function sikiKatman(R, yol, t, aniso) {
  try {
    const u = new Uint8Array(await ikili(yol)), n = new DataView(u.buffer, u.byteOffset).getUint32(0, true), b = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + n))), M = []; let p = 4 + n, k = b.t; for (const L of b.u) { if (k <= t) M.push({ data: u.subarray(p, p + L), width: k, height: k }); p += L; k >>= 1; }
    const T = new THREE.CompressedArrayTexture(M, M[0].width, M[0].height, b.n, b.f, THREE.UnsignedByteType); T.wrapS = T.wrapT = THREE.RepeatWrapping; T.magFilter = THREE.LinearFilter; T.minFilter = THREE.LinearMipmapLinearFilter; T.anisotropy = aniso; T.needsUpdate = true; T.onUpdate = () => { for (const m of M) m.data = null; };
    if (R.gpu) { if (!R.d.features.has(b.f === 33776 ? 'texture-compression-bc' : 'texture-compression-astc')) throw Error('biçim yok'); return T; }
    const g = R.getContext(); while (g.getError()); const rt = new THREE.WebGLRenderTarget(b.n, 1, { depthBuffer: false }), m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: 'void main(){ gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'precision highp sampler2DArray; uniform sampler2DArray t; out vec4 o; void main(){ o=vec4(textureLod(t,vec3(.5,.5,floor(gl_FragCoord.x)),20.).rgb,1.); }', uniforms: { t: { value: T } }, depthTest: false }), q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    const o = new THREE.Mesh(q, m), s = new THREE.Scene(), px = new Uint8Array(b.n * 4); o.frustumCulled = false; s.add(o); R.setRenderTarget(rt); R.render(s, new THREE.Camera()); R.readRenderTargetPixels(rt, 0, 0, b.n, 1, px); R.setRenderTarget(null); rt.dispose(); m.dispose(); q.dispose();
    let fark = 0; b.o.forEach((r, i) => r.forEach((v, e) => { fark = Math.max(fark, Math.abs(v - px[i * 4 + e])); })); if (g.getError() || fark > 14) { T.dispose(); throw Error('doku tutmadı ' + fark); } return T;
  } catch (e) { console.info('Sıkıştırılmış doku kullanılamadı', String(e)); return null; }
}
/** Dört kanallı katmanlar: resmin üst yarısında renk, alt yarısında örtme durur (saydam yerin rengi bozulmasın diye ayrı) */
async function katmanliA(yol, n, s, t, aniso) {
  const im = await resim(yol), k = im.width / s, r = im.height / k / 2, c = document.createElement('canvas'); c.width = c.height = t; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; const d = new Uint8Array(t * t * 4 * n), al = (X, Y) => { x.drawImage(im, X * k, Y * k, k, k, 0, 0, t, t); return x.getImageData(0, 0, t, t).data; };
  for (let i = 0; i < n; i++) { const o = i * t * t * 4; d.set(al(i % s, Math.floor(i / s)), o); const a = al(i % s, Math.floor(i / s) + r); for (let j = 0; j < a.length; j += 4) d[o + j + 3] = a[j]; if (i % 3 === 2) await new Promise(r => setTimeout(r)); }
  im.close?.(); const T = new THREE.DataArrayTexture(d, t, t, n); T.format = THREE.RGBAFormat; T.wrapS = T.wrapT = THREE.RepeatWrapping; T.magFilter = THREE.LinearFilter; T.minFilter = THREE.LinearMipmapLinearFilter; T.generateMipmaps = true; T.anisotropy = aniso; T.needsUpdate = true; T.onUpdate = () => { T.image.data = null; }; return T;
}
async function tekDoku(yol, aniso) { const im = await resim(yol), T = new THREE.Texture(im); T.flipY = false; T.premultiplyAlpha = false; T.magFilter = THREE.LinearFilter; T.minFilter = THREE.LinearMipmapLinearFilter; T.generateMipmaps = true; T.anisotropy = aniso; T.needsUpdate = true; return T; }
/** Renk düzeni: örnek karelerin film eğrisi, 32 x 32 x 32 renk. Sütun: mavi * 32 + kırmızı, satır: yeşil */
let LT = null; async function duzenYukle() {
  const im = await resim('./renkduzen.webp'), c = document.createElement('canvas'); c.width = 1024; c.height = 32; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); LT = x.getImageData(0, 0, 1024, 32).data; const T = new THREE.DataTexture(new Uint8Array(LT), 1024, 32, THREE.RGBAFormat, THREE.UnsignedByteType); T.magFilter = T.minFilter = THREE.LinearFilter; T.needsUpdate = true; return T;
}
/** Geri okunan resim için aynı tablo. al(i): i. noktanın [kırmızı, yeşil, mavi, örtme] değeri, 0-1 */
export function renkDuzen(n, al, o) { const p = [0, 0, 0, 0], K = [0, 0, 0], F = [0, 0, 0]; for (let i = 0; i < n; i++) { al(i, p); if (p[3] <= 0) continue; for (let e = 0; e < 3; e++) { const v = Math.min(30.999, Math.max(0, p[e] * 31)); K[e] = v | 0; F[e] = v - K[e]; } let r = 0, g = 0, b = 0; for (let m = 0; m < 8; m++) { const a = m & 1, c = m >> 1 & 1, d = m >> 2, w = (a ? F[0] : 1 - F[0]) * (c ? F[1] : 1 - F[1]) * (d ? F[2] : 1 - F[2]), j = ((K[1] + c) * 1024 + (K[2] + d) * 32 + K[0] + a) * 4; r += LT[j] * w; g += LT[j + 1] * w; b += LT[j + 2] * w; } o[i * 4] = r; o[i * 4 + 1] = g; o[i * 4 + 2] = b; o[i * 4 + 3] = p[3] * 255; } }
export async function dokulariYukle(R, boy, aniso, ilerle) {
  const kat = async (ad, n) => (window.ASTC && await sikiKatman(R, `./${ad}9.wasm`, boy, aniso)) || katmanli(`./${ad}.webp`, n, boy, aniso);
  const yari = boy < 1024 ? 2 : 1, kisi = async (ad, n, s, tk, tw, an) => (window.ASTC && await sikiKatman(R, `./${ad}9.wasm`, tk / yari, an)) || katmanliA(`./${ad}.webp`, n, s, tw / yari, an);
  const n = 30; let k = 0; const say = p => p.then(v => { ilerle(++k / 8); return v; });
  [U.uRenk.value, U.uYuzey.value, U.uYaprak.value, U.uYzR.value, U.uYzE.value, U.uGyD.value, U.uOt.value, U.uLt.value] = await Promise.all([say(kat('renk', n)), say(kat('yuzey', n)), say(kisi('yaprak', 8, 4, 768, 512, Math.min(4, aniso))), say(kisi('kbas', 38, 8, 504, 512, 4)), say(kisi('kegim', 24, 8, 252, 256, 2)), say(kisi('kgiysi', 2, 2, 2040, 2048, aniso)), say(tekDoku('./ot.webp', 1)), say(duzenYukle())]);
}
/** Bir bölgenin verisini dokulara yazar. f: 0 ev, 1 gezen pencere. Dönen: etkinleşince U'ya takılacak dokular */
export function bolgeDokulari(d) {
  const veri = (d, f, t, n = V) => { const T = new THREE.DataTexture(d, n, n, f, t); T.magFilter = T.minFilter = THREE.LinearFilter; T.unpackAlignment = 1; T.needsUpdate = true; return T; };
  const T = { uE: veri(d.E, THREE.RedFormat, THREE.UnsignedByteType, 512), uIk: veri(d.IR, THREE.RGBAFormat, THREE.UnsignedByteType, 256) }; for (const [u, a] of [['uY1', d.Y1], ['uY2', d.Y2], ['uQ1', d.Q1], ['uQ2', d.Q2]]) T[u] = veri(a, THREE.RGBAFormat, THREE.UnsignedByteType);
  let h = d.YH; if (!h) { h = new Uint16Array(V * V * 2); const y = THREE.DataUtils.toHalfFloat; for (let i = 0; i < V * V; i++) { h[i * 2] = y(d.H[i]); h[i * 2 + 1] = y(d.D[i]); } } T.uYer = veri(h, THREE.RGFormat, THREE.HalfFloatType); return T;
}
export const dokuTak = T => { for (const k in T) U[k].value = T[k]; };

// three.js 'position' ve 'normal'i üç bileşenli tanımlar; dört bileşenliler için kendi adlarımız
export const P4 = 'attribute vec4 pos4;\n#define position pos4\n', N4 = 'attribute vec4 nor4;\n#define normal nor4\n';

// ---------- kadraj: ekrana girmeyecek şey ekran kartına gitmez ----------
/** Etkin pencere: P çapa ve eksenler, ox canlı x kayması. F: odağın penceredeki yeri, K: pencere ekseninden göz düzenine dönüş, m: odaktaki yer ölçüsü */
export const KR = { P: EV, ox: 0, x: 0, z: 0, K: new Float64Array([1, 0, 0, 0, 1, 0, 0, 0, 1]), n: [0, 1, 0], m: new Float64Array([1, 0, 1]), t: 0 };
/** Odak: bakılan yer, canlı metre. Pencerenin dışındaysa (gezegenin arkasına bakarken) dönüş oraya kurulur */
export function odakKur(x, z) {
  const X = x - KR.ox, Z = z, r = Math.hypot(X, Z), a = r / GR, s = Math.sin(a), c = Math.cos(a), ux = r > 1e-6 ? X / r : 0, uz = r > 1e-6 ? Z / r : 0, nx = ux * s, nz = uz * s, k = 1 / Math.max(1e-6, 1 + c), K = KR.K, e = U.uCev.value.elements, si = a > 1e-4 ? s / a : 1; KR.x = X; KR.z = Z; KR.n[0] = nx; KR.n[1] = c; KR.n[2] = nz;
  K[0] = 1 - nx * nx * k; K[1] = -nx; K[2] = -nx * nz * k; K[3] = nx; K[4] = c; K[5] = nz; K[6] = K[2]; K[7] = -nz; K[8] = 1 - nz * nz * k; KR.m[0] = si + (1 - si) * ux * ux; KR.m[1] = (1 - si) * ux * uz; KR.m[2] = si + (1 - si) * uz * uz;
  let fx = X, fz = Z, d0 = 0, d1 = 0, d2 = 0; if (r > 2300) { fx = ux * 2300; fz = uz * 2300; const b = 2300 / GR, px = ux * Math.sin(b) - nx, py = Math.cos(b) - c, pz = uz * Math.sin(b) - nz; d0 = K[0] * px + K[1] * py + K[2] * pz; d1 = K[3] * px + K[4] * py + K[5] * pz; d2 = K[6] * px + K[7] * py + K[8] * pz; }
  e[0] = K[0]; e[1] = K[3]; e[2] = K[6]; e[3] = 0; e[4] = K[1]; e[5] = K[4]; e[6] = K[7]; e[7] = 0; e[8] = K[2]; e[9] = K[5]; e[10] = K[8]; e[11] = 0; e[12] = d0; e[13] = d1; e[14] = d2; e[15] = 1; U.uF.value.set(fx + KR.ox, fz); U.uF0.value.set(fx, fz); U.uPw.value.x = KR.ox; U.uEg.value = YC.R <= GR + .5 ? 1 : 0;
}
/** Canlı yerin göze göre konumu: gölgelendiricideki bend ile aynı. Öteki pencerenin yeri çok aşağıda döner */
export function egri(x, y, z, o) {
  const X = x - KR.ox; if (X > 6000 || X < -6000) return o.set(0, -9e4, 0); const r = Math.hypot(X, z), a = r / GR, s = r > 1e-9 ? Math.sin(a) / r : 1 / GR; return egriN(X * s - KR.n[0], Math.cos(a) - KR.n[1], z * s - KR.n[2], y, o);
}
/** Aynısı, odağa göre birim farktan (pencere ekseninde) */
export function egriN(px, py, pz, y, o) {
  const K = KR.K, dx = K[0] * px + K[1] * py + K[2] * pz, dy = K[3] * px + K[4] * py + K[5] * pz, dz = K[6] * px + K[7] * py + K[8] * pz; if (YC.R <= GR + .5) return o.set(dx * (GR + y), dy * (GR + y) + y, dz * (GR + y));
  const l = Math.hypot(dx, dz), a = Math.atan2(l, 1 + dy), b = a * GR / YC.R, k = l > 1e-12 ? Math.sin(b) * (YC.R + y) / l : 0; return o.set(dx * k, y * Math.cos(b) - 2 * YC.R * Math.sin(b / 2) ** 2, dz * k);
}
/** Göz düzenindeki noktanın altındaki yer. Dönen: [canlı x, canlı z, yüzeyden yükseklik] */
export function altindaki(x, y, z, o = [0, 0, 0]) {
  const R = YC.R, yy = y + R, l = Math.hypot(x, z), r = Math.hypot(l, yy), a = Math.atan2(l, yy) * R / GR, s = l > 1e-9 ? Math.sin(a) / l : 0, dx = x * s, dy = Math.cos(a), dz = z * s, K = KR.K, nx = K[0] * dx + K[3] * dy + K[6] * dz, ny = K[1] * dx + K[4] * dy + K[7] * dz, nz = K[2] * dx + K[5] * dy + K[8] * dz, h = Math.hypot(nx, nz), b = Math.atan2(h, ny), k = h > 1e-12 ? b / h * GR : 0; o[0] = nx * k + KR.ox; o[1] = nz * k; o[2] = r - R; return o;
}
const KD = new Float64Array(16), KS = { fx: 0, fz: 0, hep: true, x: 0, z: 0, kx: 0, kz: 0, kk: 1 }, IM = new Float64Array(11); let isVar = false, EGR = .5 / YARICAP;
/** Gözün gördüğü yarıçap: yerde yürürken ufuk uzakta, uzaklaştıkça adalar küreye sarılır */
export const YC = { R: YARICAP }; export function yaricapKur(R) { if (R === YC.R) return; YC.R = R; EGR = .5 / R; U.uR.value = R; }
/** m: izdüşüm x görüş (biraz geniş tutulur). fx, fz: gezegenin odağı. hep: uzak bakışta ayıklama yapılmaz. kx, kz: gözün odağa göre yeri */
export function kadrajKur(m, fx, fz, hep, kx = 0, kz = 0, ky = 0) { KS.y = ky;
  { const L = Math.hypot(kx, kz), k = L > 16 ? 16 / L : 1; KS.kx = kx * k; KS.kz = kz * k; KS.kk = 1 / Math.max(.01, KS.kx * KS.kx + KS.kz * KS.kz); KS.x = fx + kx; KS.z = fz + kz; U.uLk.value.set(KS.kx, KS.kz); }
  KS.fx = fx; KS.fz = fz; KS.hep = hep; if (hep) return; const e = m.elements; let i = 0;
  for (const [s, k] of [[1, 0], [-1, 0], [1, 1], [-1, 1]]) { const a = e[3] + s * e[k], b = e[7] + s * e[4 + k], c = e[11] + s * e[8 + k], d = e[15] + s * e[12 + k], L = 1 / Math.hypot(a, b, c); KD[i++] = a * L; KD[i++] = b * L; KD[i++] = c * L; KD[i++] = d * L; }
}
/** Yarıçapı r olan küre kadraja girer mi */
export function kadrajda(x, y, z, r) { if (KS.hep) return true; const a_ = x - KS.fx, b_ = z - KS.fz, a = a_ * KR.m[0] + b_ * KR.m[1], b = a_ * KR.m[1] + b_ * KR.m[2], c = y - (a * a + b * b) * EGR; for (let i = 0; i < 16; i += 4) if (KD[i] * a + KD[i + 1] * c + KD[i + 2] * b + KD[i + 3] < -r) return false; return true; }
/** Gölge haritasının kutusu: dışındaki, içeriye gölge düşüremez */
export function isikKur(m, fx, fz) { IM[9] = fx; IM[10] = fz; const e = m.elements; IM[0] = e[0]; IM[1] = e[4]; IM[2] = e[8]; IM[3] = e[12]; IM[4] = e[1]; IM[5] = e[5]; IM[6] = e[9]; IM[7] = e[13]; IM[8] = Math.hypot(e[0], e[4], e[8]); isVar = true; }
export function isikta(x, y, z, r) { if (!isVar) return true; const a_ = x - IM[9], b_ = z - IM[10], a = a_ * KR.m[0] + b_ * KR.m[1], b = a_ * KR.m[1] + b_ * KR.m[2], c = y - (a * a + b * b) * EGR, p = 1 + (r + 1.4) * IM[8]; return Math.abs(IM[0] * a + IM[1] * c + IM[2] * b + IM[3]) < p && Math.abs(IM[4] * a + IM[5] * c + IM[6] * b + IM[7]) < p; }
const _sr = new Float64Array(4096), _sa = new Float32Array(16384), _sb = new Float32Array(16384);
/** Yakından uzağa dizer (en çok 4096 örnek) */
function sirala(e) { const A = e.a.array, B = e.b.array, n = Math.min(4096, e.n >> 2); for (let i = 0; i < n; i++) { const x = A[i * 4] - KS.x, z = A[i * 4 + 2] - KS.z; _sr[i] = Math.round((x * x + z * z) * 16) * 4096 + i; } const s = _sr.subarray(0, n).sort(); _sa.set(A.subarray(0, n * 4)); _sb.set(B.subarray(0, n * 4)); for (let i = 0; i < n; i++) { const k = (s[i] % 4096) * 4, j = i * 4; for (let q = 0; q < 4; q++) { A[j + q] = _sa[k + q]; B[j + q] = _sb[k + q]; } } }
const SUZ = new Set(), SABIT = new Set(), DIN = THREE.DynamicDrawUsage;
/** Örnek kümesi: hepsi elde durur, ekran kartına yalnız kadrajdakiler ve kadraja gölgesi düşenler gider */
export class Suzgec {
  constructor(en, r = 1, h = 0, tek = false, sirali = false) { this.sirali = sirali; this.en = en; this.r = r; this.h = h; this.tek = tek; this.A = new Float32Array(en * 4); this.Bb = tek ? null : new Float32Array(en * 4); this.n = 0; this.E = []; this.golge = true; this.kirli = false; SUZ.add(this); }
  /** g: örneklenen geometri, m: çizen mesh. d0-d1: odağa hangi uzaklıkta bu geometri kullanılır. goz: uzaklık, göz ile odağın arasındaki çizgiden ölçülür */
  kart(g, m, golge = false, d0 = 0, d1 = 1e9) { const a = new THREE.InstancedBufferAttribute(new Float32Array(this.en * 4), 4); a.setUsage(DIN); g.setAttribute('iA', a); let b = null; if (!this.tek) { b = new THREE.InstancedBufferAttribute(new Float32Array(this.en * 4), 4); b.setUsage(DIN); g.setAttribute('iB', b); } g.instanceCount = 0; this.E.push({ g, m, a, b, golge, d0: d0 * d0, d1: d1 * d1, n: 0 }); this.lod ||= d0 > 0 || d1 < 1e9; return this; }
  bas() { this.n = 0; }
  koy(x, y, z, s = 1, d = 0, r = .5, w = 0, q = 0) { const n = this.n; if (n >= this.en) return; const i = n * 4, A = this.A; A[i] = x; A[i + 1] = y; A[i + 2] = z; A[i + 3] = s; const B = this.Bb; if (B) { B[i] = d; B[i + 1] = r; B[i + 2] = w; B[i + 3] = q; } this.n++; }
  bit(golge = true) { this.golge = golge; this.kirli = true; }
  olc(s) { return s; }
  ayikla() {
    this.kirli = false; const A = this.A, B = this.Bb, E = this.E, N = this.n * 4; for (const e of E) e.n = 0;
    for (let i = 0; i < N; i += 4) { const x = A[i], z = A[i + 2], s = this.olc(A[i + 3]), y = A[i + 1] + this.h * s, r = this.r * s, ek = kadrajda(x, y, z, r), gl = this.golge && isikta(x, y, z, r); if (!ek && !gl) continue; let d = 0; if (this.lod) { let a = x - KS.fx, b = z - KS.fz; if (this.goz) { const k = Math.min(1, Math.max(0, (a * KS.kx + b * KS.kz) * KS.kk)); a -= KS.kx * k; b -= KS.kz * k; } d = a * a + b * b; }
      for (const e of E) { if (e.golge ? !gl : !ek) continue; if (d < e.d0 || d >= e.d1) continue; const j = e.n, P = e.a.array; P[j] = x; P[j + 1] = A[i + 1]; P[j + 2] = z; P[j + 3] = A[i + 3]; if (B) { const Q = e.b.array; Q[j] = B[i]; Q[j + 1] = B[i + 1]; Q[j + 2] = B[i + 2]; Q[j + 3] = B[i + 3]; } e.n = j + 4; } }
    if (this.sirali) for (const e of E) if (!e.golge && e.n > 4) sirala(e);
    for (const e of E) { e.g.instanceCount = e.n >> 2; e.m.visible = e.n > 0; if (!e.n) continue; for (const q of e.b ? [e.a, e.b] : [e.a]) { q.clearUpdateRanges(); q.addUpdateRange(0, e.n); q.needsUpdate = true; } }
  }
}
/** Duran nesneler parça parça ayıklanır. a ekrana, b gölgeye çizilir. q: { v, s, L: [{ a, b, x, y, z, r }], hep } */
export const sabitEkle = q => SABIT.add(q), sabitSil = q => SABIT.delete(q);
/** Yapının ince işçiliği (kiremit ağzı, püskül, pervaz) göze bu kadar metre yaklaşınca çizilir */
export const INCE = { d: 30 };
/** p.d: [uzak, her zaman, yakın] köşe sayıları; dizin bu sırayla durur, ikisi de tek parça çizilir */
const inceMi = p => { const e = INCE.d + p.r + (p.yk ? 2 : 0), a = p.x - KS.x, b = p.z - KS.z, c = p.y - (KS.y || 0), y = !KS.hep && a * a + b * b + c * c < e * e; if (y === p.yk) return; p.yk = y; const [u, h, n] = p.d; y ? p.a.geometry.setDrawRange(u, h + n) : p.a.geometry.setDrawRange(0, u + h); };
export function ayiklaHepsi(yeni) { for (const s of SUZ) if (yeni || s.kirli) s.ayikla(); for (const q of SABIT) if (yeni || q.kirli) { q.kirli = false; for (const p of q.L) { if (p.a) { p.a.visible = q.v && (q.hep || kadrajda(p.x, p.y, p.z, p.r)); if (p.d && p.a.visible) inceMi(p); } if (p.b) p.b.visible = q.s && (q.hep || isikta(p.x, p.y, p.z, p.r)); } } }
/** Uzak gölge haritasına girecek yapılar: (x, z) çevresinde h metreye kadar. f çizer, sonra her şey eski hâline döner */
export function uzakYapi(x, z, h, f, bakis) { const L = []; for (const q of SABIT) if ((bakis ? q.va ?? q.v : q.s) && !q.hep) for (const p of q.L) if (p.b && Math.abs(p.x - x) < h + p.r && Math.abs(p.z - z) < h + p.r && !(q.u?.uDon.value.y > -9)) L.push(p.b, p.b.visible, p.b.layers.mask); for (let i = 0; i < L.length; i += 3) { L[i].visible = true; L[i].layers.mask = 8; } if (L.length) f(); for (let i = 0; i < L.length; i += 3) { L[i].visible = L[i + 1]; L[i].layers.mask = L[i + 2]; } }
/** Aynı köşe verisini kullanan ikinci geometri: gölge ve uzak görünüş kendi örnek listesini tutar */
export function ortakGeo(g) { const y = new THREE.InstancedBufferGeometry(); for (const k in g.attributes) if (k !== 'iA' && k !== 'iB') y.setAttribute(k, g.attributes[k]); y.setIndex(g.index); y.instanceCount = 0; return y; }

/** Geometri ve hareket verisi: geçerli bir wasm dosyasının özel bölümünde durur, başlığı atıp gövdeyi verir. */
export async function ikili(ad) { const b = await indir(ad), u = new Uint8Array(b); let p = 9; while (u[p++] & 128); return b.slice(p + 1 + u[p]); }
