// Uyanış Adası: ortak ışık, gölge, gezegen eğriliği ve doku takımı.
import * as THREE from './three.module.min.js?v=c8692da0';
THREE.ColorManagement.enabled = false;
export { THREE };
/** Ekranın eni ve boyu. Tarayıcıya her karede sorulmaz: her soru sayfa düzenini yeniden hesaplatır */
export const EK = { w: innerWidth, h: innerHeight, bak() { const w = innerWidth, h = innerHeight, d = w !== EK.w || h !== EK.h; EK.w = w; EK.h = h; return d; } }; addEventListener('resize', EK.bak);
export const DB = 4096, YARICAP = 2600, V = 1025; // dünya kenarı, gezegen yarıçapı (metre), yükseklik ızgarası
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// Doku katmanları (renk.webp ve yuzey.webp içindeki sıra)
export const KAT = ['cimen', 'cayir', 'yaprak', 'kum', 'ucurum', 'taslik', 'kurak', 'kar', 'siva', 'kiremit', 'tahta', 'tasduvar', 'mesekabuk', 'camkabuk', 'saz', 'dokuma', 'kilim', 'kece', 'demir', 'hasir', 'su', 'gurultu'].reduce((o, a, i) => (o[a] = i, o), {});

// Bütün malzemelerin paylaştığı değerler
export const U = {
  uF: { value: new THREE.Vector2() }, uR: { value: YARICAP }, uT: { value: 0 }, uN: { value: 0 }, uZ: { value: 20 }, uPx: { value: .001 }, uAb: { value: 1 }, uKam: { value: v3(0, 10, 10) },
  uL: { value: v3(.5, .6, .5).normalize() }, uGunR: { value: v3(3, 2.8, 2.5) }, uGokR: { value: v3(.4, .5, .7) }, uYerR: { value: v3(.25, .22, .18) }, uUfuk: { value: v3(.6, .7, .8) }, uUst: { value: v3(.2, .4, .8) }, uHale: { value: v3(1, .8, .5) }, uSis: { value: v3(.8, .85, .9) },
  uPoz: { value: 1 }, uPusK: { value: .001 }, uPusA: { value: 1 }, uKure: { value: 0 }, uUzay: { value: 0 }, uHava: { value: new THREE.Vector4(.3, 0, 0, 0) }, // bulutluluk, yağmur, rüzgâr x, z
  uE: { value: null }, uYer: { value: null }, uY1: { value: null }, uY2: { value: null }, uQ1: { value: null }, uQ2: { value: null }, uRenk: { value: null }, uYuzey: { value: null }, uYaprak: { value: null }, uYuz: { value: null },
  uGolge: { value: null }, uPis: { value: null }, uGM: { value: new THREE.Matrix4() }, uGB: { value: 1024 }, uGA: { value: 1 }, uGoz: { value: new THREE.Vector4(0, 1, 0, 0) }, uBen: { value: new THREE.Vector4(0, 0, 0, 0) }, uDus: { value: new THREE.Vector4(1e6, 0, 0, 0) }, uKes: { value: new THREE.Vector4() }, uEv: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uEvK: { value: [new THREE.Vector2(), new THREE.Vector2()] }, // önü kapatan yapı: yer, yarı en ve boy | kesim yüksekliği, ne kadar açık
  uAt: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, -999, 0, 1)) }, uAtG: { value: 0 }, uKat: { value: new THREE.Vector4(0, 0, 0, 0) }, // harita katmanları
};

export const ORTAK = `
precision highp sampler2DArray; precision highp sampler2DShadow;
uniform vec2 uF; uniform float uR,uT,uN,uZ,uPx,uAb; uniform vec3 uKam,uL; uniform sampler2D uE,uYer,uY1,uY2,uQ1,uQ2; uniform vec4 uHava;
vec3 bend(vec3 p){ p.y*=p.y>0.?uAb:1.; vec2 d=p.xz-uF; float L=length(d), a=L/uR; vec2 k=L>.0001?d/L:vec2(0.); float s=sin(a), h=sin(a*.5); return vec3(k.x*s*(uR+p.y), p.y*cos(a)-2.*uR*h*h, k.y*s*(uR+p.y)); }
float kesif(vec2 p){ return texture2D(uE,p/${DB}.+.5).r; }
vec2 kup(vec2 p){ return (p/4.+512.5)/1025.; }
float gunesG(vec2 p){ vec3 h=texture2D(uY2,kup(p)).rgb*1.5, w=max(vec3(uL.x,uL.z,-uL.x),0.); w/=w.x+w.y+w.z+1e-4; float t=uL.y/max(length(uL.xz),.05); float m=dot(h,w)*uAb; return smoothstep(m-.05,m+.11,t); }
float ucurt(float y){ return min(y,1.4+y*.05)+max(y-78.,0.)*.95; } // keşfedilmemiş kara: düzleşir, yalnız zirveler bulutun üstünde kalır
`;
export const ISIK = `
uniform mediump vec3 uGunR,uGokR,uYerR,uUfuk,uUst,uHale,uSis; uniform float uPoz,uPusK,uPusA,uKure,uUzay,uGB,uGA,uAtG; uniform mat4 uGM; uniform sampler2DShadow uGolge; uniform vec4 uAt[4],uGoz,uKat,uEv[2]; uniform vec2 uEvK[2]; uniform sampler2DArray uRenk,uYuzey; uniform sampler2D uYaprak;
mediump vec3 lin(mediump vec3 c){ return c*c*(c*.305+.695); }
mediump vec3 ton(mediump vec3 c){ mediump float z=uPoz; c=min(c*z,vec3(60.)); c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); c=clamp(c,0.,1.); mediump vec3 s=sqrt(c), q=sqrt(s); return s*.948160+q*.098693-c*.046852; } // x^0.4545, üs almadan
mediump float kenar(vec3 n,vec3 v){ mediump float k=1.-clamp(dot(n,v),0.,1.); k*=k; return k*k; } // yüzeyin kenarı. Eksiye düşen sayının üssü bazı telefonlarda siyah nokta basar
vec3 yukari(vec3 p){ return normalize(p+vec3(0.,uR,0.)); }
float golge(vec3 p,float ndl){
#ifdef GOLGESIZ
  return 1.;
#else
  if(uGA<.5) return 1.; vec3 s=(uGM*vec4(p,1.)).xyz*.5+.5; vec2 k=min(s.xy,1.-s.xy); float kn=min(k.x,k.y); if(kn<=0.||s.z>1.) return 1.; s.z-=.0009+.0022*(1.-ndl); float t=1./uGB,r;
#if defined(DUSUK)||defined(TEKG)
  r=texture(uGolge,s);
#elif defined(TEL)
  float a=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*3.1416; vec2 y=vec2(cos(a),sin(a))*1.15*t; r=.5*(texture(uGolge,s+vec3(y,0.))+texture(uGolge,s-vec3(y,0.)));
#else
  float a=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*1.5708, c=cos(a)*1.35*t, q=sin(a)*1.35*t; r=.25*(texture(uGolge,s+vec3(c,q,0.))+texture(uGolge,s+vec3(-q,c,0.))+texture(uGolge,s+vec3(-c,-q,0.))+texture(uGolge,s+vec3(q,-c,0.)));
#endif
  return mix(1.,r,smoothstep(0.,.17,kn));
#endif
}
mediump vec3 atesI(vec3 p,mediump vec3 n){ mediump vec3 o=vec3(0.); if(uAtG<=.001) return o; for(int i=0;i<4;i++){ vec3 d=uAt[i].xyz-p; float l=length(d), a=max(0.,1.-l/uAt[i].w); o+=vec3(1.,.44,.13)*(a*a*(.3+.7*max(dot(n,d/max(l,.01)),0.))); } return o*uAtG*(.9+.1*sin(uT*11.)+.06*sin(uT*23.)); }
mediump vec3 isik(mediump vec3 c,mediump vec3 n,vec3 p,mediump float g,mediump float ao){ mediump vec3 Lm=uL, yu=yukari(p); mediump float d=max(dot(n,Lm),0.), y=dot(n,yu)*.5+.5; return c*(uGunR*d*g+mix(uYerR,uGokR,y)*ao+atesI(p,n)); }
mediump vec3 pus(mediump vec3 c,vec3 p){ vec3 v=p-uKam; float d=length(v); v/=d; float dp=d*uPusK, f=(1.-exp(-dp*sqrt(dp)))*uPusA, hs=max(dot(v,uL),0.), hk=hs*hs*hs; vec3 h=mix(uUfuk,uHale,hk*hk*hs*.65); c=mix(c,h,f); if(uKure>0.){ float k=1.-max(dot(yukari(p),-v),0.); c=mix(c,uUst,min(.92,k*k*k*1.15)*uKure); } return c; }
vec3 tasNrm(vec3 n,vec3 T,vec3 B,vec2 t){ return normalize(n+T*t.x+B*t.y); }
float esik(){ return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); }
bool pencere(vec3 p){ if(uGoz.w<=0.) return false; vec3 g=uGoz.xyz-uKam, q=p-uKam; float L=length(g), t=dot(q,g)/(L*L); if(t<.02||(1.-t)*L<.45) return false; float d=length(q-g*t)/t; return d<uGoz.w*.72+min(uGoz.w*.22,.28)*esik(); }
bool yakinda(vec3 p){ if(uGoz.w<=0.) return false; float d=length(p-uKam); return d<3.&&esik()>smoothstep(1.2,3.,d); } // merceğe yapışan dam ekranı kapatmaz
/** Oyuncunun önüne giren yapı bel hizasından yukarısını açar. Dönen: 0 dokunma, 1 at, 2 kesitin altında kalan duvar */
int damAc(vec3 p){ for(int i=0;i<2;i++){ if(uEvK[i].y<=0.) continue; vec2 d=abs(p.xz-uEv[i].xy); if(d.x<uEv[i].z&&d.y<uEv[i].w){ if(p.y>uEvK[i].x){ if(esik()<uEvK[i].y) return 1; } else if(uEvK[i].y>.5) return 2; } } return 0; }
// k: modelin payı. 1'e kadar noktalar açılır, 2'den sonrası bir önceki modelin bıraktığı noktalardır: iki model birbirine karışarak değişir
bool gecis(float k){ return k<.999||k>1.5 ? (k>1.5?esik()<k-2.:esik()>=k) : false; }
`;
/** Sis köşede bir kez hesaplanır: küçük yüzeylerde (yaprak, ot, duman) nokta nokta hesaplananla göz ayırt etmez. Renk = renk * vPs.w + vPs.xyz */
export const SISV = `
#ifndef GOLGE
uniform mediump vec3 uUfuk,uUst,uHale; uniform float uPusK,uPusA,uKure; varying vec4 vPs;
void sisV(vec3 p){ vec3 v=p-uKam; float d=max(length(v),1e-3); v/=d; float dp=d*uPusK, f=(1.-exp(-dp*sqrt(dp)))*uPusA, hs=max(dot(v,uL),0.), hk=hs*hs*hs; vPs=vec4(mix(uUfuk,uHale,hk*hk*hs*.65)*f,1.-f); if(uKure>0.){ float k=1.-max(dot(normalize(p+vec3(0.,uR,0.)),-v),0.), q=min(.92,k*k*k*1.15)*uKure; vPs=vec4(vPs.xyz*(1.-q)+uUst*q,vPs.w*(1.-q)); } }
#endif
`, SISF = `
#ifndef GOLGE
varying mediump vec4 vPs;
#endif
`;
const liste = []; let ozellik = {};
/** Ortak malzeme kurucusu. Kalite değişince bütün malzemeler yeniden derlenir. */
export function mal(vs, fs, ek = {}, o = {}) {
  const m = new THREE.ShaderMaterial({ vertexShader: ORTAK + vs, fragmentShader: ORTAK + ISIK + fs, uniforms: { ...U, ...ek }, ...o }); m.userData.taban = { ...(o.defines || {}) }; m.defines = { ...m.userData.taban, ...ozellik }; liste.push(m); return m;
}
export function golgeMal(vs, fs, ek = {}, o = {}) { // gölge haritası için aynı köşe gölgelendirici
  const m = new THREE.ShaderMaterial({ vertexShader: ORTAK + 'uniform mat4 uGM;\n' + vs, fragmentShader: ORTAK + ISIK + fs, uniforms: { ...U, ...ek }, side: THREE.DoubleSide, ...o }); m.defines = { ...(o.defines || {}), GOLGE: 1 }; return m;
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
/** 5 sütunlu atlası katmanlı dokuya çevirir */
async function katmanli(yol, n, t, aniso) {
  const im = await resim(yol), k = 512, c = document.createElement('canvas'); c.width = c.height = t; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; const d = new Uint8Array(t * t * 4 * n);
  for (let i = 0; i < n; i++) { x.drawImage(im, (i % 5) * k, Math.floor(i / 5) * k, k, k, 0, 0, t, t); d.set(x.getImageData(0, 0, t, t).data, i * t * t * 4); if (i % 4 === 3) await new Promise(r => setTimeout(r)); }
  im.close?.(); const T = new THREE.DataArrayTexture(d, t, t, n); T.format = THREE.RGBAFormat; T.wrapS = T.wrapT = THREE.RepeatWrapping; T.magFilter = THREE.LinearFilter; T.minFilter = THREE.LinearMipmapLinearFilter; T.generateMipmaps = true; T.anisotropy = aniso; T.needsUpdate = true; T.onUpdate = () => { T.image.data = null; }; return T;
}
/** Ekran kartının açmadan okuduğu dokular (ASTC): 61 MB yerine 7 MB. Yüklenince her katmandan bir nokta okunup beklenen renkle karşılaştırılır, tutmazsa null döner ve webp yolu kullanılır */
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
async function tekDoku(yol, aniso) { const im = await resim(yol), T = new THREE.Texture(im); T.flipY = false; T.premultiplyAlpha = false; T.magFilter = THREE.LinearFilter; T.minFilter = THREE.LinearMipmapLinearFilter; T.generateMipmaps = true; T.anisotropy = aniso; T.needsUpdate = true; return T; }
export async function dokulariYukle(R, boy, aniso, ilerle) {
  const kat = async (ad, n) => (window.ASTC && await sikiKatman(R, `./${ad}6.wasm`, boy, aniso)) || katmanli(`./${ad}.webp`, n, boy, aniso);
  const n = 22; let k = 0; const say = p => p.then(v => { ilerle(++k / 4); return v; });
  [U.uRenk.value, U.uYuzey.value, U.uYaprak.value, U.uYuz.value] = await Promise.all([say(kat('renk', n)), say(kat('yuzey', n)), say(tekDoku('./yaprak.webp', Math.min(4, aniso))), say(tekDoku('./yuz.webp', Math.min(4, aniso)))]);
}
/** Dünya verisini dokulara yazar */
export function dunyaDokulari(W, E, KE) {
  const veri = (d, f, t, n = V) => { const T = new THREE.DataTexture(d, n, n, f, t); T.magFilter = T.minFilter = THREE.LinearFilter; T.unpackAlignment = 1; T.needsUpdate = true; return T; };
  U.uE.value = veri(E, THREE.RedFormat, THREE.UnsignedByteType, KE); for (const [u, a] of [['uY1', W.Y1], ['uY2', W.Y2], ['uQ1', W.Q1], ['uQ2', W.Q2]]) U[u].value = veri(a, THREE.RGBAFormat, THREE.UnsignedByteType);
  const h = new Uint16Array(V * V * 2), y = THREE.DataUtils.toHalfFloat; for (let i = 0; i < V * V; i++) { h[i * 2] = y(W.H[i]); h[i * 2 + 1] = y(W.D[i]); } U.uYer.value = veri(h, THREE.RGFormat, THREE.HalfFloatType);
}

// ---------- gün ışığı: saat -> güneş yönü ve renkler ----------
const R = (h, g = 1) => { const c = parseInt(h.slice(1), 16), f = q => { q /= 255; return q * q * (q * .305 + .695) * g; }; return [f(c >> 16), f(c >> 8 & 255), f(c & 255)]; };
const SAAT = [ // yükseklik (sin), güneş, gök, yer, ufuk, üst, hale, poz
  [-.30, R('#9DB6F4', 1.02), R('#5069AE', 1.55), R('#2E3A58', 1.05), R('#22366A', .95), R('#0A1230', 1), R('#33457A', .8), .87],
  [-.08, R('#A0B0E8', .62), R('#6E7AB0', 1.75), R('#44465E', 1.15), R('#8A7694', 1.05), R('#26366A', 1.1), R('#C8745A', 1.1), .86],
  [.02, R('#FF9656', 2.1), R('#8E96C0', 1.85), R('#6E5C56', 1.3), R('#E2A486', 1.35), R('#42609A', 1.3), R('#FFB070', 1.9), .60],
  [.20, R('#FFC890', 3.3), R('#8CA4CC', 1.18), R('#7A6A54', 1.15), R('#D6CCC0', 1.6), R('#416FB0', 1.6), R('#FFE0B4', 1.7), .47],
  [.55, R('#FFF1DC', 4.0), R('#92AEDA', 1.28), R('#80745C', 1.45), R('#BACEE0', 1.75), R('#3465AE', 1.75), R('#FFF2DA', 1.5), .42],
  [1.0, R('#FFF7EA', 4.2), R('#94B0DE', 1.30), R('#827660', 1.5), R('#B2CAE2', 1.75), R('#2E5EAA', 1.75), R('#FFFAF0', 1.4), .41],
];
const kar = (a, b, t) => a + (b - a) * t;
export function gunIsigi(saat, bulut = 0) { // saat 0-24
  const a = (saat - 6) / 12 * Math.PI, y = Math.sin(a) * .92, x = Math.cos(a); // doğudan doğar, güneyden dolaşır, batıdan batar
  const gece = y < -.02, L = U.uL.value; if (gece) { const b = (((saat + 24) % 24) - (saat < 6 ? -6 : 18)) / 12 * Math.PI, my = Math.sin(b) * .75; L.set(Math.cos(b) * .8, Math.max(.16, my), .55).normalize(); } else L.set(x, Math.max(y, .015), .42 + .1 * Math.abs(x)).normalize();
  let i = 0; while (i < SAAT.length - 2 && y > SAAT[i + 1][0]) i++; const p = SAAT[i], q = SAAT[i + 1], t = Math.max(0, Math.min(1, (y - p[0]) / (q[0] - p[0]))); const k = (n, u) => { const c = p[n].map((v, e) => kar(v, q[n][e], t)); U[u].value.set(...c); return c; };
  k(1, 'uGunR'); k(2, 'uGokR'); k(3, 'uYerR'); k(4, 'uUfuk'); k(5, 'uUst'); k(6, 'uHale'); U.uPoz.value = kar(p[7], q[7], t); U.uGunR.value.multiplyScalar(gece ? 1 : Math.min(1, .15 + Math.max(0, y) * 9)); U.uGunR.value.multiplyScalar(1 - bulut * .72); U.uGokR.value.multiplyScalar(1 + bulut * .12);
  if (bulut > 0) { const u = U.uUfuk.value, m = (u.x + u.y + u.z) / 3; u.lerp(v3(m, m, m * 1.04), bulut * .7).multiplyScalar(1 - bulut * .15); const s = U.uUst.value, n = (s.x + s.y + s.z) / 3; s.lerp(v3(n, n, n * 1.1).multiplyScalar(1.5), bulut * .75); }
  const u = U.uUfuk.value; U.uSis.value.set(u.x * .9 + .06 * U.uGunR.value.x / 4, u.y * .9 + .065 * U.uGunR.value.y / 4, u.z * .92 + .07 * U.uGunR.value.z / 4); U.uN.value = Math.max(0, Math.min(1, (.10 - y) / .22)); return y;
}

// three.js 'position' ve 'normal'i üç bileşenli tanımlar; dört bileşenliler için kendi adlarımız
export const P4 = 'attribute vec4 pos4;\n#define position pos4\n', N4 = 'attribute vec4 nor4;\n#define normal nor4\n';

// ---------- kadraj: ekrana girmeyecek şey ekran kartına gitmez ----------
const KD = new Float64Array(16), KS = { fx: 0, fz: 0, hep: true }, IM = new Float64Array(11); let isVar = false, EGR = .5 / YARICAP;
/** Gözün gördüğü yarıçap: yerde yürürken ufuk uzakta, uzaklaştıkça adalar küreye sarılır */
export const YC = { R: YARICAP }; export function yaricapKur(R) { if (R === YC.R) return; YC.R = R; EGR = .5 / R; U.uR.value = R; }
/** m: izdüşüm x görüş (biraz geniş tutulur). fx, fz: gezegenin odağı. hep: uzak bakışta ayıklama yapılmaz */
export function kadrajKur(m, fx, fz, hep) {
  KS.fx = fx; KS.fz = fz; KS.hep = hep; if (hep) return; const e = m.elements; let i = 0;
  for (const [s, k] of [[1, 0], [-1, 0], [1, 1], [-1, 1]]) { const a = e[3] + s * e[k], b = e[7] + s * e[4 + k], c = e[11] + s * e[8 + k], d = e[15] + s * e[12 + k], L = 1 / Math.hypot(a, b, c); KD[i++] = a * L; KD[i++] = b * L; KD[i++] = c * L; KD[i++] = d * L; }
}
/** Yarıçapı r olan küre kadraja girer mi */
export function kadrajda(x, y, z, r) { if (KS.hep) return true; const a = x - KS.fx, b = z - KS.fz, c = y - (a * a + b * b) * EGR; for (let i = 0; i < 16; i += 4) if (KD[i] * a + KD[i + 1] * c + KD[i + 2] * b + KD[i + 3] < -r) return false; return true; }
/** Gölge haritasının kutusu: dışındaki, içeriye gölge düşüremez */
export function isikKur(m, fx, fz) { IM[9] = fx; IM[10] = fz; const e = m.elements; IM[0] = e[0]; IM[1] = e[4]; IM[2] = e[8]; IM[3] = e[12]; IM[4] = e[1]; IM[5] = e[5]; IM[6] = e[9]; IM[7] = e[13]; IM[8] = Math.hypot(e[0], e[4], e[8]); isVar = true; }
export function isikta(x, y, z, r) { if (!isVar) return true; const a = x - IM[9], b = z - IM[10], c = y - (a * a + b * b) * EGR, p = 1 + (r + 1.4) * IM[8]; return Math.abs(IM[0] * a + IM[1] * c + IM[2] * b + IM[3]) < p && Math.abs(IM[4] * a + IM[5] * c + IM[6] * b + IM[7]) < p; }
const SUZ = new Set(), SABIT = new Set(), DIN = THREE.DynamicDrawUsage;
/** Örnek kümesi: hepsi elde durur, ekran kartına yalnız kadrajdakiler ve kadraja gölgesi düşenler gider */
export class Suzgec {
  constructor(en, r = 1, h = 0, tek = false) { this.en = en; this.r = r; this.h = h; this.tek = tek; this.A = new Float32Array(en * 4); this.Bb = tek ? null : new Float32Array(en * 4); this.n = 0; this.E = []; this.golge = true; this.kirli = false; SUZ.add(this); }
  /** g: örneklenen geometri, m: çizen mesh. d0-d1: odağa hangi uzaklıkta bu geometri kullanılır */
  kart(g, m, golge = false, d0 = 0, d1 = 1e9) { const a = new THREE.InstancedBufferAttribute(new Float32Array(this.en * 4), 4); a.setUsage(DIN); g.setAttribute('iA', a); let b = null; if (!this.tek) { b = new THREE.InstancedBufferAttribute(new Float32Array(this.en * 4), 4); b.setUsage(DIN); g.setAttribute('iB', b); } g.instanceCount = 0; this.E.push({ g, m, a, b, golge, d0: d0 * d0, d1: d1 * d1, n: 0 }); this.lod ||= d0 > 0 || d1 < 1e9; return this; }
  bas() { this.n = 0; }
  koy(x, y, z, s = 1, d = 0, r = .5, w = 0, q = 0) { const n = this.n; if (n >= this.en) return; const i = n * 4, A = this.A; A[i] = x; A[i + 1] = y; A[i + 2] = z; A[i + 3] = s; const B = this.Bb; if (B) { B[i] = d; B[i + 1] = r; B[i + 2] = w; B[i + 3] = q; } this.n++; }
  bit(golge = true) { this.golge = golge; this.kirli = true; }
  olc(s) { return s; }
  ayikla() {
    this.kirli = false; const A = this.A, B = this.Bb, E = this.E, N = this.n * 4; for (const e of E) e.n = 0;
    for (let i = 0; i < N; i += 4) { const x = A[i], z = A[i + 2], s = this.olc(A[i + 3]), y = A[i + 1] + this.h * s, r = this.r * s, ek = kadrajda(x, y, z, r), gl = this.golge && isikta(x, y, z, r); if (!ek && !gl) continue; const d = this.lod ? (x - KS.fx) * (x - KS.fx) + (z - KS.fz) * (z - KS.fz) : 0;
      for (const e of E) { if (e.golge ? !gl : !ek) continue; if (d < e.d0 || d >= e.d1) continue; const j = e.n, P = e.a.array; P[j] = x; P[j + 1] = A[i + 1]; P[j + 2] = z; P[j + 3] = A[i + 3]; if (B) { const Q = e.b.array; Q[j] = B[i]; Q[j + 1] = B[i + 1]; Q[j + 2] = B[i + 2]; Q[j + 3] = B[i + 3]; } e.n = j + 4; } }
    for (const e of E) { e.g.instanceCount = e.n >> 2; e.m.visible = e.n > 0; if (!e.n) continue; for (const q of e.b ? [e.a, e.b] : [e.a]) { q.clearUpdateRanges(); q.addUpdateRange(0, e.n); q.needsUpdate = true; } }
  }
}
/** Duran nesneler parça parça ayıklanır. a ekrana, b gölgeye çizilir. q: { v, s, L: [{ a, b, x, y, z, r }], hep } */
export const sabitEkle = q => SABIT.add(q), sabitSil = q => SABIT.delete(q);
export function ayiklaHepsi(yeni) { for (const s of SUZ) if (yeni || s.kirli) s.ayikla(); for (const q of SABIT) if (yeni || q.kirli) { q.kirli = false; for (const p of q.L) { if (p.a) p.a.visible = q.v && (q.hep || kadrajda(p.x, p.y, p.z, p.r)); if (p.b) p.b.visible = q.s && (q.hep || isikta(p.x, p.y, p.z, p.r)); } } }
/** Aynı köşe verisini kullanan ikinci geometri: gölge ve uzak görünüş kendi örnek listesini tutar */
export function ortakGeo(g) { const y = new THREE.InstancedBufferGeometry(); for (const k in g.attributes) if (k !== 'iA' && k !== 'iB') y.setAttribute(k, g.attributes[k]); y.setIndex(g.index); y.instanceCount = 0; return y; }

/** Geometri ve hareket verisi: geçerli bir wasm dosyasının özel bölümünde durur, başlığı atıp gövdeyi verir. */
export async function ikili(ad) { const b = await indir(ad), u = new Uint8Array(b); let p = 9; while (u[p++] & 128); return b.slice(p + 1 + u[p]); }
