// Ağaçlar. Her ağaç bir iskelet ile aynı yaprak kümesinin döndürülmüş kopyalarından kurulur (agac_arac/uret.py).
// Yakında her sürgün ayrı durur, ortada küme üç resme iner, uzakta ağacın on iki yönden çekilmiş resmi çizilir. Üçü de aynı kümelerden çıktığı için birinden ötekine geçerken biçim değişmez.
import { THREE, U, SISV, SISF, DB, YC, V, KAT, mal, golgeMal, SON, ORTAK, ISIK, RUZGAR, P4, N4, ikili, indirJ, Suzgec, ortakGeo, kadrajda, topla } from './temel.js?v=1a83c4df';

const OL = 16.3835, OLC = OL.toFixed(4); // köşe yeri tam sayı olarak durur: 1 = 16,38 metre
/* Yaprağın ışığı: ön yüz, arkadan vuran güneşin süzülmesi, gölgeye düşen gök ışığı. Üç uzaklıkta da aynı hesap. g1: güneşten gelen (gölgeyle çarpılır), g2: gökten gelen. uz: gölge haritasının yetmediği yerde 1, taç kendi arkasını kendi karartır. gc: yaprak güneşi ne kadar geçirir (servinin pulu az, meşenin yaprağı çok) */
const YAPRAK_I = `
void yaprakI(vec3 n,vec3 p,float ao,float uz,float gc,out vec3 g1,out vec3 g2){ vec3 v=normalize(p-uKam); float d=dot(n,uL), on=clamp(d*.70+.30,0.,1.)*mix(1.,smoothstep(-.46,.24,d),uz), ar=max(dot(v,uL),0.), kn=1.-abs(dot(n,v)); ar*=ar; float ic=ao*.70+.30, sz=(clamp(.45-d*.55,0.,1.)*.46+ar*ar*1.15)*(ao*.75+.25)*mix(1.,.10+.90*kn*kn*kn,uz); g1=uGunR*(on*ic+vec3(1.30,1.55,.42)*(sz*gc)); g2=mix(uYerR*.85,uGokR,n.y*.42+.58)*(ao*1.02+.20)+g1*.17; g1*=vec3(1.12,1.06,.86); g2*=vec3(1.16,1.16,1.02); } // tacın içine süzülen ışık: gölgede de bir pay kalır
`, ISIKV = 'uniform mediump vec3 uGunR,uGokR,uYerR; uniform float uAtG,uGA; uniform vec4 uAt[4];\nvec3 atesV(vec3 p,vec3 n){ vec3 o=vec3(0.); if(uAtG<=.001) return o; for(int i=0;i<4;i++){ vec3 d=uAt[i].xyz-p; float l=length(d), a=max(0.,1.-l/uAt[i].w); o+=vec3(1.,.44,.13)*(a*a*(.3+.7*max(dot(n,d/max(l,.01)),0.))); } return o*uAtG*(.9+.1*sin(uT*11.)+.06*sin(uT*23.)); }\n';
/* Ağacın hangi biçimde çizileceği, göz ile oyuncunun arasındaki çizgiye uzaklığa bakar: gözün dibindeki ağaç da ayrıntılıdır */
const UZK = 'uniform vec2 uLk; float agacU(vec2 p){ vec2 q=p-uF; return length(q-uLk*clamp(dot(q,uLk)/max(dot(uLk,uLk),.01),0.,1.)); }\n';
const AGAC_V = P4 + N4 + SISV + RUZGAR + UZK + `
#ifndef GOLGE
uniform vec4 uGoz,uBant; uniform float uIsg,uGc,uTac; ${ISIKV}${YAPRAK_I}varying vec3 vI1,vI2;
#ifdef KUME
uniform sampler2DShadow uGolge; uniform mat4 uGM;
#endif
#endif
attribute vec4 iA,iB,mrk; varying mediump vec4 vIk; varying vec3 vP; varying vec2 vU; varying vec4 vC; // vC: yaprak mı, modelin payı, göz ile oyuncunun arasında kalan dalın saydamlığı, uzaklaştıkça küçülen resmin payı. mrk: sürgünün ortası ve göğü görme payı
uniform vec4 uDus; uniform float uEs; uniform vec4 uPay; // uPay: kümenin güneşe doğru ne kadar ötesine bakılır (0: yapraksız), gövdenin yarıçapı, 1/ağacın boyu, tacın yarıçapı
void main(){ float yp=step(.5,normal.w), kb=1., du=agacU(iA.xz);
#ifndef GOLGE
  kb=1.-clamp((du-uBant.z)/(uBant.w-uBant.z),0.,1.); if(uBant.y>0.&&du<uBant.y) kb=2.+1.-clamp((du-uBant.x)/(uBant.y-uBant.x),0.,1.); if(kb<=.001||kb>=2.999){ gl_Position=vec4(0.,0.,9.,1.); return; }
#endif
  float sy=1., e=smoothstep(.62,.90,kesif(iA.xz)), b=e*(1.+.4*sin(e*3.14159)*(1.-e)), ol=${OLC}*iA.w*b; vec3 l=position.xyz*ol, m=mrk.xyz*ol, n=normal.xyz; float cs=cos(iB.x),sn=sin(iB.x); mat2 D=mat2(cs,-sn,sn,cs); l.xz=D*l.xz; m.xz=D*m.xz; n.xz=D*n.xz;
#ifndef GOLGE
  if(uGoz.w>0.&&du<34.){ // göz ile oyuncunun arasında kalan ağaç. Ufak ağaç oyuncuyu örtmedikçe hiç değişmez, örtünce eteği (boyu yetmiyorsa bütünü) toplanır. Büyük ağacın yalnız çizgiye yakın yaprağı ile dalı çekilir. Dipteki kütük hep durur
    vec3 g=uGoz.xyz-uKam; vec2 b2=iA.xz-uF, e2=b2-uKam.xz; float gg=dot(g,g), gl=sqrt(gg)*.8*(1.-uIsg), t=dot(e2,g.xz)/max(dot(g.xz,g.xz),.25), tk=clamp(t,0.,1.), dh=length(e2-g.xz*tk)+max(t-1.,0.)*gl, hL=uKam.y+g.y*tk-iA.y+dot(b2,b2)*.5/uR; // dh: gövdenin bakış çizgisine uzaklığı, hL: çizginin ağacın dibinden yüksekliği. Oyuncunun gerisindeki ağaç yerinde durur, iş görürken o da açılır
    float rc=uPay.w*iA.w, tb=uTac*iA.w, F=(1.-smoothstep(-.35,.75,dh-rc))*(1.-smoothstep(hL+.3,hL+1.1,tb)), hc=mix(-.6,hL+1.7,F); bool uf=rc<2.7; vec3 p=yp>.5?m:l; vec2 f2=iA.xz+p.xz-uF; vec3 q=vec3(f2.x,iA.y+p.y-dot(f2,f2)*.5/uR,f2.y)-uKam; float mr=length(q), u=dot(q,g)/gg, s=length(q-g*clamp(u,0.,1.))+max(u-1.,0.)*gl, ks=uf?smoothstep(hc-.5,hc+.5,p.y):1.; // mr: merceğe uzaklık, s: çizgiye uzaklık
    if(yp>.5){ float k=smoothstep(1.7,2.9,mr)*(uf?ks:smoothstep(1.5,2.6,s)); l=m+(l-m)*k*step(.32,k); }
    else { float R=uPay.y>0.?uPay.y*iA.w:.7, by=iA.w/uPay.z, ku=1.-(p.y-.30)*2.5, T=smoothstep(R+.08,R+.50,dh)*smoothstep(1.6+R*3.,2.+R*3.6,length(e2)); sy=max(ku,min(max((p.y-hL-.9)*2.,T),uf?1.-F*(1.-smoothstep(hL+1.5,hL+2.9,by)):1.)); if(!uf) sy=min(sy,mix(4.,max((s-1.3)*.9,step(.2,normal.w)*2.*smoothstep(1.45,1.8,dh)),smoothstep(tb-2.2,tb-1.2,hL))); else if(normal.w<.2) sy=min(sy,max(ku,ks)); /* çizgi tacın içinden geçiyorsa dal ile gövdenin tepesi çekilir, altından geçiyorsa bütün kalır. tb: tacın dibinin yüksekliği */ sy=min(sy,(mr-2.1)*1.5); } } // normal.w: gövdede .39, dalda 0
#endif
  l+=agacRuz(l,iA.xz,yp*position.w,uEs);
  if(uDus.z!=0.&&dot(iA.xz-uDus.xy,iA.xz-uDus.xy)<.02){ vec2 d=vec2(sin(uDus.w),cos(uDus.w)); float an=min(uDus.z,1.52),ca=cos(an),sa=sin(an),y=l.y-.38,x=dot(l.xz,d); l.xz+=d*(x*ca+y*sa-x); l.y=y*ca-x*sa+.38; l*=max(0.,min(1.,3.-uDus.z)); x=dot(n.xz,d); y=n.y; n.xz+=d*(x*ca+y*sa-x); n.y=y*ca-x*sa; } // kesilen ağaç: vuruşta titrer, sonunda devrilir
  vP=bend(iA.xyz+l); vU=yp>.5?uv:uv*16.; vC=vec4(yp,kb,sy,1.);
#ifndef GOLGE
  float vGu=gunesG(iA.xz), uz=1.; n=normalize(n);
#ifdef KUME
  if(uGA>.5){ vec3 s=(uGM*vec4(bend(iA.xyz+mix(l,m,yp*.78))+uL*(yp*length(l-m)*uPay.x),1.)).xyz*.5+.5; vec2 k=min(s.xy,1.-s.xy); float kn=min(k.x,k.y); if(kn>0.&&s.z<1.){ uz=1.-smoothstep(0.,.17,kn); vGu*=mix(textureLod(uGolge,vec3(s.xy,s.z-.0022),0.),1.,uz); } }
#else
  if(uGA>.5) uz=0.;
#endif
  vIk=textureLod(uIk,yr(iA.xz)/4096.+.5,0.); vIk.a*=yp>.5?smoothstep(-.15,.62,n.y):smoothstep(.2,.8,n.y)*.7;
  if(yp>.5){ yaprakI(n,vP,mrk.w,uz,uGc,vI1,vI2); vec3 tn=mix(vec3(.84,.90,.82),vec3(1.20,1.12,.94),iB.y); vI1*=tn; vI2*=tn; float mp=log2(max(length(vP-uKam)*uPx/(iA.w*
#ifdef KUME
  .0125
#else
  .0024
#endif
  ),1.));
#ifdef KUME
  vC.w=1.+min(mp,5.)*.10; }
#else
  vC.w=1.+min(mp,5.)*.20; }
#endif
  else { vC.w=dot(n,uKam-vP); vI1=uGunR*max(dot(n,uL),0.); vI2=mix(uYerR,uGokR,n.y*.5+.5)*mrk.w; } vI2+=atesV(vP,n);
  vI1*=vGu; sisV(vP);
#endif
  ${SON} }`;
const AGAC_F = SISF + `
varying vec3 vP; varying vec2 vU; varying vec4 vC; uniform float uKabuk; uniform vec3 uKt;
#ifdef KUME
uniform sampler2D uKm;
#endif
#ifndef GOLGE
varying vec3 vI1,vI2; varying mediump vec4 vIk;
/* Yaprakta tek okuma: oynayanların gölgesi ağaca düşmez */
float golgeY(vec3 p){ if(uGA<.5) return 1.; vec3 s=(uGM*vec4(p,1.)).xyz*.5+.5; vec2 k=min(s.xy,1.-s.xy); float kn=min(k.x,k.y); if(kn<=0.||s.z>1.) return 1.; return mix(1.,texture(uGolge,vec3(s.xy,s.z-.0022)),smoothstep(0.,.17,kn)); }
#endif
void main(){
  vec3 c; float a=1.;
  if(vC.x>.5){
#ifdef KUME
    vec4 t=texture2D(uKm,vU);
#else
    vec4 t=texture2D(uYaprak,vU);
#endif
#ifdef GOLGE
    if(t.a<.36) discard;
#else
    a=t.a*vC.w; if(a<.30) discard; float yz=abs(dot(normalize(cross(dFdx(vP),dFdy(vP))),normalize(uKam-vP))); a*=smoothstep(.05,.30,yz); // yandan bakılan yaprak bıçak gibi görünmez
#ifdef A2C
    a=(a-.42)/max(fwidth(a),.04)+.5; if(a<.06) discard; a=min(a,1.);
#else
    if(a<.42) discard; a=1.;
#endif
#endif
#ifdef KUME
    c=t.rgb/max(t.a,.05); c*=c;
#else
    c=lin(t.rgb);
#endif
    c=mix(c,vec3(.27,.26,.245),uKul*(.34+.22*t.g));
  } else c=lin(texture(uRenk,vec3(vU*vec2(1.,.5),uKabuk)).rgb)*uKt;
#ifdef GOLGE
  gl_FragColor=golgeYaz(vC.x);
#else
  if(vC.x>.5) c*=vIk.rgb*1.992; if(vIk.a>.02) c=mix(c,vec3(.74,.79,.86),vIk.a*(vC.x>.5?smoothstep(.12,.42,vIk.a*.55+c.g*1.6):.8)*.92);
  if(pencereK(vP,.52)) discard; /* yaprak kümesi zaten çekilir: burada yalnız oyuncunun gövdesi açılır */
#ifdef A2C
  a*=gecis(vC.y); if(a<.06) discard;
#else
  if(fract(esik()+uTit)>=gecis(vC.y)) discard;
#endif
  if(vC.z<.999){ if(vC.x<.5&&vC.w<0.) discard; // silinen dalın içi görünmez
#ifdef A2C
  a*=clamp(vC.z+(fract(esik()+uTit)-.5)*.25*smoothstep(.15,.45,vC.z),0.,1.); if(a<.12) discard;
#else
  if(esik()>=vC.z) discard;
#endif
  }
#ifdef KUME
  c*=vI1+vI2;
#else
  c*=vI1*golgeY(vP+uL*(vC.x*.26))+vI2;
#endif
  gl_FragColor=vec4(ton(c*vPs.w+vPs.xyz),a);
#endif
}`;
const YN = 12, YU = 6, EG = [.03, .84]; // yandan on iki, yukarıdan altı yön; çekim eğimleri
const TABELA_V = SISV + RUZGAR + UZK + `
#ifdef GOLGE
uniform mat4 uGM2;
#endif
attribute vec4 iA,iB; varying vec4 vU; varying vec3 vP; varying vec4 vC; varying float vGu; varying mediump vec4 vIk; varying vec3 vK; uniform vec4 uKr[28],uKb[14],uKo[14],uBant; uniform sampler2D uTR; // uKr: resmin yeri ve boyu, uKb: dünyadaki eni ve boyu, uKo: resmin dibi ağacın dibinden ne kadar aşağıda
void main(){ float kb=1., e=smoothstep(.62,.90,kesif(iA.xz)), b=iA.w*e; int no=int(iB.x+.5); vec3 m=bend(iA.xyz);
#ifdef GOLGE
  vec3 f=uL; float ey=uL.y; bool us=ey>.45; // ışığın gözünden: güneş alçakken yandan, yüksekken yukarıdan çekilmiş resim
#else
  float du=agacU(iA.xz); if(uBant.y>0.&&du<uBant.y) kb=3.-clamp((du-uBant.x)/(uBant.y-uBant.x),0.,1.); if(kb>=2.999){ gl_Position=vec4(0.,0.,9.,1.); return; }
  vec3 f=normalize(uKam-m), up=normalize(m+vec3(0.,uR,0.)); float ey=dot(f,up); bool us=ey>.42+(iB.y-.5)*.10;
#endif
  float N=us?${YU}.:${YN}., a=(atan(f.x,f.z)-iB.z)*.1591549*N, k0=floor(a), k1=mod(k0+1.,N); vK=vec3(a-k0,cos(iB.z),sin(iB.z)); k0=mod(k0,N); vec4 r=uKr[us?no+14:no]; vec2 bo=us?uKb[no].zw:uKb[no].xy, pn=1.5/vec2(textureSize(uTR,0)), u2=pn+vec2(uv.x,uv.y)*(r.zw-2.*pn), u3=u2/r.zw;
  vU=vec4(r.xy+vec2(mod(k0,6.),floor(k0/6.))*r.zw+u2,r.xy+vec2(mod(k1,6.),floor(k1/6.))*r.zw+u2);
  vec3 s=normalize(cross(vec3(0.,1.,0.),f)), y=us?normalize(cross(f,s)):vec3(0.,1.,0.); vec2 q=vec2((u3.x-.5)*bo.x,u3.y*bo.y+(us?uKo[no].y:uKo[no].x))*b; vP=m+s*q.x+y*q.y; vC=vec4(no<2||no==11?.30:no==4||no==5?.45:no==6?.65:no==12?.80:no==13?.50:1.,iB.y,no==9?.40:0.,kb);
#ifdef GOLGE
  gl_Position=uGM2*vec4(vP,1.); }
#else
  vP+=agacRuz(vec3(0.,max(q.y,0.),0.),iA.xz,0.,.8); vGu=gunesG(iA.xz); vIk=textureLod(uIk,yr(iA.xz)/4096.+.5,0.); sisV(vP); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }
#endif`;
const TABELA_F = SISF + YAPRAK_I + `varying vec4 vU; varying vec3 vP; varying vec4 vC; varying float vGu; varying mediump vec4 vIk; varying vec3 vK; uniform sampler2D uTR,uTN;
void main(){ float k=smoothstep(.22,.78,vK.x); vec4 t=mix(texture2D(uTR,vU.xy),texture2D(uTR,vU.zw),k); vec2 sz=vec2(textureSize(uTR,0)), dx=dFdx(vU.xy*sz),dy=dFdy(vU.xy*sz); float mip=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy)))), a=t.a*(1.+min(mip,5.)*.22+vC.z); // yapraksız ağacın ince dalı kopuk görünmesin
#ifdef GOLGE
  if(a<.42) discard; gl_FragColor=golgeYaz(1.); }
#else
#ifdef A2C
  a=(a-.42)/max(fwidth(a),.04)+.5; if(a<.06) discard; a=min(a,1.)*gecis(vC.w); if(a<.06) discard;
#else
  if(a<.42||fract(esik()+uTit)>=gecis(vC.w)) discard; a=1.;
#endif
  if(pencere(vP)) discard; float ta=1./max(t.a,.05); vec3 c=t.rgb*ta; c*=c; vec4 q=mix(texture2D(uTN,vU.xy),texture2D(uTN,vU.zw),k)*ta; vec3 n=q.rgb*2.-1.; n.xz=vec2(vK.y*n.x+vK.z*n.z,vK.y*n.z-vK.z*n.x); n=normalize(n); c=mix(c,vec3(.27,.26,.245),uKul*.62*smoothstep(-.35,.65,n.y)); c*=vIk.rgb*1.992; c=mix(c,vec3(.74,.79,.86),vIk.a*smoothstep(-.10,.62,n.y)*.85);
  float yk=smoothstep(.25,.31,q.a), ao=mix(q.a*4.,(q.a-.30)*1.4286,yk); ao=clamp(ao,0.,1.); vec3 g1,g2; yaprakI(n,vP,ao,1.,vC.x,g1,g2); if(yk<1.){ g1=mix(uGunR*(max(dot(n,uL),0.)*mix(1.,smoothstep(.55,.95,ao),smoothstep(.15,.5,uL.y))),g1,yk); g2=mix(mix(uYerR,uGokR,n.y*.5+.5)*ao,g2,yk); } c*=mix(vec3(.84,.90,.82),vec3(1.20,1.12,.94),vC.y)*(g1*vGu+g2+atesI(vP,n)); gl_FragColor=vec4(ton(c*vPs.w+vPs.xyz),a); }
#endif`;
// tür: [model adları, kabuk katmanı, esneklik]
export const TURLER = [
  { m: ['servi1', 'servi2'], kab: KAT.camkabuk, es: .75, gc: .30 }, { m: ['mese1', 'mese2'], kab: KAT.mesekabuk, es: .55 }, { m: ['cam1', 'cam2'], kab: KAT.camkabuk, es: .60, gc: .45 }, { m: ['zeytin'], kab: KAT.mesekabuk, es: .8, gc: .65 },
  { m: ['kavak'], kab: KAT.siva, kt: [.50, .49, .44], es: 1.25 }, { m: ['cali1'], kab: KAT.mesekabuk, es: 5 }, { m: ['kuru'], kab: KAT.mesekabuk, es: .4 }, { m: ['cinar'], kab: KAT.mesekabuk, es: .22 },
  { m: ['ladin'], kab: KAT.camkabuk, es: .50, gc: .30 }, { m: ['hurma'], kab: KAT.camkabuk, kt: [.70, .60, .46], es: .9, gc: .8 }, { m: ['dev'], kab: KAT.siva, kt: [.42, .36, .28], es: .35, gc: .5 },
];
export async function agacYukle() { const [j, b] = await Promise.all([indirJ('./agac.json'), ikili('./agac.wasm')]); return { liste: Object.fromEntries(j.A.map(q => [q.ad, q])), K: j.K, b }; }

// ---------- kurma: iskelet + kümeler -> köşe dizileri ----------
class Kur { // köşe: pos4 int16 (w salınım), nor4 int8 (w yaprak), uv uint16; mrk int16 (sürgünün ortası, w göğü görme)
  constructor(n, ni) { this.b = new ArrayBuffer(n * 16); this.s = new Int16Array(this.b); this.c = new Int8Array(this.b); this.u = new Uint16Array(this.b); this.m = new Int16Array(n * 4); this.I = new Uint16Array(ni); this.n = this.ni = 0; }
  kose(x, y, z, w, nx, ny, nz, yp, u, v, mx, my, mz, ao) { const i = this.n++, o = i * 8, q = i * 16 + 8, k = 32767 / OL; this.s[o] = x * k; this.s[o + 1] = y * k; this.s[o + 2] = z * k; this.s[o + 3] = w * 32767; this.c[q] = nx * 127; this.c[q + 1] = ny * 127; this.c[q + 2] = nz * 127; this.c[q + 3] = yp ? 127 : 0; this.u[o + 6] = u; this.u[o + 7] = v; const e = i * 4; this.m[e] = mx * k; this.m[e + 1] = my * k; this.m[e + 2] = mz * k; this.m[e + 3] = Math.min(1, ao) * 32767; }
  govde(veri, [a, n, b, ni]) { const S = new Int16Array(veri, a, n * 8), X = new Uint16Array(veri, b, ni), o = this.n; for (let i = 0; i < ni; i++) this.I[this.ni++] = X[i] + o; this.s.set(S, o * 8); for (let i = 0; i < n; i++) { const e = (o + i) * 4, q = (o + i) * 8; this.m[e] = S[i * 8]; this.m[e + 1] = S[i * 8 + 1]; this.m[e + 2] = S[i * 8 + 2]; this.m[e + 3] = S[i * 8 + 3]; this.s[q + 3] = 0; } this.n += n; }
  yuz(...i) { for (const q of i) this.I[this.ni++] = q; }
  bit() { const g = new THREE.InstancedBufferGeometry(), ib = (T, s) => new THREE.InterleavedBuffer(new T(this.b), s); g.setAttribute('pos4', new THREE.InterleavedBufferAttribute(ib(Int16Array, 8), 4, 0, true)); g.setAttribute('nor4', new THREE.InterleavedBufferAttribute(ib(Int8Array, 16), 4, 8, true)); g.setAttribute('uv', new THREE.InterleavedBufferAttribute(ib(Uint16Array, 8), 2, 6, true)); g.setAttribute('mrk', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(this.m, 4), 4, 0, true)); g.setIndex(new THREE.BufferAttribute(this.I, 1)); return g; }
}
/** Kümenin kartları tek düzende: her kart [dip, eksen, yan, yüz, katlanma, dışta mı, hangi resim] */
const kartUV = (T, k) => [((T[0] * 2 + (k & 1)) * 256 + 2) / 2048, ((T[1] * 2 + (k >> 1)) * 256 + 2) / 1024, 252 / 2048, 252 / 1024];
/** Bir kümeyi yerine koyar. R: 3x3 dönüş (sütunlar x, y, z), p: yer, s: boy, N: tacın dışa bakan yönü, ao: göğü görme */
function kumeKoy(G, K, T, R, p, s, N, ao, merkez) {
  const d = (x, y, z, e) => R[e] * x + R[3 + e] * y + R[6 + e] * z;
  let no_ = 0; for (const [L, k] of K) { const [sx, sy, sz, ax, ay, az, ux, uy, uz, nx, ny, nz, f, t] = L, B = G.n, pr = .80 + .40 * ((++no_ * .61803 + s * 7.7) % 1), [u0, v0, du, dv] = kartUV(T, k), kat = f > 0 ? [-1, 0, 1] : [-1, 1], ul = Math.hypot(ux, uy, uz), a_ = ao * (.50 + .50 * t) * pr, al = Math.hypot(ax, ay, az); const P = [], ot = [0, 0, 0];
    for (const v of [0, 1]) for (const q of kat) { const h = f * Math.abs(q) * ul + v * v * al * .10, x = sx + ax * v + ux * q - nx * h, y = sy + ay * v + uy * q - ny * h, z = sz + az * v + uz * q - nz * h, X = [p[0] + s * d(x, y, z, 0), p[1] + s * d(x, y, z, 1), p[2] + s * d(x, y, z, 2)]; for (let e = 0; e < 3; e++) ot[e] += X[e] / (kat.length * 2); P.push([X, q, v]); }
    const kn = [d(nx, ny, nz, 0), d(nx, ny, nz, 1), d(nx, ny, nz, 2)]; for (const [X, q, v] of P) { let a = N[0] * .62 + (X[0] - merkez[0]) / s * .55 + kn[0] * .30, b = N[1] * .62 + (X[1] - merkez[1]) / s * .55 + kn[1] * .30, c = N[2] * .62 + (X[2] - merkez[2]) / s * .55 + kn[2] * .30; const l = 1 / Math.hypot(a, b, c); G.kose(X[0], X[1], X[2], .35 + .65 * v, a * l, b * l, c * l, 1, (u0 + du * (q * .5 + .5)) * 65535, (v0 + dv * (1 - v)) * 65535, ot[0], ot[1], ot[2], a_ * (.80 + .20 * v)); }
    if (kat.length === 3) G.yuz(B, B + 1, B + 3, B + 1, B + 4, B + 3, B + 1, B + 2, B + 4, B + 2, B + 5, B + 4); else G.yuz(B, B + 1, B + 2, B + 1, B + 3, B + 2); }
}
const donus = (y, a) => { const b = Math.abs(y[1]) > .92 ? [1, 0, 0] : [0, 1, 0]; let x = [b[1] * y[2] - b[2] * y[1], b[2] * y[0] - b[0] * y[2], b[0] * y[1] - b[1] * y[0]]; const l = 1 / Math.hypot(...x); x = x.map(q => q * l); const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], c = Math.cos(a), s = Math.sin(a); return [...x.map((q, i) => q * c + z[i] * s), ...y, ...x.map((q, i) => z[i] * c - q * s)]; };
const kumeKutu = K => { const a = [9, 9, 9], b = [-9, -9, -9]; for (const [L] of K) for (const v of [0, 1]) for (const q of [-1, 1]) for (let e = 0; e < 3; e++) { const x = L[e] + L[3 + e] * v + L[6 + e] * q; a[e] = Math.min(a[e], x); b[e] = Math.max(b[e], x); } return { m: a.map((q, e) => (q + b[e]) / 2), h: a.map((q, e) => (b[e] - q) / 2 * 1.02) }; };
/** Yakın ve sade model */
function agacGeo(veri, ad, KB) {
  const A = veri.liste[ad], P0 = new Float32Array(veri.b, A.k[0], A.k[1] * 13), n = A.k[1], P = new Float32Array(n * 13); Array.from({ length: n }, (_, i) => i).sort((a, b) => P0[b * 13 + 9] - P0[a * 13 + 9]).forEach((a, i) => P.set(P0.subarray(a * 13, a * 13 + 13), i * 13)); const Q = A.tur ? veri.K[A.tur] : null; let v0 = A.g[0][1], i0 = A.g[0][3]; for (let i = 0; i < n; i++) for (const [L] of Q.v[P[i * 13 + 8]]) { v0 += L[12] > 0 ? 6 : 4; i0 += L[12] > 0 ? 12 : 6; }
  const G0 = new Kur(v0, i0), G1 = new Kur(A.g[1][1] + n * 12, A.g[1][3] + n * 18); G0.govde(veri.b, A.g[0]); G1.govde(veri.b, A.g[1]);
  for (let i = 0; i < n; i++) { const q = P.subarray(i * 13, i * 13 + 13), R = donus([q[3], q[4], q[5]], q[6]), s = q[7], no = q[8], ao = q[9], N = [q[10], q[11], q[12]], kb = KB[A.tur + no], d = (x, y, z) => [0, 1, 2].map(e => q[e] + s * (R[e] * x + R[3 + e] * y + R[6 + e] * z)), M = d(...kb.m); kumeKoy(G0, Q.v[no], Q.t, R, q, s, N, ao, M);
    for (let y = 0; y < 3; y++) { const [a, b] = [[0, 2], [0, 1], [2, 1]][y], [u0, v0_, du, dv] = kb.uv[y], B = G1.n; for (const [j, k] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const o = [...kb.m]; o[a] += kb.h[a] * j; o[b] += kb.h[b] * k; const X = d(...o); let nx = N[0] * .62 + (X[0] - M[0]) / s * .55, ny = N[1] * .62 + (X[1] - M[1]) / s * .55 + .10, nz = N[2] * .62 + (X[2] - M[2]) / s * .55; const l = 1 / Math.hypot(nx, ny, nz); G1.kose(...X, .5, nx * l, ny * l, nz * l, 1, (u0 + du * (j * .5 + .5)) * 65535, (v0_ + dv * (k * .5 + .5)) * 65535, ...M, ao * .80); } G1.yuz(B, B + 1, B + 2, B, B + 2, B + 3); } }
  const g = [G0.bit(), G1.bit()]; const ty = Array.from({ length: n }, (_, i) => P[i * 13 + 1]).sort((a, b) => a - b); g[0].userData = { boy: A.boy, en: A.en, gov: A.gov, tac: ty[Math.floor(n * .08)] || 0 }; return g;
}
const PIS_V = P4 + N4 + `attribute vec4 mrk; varying vec3 vN; varying vec2 vU; varying vec2 vY; void main(){ vN=normal.xyz; vY=vec2(step(.5,normal.w),mrk.w); vU=vY.x>.5?uv:uv*16.; gl_Position=projectionMatrix*viewMatrix*vec4(position.xyz*${OLC},1.); }`;
const PIS_F = `varying vec3 vN; varying vec2 vU; varying vec2 vY; uniform float uKabuk,uNm; uniform vec3 uKt; void main(){ vec3 c; if(vY.x>.5){ vec4 t=texture2D(uYaprak,vU); if(t.a<.42) discard; c=lin(t.rgb); } else c=lin(texture(uRenk,vec3(vU*vec2(1.,.5),uKabuk)).rgb)*uKt; gl_FragColor=uNm<.5?vec4(sqrt(c),1.):uNm<1.5?vec4(normalize(vN)*.5+.5,vY.x>.5?.30+.70*vY.y:.25*vY.y):vec4(sqrt(c*(.34+.66*vY.y)*(.78+.40*abs(normalize(vN).y))),1.); }`;
const kopV = `varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(uv*2.-1.,0.,1.); }`, kopF = `varying vec2 vU; uniform sampler2D uK; uniform vec4 uKy; void main(){ gl_FragColor=texture2D(uK,uKy.xy+vU*uKy.zw); }`;
/** Resim çeken küçük stüdyo: iki kat büyük çizer, yarıya indirir. Kenarlar böyle yumuşar */
class Studyo {
  constructor(R, w, h) { this.R = R; this.w = w; this.h = h; this.gec = new THREE.WebGLRenderTarget(w * 2, h * 2, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false }); this.s = new THREE.Scene(); this.k = new THREE.OrthographicCamera(); this.ks = new THREE.Scene(); this.kk = new THREE.Camera(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2)); this.km = topla(new THREE.ShaderMaterial({ vertexShader: kopV, fragmentShader: kopF, uniforms: { uK: { value: this.gec.texture }, uKy: { value: new THREE.Vector4() } }, depthTest: false, depthWrite: false })); const m = new THREE.Mesh(g, this.km); m.frustumCulled = false; this.ks.add(m); this.er = new THREE.Color(); R.getClearColor(this.er); this.ea = R.getClearAlpha(); this.ac = R.autoClear; R.autoClear = false; R.setClearColor(0, 0); }
  bosalt(L) { for (const t of L) { this.R.setRenderTarget(t); this.R.clear(); } this.R.setRenderTarget(null); }
  model(g, kab, kt = [1, 1, 1]) { this.M = [0, 1, 2].map(nm => topla(new THREE.ShaderMaterial({ vertexShader: ORTAK + PIS_V, fragmentShader: ORTAK + ISIK + PIS_F, side: THREE.DoubleSide, uniforms: { ...U, uKabuk: { value: kab }, uKt: { value: new THREE.Vector3(...kt) }, uNm: { value: nm } }, defines: { GOLGESIZ: 1 } }))); g.instanceCount = 1; const m = this.m = new THREE.Mesh(g, this.M[0]); m.frustumCulled = false; this.s.add(m); }
  sil() { this.s.remove(this.m); for (const m of this.M) m.dispose(); this.m.geometry.dispose(); }
  /** L: [x, y, w, h (resim noktası), kamera kurucusu]. nm: 0 renk, 1 yüzey yönü, 2 kümenin rengi */
  cek(L, nm, hedef, hx, hy) { const R = this.R; this.m.material = this.M[nm]; const v = this.gec.viewport; v.set(0, 0, this.w * 2, this.h * 2); R.setRenderTarget(this.gec); R.clear(); for (const [x, y, w, h, f] of L) { f(this.k); this.k.updateProjectionMatrix(); this.k.updateMatrixWorld(); v.set(x * 2, y * 2, w * 2, h * 2); R.setRenderTarget(null); R.setRenderTarget(this.gec); R.render(this.s, this.k); } v.set(0, 0, this.w * 2, this.h * 2); let W = 0, H = 0; for (const [x, y, w, h] of L) { W = Math.max(W, x + w); H = Math.max(H, y + h); } this.km.uniforms.uKy.value.set(0, 0, W / this.w, H / this.h); hedef.viewport.set(hx, hy, W, H); R.setRenderTarget(null); R.setRenderTarget(hedef); R.render(this.ks, this.kk); R.setRenderTarget(null); }
  bit(L) { const R = this.R; for (const t of L) { t.viewport.set(0, 0, t.width, t.height); t.texture.generateMipmaps = true; } this.gec.dispose(); this.km.dispose(); R.setClearColor(this.er, this.ea); R.autoClear = this.ac; }
}
/** Küçük kopyalar en son: hedef, kendi üstüne boş bir çizimle bir kez daha kapanır */
const kucult = (R, t) => { t.texture.generateMipmaps = true; const s = new THREE.Scene(), e = R.autoClear; R.autoClear = false; R.setRenderTarget(t); R.render(s, new THREE.Camera()); R.setRenderTarget(null); R.autoClear = e; };
const AG_EN = 1400, GOL_PAY = 34, GZ = 3000; // bir modelden yakın listeye en çok kaç ağaç girer. Güneş alçakken uzaktaki ağacın gölgesi de buraya uzanır
const IRI = t => t === 6 || t === 7, golgeli = t => t !== 5; // çalının gölgesi temas haritasında
export class Orman {
  /** ince: resimlerin sıklığı, 1 olağan */
  constructor(sahne, golgeS, veri, R, ince = 1) {
    this.model = []; let no = 0; const KB = this.kumeCek(R, veri, ince), km = { uKm: { value: this.kumeR.texture } };
    for (const [t, q] of TURLER.entries()) for (const ad of q.m) {
      const G = agacGeo(veri, ad, KB), q_ = G[0].userData, k = new Suzgec(AG_EN, Math.hypot(q_.en, q_.boy / 2) * 1.08, q_.boy / 2, false, true), bant = [0, 1].map(() => ({ value: new THREE.Vector4(0, 0, 1e8, 1e9) })), ek = { uKabuk: { value: q.kab }, uKt: { value: new THREE.Vector3(...(q.kt || [.92, .92, .92])) }, uEs: { value: q.es }, uGc: { value: q.gc || 1 }, uTac: { value: q_.tac }, uPay: { value: new THREE.Vector4(t === 0 ? .28 : t === 6 ? 0 : .60, q_.gov || 0, 1 / q_.boy, q_.en) }, ...km };
      G.forEach((g, i) => { const m = new THREE.Mesh(g, mal(AGAC_V, AGAC_F, { ...ek, uBant: bant[i] }, { side: THREE.DoubleSide, alphaToCoverage: true, defines: { TEKG: 1, A2C: 1, ...(i ? { KUME: 1 } : {}) } })); m.frustumCulled = false; m.renderOrder = i ? 1 : 0; sahne.add(m); k.kart(g, m); }); const gm = new THREE.Mesh(ortakGeo(G[1]), golgeMal(AGAC_V, AGAC_F, ek, { defines: { KUME: 1 } })); gm.frustumCulled = false; gm.userData.duruk = true; golgeS.add(gm); k.kart(gm.geometry, gm, true); k.lod = k.goz = true; this.model.push({ ad, t, no: no++, s: k, g: G[0], bant, boy: q_.boy, en: q_.en, gov: t === 5 ? 0 : t === 0 ? .42 : q_.gov, kab: q.kab, kt: q.kt || [.92, .92, .92] });
    }
    this.tur = TURLER.map((_, t) => this.model.filter(m => m.t === t)); this.tabelaCek(R, ince); this.uz = new Suzgec(5200, 10, 7); this.uz.g = new THREE.InstancedBufferGeometry(); this.uz.g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(12), 3)); this.uz.g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); this.uz.g.setIndex([0, 1, 2, 0, 2, 3]);
    this.uz.m = new THREE.Mesh(this.uz.g, mal(TABELA_V, TABELA_F, { uTR: { value: this.rt[0].texture }, uTN: { value: this.rt[1].texture }, uKr: { value: this.kr }, uKb: { value: this.kb }, uKo: { value: this.ko }, uBant: this.bantU = { value: new THREE.Vector4() } }, { side: THREE.DoubleSide, alphaToCoverage: true, defines: { TEKG: 1, A2C: 1 } })); this.uz.m.frustumCulled = false; this.uz.m.renderOrder = 2; this.uz.kart(this.uz.g, this.uz.m); this.uz.lod = this.uz.goz = true; sahne.add(this.uz.m); this.lod = [-1, -1];
    // uzaktaki gölge haritası için: yakındaki bütün ağaçlar, ışığın gözünden birer resim
    const gz = this.gz = { A: new Float32Array(GZ * 4), B: new Float32Array(GZ * 4), n: 0, g: new THREE.InstancedBufferGeometry(), s: new THREE.Scene() }; for (const k of ['position', 'uv']) gz.g.setAttribute(k, this.uz.g.attributes[k]); gz.g.setIndex(this.uz.g.index); gz.g.setAttribute('iA', gz.a = new THREE.InstancedBufferAttribute(gz.A, 4)); gz.g.setAttribute('iB', gz.b = new THREE.InstancedBufferAttribute(gz.B, 4)); gz.a.setUsage(THREE.DynamicDrawUsage); gz.b.setUsage(THREE.DynamicDrawUsage); gz.g.instanceCount = 0; gz.m = new THREE.Mesh(gz.g, golgeMal(TABELA_V, TABELA_F, { uTR: { value: this.rt[0].texture }, uTN: { value: this.rt[1].texture }, uKr: { value: this.kr }, uKb: { value: this.kb }, uKo: { value: this.ko }, uBant: this.bantU })); gz.m.frustumCulled = false; gz.s.add(gz.m);
  }
  /** Her yaprak kümesinin üç yönden resmi: sade model bunlarla kurulur */
  kumeCek(R, veri, ince) {
    const k = Math.round(144 * ince / 8) * 8, L = Object.entries(veri.K).flatMap(([t, q]) => q.v.map((K, no) => [t, no, K, q.t])), W = k * 8, H = Math.ceil(L.length * 3 / 8) * k, rt = this.kumeR = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: false }), S = new Studyo(R, k, k), KB = {}; S.bosalt([rt]); let n = 0;
    for (const [t, no, K, T] of L) { const kb = kumeKutu(K), G = new Kur(K.length * 6, K.length * 12); kumeKoy(G, K, T, [1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], 1, [0, 1, 0], 1, kb.m); S.model(G.bit(), 0); kb.uv = [];
      for (let y = 0; y < 3; y++) { const X = n % 8 * k, Y = Math.floor(n / 8) * k, [a, b] = [[0, 2], [0, 1], [2, 1]][y], pay = 3; n++; S.cek([[pay, pay, k - 2 * pay, k - 2 * pay, c => { c.left = -kb.h[a]; c.right = kb.h[a]; c.bottom = -kb.h[b]; c.top = kb.h[b]; c.near = .01; c.far = 20; const g = [0, 0, 0]; g[3 - a - b] = 1; c.position.set(kb.m[0] + g[0] * 8, kb.m[1] + g[1] * 8, kb.m[2] + g[2] * 8); c.up.set(...(y ? [0, 1, 0] : [0, 0, 1])); c.lookAt(...kb.m); }]], 2, rt, X, Y);
        const ters = y === 0 || y === 2; kb.uv.push([(X + pay + (ters ? k - 2 * pay : 0)) / W, (Y + pay) / H, (k - 2 * pay) / W * (ters ? -1 : 1), (k - 2 * pay) / H]); } S.sil(); KB[t + no] = kb; }
    S.bit([rt]); kucult(R, rt); return KB;
  }
  /** Her ağacın yandan on iki, yukarıdan altı resmi: renk ile örtücülük, yüzeyin yönü ile göğü görme payı */
  tabelaCek(R, ince) {
    const M = this.model, px = 20 * ince, B = [], ek = 4; this.kr = Array.from({ length: 28 }, () => new THREE.Vector4()); this.kb = Array.from({ length: 14 }, () => new THREE.Vector4()); this.ko = Array.from({ length: 14 }, () => new THREE.Vector4());
    for (const m of M) for (let u = 0; u < 2; u++) { const e = EG[u], en = m.en * 1.03, boy = u ? m.boy * Math.cos(e) + 2 * en * Math.sin(e) : m.boy * 1.02 * Math.cos(e) + en * Math.sin(e), p = (u ? px * .62 : px * (m.t === 5 ? 2 : 1)) * (m.t === 7 || m.t === 10 ? .55 : 1); B.push({ m, u, e, en, boy, w: Math.ceil(en * 2 * p) + ek * 2, h: Math.ceil(boy * p) + ek * 2 }); }
    B.sort((a, b) => b.h - a.h); const diz = W => { let x = 0, y = 0, sh = 0; for (const b of B) { const w = b.w * 6, h = b.h * (b.u ? 1 : 2); if (x + w > W) { x = 0; y += sh; sh = 0; } b.x = x; b.y = y; x += w; sh = Math.max(sh, h); } return Math.ceil((y + sh) / 32) * 32; }; let W = 2048, en_ = 1e9; for (let w = Math.ceil(Math.max(...B.map(b => b.w * 6)) / 64) * 64; w <= 2560; w += 64) { const h = diz(w); if (w * h < en_ && h <= 2560) { en_ = w * h; W = w; } } const H = diz(W); this.rt = [0, 1].map(() => new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: false }));
    const S = new Studyo(R, Math.max(...B.map(b => b.w * 6)), Math.max(...B.map(b => b.h * (b.u ? 1 : 2)))); S.bosalt(this.rt); let son = null; B.sort((a, b) => a.m.no - b.m.no);
    for (const b of B) { const { m, u, e, en, boy } = b; if (son !== m) { if (son) S.sil(); const g = m.g.clone(); g.deleteAttribute('iA'); g.deleteAttribute('iB'); S.model(g, m.kab, m.kt); son = m; } const N = u ? YU : YN, L = []; for (let k = 0; k < N; k++) L.push([k % 6 * b.w + ek, Math.floor(k / 6) * b.h + ek, b.w - 2 * ek, b.h - 2 * ek, c => { const a = k / N * Math.PI * 2, alt = u ? -en * Math.sin(e) : 0; c.left = -en; c.right = en; c.bottom = alt; c.top = alt + boy; c.near = .1; c.far = 220; c.up.set(0, 1, 0); c.position.set(Math.sin(a) * Math.cos(e) * 90, Math.sin(e) * 90, Math.cos(a) * Math.cos(e) * 90); c.lookAt(0, 0, 0); }]); for (let nm = 0; nm < 2; nm++) S.cek(L, nm, this.rt[nm], b.x, b.y);
      this.kr[m.no + (u ? 14 : 0)].set(b.x / W, b.y / H, b.w / W, b.h / H); const q = this.kb[m.no], w = en * 2 * b.w / (b.w - 2 * ek), h = boy * b.h / (b.h - 2 * ek); if (u) { q.z = w; q.w = h; } else { q.x = w; q.y = h; } this.ko[m.no].setComponent(u, (u ? -en * Math.sin(e) : 0) - h * ek / b.h); }
    if (son) S.sil(); S.bit(this.rt); for (const t of this.rt) kucult(R, t);
  }
  /** Bu ağacın gövde yarıçapı. r: koy() ile aynı seçim sayısı */
  govde(t, r) { const L = this.tur[t]; return L[Math.floor(r * 97) % L.length].gov; }
  /** Ağacın modeli: boyu ve tacının yarı eni */
  olcu(t, r) { const L = this.tur[t]; return L[Math.floor(r * 97) % L.length]; }
  uzakKur(sahne, W, yuk) { this.uzakta = new UzakOrman(sahne, this, W, yuk); }
  bas() { for (const m of this.model) m.s.bas(); this.uz.bas(); this.gz.n = 0; }
  /** Ayrıntılı model a metreye, sade model b metreye kadar. Biçim aynı olduğu için geçiş görünmez; yine de birkaç metrede birbirine karışır */
  lodKur(a, b) {
    if (Math.abs(a - this.lod[0]) + Math.abs(b - this.lod[1]) < .04) return; this.lod = [a, b]; const iri_ = m => IRI(m.t); const p = Math.min(6, a * .32), r = Math.min(11, b * .17), k = q => { q = Math.max(0, q); return q * q; };
    for (const m of this.model) { const A = m.t === 7 ? a * 2.2 : a, B_ = iri_(m) && b ? 1e4 : b; m.sn = [A, p, B_, r]; const E = m.s.E; E[0].d0 = 0; E[0].d1 = A ? k(A + .6) : 0; E[1].d0 = k(A - p - .6); E[1].d1 = B_ ? k(B_ + .6) : 0; E[2].d0 = 0; E[2].d1 = k(B_ && Math.min(B_, 90) + GOL_PAY); m.s.kirli = true; } this.sn = [b, r]; this.bk = -1; this.uz.E[0].d0 = b ? k(b - r - .6) : 0; this.uz.kirli = true;
  }
  /** k: 1 oyuncu yürürken, 0 dururken. Dururken bant daralır: duran görüntüde hiçbir ağaç noktalı kalmaz */
  bantKur(k) {
    if (k === this.bk) return; this.bk = k; const y = (s, g) => { const o = s - g / 2, e = Math.max(.06, g * k) / 2; return s > 0 ? [o - e, o, o + e] : [0, 0, 0]; }; // önce uzaktaki biçim belirir, tam örtünce yakındaki silinir: arada delik kalmaz
    for (const m of this.model) { const [A, p, B_, r] = m.sn, a = y(A, p), b = y(B_, r); m.bant[0].value.set(0, 0, a[1], Math.max(a[2], .001)); m.bant[1].value.set(a[0], a[1], b[1], Math.max(b[2], .001)); } const u = y(...this.sn); this.bantU.value.set(u[0], u[1], 0, 0);
  }
  /** u: odağa uzaklık, en: modelle çizilebilecek en uzak yer. Liste sekiz metrede bir yenilenir, aradaki yürüyüş kadar pay bırakılır */
  koy(t, x, y, z, s, d, r, u, en) {
    const L = this.tur[t], m = L[Math.floor(r * 97) % L.length], iri = IRI(t); // çınar ile kuru ağaç yakın listede hep modeliyle durur
     if (iri || u < en + 9 + (en && GOL_PAY)) m.s.koy(x, y, z, s, d, r); if (!iri && u > en * .7 - 10) this.uz.koy(x, y, z, s, m.no, r, d);
    const G = this.gz; if (golgeli(t) && u < 160 && G.n < GZ) { const i = G.n++ * 4; G.A[i] = x; G.A[i + 1] = y; G.A[i + 2] = z; G.A[i + 3] = s; G.B[i] = m.no; G.B[i + 1] = r; G.B[i + 2] = d; }
  }
  bit(golge) { for (const m of this.model) m.s.bit(golge); this.uz.bit(false); const G = this.gz; G.g.instanceCount = G.n; G.m.visible = G.n > 0; if (G.n) for (const q of [G.a, G.b]) { q.clearUpdateRanges(); q.addUpdateRange(0, G.n * 4); q.needsUpdate = true; } }
}

/** Ufka kadar orman. Ağaçlar 64 metrelik gözlere baştan dizilir; göz kadrajdaysa ve önünde tepe yoksa dizisi olduğu gibi ekran kartına gider */
export class UzakOrman {
  constructor(sahne, orman, W, yuk) {
    this.W = W; this.yuk = yuk; this.goz = new Array(4096).fill(null); this.L = []; this.ox = 0; this.kirli = true; this.fx = null; this.orman = orman; let n = 0; for (const q of this.diz(W.AG, W.kova, 0, this.L)) n = q;
    this.en = n; const g = this.g = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'uv']) g.setAttribute(k, orman.uz.g.attributes[k]); g.setIndex(orman.uz.g.index); g.setAttribute('iA', this.a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); g.setAttribute('iB', this.b = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); this.a.setUsage(THREE.DynamicDrawUsage); this.b.setUsage(THREE.DynamicDrawUsage); g.instanceCount = 0; this.m = new THREE.Mesh(g, orman.uz.m.material); this.m.frustumCulled = false; this.m.renderOrder = 2; this.m.visible = false; sahne.add(this.m); this.bak = new Float64Array(3).fill(1e9); this.sira = 0;
  }
  /** Bir bölgenin ağaçlarını gözlere dizer. AG, kova: ağaçlar ve gözleri, f: 1 gezen pencere. Ara ara durur, sonunda toplam ağacı söyler */
  *diz(AG, kova, f, L) {
    const orman = this.orman, ox = f ? 8192 : 0, ko = f ? 4096 : 0; let n = 0; for (let c = 0; c < 4096; c++) {
      const T = []; AG.forEach((q, t) => { if (t !== 5) for (const i of kova[t][c + ko] || []) T.push([t, i]); }); if (!T.length) { if (c % 256 === 255) yield n; continue; } T.sort((a, b) => (a[1] * 7919 + a[0]) % 97 - (b[1] * 7919 + b[0]) % 97);
      const A = new Float32Array(T.length * 4), Bb = new Float32Array(T.length * 4), K = new Float64Array(T.length); let y = -99, tx = 0, tz = 0, al = 1e9; T.forEach(([t, i], j) => { const q = AG[t], r = (i * .37) % 1, M_ = orman.tur[t], m = M_[Math.floor(r * 97) % M_.length], h = this.yuk(q[i], q[i + 1]); A.set([q[i], h - .12, q[i + 1], q[i + 2]], j * 4); Bb.set([m.no, r, q[i + 3], 0], j * 4); K[j] = t * 4e6 + i; const u = h + m.boy * q[i + 2]; if (u > y) { y = u; tx = q[i]; tz = q[i + 1]; } if (h < al) al = h; });
      const x = (c % 64 + .5) * 64 - DB / 2 + ox, z = (Math.floor(c / 64) + .5) * 64 - DB / 2; L.push({ c, x, z, y: (y + al) / 2, r: Math.hypot(46, (y - al) / 2 + 4), A, B: Bb, K, boy: null, tx, ty: y, tz, gor: true, u: 0 }); n += T.length; if (c % 24 === 23) yield n;
    } yield n;
  }
  /** Yeni bölgenin ormanı için ekran kartında yer açar */
  yerAc(n) { if (n <= this.en) return; this.en = n; const g = this.g; for (const [k, ad] of [['a', 'iA'], ['b', 'iB']]) { this[k] = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this[k].setUsage(THREE.DynamicDrawUsage); g.setAttribute(ad, this[k]); } g.instanceCount = 0; this.kirli = true; }
  /** Etkin bölgeyi değiştirir */
  gec(L, f) { this.L = L; this.ox = f ? 8192 : 0; this.fx = null; this.kirli = true; this.bak[0] = 1e9; this.sira = 0; }
  /** Yakın liste tazelendi. r: modelle çizilenlerin sınırı, ufuk: en uzak ağaç */
  odak(fx, fz, r, ufuk) { if (this.fx !== null && Math.hypot(fx - this.fx, fz - this.fz) > 40) this.bak[0] = 1e9; this.fx = fx; this.fz = fz; this.r = r; this.ufuk = ufuk; this.kirli = true; }
  yakinMi(c) { c &= 4095; const x = (c % 64 + .5) * 64 - DB / 2 + this.ox - this.fx, z = (Math.floor(c / 64) + .5) * 64 - DB / 2 - this.fz; return x * x + z * z < this.r * this.r; }
  /** Kesilen ya da yapı altında kalan ağaçlar uzaktan da görünmez */
  gizle(f) { for (const g of this.L) { let v = false; for (let j = 0; j < g.K.length; j++) { const b = f(g.K[j]); if (b !== 1 && !g.boy) g.boy = g.A.slice(); if (g.boy) { const y = g.boy[j * 4 + 3] * b; if (g.A[j * 4 + 3] !== y) { g.A[j * 4 + 3] = y; v = true; } } } if (v) this.kirli = true; } }
  /** Gözün en yüksek ağacı ile kamera arasına tepe giriyor mu */
  acikMi(g, X, Y, Z) {
    const H = this.W.H, e = .5 / YC.R, dx = g.tx - X, dz = g.tz - Z, L = Math.hypot(dx, dz); if (L < 150) return true; const ty = g.ty + 1.5 - ((g.tx - this.fx) ** 2 + (g.tz - this.fz) ** 2) * e, n = Math.min(46, Math.ceil(L / 20)); let on = 0;
    for (let i = 2; i < n - 1; i++) { const s = i / n, x = X + dx * s, z = Z + dz * s, a = Math.round((x - this.ox + DB / 2) / 4), b = Math.round((z + DB / 2) / 4); if (a < 0 || b < 0 || a >= V || b >= V) continue; if (H[b * V + a + (this.ox ? V * V : 0)] - ((x - this.fx) ** 2 + (z - this.fz) ** 2) * e > Y + (ty - Y) * s + .6 && ++on > 0) return false; } return true;
  }
  /** Bakış değişince: görünen gözlerin dizilerini uç uca ekler */
  ayikla(yeni, X, Y, Z, hep) {
    if (this.fx === null || !yeni && !this.kirli && !this.sira || hep && !this.kirli) return;
    const L = this.L, b = this.bak; if (hep) { this.sira = 0; b[0] = 1e9; } else if (Math.hypot(X - b[0], (Y - b[1]) * 2, Z - b[2]) > 7) { b[0] = X; b[1] = Y; b[2] = Z; this.sira = L.length; } if (this.sira) { const p = this.kirli ? this.sira : Math.min(this.sira, 160), X_ = b[0], Y_ = b[1], Z_ = b[2]; for (let i = 0; i < p; i++) { const g = L[--this.sira], x = g.x - this.fx, z = g.z - this.fz; g.gor = x * x + z * z < this.ufuk * this.ufuk && this.acikMi(g, X_, Y_, Z_); } }
    this.kirli = false; let n = 0; const A = this.a.array, B = this.b.array; for (const g of L) { const x = g.x - this.fx, z = g.z - this.fz, u = x * x + z * z; if (!hep && !g.gor || u < this.r * this.r || u > this.ufuk * this.ufuk || !kadrajda(g.x, g.y, g.z, g.r)) continue; A.set(g.A, n * 4); B.set(g.B, n * 4); n += g.K.length; }
    this.g.instanceCount = n; this.m.visible = n > 0; if (n) for (const q of [this.a, this.b]) { q.clearUpdateRanges(); q.addUpdateRange(0, n * 4); q.needsUpdate = true; }
  }
}
