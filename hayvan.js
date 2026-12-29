// Hayvanlar: uzaklık alanından yontulmuş kendi modellerimiz, sürü tek çizimde gelir.
// Nerede oldukları saatten hesaplanır, herkes aynı koyunu aynı yerde görür. Ürkünce kaçar, sevilince peşinden gelirler.
import { THREE, U, mal, golgeMal, SON, P4, N4, ikili, indirJ } from './temel.js?v=f6205b47';
const KURK_K = matchMedia('(pointer:coarse)').matches ? 8 : 12, KURK_U = 14, KURK_EN = 6; // tüyün kat sayısı, görüldüğü uzaklık (metre), bir türden en çok kaç hayvanda
const kis = (x, a, b) => x < a ? a : x > b ? b : x, kar = (a, b, t) => a + (b - a) * t, yum = (a, b, x) => { x = kis((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, fark = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const hash = (a, b, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
let J = null, BIN = null;
export async function hayvanYukle() { const [j, b] = await Promise.all([indirJ('./hayvan.json'), ikili('./hayvan.wasm')]); J = j; BIN = b; }

// oz: otlarken boynun inişi, oturunca bedenin inişi, kırkma payı, adım açısı | tip: 1 oturur, 0 yatar | ton: ikinci tüy rengi
export const HAYVAN = {
  koyun: { ad: 'Koyun', oz: [.27, .36, .048, .42], tip: 0, ton: '#3a302c', tonE: .9, tuy: [2.6, .9], hiz: .55, adim: .62, per: [24, 16], kac: [2.6, 3.6] },
  keci: { ad: 'Keçi', oz: [.30, .40, 0, .46], tip: 0, ton: '#a49a8a', tonE: .55, tuy: [1.5, .8], hiz: .75, adim: .66, per: [17, 14], kac: [2.2, 4.2] },
  tavuk: { ad: 'Tavuk', oz: [.17, 0, 0, .62], tip: 0, ton: '#f2ead8', tonE: .5, tuy: [4, .7], hiz: .62, adim: .22, per: [5, 6], kac: [2.4, 3.4] },
  kopek: { ad: 'Karabaş', oz: [.10, 0, 0, .55], tip: 1, ton: '#c8a878', tonE: 2, tuy: [1.7, .7], hiz: 1.4, adim: .82, per: [20, 10], kac: null },
  kedi: { ad: 'Tekir', oz: [.05, 0, 0, .6], tip: 1, ton: '#8a7a68', tonE: 2, tuy: [6, .3], hiz: .7, adim: .30, per: [20, 10], kac: null },
  esek: { ad: 'Boz eşek', oz: [.42, .5, 0, .4], tip: 0, ton: '#8a7a68', tonE: 2, tuy: [1.2, .5], hiz: .8, adim: .95, per: [30, 20], kac: null },
  ceylan: { ad: 'Ceylan', oz: [.30, .30, 0, .56], tip: 0, ton: '#c89a66', tonE: 2, tuy: [1.8, .45], hiz: .9, adim: .72, per: [20, 14], kac: null },
  geyik: { ad: 'Geyik', model: 'ceylan', oz: [.40, .38, 0, .54], tip: 0, ton: '#6e4a2e', tonE: 2, tuy: [1.6, .6], boya: [.60, .55, .55], hiz: .95, adim: .92, per: [22, 14], kac: null },
  ykeci: { ad: 'Yaban keçisi', oz: [.34, .42, 0, .48], tip: 0, ton: '#8a6a4c', tonE: .75, tuy: [1.5, .8], hiz: .8, adim: .74, per: [20, 14], kac: null },
  kurt: { ad: 'Kurt', oz: [.26, 0, 0, .58], tip: 1, ton: '#6e6a66', tonE: 2, tuy: [1.9, .9], hiz: 2, adim: .95, per: [20, 10], kac: null },
};
const HV = P4 + N4 + `
attribute vec4 renk,iA,iB,iC; uniform vec3 uBas,uOn,uArk,uKuy,uTon; uniform vec4 uOz; uniform vec2 uTip; uniform float uKuz; varying vec3 vP,vN,vO,vC; varying float vZ,vG,vH;
#ifdef KURK
uniform float uKtn;
#endif
vec3 dx(vec3 v,float a){ float c=cos(a),s=sin(a); return vec3(v.x,c*v.y-s*v.z,s*v.y+c*v.z); } vec3 dy(vec3 v,float a){ float c=cos(a),s=sin(a); return vec3(c*v.x+s*v.z,v.y,c*v.z-s*v.x); }
void main(){ // iB: yön, adım, yürüyüş gücü, otlama | iC: oturma, kırkma, kuyruk+tohum, başın yana dönüşü
  vec3 l=position.xyz*2.0479375, n=normal.xyz; float a=max(0.,normal.w), ot=iB.w, gc=iB.z, otu=iC.x, sd=fract(iC.z), kuy=floor(iC.z)/9.; int gv=int(position.w*32767.+.5), g=gv&7; float ty=float(gv>>3)*.001; vO=l; vZ=floor(renk.a*255.+.5); if(vZ==1.) l-=n*uOz.z*iC.y; float olc=iA.w;
#ifdef GOLGE
  vH=0.;
#else
  float uf=smoothstep(uKuz,uKuz*.64,length(uKam-bend(iA.xyz))); if(vZ==1.) ty*=1.-.74*iC.y;
#ifdef KURK
  float kt=floor(olc*.1+.0001); olc-=kt*10.; vH=kt*uKtn; ty*=uf; if(ty<.0008||vZ>2.5){ gl_Position=vec4(0.,0.,9.,1.); return; } l+=n*ty*vH+vec3(0.,-.40,-.52)*ty*vH*vH*(vZ==1.?.15:1.); /* tüy kat kat yükselir, ucu geriye ve aşağı yatar */
#else
  vH=uf*min(ty*90.,1.);
#endif
#endif
 
  if(g==1){ vec3 q=l-uBas; float t=ot*1.2*a+otu*uTip.x*.52*a; q=dy(dx(q,t),iC.w*a); n=dy(dx(n,t),iC.w*a); l=uBas+q; l.y-=ot*uOz.x*a; }
  else if(g==6){ vec3 q=l-uKuy; float w=sin(uT*(2.+kuy*11.)+sd*9.)*(.10+kuy*.75)*a; q=dy(q,w); n=dy(n,w); l=uKuy+q; }
  else if(g>1){ bool on=g<4; vec3 k=on?uOn:uArk; float f=iB.y+(g==2?0.:g==3?3.14159:g==4?3.75:.61), t=uOz.w*gc*sin(f)*a; if(uTip.x>.5) t+=on?.62*otu*a:-1.15*otu*a; vec2 q=l.yz-k.yz; if(uTip.x<.5) q.x*=1.-.72*otu*a; vec3 e=dx(vec3(0.,q),t); n=dx(n,t); l.yz=k.yz+e.yz; l.y+=max(0.,-cos(f))*gc*a*a*uOn.y*.16; }
  if(uTip.x>.5&&otu>0.&&g!=4&&g!=5){ vec3 q=l-uArk; q=dx(q,-.62*otu); n=dx(n,-.62*otu); l=uArk+q; }
  l.y+=abs(sin(iB.y))*gc*uOn.y*.035-otu*uOz.y; l.y+=sin(uT*1.7+sd*20.)*.004*step(1.,float(1-int(min(gc*9.,1.))));
  float cs=cos(iB.x),sn=sin(iB.x),e=smoothstep(.62,.90,kesif(iA.xz)); l.xz=vec2(cs*l.x+sn*l.z,cs*l.z-sn*l.x); n.xz=vec2(cs*n.x+sn*n.z,cs*n.z-sn*n.x); vec3 r=renk.rgb; float lm=dot(r,vec3(.35,.45,.2)); if(vZ<2.5&&sd>uTip.y&&lm>.12) r=uTon*lm*1.9; vC=min(vec3(1.),r*(vZ>2.5?1.:.88+.22*fract(sd*7.31)));
  vN=n; vG=gunesG(iA.xz); vP=bend(iA.xyz+l*olc*e); ${SON} }`;
const HF = `
varying vec3 vP,vN,vO,vC; varying float vZ,vG,vH; uniform vec2 uTuy; uniform vec3 uBas;
#ifdef KURK
uniform float uHu;
#endif
void main(){
#ifdef GOLGE
  gl_FragColor=golgeYaz(0.);
#elif defined(KURK)
  /* tek tek tel: bedenin yüzünde küçük göz, her gözde bir tel; tel yukarı çıktıkça incelir, kimi kısa kalır */
  vec3 q=vO*uHu; if(vZ>.5) q+=vec3(sin(vO.y*88.+vO.z*64.),cos(vO.x*78.+vO.z*58.),sin(vO.x*70.+vO.y*92.))*vH*.8; vec3 i=floor(q), f=fract(q)-.5; float r1=fract(sin(dot(i,vec3(12.9898,78.233,37.719)))*437.585), r2=fract(r1*57.31), r3=fract(r1*191.7), bo=.40+.60*r1, k=1.-vH/bo; if(k<=0.||length(f-vec3(r2-.5,r3-.5,r2*r3-.25)*.5)>.66*sqrt(k)) discard;
  vec3 v=normalize(uKam-vP), n=normalize(vN+(vec3(r3,r1,r2)-.5)*.75), c=lin(vC)*(.64+.48*vH)*(.90+.20*r2); float nl=dot(n,uL), g=golge(vP,max(nl,.2))*vG, kv=1.-max(dot(normalize(vN),v),0.), ao=.50+.55*vH; vec3 r=c*(uGunR*smoothstep(-.35,1.,nl)*g+mix(uYerR,uGokR,n.y*.5+.5)*ao+atesI(vP,n)); r+=c*(uGokR*.45+uGunR*.34*g)*kv*kv*(.25+.75*vH); r*=1.-.24*uIslak.x*smoothstep(-.4,.5,n.y);
  gl_FragColor=vec4(ton(pus(r,vP)),1.);
#else
  vec3 n=normalize(vN), v=normalize(uKam-vP), h=normalize(uL+v), c=lin(vC)*(1.-.34*vH); float ao=1., sp=.02, gl=10., yn=step(.5,vZ)*step(vZ,1.5);
  if(vZ>2.5){ c=vec3(.004); sp=2.2; gl=120.; } else { float an=atan(vO.x,vO.y-uBas.y*.86); vec2 q=vec2(vO.z,an*.34)*uTuy.x; vec2 e=yn>.5?q*1.5:q*vec2(1.2,4.2); vec3 t=texture(uRenk,vec3(e,21.)).rgb; float k=yn>.5?t.g*.55+t.b*.45:t.b; float ka=t.r*.6+t.g*.4; c*=yn>.5?.62+.70*k:(.52+.92*k)*(.80+.42*ka); ao=.58+.56*k;
#ifndef DUSUK
    vec3 y=texture(uYuzey,vec3(q*(yn>.5?1.7:2.4),17.)).rgb; vec3 T1=normalize(cross(vec3(0.,1.,.02),n)+vec3(1e-4)),B1=cross(n,T1); vec2 d=(y.xy*2.-1.)*uTuy.y; n=normalize(n+T1*d.x+B1*d.y);
#endif
  }
  float nl=dot(n,uL), g=golge(vP,max(nl,.2))*vG, kv=1.-max(dot(n,v),0.); float df=mix(max(nl,0.),smoothstep(-.35,1.,nl),.35+.5*yn); vec3 gk=mix(uYerR,uGokR,n.y*.5+.5); gk=mix(gk,vec3(dot(gk,vec3(.36,.40,.24))),.18+.42*yn); vec3 r=c*(uGunR*df*g+gk*ao+atesI(vP,n)); r+=c*(uGokR*.5+uGunR*.16*g)*kv*kv*kv*(.6+yn); r+=uGunR*sp*pow(max(dot(n,h),0.),gl)*g*.5;
  r*=1.-.24*uIslak.x*smoothstep(-.4,.5,n.y); gl_FragColor=vec4(ton(pus(r,vP)),1.);
#endif
}`;
const v3 = a => new THREE.Vector3(...a), rn = h => { const c = parseInt(h.slice(1), 16); return new THREE.Vector3((c >> 16) / 255, (c >> 8 & 255) / 255, (c & 255) / 255); };
export class Suru { // bir türün bütün hayvanları tek çizimde
  constructor(sahne, golgeS, ad, en) {
    const T = HAYVAN[ad], j = J[T.model || ad], g = this.g = new THREE.InstancedBufferGeometry(), kose = (g, [o, n], ix) => { const at = (a, D, of) => { const b = D.BYTES_PER_ELEMENT; g.setAttribute(a, new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new D(BIN, o, n * 16 / b), 16 / b), 4, of / b, true)); }; at('pos4', Int16Array, 0); at('nor4', Int8Array, 8); at('renk', Uint8Array, 12); if (T.boya) { const u = new Uint8Array(BIN, o, n * 16), r = new Uint8Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) r[i * 4 + k] = u[i * 16 + 12 + k] * (T.boya[k] ?? 1); g.setAttribute('renk', new THREE.BufferAttribute(r, 4, true)); } g.setIndex(new THREE.BufferAttribute(new Uint16Array(BIN, ix[0], ix[1]), 1)); }; kose(g, j.v, j.i); this.en = en; this.n = 0; this.D = ['iA', 'iB', 'iC'].map(a => { const d = new Float32Array(en * 4), q = new THREE.InstancedBufferAttribute(d, 4); q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(a, q); return [d, q]; }); g.instanceCount = 0;
    const oz = [...T.oz]; if (T.tip) oz[1] = Math.sin(.62) * (j.on[2] - j.ark[2]) + (j.on[1] - j.ark[1]) * (Math.cos(.62) - 1); this.ku = Math.min(KURK_U, 3 + 11 * j.boy); const ek = { uKuz: { value: this.ku }, uBas: { value: v3(j.bas) }, uOn: { value: v3(j.on) }, uArk: { value: v3(j.ark) }, uKuy: { value: v3(j.kuy) }, uTon: { value: rn(T.ton) }, uOz: { value: new THREE.Vector4(...oz) }, uTip: { value: new THREE.Vector2(T.tip, T.tonE) }, uTuy: { value: new THREE.Vector2(...T.tuy) } };
    this.a = new THREE.Mesh(g, mal(HV, HF, ek)); this.b = new THREE.Mesh(g, golgeMal(HV, HF, ek)); this.a.frustumCulled = this.b.frustumCulled = false; sahne.add(this.a); golgeS.add(this.b);
    { const G = new THREE.InstancedBufferGeometry(), N = KURK_EN * KURK_K; this.kk = j.boy < .6 ? KURK_K >> 1 : KURK_K; this.ke = j.boy < .6 ? 4 : KURK_EN; kose(G, j.kv, j.ki); this.KD = ['iA', 'iB', 'iC'].map(a => { const d = new Float32Array(N * 4), q = new THREE.InstancedBufferAttribute(d, 4); q.setUsage(THREE.DynamicDrawUsage); G.setAttribute(a, q); return [d, q]; }); G.instanceCount = 0; this.kn = 0; this.k = new THREE.Mesh(G, mal(HV, HF, { ...ek, uKtn: { value: 1 / this.kk }, uHu: { value: j.hu || 80 } }, { defines: { KURK: 1, TEKG: 1 } })); this.k.frustumCulled = false; this.k.visible = false; sahne.add(this.k); }
  }
  bas() { this.n = this.kn = 0; }
  koy(h, s) { if (this.n >= this.en) return; const i = this.n++ * 4, [A, B, C] = this.D.map(q => q[0]); A[i] = h.x; A[i + 1] = h.y; A[i + 2] = h.z; A[i + 3] = s; B[i] = h.ac; B[i + 1] = h.faz; B[i + 2] = h.gc; B[i + 3] = h.ot; C[i] = h.otu; C[i + 1] = h.kirk; C[i + 2] = Math.floor(kis(h.kuy, 0, 1) * 9) + h.td * .98; C[i + 3] = h.bak;
    const K = U.uKam.value, F = U.uF.value; if (this.kn < this.ke && Math.hypot(h.x - F.x - K.x, h.z - F.y - K.z) < this.ku) { const D = this.KD.map(q => q[0]); for (let t = 0; t < this.kk; t++) { const o = (this.kn * this.kk + t) * 4; for (let e = 0; e < 4; e++) { D[0][o + e] = A[i + e]; D[1][o + e] = B[i + e]; D[2][o + e] = C[i + e]; } D[0][o + 3] = s + 10 * (t + 1); } this.kn++; } }
  bit(golge) { this.g.instanceCount = this.n; for (const [, q] of this.D) q.needsUpdate = true; this.a.visible = this.n > 0; this.b.visible = golge && this.n > 0; this.k.geometry.instanceCount = this.kn * this.kk; if (this.kn) for (const [, q] of this.KD) q.needsUpdate = true; this.k.visible = this.kn > 0; }
}

/** Köyün çevresinde hayvanlara uygun boş daireler arar. Dünya hep aynı olduğundan herkeste aynı yerler çıkar. */
export function yerBul(W, YUR, dugum, yuk, EV = []) {
  const [X, Z] = W.koy, secili = EV.map(([a, b]) => [X + a, Z + b, 4.6]), ara = (x0, z0, r0, r1, R, puan, ad) => { let en = null, ep = 1e9; for (let q = r0; q <= r1; q += Math.max(1, R / 4)) for (let a = 0; a < 6.283; a += Math.max(.06, Math.min(.4, 2 / q))) { const x = x0 + Math.sin(a) * q, z = z0 + Math.cos(a) * q; if (secili.some(s => Math.hypot(s[0] - x, s[1] - z) < s[2] + R + 2)) continue; let ok = true, mn = 1e9, mx = -1e9, ag = 0; const ad_ = Math.max(1, R / 6); for (let j = -R; j <= R && ok; j += ad_) for (let i = -R; i <= R; i += ad_) if (i * i + j * j <= R * R) { const k = dugum(x + i, z + j), h = yuk(x + i, z + j); if (YUR[k] !== 1 || h < 1.6) { ok = false; break; } mn = Math.min(mn, h); mx = Math.max(mx, h); if (W.T[k] === 2) ag++; } if (!ok) continue; const p = (mx - mn) * .5 + ag * .12 + puan(x, z); if (p < ep) { ep = p; en = [x, z, R]; } } if (en) secili.push(en); return en; };
  const u = (x, z) => Math.hypot(x - X, z - Z), kay = (x, z, r) => W.KAY.some(q => Math.hypot(q[1] - x, q[2] - z) < r) ? 6 : 0; let mera = null; for (const R of [16, 13, 10]) if (mera ??= ara(X, Z, 48 + R, 120, R, (x, z) => u(x, z) * .05 + kay(x, z, R))) break;
  const keci = ara(X, Z, 60, 150, 8, (x, z) => u(x, z) * .04 - yuk(x, z) * .14 + kay(x, z, 8)), tavuk = [0, 1, 2].map(i => ara(X, Z, 11, 40, 3.4, (x, z) => Math.abs(u(x, z) - 20) * .05)).filter(Boolean), esek = ara(X - 15.2, Z + 1.2, 2.5, 9, 1.4, (x, z) => 0), kedi = ara(X + 7.4, Z + 4.4, 1.2, 7, 1.1, () => 0), o = { mera, keci, tavuk, esek, kedi };
  if (mera) { const a = Math.atan2(X - mera[0], Z - mera[1]); for (let i = 0; i < 12 && !o.coban; i++) { const b = a + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * .3, x = mera[0] + Math.sin(b) * (mera[2] + 1.5), z = mera[1] + Math.cos(b) * (mera[2] + 1.5); if (YUR[dugum(x, z)] === 1) o.coban = [x, z, Math.atan2(mera[0] - x, mera[1] - z)]; } for (let i = 0; i < 24 && !o.agil; i++) { const b = a + 2 + i * .26, x = mera[0] + Math.sin(b) * (mera[2] + 5.5), z = mera[1] + Math.cos(b) * (mera[2] + 5.5); if ([[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]].every(([p, q]) => YUR[dugum(x + p, z + q)] === 1 && Math.abs(yuk(x + p, z + q) - yuk(x, z)) < 1.3)) o.agil = [x, z, Math.atan2(mera[0] - x, mera[1] - z)]; } } return o;
}

export class Hayvanlar {
  constructor(sahne, golgeS, o) { // o: { yer, yuk, gec(x, z), gor(x, z) }
    this.o = o; this.L = []; this.S = {}; for (const [ad, en] of [['koyun', 12], ['keci', 26], ['tavuk', 40], ['kopek', 1], ['kedi', 1], ['esek', 1]]) this.S[ad] = new Suru(sahne, golgeS, ad, en); const y = o.yer, ekle = (tur, n, yer, no) => { for (let i = 0; i < n; i++) this.yeni(tur, yer, no * 20 + i); };
    if (y.mera) ekle('koyun', 10, y.mera, 0); if (y.keci) ekle('keci', 5, y.keci, 1); y.tavuk.forEach((q, i) => ekle('tavuk', 4, q, 2 + i)); if (y.esek) ekle('esek', 1, y.esek, 6); if (y.kedi) ekle('kedi', 1, y.kedi, 7); if (y.coban) ekle('kopek', 1, [y.coban[0], y.coban[1], 1], 8); this.kumes = new Map(); this.agilK = new Map();
  }
  yeni(tur, yer, i, ek) { const T = HAYVAN[tur], h = { tur, i, id: `${tur}${i}`, ad: T.ad, yer, td: hash(i, 3, 5), boy: tur === 'tavuk' ? .92 + .2 * hash(i, 1) : .9 + .2 * hash(i, 1), x: yer[0], z: yer[1], y: 0, ac: hash(i, 7) * 6, faz: hash(i, 2) * 6, gc: 0, ot: 0, otu: 0, kirk: 0, kuy: .1, bak: 0, urk: 0, pes: 0, sesZ: 5 + hash(i, 9) * 20, ...ek }; this.L.push(h); return h; }
  /** Oyuncuların kümeslerine üçer tavuk */
  kumesler(L) { const var_ = new Set(); for (const q of L) { const k = `${q.x}:${q.z}`; var_.add(k); if (this.kumes.has(k) || this.kumes.size > 6) continue; const a = q.d || 0, n = 300 + Math.floor(Math.abs(q.x * 7 + q.z * 13)) % 5000; this.kumes.set(k, [0, 1, 2].map(i => this.yeni('tavuk', [q.x + Math.sin(a) * 3, q.z + Math.cos(a) * 3, 2], n + i))); } for (const [k, H] of this.kumes) if (!var_.has(k)) { this.L = this.L.filter(h => !H.includes(h)); this.kumes.delete(k); } }
  /** Oyuncuların ağıllarındaki keçiler. L: [{ x, z, n }] */
  agiller(L) { const v = new Set(); for (const q of L) for (let i = 0; i < q.n; i++) { const k = `${q.x}:${q.z}:${i}`; v.add(k); if (!this.agilK.has(k)) this.agilK.set(k, this.yeni('keci', [q.x, q.z, 2.3], 100 + Math.floor(Math.abs(q.x * 7 + q.z * 13)) % 800 + i)); } for (const [k, w] of this.agilK) if (!v.has(k)) { this.L = this.L.filter(q => q !== w); this.agilK.delete(k); } }
  durak(h, k) { const [x, z, R] = h.yer, i = h.i, s = h.tur === 'koyun' ? .52 : h.tur === 'esek' ? .5 : .95, a = hash(i, k, 1) * 6.283, q = R * s * Math.sqrt(hash(i, k, 2)), m = h.tur === 'koyun' ? Math.floor(k / 2) : 0; return [x + Math.cos(a) * q + (m ? Math.sin(m * 1.7) * R * .42 : 0), z + Math.sin(a) * q + (m ? Math.cos(m * 2.3) * R * .42 : 0)]; }
  /** Saate göre nerede olmalı: [x, z, yön, yürüyor mu, otluyor mu, oturuyor mu] */
  hedef(h, sn, gece) {
    const T = HAYVAN[h.tur], y = this.o.yer; if (h.tur === 'kopek') { const u = sn % 64, c = y.coban, m = y.mera; if (u < 38 || gece > .5) return [c[0] + Math.cos(c[2]) * 1.5, c[1] - Math.sin(c[2]) * 1.5, c[2] + .3, 0, 0, yum(1, 2.2, u) || 1]; const a = c[2] + Math.PI + (u - 38) / 26 * 6.283, R = m[2] * .94; return [m[0] + Math.sin(a) * R, m[1] + Math.cos(a) * R, a + 1.57, 1, 0, 0]; }
    if (h.tur === 'kedi') return [h.yer[0], h.yer[1], 2.2 + Math.sin(sn * .01) * .5, 0, 0, 1];
    const P = T.per[0] + T.per[1] * hash(h.i, 4), s = sn + h.i * 17.3, k = Math.floor(s / P), u = s - k * P, A = this.durak(h, k - 1), B = this.durak(h, k), ex = B[0] - A[0], ez = B[1] - A[1], d = Math.hypot(ex, ez), v = Math.max(T.hiz, d / (P * .7)), t = d / v, f = Math.min(1, u / t), ot = f < 1 ? 0 : yum(t + .3, t + 1.6, u) * yum(P, P - 1, u) * (h.tur === 'tavuk' ? (Math.sin(s * 5.2) > .1 ? 1 : .15) : hash(h.i, k, 8) < .78 ? 1 : 0), yat = gece > .4 && h.tur !== 'tavuk' && hash(h.i, k, 6) < .8 ? yum(t + .5, t + 2.4, u) * yum(P, P - 2, u) : 0; return [A[0] + ex * f, A[1] + ez * f, Math.atan2(ex, ez), f < 1 ? 1 : 0, ot * (1 - yat), yat];
  }
  /** c: { ben, fx, fz, z, gece, golge, kirk: { id: zaman }, dt } */
  adim(t, dt, c) {
    const sn = Date.now() / 1000, B = c.ben, sesler = []; for (const k in this.S) this.S[k].bas(); if (c.z > 300) { for (const k in this.S) this.S[k].bit(false); return sesler; } const uz = c.z * 1.7 + 130;
    for (const h of this.L) {
      const T = HAYVAN[h.tur], d0 = Math.hypot(h.yer[0] - c.fx, h.yer[1] - c.fz); if (d0 > uz + 60 && !h.pes) { h.gorun = false; h.taze = false; continue; }
      let [hx, hz, ha, hy, hot, hotu] = this.hedef(h, sn, c.gece), sur = 0; const ub = Math.hypot(B.x - h.x, B.z - h.z);
      if (!h.taze) { h.taze = true; if (Math.hypot(hx - h.x, hz - h.z) > 3) { h.x = hx; h.z = hz; h.ac = ha; } }
      if (h.pes > 0) { h.pes -= dt; const a = B.ac + 2.6; hx = B.x + Math.sin(a) * 1.7; hz = B.z + Math.cos(a) * 1.7; hy = 0; hot = 0; hotu = B.hiz < .3 && Math.hypot(hx - h.x, hz - h.z) < .6 ? 1 : 0; ha = Math.atan2(B.x - h.x, B.z - h.z); if (B.binek) h.pes = 0; }
      else if (h.tut > t || ub < 2.7 && B.hiz < 4.4 && h.tur !== 'tavuk' && !(h.urk > 0)) { hx = h.x; hz = h.z; hy = 0; hot *= .5; ha = h.ac; } // elinin altında durur
      else if (h.tur === 'kopek' && ub < 13 && B.hiz < 6 && c.gece < .5 && !B.binek && (h.kok ?? 9) > 0) { h.kok = (h.kok ?? 9) - dt; const a = Math.atan2(h.x - B.x, h.z - B.z); hx = B.x + Math.sin(a) * 1.5; hz = B.z + Math.cos(a) * 1.5; hy = 0; ha = a + Math.PI; hotu = Math.hypot(hx - h.x, hz - h.z) < .4 ? 1 : 0; } // yabancıyı gelip koklar
      else if (h.tur === 'kopek' && ub > 40) h.kok = 9;
      if (T.kac && ub < T.kac[0] && B.hiz > (h.tur === 'tavuk' ? 1.5 : 4.5) && !(h.pes > 0) && !(h.tut > t)) { if (h.urk <= 0) { h.urkA = Math.atan2(h.x - B.x, h.z - B.z) + (hash(h.i, Math.floor(sn)) - .5) * 1.4; sesler.push([h.tur, ub, 1]); } h.urk = h.tur === 'tavuk' ? .7 : 1.1; }
      let ex = hx - h.x, ez = hz - h.z, d = Math.hypot(ex, ez), v = 0, yon = ha; if (h.urk > 0) { h.urk -= dt; v = T.kac[1]; yon = h.urkA; sur = 1; hot = hotu = 0; } else if (d > (hy ? .8 : .12)) { v = h.pes > 0 ? kis(d * 2.2, .8, 8.6) : hy ? kis(d * 1.1, T.hiz, T.hiz * 4 + 1) : kis(d * 1.4, .35, 2.6); yon = Math.atan2(ex, ez); sur = 1; hot = 0; hotu = 0; }
      if (sur) { const g = v * dt, nx = h.x + Math.sin(yon) * g, nz = h.z + Math.cos(yon) * g; if (this.o.gec(nx + Math.sin(yon) * .4, nz + Math.cos(yon) * .4) || h.pes > 0) { h.x = nx; h.z = nz; } else if (h.urk > 0) h.urkA += 1.9; else if (d > 14) { h.x = hx; h.z = hz; } } else if (hy) { const e = Math.hypot(hx - h.x, hz - h.z); v = e / Math.max(dt, .005); h.x = hx; h.z = hz; } else { h.x = kar(h.x, hx, Math.min(1, dt * 3)); h.z = kar(h.z, hz, Math.min(1, dt * 3)); }
      const u = Math.min(1, dt * 6); h.ac += fark(yon, h.ac) * Math.min(1, dt * (h.urk > 0 ? 12 : 4.5)); h.gc = kar(h.gc, v > .15 ? kis(.45 + v * .35, .5, 1.25) : 0, u); h.faz += v * dt / (T.adim * h.boy) * 6.283; h.ot = kar(h.ot, hot, Math.min(1, dt * (h.tur === 'tavuk' ? 16 : 3.2))); h.otu = kar(h.otu, hotu, Math.min(1, dt * 2.6)); h.kuy = kar(h.kuy, h.pes > 0 || h.sev > t ? 1 : .12, u);
      const bk = ub < 5 && h.ot < .3 ? kis(fark(Math.atan2(B.x - h.x, B.z - h.z), h.ac), -1, 1) : Math.sin(t * .37 + h.i * 2.1) * .35 * (1 - h.ot); h.bak = kar(h.bak, bk, Math.min(1, dt * 3)); h.y = Math.max(0, this.o.yuk(h.x, h.z)); const kz = c.kirk[h.id]; h.kirk = h.tur === 'koyun' && kz ? kis(1 - (Date.now() - kz) / 432e5, 0, 1) ** .6 : 0;
      const df = Math.hypot(h.x - c.fx, h.z - c.fz); h.gorun = df < uz && this.o.gor(h.x, h.z) > .4 && !(h.tur === 'tavuk' && c.z > 90) && !(h.tur === 'kedi' && c.z > 70); if (h.gorun && c.gorus(h.x, h.z)) this.S[h.tur].koy(h, h.boy); if (ub < 24 && (h.sesZ -= dt) < 0) { h.sesZ = (h.tur === 'tavuk' ? 7 : 16) + Math.random() * 26; if (c.gece < .4 || h.tur === 'kopek') sesler.push([h.tur, ub, 0]); }
    }
    for (const k in this.S) this.S[k].bit(c.golge); return sesler;
  }
}
