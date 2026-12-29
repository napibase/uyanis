// Dostluğun görünüşü: adların arasındaki dokuma, bilezik ile kuşak, iki renkli ayak izi, yere serilen örtü, tokalaşma ve kucaklaşma.
// Köylülerle de oyuncularla da aynıdır. En çok altı bağ birden çizilir; ayarlardan kapatılabilir.
import { THREE, mal, golgeMal, N4, SON } from './temel.js?v=4cd6bd46';
import { YV, YF, Kalip, M } from './yapi.js?v=4cd6bd46';
import { malCiz } from './pazar3d.js?v=4cd6bd46';
import { BOYA, YUN, MOTIF, bag } from './dokuma.js?v=4cd6bd46';
import { kac } from './simge.js?v=4cd6bd46';
const kis = (x, a, b) => x < a ? a : x > b ? b : x, BAG_EN = 6, SIRA = 8, W_ = 1024, H_ = 96, DB = ['Tanış', 'Ahbap', 'Dost', 'Can dostu'];
export const UZAK_BAG = 8, YORUL = [1, 1, .9, .85];

/** Bir sıra dokuma: sekiz motif yan yana, her düğüm eğik iplik gibi gölgelenir. Sol ucu sağ ucuna bağlanır */
export function sira(x, Y, m, r1, r2) {
  const M = MOTIF[m], h = M.length, w = M[0].length, N = 8, W = 128, H = 21, k = W_ / W, kh = H_ / H, bos = (W / N - w) / 2, y0 = (H - h) >> 1, A = BOYA[r1], B = BOYA[r2]; let s = 7 + m * 31 + r1 * 7 + r2; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, abraj = Array.from({ length: H }, () => 1 + (r() - .5) * .09); // zemin ikinci boya, motif yün ile birinci boya
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let c = B; if (j === 0 || j === H - 1) c = YUN; else if (j === 1 || j === H - 2) c = A; else if ((j === 2 || j === H - 3) && i % 4 < 2) c = A; else { const n = Math.floor(i / (W / N)), a = i - n * (W / N) - Math.floor(bos), b = j - y0, q = b >= 0 && b < h && a >= 0 && a < w ? M[b][a] : '.'; if (q !== '.') c = (q === 'A') !== (n % 2 === 1) ? YUN : A; } const g = abraj[j] * (.95 + r() * .10); for (const [d, z] of [[0, 1.05], [1, .80]]) { x.fillStyle = `rgb(${c.map(v => Math.min(255, v * g * z) | 0).join()})`; x.fillRect(i * k, Y + (j + d * .5 + (i & 1 ? .12 : 0)) * kh, k + .4, kh * .55); } }
}
/** Düz yün: örtünün ortası */
function yun(x, Y) { let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let j = 0; j < 28; j++) for (let i = 0; i < 128; i++) { const g = .86 + r() * .14; x.fillStyle = `rgb(${YUN.map(v => v * g * (j & 1 ? .97 : .90) | 0).join()})`; x.fillRect(i * 8, Y + j * H_ / 28, 8.4, H_ / 28 + .4); } }

// Kumaş bedene ya da yere yapışıktır: derinliği bakana üç buçuk santim yaklaştırılır, alttaki giysinin içine girmez
const VV = N4 + `varying vec3 vP,vN; varying vec2 vU; varying float vA,vG; void main(){ vU=uv; vA=normal.w; vN=normal.xyz; vG=gunesG(position.xz); vP=bend(position); ${SON}
#ifndef GOLGE
  vec4 g=viewMatrix*vec4(vP,1.); vec4 k=projectionMatrix*vec4(g.xy,g.z+.036*(1.+gl_Position.w*.05),1.); gl_Position.z=k.z/k.w*gl_Position.w;
#endif
 }`;
const VF = `varying vec3 vP,vN; varying vec2 vU; varying float vA,vG; uniform sampler2D uDk;
void main(){
#ifdef GOLGE
  gl_FragColor=golgeYaz(0.);
#else
  vec3 n=normalize(vN), c=lin(texture2D(uDk,vU).rgb); if(dot(n,uKam-vP)<0.) n=-n; float g=golge(vP,dot(n,uL))*vG; gl_FragColor=vec4(ton(pus(isik(c,n,vP,g,vA),vP)),1.);
#endif
 }`;
const EN = 7000;
export function dostlukKur(o, A, sahne, golgeS) {
  const c = document.createElement('canvas'); c.width = W_; c.height = H_ * SIRA; const x = c.getContext('2d'); yun(x, H_ * (SIRA - 1)); const t = new THREE.CanvasTexture(c); t.flipY = false; t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8; t.premultiplyAlpha = false; t.colorSpace = THREE.NoColorSpace;
  const P = new Float32Array(EN * 3), N = new Int8Array(EN * 4), Q = new Float32Array(EN * 2), I = new Uint16Array(EN * 6), g = new THREE.BufferGeometry(), at = (ad, a, n, nr) => { const q = new THREE.BufferAttribute(a, n, nr); q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(ad, q); return q; }, aP = at('position', P, 3), aN = at('nor4', N, 4, true), aQ = at('uv', Q, 2); const ix = new THREE.BufferAttribute(I, 1); ix.setUsage(THREE.DynamicDrawUsage); g.setIndex(ix); g.setDrawRange(0, 0);
  const u = { uDk: { value: t } }, m = new THREE.Mesh(g, mal(VV, VF, u, { side: THREE.DoubleSide })), b = new THREE.Mesh(g, golgeMal(VV, VF, u)); for (const q of [m, b]) { q.frustumCulled = false; q.visible = false; } sahne.add(m); golgeS.add(b);
  const D = { bag: [], serit: new Map(), ortu: null, ortuT: 0 }, satir = new Map(); let nv = 0, ni = 0, atlasZ = 0;
  /** İkilinin dokuması atlasın hangi sırasında */
  const satirNe = (a, b_) => { const [mo, r1, r2] = bag(a, b_), k = `${mo}${r1}${r2}`; let q = satir.get(k); if (!q) { if (satir.size >= SIRA - 1) { const es = [...satir.entries()].sort((p, z) => p[1].z - z[1].z)[0]; satir.delete(es[0]); q = { no: es[1].no }; } else q = { no: satir.size }; sira(x, q.no * H_, mo, r1, r2); t.needsUpdate = true; satir.set(k, q); q.r = [r1, r2]; q.k = k; } q.z = ++atlasZ; return q; };
  /** Dokumanın resmi: ad arasındaki şerit ve pencere kenarı için */
  D.resim = (a, b_) => { const k = bag(a, b_).join('.'); if (!D.serit.has(k)) { const q = document.createElement('canvas'); q.width = W_ / 2; q.height = H_; const [mo, r1, r2] = bag(a, b_), y = q.getContext('2d'); sira(y, 0, mo, r1, r2); D.serit.set(k, q.toDataURL('image/webp', .9)); } return D.serit.get(k); };
  /** nu x nv ızgara: f(u, v) yer, n(u, v) dikme */
  function ag(nu, nw, f, n, no, u0, u1, v0 = 0, v1 = 1, ao = 1) { if (nv + (nu + 1) * (nw + 1) > EN) return; const b0 = nv; for (let j = 0; j <= nw; j++) for (let i = 0; i <= nu; i++) { const U = i / nu, V = j / nw, p = f(U, V), q = n(U, V), L = Math.hypot(...q) || 1; P[nv * 3] = p[0]; P[nv * 3 + 1] = p[1]; P[nv * 3 + 2] = p[2]; N[nv * 4] = q[0] / L * 127; N[nv * 4 + 1] = q[1] / L * 127; N[nv * 4 + 2] = q[2] / L * 127; N[nv * 4 + 3] = 127 * ao; Q[nv * 2] = u0 + (u1 - u0) * U; Q[nv * 2 + 1] = (no + .02 + .96 * (v0 + (v1 - v0) * V)) / SIRA; nv++; } for (let j = 0; j < nw; j++) for (let i = 0; i < nu; i++) { const a = b0 + j * (nu + 1) + i, d = a + nu + 1; I[ni++] = a; I[ni++] = a + 1; I[ni++] = d + 1; I[ni++] = a; I[ni++] = d + 1; I[ni++] = d; } }
  /** Bileğe dolanan dokuma. k: el bileği, d: dirsek */
  function bilezik(p, k, d, no) { const a = p.yer(k), e = p.yer(d), v = [a[0] - e[0], a[1] - e[1], a[2] - e[2]], L = Math.hypot(...v) || 1; for (let i = 0; i < 3; i++) v[i] /= L; let s = Math.abs(v[1]) > .9 ? [1, 0, 0] : [0, 1, 0]; const cp = (q, w) => [q[1] * w[2] - q[2] * w[1], q[2] * w[0] - q[0] * w[2], q[0] * w[1] - q[1] * w[0]], nr = q => { const l = Math.hypot(...q) || 1; return q.map(z => z / l); }, X = nr(cp(v, s)), Y = cp(X, v), r = p.g.c === 'k' ? .041 : .046, yk = (U, V, R) => { const w = U * 6.2832, cx = Math.cos(w) * R, cy = Math.sin(w) * R, o_ = -.012 - .058 * V; return [0, 1, 2].map(i => a[i] + v[i] * o_ + X[i] * cx + Y[i] * cy); }; ag(16, 1, (U, V) => yk(U, V, r * (1 + .05 * V)), U => { const w = U * 6.2832; return [0, 1, 2].map(i => X[i] * Math.cos(w) + Y[i] * Math.sin(w)); }, no, 0, .75); }
  /** Belde aynı dokumadan kuşak, bir ucu sarkar */
  function kusak(p, no) {
    const b0 = nv, X = p.halkaYaz(.005, (x_, y_, z_, a, b_, c_, U, v_) => { if (nv >= EN) return; P[nv * 3] = x_; P[nv * 3 + 1] = y_; P[nv * 3 + 2] = z_; N[nv * 4] = a * 127; N[nv * 4 + 1] = b_ * 127; N[nv * 4 + 2] = c_ * 127; N[nv * 4 + 3] = 127; Q[nv * 2] = U * 1.5; Q[nv * 2 + 1] = (no + .02 + .96 * kis(v_, 0, 1)) / SIRA; nv++; }); for (const i of X) I[ni++] = b0 + i;
    const q = p.P, kd = p.g.c === 'k', y = q[4] + (kd ? .020 : .012), z0 = q[5] + (kd ? .200 : .196), s1 = Math.sin(p.faz) * kis(p.hiz / 2, 0, 1); ag(2, 6, (U, V) => p.dunya(-.070 + (U - .5) * .075 + .02 * V * s1, y - .03 - V * .33, z0 - .02 + .034 * Math.min(1, V * 4) + V * .03 + .02 * V * s1), () => { const d = p.dunya(0, .1, 1), c0 = p.dunya(0, 0, 0); return [d[0] - c0[0], d[1] - c0[1], d[2] - c0[2]]; }, no, .02, .10, 0, 1); }
  /** Alışverişte aralarına serilen örtü: ahbapta düz yün, dostta kenarı dokuma, can dostunda baştan sona dokuma */
  function ortu(a, b_, bs, no) { const X = (a.x + b_.x) / 2, Z = (a.z + b_.z) / 2, y = Math.atan2(b_.x - a.x, b_.z - a.z), cy = Math.cos(y), sy = Math.sin(y), k = kis(D.ortuT, 0, 1), en = 1.02, by = .92, S = [[0, 1, bs > 2 ? 3 : 1]]; const f = (v0, v1) => (U, V) => { const u_ = (U - .5) * en, w = (v0 + (v1 - v0) * V - .5) * by * k, x_ = X + cy * u_ + sy * w, z_ = Z - sy * u_ + cy * w; return [x_, o.yuk(x_, z_) + .018 + .010 * Math.max(0, Math.sin(u_ * 9 + w * 5)), z_]; }, dik = () => [0, 1, 0]; void S; if (bs > 2) for (let i = 0; i < 3; i++) ag(12, 3, f(i / 3, (i + 1) / 3), dik, no, 0, .375); else if (bs > 1) { ag(12, 3, f(0, .24), dik, no, 0, .375); ag(12, 5, f(.24, .76), dik, SIRA - 1, 0, .5); ag(12, 3, f(.76, 1), dik, no, 0, .375); } else ag(12, 10, f(0, 1), dik, SIRA - 1, 0, .5); }

  /** Örtünün üstündeki mal: herkesin koyduğu kendi önünde durur. Terazide ne seçildiyse o görünür */
  const yan = [0, 1].map(() => { const v = { uKon: { value: new THREE.Vector3() }, uIsi: { value: 0 }, uDon: { value: new THREE.Vector2(0, 0) }, uInsa: { value: new THREE.Vector4(999, 0, 0, 0) } }; return { v, im: '', a: null, b: null }; });
  const yanKur = (y, L) => { const im = Object.keys(L).slice(0, 5).join(); if (y.im === im) return; y.im = im; for (const q of [y.a, y.b]) if (q) { (q === y.a ? sahne : golgeS).remove(q); if (q === y.a) q.geometry.dispose(); q.material.dispose(); } y.a = y.b = null; if (!im) return; const K = new Kalip(), k = im.split(','), n = Math.min(3, k.length); k.forEach((q, i) => { const s_ = i < 3 ? 0 : 1; K.it(M(s_ ? (i - 3.5) * .30 : (i - (n - 1) / 2) * .30, .026, s_ * -.19 + (k.length > 3 ? .08 : 0), i * 1.3)); malCiz(K, q); K.cek(); }); const G = K.geo(); y.a = new THREE.Mesh(G, mal(YV, YF, y.v, { side: THREE.DoubleSide })); y.b = new THREE.Mesh(G, golgeMal(YV, YF, y.v)); for (const q of [y.a, y.b]) q.frustumCulled = false; sahne.add(y.a); golgeS.add(y.b); };
  /** El sıkışılınca mallar örtünün üstünden karşıya geçer, sonra tokalaşılır. ver ve al: terazidekiler */
  D.degis = (ver, al, bit) => { if (!D.ortu) return bit(); D.gec = { t: 0, ver: { ...ver }, al: { ...al }, bit }; const p = D.ortu.p; o.pozVer('topla', 1.5); if (!p.yol && !p.usta && !p.oba) { p.poz = 'topla'; p.pozZ = o.U.uT.value + 1.5; } };
  const malYer = dt => {
    const g_ = D.ortuT > .9 && D.ortuS, G = D.gec, T = A.D.takas; if (!g_) { if (G && !D.ortu) { D.gec = null; G.bit(); } for (const y of yan) for (const q of [y.a, y.b]) if (q) q.visible = false; return; } let w = 0; if (G) { G.t += dt / 1.7; w = kis((G.t - .22) / .6, 0, 1); w = w * w * (3 - 2 * w); if (G.t >= 1 && G.bit) { const f = G.bit; G.bit = null; f(); } if (G.t > 2.1) D.gec = null; } yanKur(yan[0], G ? G.ver : T.ver); yanKur(yan[1], G ? G.al : T.al);
    const a = o.ben, q = D.ortuS.p, X = (a.x + q.x) / 2, Z = (a.z + q.z) / 2, yn = Math.atan2(q.x - a.x, q.z - a.z), sy = Math.sin(yn), cy = Math.cos(yn), yay = Math.sin(w * Math.PI); yan.forEach((y, i) => { if (!y.a) return; const s_ = i ? 1 : -1, u_ = s_ * (.23 - .46 * w), l = s_ * yay * .17, x_ = X + sy * u_ + cy * l, z_ = Z + cy * u_ - sy * l; y.v.uKon.value.set(x_, o.yuk(x_, z_) + yay * .15, z_); y.v.uDon.value.set(0, yn + (i ? Math.PI : 0)); y.a.visible = y.b.visible = true; });
  };
  // ---------- adların arasındaki bağ ----------
  const E = document.createElement('div'); E.id = 'dostE'; document.body.append(E); let im = '', z0 = 0;
  /** Bu kişiyle aramız: 0 tanış, 1 ahbap, 2 dost, 3 can dostu */
  const bas = p => p.bagS !== undefined ? p.bagS : p.tur === 'ornek' && o.tanisMi(p) ? o.dostB(p.no) : 0; D.bas = bas;
  /** Yanındaki dostlar: en çok altı, en yakından uzağa */
  function topla() { const b = o.ben, L = []; if (o.asama !== 'oyun' || o.AY.bag === false || !b || b.binek || o.C.z > 26 || o.gv?.kilitli()) return L; for (const p of o.ekler.length ? [...o.sakin(), ...o.ekKisi()] : o.sakin()) { if (!p.a.visible) continue; const d = Math.hypot(p.x - b.x, p.z - b.z); if (d > UZAK_BAG) continue; const s = bas(p); if (s) L.push({ p, s, d, ad: o.adi(p) }); } return L.sort((a, c_) => a.d - c_.d).slice(0, BAG_EN); }
  /** Dostunun yanında daha geç yorulursun */
  D.yorul = () => { let k = 1; for (const q of D.bag) k = Math.min(k, YORUL[q.s]); return k; };
  /** İki renkli ayak izi: yanında dostunla yürürken */
  D.izRenk = (p, yan) => { const b = o.ben, q = D.bag.find(q => (q.p === p || p === b) && q.s > 1 && q.d < 4.5); if (!q?.no) return 0; const [r, g_, m_] = BOYA[q.no.r[yan > 0 ? 0 : 1]]; return (r >> 3) * 1024 + (g_ >> 3) * 32 + (m_ >> 3); };
  D.bagli = p => D.bag.some(q => q.p === p && q.gor);
  /** Ahbabın seni görünce uzaktan el kaldırır; oyun saatiyle beş saatte bir */
  const elK = new Map(); function elKaldir(p, tt) { if (p.poz !== 'dur' || p.yol || p.rota || p.usta || tt - (elK.get(p.no) ?? -1e9) < 300) return; elK.set(p.no, tt); p.ac = Math.atan2(o.ben.x - p.x, o.ben.z - p.z); p.poz = 'el'; p.pozZ = tt + 2.4; }
  D.adim = (dt, tt, z) => {
    if ((z0 -= dt) < 0) { z0 = .25; D.bag = topla(); for (const q of D.bag) q.no = satirNe(...(q.p.dokA || [o.S.ad, q.ad])); if (o.asama === 'oyun' && !o.gv?.kilitli()) for (const p of o.sakin()) { const u_ = Math.hypot(p.x - o.ben.x, p.z - o.ben.z); if (u_ > 7 && u_ < 18 && p.a.visible && bas(p)) { elKaldir(p, tt); break; } } const acik = document.body.classList.contains('pence') && document.body.classList.contains('dar'), k = D.bag.map(q => `${q.ad}|${q.s}|${q.p.bagAd || ''}`).join() + acik + o.S?.ad; if (k !== im) { im = k; E.innerHTML = acik ? '' : D.bag.map(q => `<div class="dbE b${q.s}${q.p.bagSin ? ' ' + q.p.bagSin : ''}"><span>${kac(o.S.ad)}</span><i${q.s > 1 ? ` style="background-image:url(${D.resim(...(q.p.dokA || [o.S.ad, q.ad]))})"` : ` style="--r1:rgb(${BOYA[q.no.r[0]].join()});--r2:rgb(${BOYA[q.no.r[1]].join()})"`}></i><span>${kac(q.ad)}</span><small>${q.p.bagAd || DB[q.s]}</small></div>`).join(''); } }
    for (const q of D.bag) if (q.s > 2 && q.d < 4 && o.ben.hiz > .8 && q.p.hiz > .8) { let f = (o.ben.faz - q.p.faz) % 6.2832; if (f > 3.1416) f -= 6.2832; if (f < -3.1416) f += 6.2832; q.p.faz += f * Math.min(1, dt * 1.6); } // can dostları eş adım yürür
    D.ser(A.takasKim?.()); nv = ni = 0; const yakin = z < 16; if (yakin) for (const q of D.bag) { if (q.s < 2) continue; for (const p of q === D.bag[0] ? [o.ben, q.p] : [q.p]) { if (!p.P || !p.a.visible) continue; bilezik(p, 8, 7, q.no.no); bilezik(p, 12, 11, q.no.no); if (q.s > 2) kusak(p, q.no.no); } }
    { const w = D.ortu; D.ortuT = kis(D.ortuT + (w ? dt * 2.4 : -dt * 3), 0, 1); if (w) D.ortuS = w; malYer(dt); if (D.ortuT > .02 && D.ortuS) ortu(o.ben, D.ortuS.p, D.ortuS.s, satirNe(o.S.ad, D.ortuS.ad).no); }
    const v = ni > 0; m.visible = v; b.visible = v && z < 12; if (v) { aP.needsUpdate = aN.needsUpdate = aQ.needsUpdate = ix.needsUpdate = true; g.setDrawRange(0, ni); }
    // bağın yeri: iki başın ortası
    const K = E.children, kon = K.length ? A.engelR().slice() : [], n0 = kon.length, is = o.gs?.is_ && tt - o.gs.is_.t < 3, ort = D.bag.filter(q => q.p.usta || q.p.oba).length > 1, enc = is ? 0 : ort ? 1 : innerWidth < 620 ? 3 : BAG_EN, sc = o.secili?.kisi; /* birlikte çalışır ya da ateş başında otururken adlar üst üste yığılmasın */ for (let i = 0; i < K.length; i++) { const q = D.bag[i], k = K[i]; if (!q) continue; const a = o.ekrana(o.ben.x, o.ben.y + 2.02, o.ben.z), c_ = o.ekrana(q.p.x, (q.p.y || 0) + 2.02, q.p.z), v_ = a[2] && c_[2] && Math.min(a[0], c_[0]) < innerWidth && Math.max(a[0], c_[0]) > 0; q.gor = v_ && kon.length - n0 < enc && q.p !== sc && !A.balon.some(b_ => b_.p === q.p && b_.bit > tt); if (!q.gor) { k.style.visibility = 'hidden'; continue; } const w = k.offsetWidth || 160, h = k.offsetHeight || 34, sol = a[0] <= c_[0]; k.classList.toggle('ters', !sol); let X = kis((a[0] + c_[0]) / 2 - w / 2, 6, innerWidth - w - 6), Y = Math.max(64, Math.min(a[1], c_[1]) - h - 2); for (let n = 0; n < 7; n++) { const e_ = kon.find(e => X < e[0] + e[2] && X + w > e[0] && Y < e[1] + e[3] && Y + h > e[1]); if (!e_) break; Y = e_[1] - h - 3; } kon.push([X, Y, w, h]); k.style.visibility = ''; k.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`; }
  };
  /** Alışveriş ya da konuşma penceresi açıkken karşısındaki ahbapsa örtü serilir */
  D.ser = p => { D.ortu = p && bas(p) && Math.hypot(p.x - o.ben.x, p.z - o.ben.z) < 4.6 ? { p, s: bas(p), ad: o.adi(p) } : null; };
  return D;
}
