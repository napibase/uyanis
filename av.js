// Küçük av ve yaban keçisi. Sürülerin nerede olduğu saatten hesaplanır: herkes aynı sürüyü aynı yerde bulur.
// Yerde toynak izi görür, okur, parlayan izi sürersin. Yavaş yürüyen, rüzgârı yüzüne alan yaklaşır; koşan ürkütür. Mızrak elden atılır, sonra yerden alınır.
import { THREE, mal, golgeMal, ruzG, U } from './temel.js?v=06505c85';
import { Kalip, YV, YF } from './yapi.js?v=06505c85';
import { ALET } from './insan.js?v=06505c85';
import { HAYVAN, Suru } from './hayvan.js?v=06505c85';
import { Yer } from './doga.js?v=06505c85';
import { ESYA, AV } from './veri.js?v=06505c85';
import { kuc } from './simge.js?v=06505c85';
const kis = (x, a, b) => x < a ? a : x > b ? b : x, kar = (a, b, t) => a + (b - a) * t, yum = (a, b, x) => { x = kis((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, fark = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const hash = (a, b, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
/** Sürü bir otlakta kaç saniye kalır, izi kaç saniyede silinir, vurulanın yerine kaç saatte yenisi gelir */
export const PER = 300, IZ_OMUR = 660, YENI = 8;
const YONLER = ['kuzeye', 'kuzeydoğuya', 'doğuya', 'güneydoğuya', 'güneye', 'güneybatıya', 'batıya', 'kuzeybatıya'];

/** Sürülerin otlakları. Dünya hep aynı olduğundan herkeste aynı yerler çıkar. yr(x, z): yürünür mü */
export function suruYer(W, yr, tur_, yuk) {
  const [KX, KZ] = W.koy, L = [], say = { ceylan: 0, ykeci: 0 }, en = { ceylan: 11, ykeci: 10 }; let no = 0;
  for (let i = 0; i < 5200 && L.length < 21; i++) {
    const x = KX + (hash(i, 11) - .5) * 1900, z = KZ + (hash(i, 23) - .5) * 1900, u = Math.hypot(x - KX, z - KZ); if (u < 165 || !yr(x, z) || L.some(q => Math.hypot(q.x - x, q.z - z) < 190)) continue; const t = tur_(x, z), h = yuk(x, z); if (h < 3 || t === 2 || t > 4) continue;
    let mn = h, mx = h; for (let a = 0; a < 8; a++) { const y = yuk(x + Math.cos(a * .785) * 26, z + Math.sin(a * .785) * 26); mn = Math.min(mn, y); mx = Math.max(mx, y); } const tur = mx - mn < 7 && t !== 3 ? 'ceylan' : mx - mn > 6 && h > 9 ? 'ykeci' : null; if (!tur || say[tur] >= en[tur]) continue;
    const D = []; for (let k = 0; k < 60 && D.length < 6; k++) { const a = hash(i, k, 5) * 6.283, r = 18 + 44 * hash(i, k, 7), X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (!yr(X, Z) || tur_(X, Z) === 2 || yuk(X, Z) < 2.5 || D.some(q => Math.hypot(q[0] - X, q[1] - Z) < 17) || !D.every(q => acik(q[0], q[1], X, Z))) continue; D.push([X, Z]); }
    if (D.length < 3) continue; const s = { no: no++, tur, x, z, D, n: 3 + Math.floor(hash(i, 3, 3) * 3) }; L.push(s); say[tur]++;
  }
  function acik(x0, z0, x1, z1) { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 3); let h0 = yuk(x0, z0); for (let i = 1; i <= n; i++) { const X = x0 + (x1 - x0) * i / n, Z = z0 + (z1 - z0) * i / n, h = yuk(X, Z); if (!yr(X, Z) || Math.abs(h - h0) > 2.6) return false; h0 = h; } return true; }
  return L;
}
/** k. bölümde hangi otlaktalar: arka arkaya aynı yer çıkmaz */
const durakNe = (s, k) => { const n = s.D.length, b = Math.floor(k / n); return s.D[(Math.floor(hash(s.no, b, 9) * n) + (k - b * n) * (n % 2 ? 2 : 1)) % n]; };
/** Sürü o saniyede nerede: { x, z, ac, yuru, k, u, A, B, sn } */
export function nerede(s, sn) { const T = sn + s.no * 41, k = Math.floor(T / PER), u = T - k * PER, A = durakNe(s, k - 1), B = durakNe(s, k), ex = B[0] - A[0], ez = B[1] - A[1], d = Math.hypot(ex, ez), t = d / 1.25, f = Math.min(1, u / Math.max(.1, t)); return { x: A[0] + ex * f, z: A[1] + ez * f, ac: Math.atan2(ex, ez), yuru: f < 1 && d > .5, k, u, A, B, d, bas: sn - u }; }
/** Ürkmeden ne kadar yaklaşılır (metre). hiz: senin hızın, yel: rüzgâr senden ona mı esiyor (-1 ile 1), dik: dikkatin, guven: keçinin sana alıştığı pay */
export const urkR = (hiz, yel, dik, guven = 0) => (hiz < .25 ? 5.5 : hiz < 1.7 ? 8.5 : hiz < 3.2 ? 15 : hiz < 5 ? 22 : 34) * (1 + .38 * yel) * (1 - .25 * dik) * [1, .30, .22, .12][guven];
/** Mızrağın tutması. u: uzaklık, kos: hayvan koşuyor mu, dik: dikkat 0-1, yor: yorgun mu */
export const tutma = (u, kos, dik, yor) => kis(1.10 - (u - 3) * .055, .10, .97) * (kos ? .5 : 1) * (.92 + .14 * dik) * (yor ? .75 : 1);

const TOYNAK = `void main(){ vec2 q=(vU-.5)*2.; q.x=abs(q.x)-.40; q.y+=q.x*.10; float d=length(q/vec2(.34*(1.05-.42*q.y),.92)), a=1.-smoothstep(.70,1.05,d); vec3 c=mix(vec3(.030,.022,.015),vec3(1.,.72,.26),vR); gl_FragColor=vec4(c,a*vY*(vR>.01?.95:.58)); }`;

export function avKur(o, A, ses, sahne, golgeS, h_) {
  const { yr, tur_, gec, gorus } = h_, S = () => o.S, G = { L: suruYer(o.W, yr, tur_, o.yuk), izN: 0, evc: null, uc: null }, kd = {}, simdi = () => Date.now() / 1000, SA = 36e5;
  for (const t of ['ceylan', 'ykeci']) kd[t] = new Suru(sahne, golgeS, t, 12); const izC = new Yer(sahne, 150, TOYNAK), oz = () => S().bed?.oz || {};
  const olu = id => Date.now() - (S().avl?.[id] || 0) < YENI * SA, ad = h => HAYVAN[h.tur].ad;

  // ---------- mızrağın kendisi: uçan ve yere saplı duran ----------
  const MZ = []; { const K = new Kalip(); ALET.mizrak(K); const g = K.geo(); for (let i = 0; i < 4; i++) { const ek = { uKon: { value: new THREE.Vector3() }, uInsa: { value: new THREE.Vector4(999, 0, 0, 0) }, uIsi: { value: 0 }, uDon: { value: new THREE.Vector2(0, 0) } }, a = new THREE.Mesh(g, mal(YV, YF, ek, { side: THREE.DoubleSide })), b = new THREE.Mesh(g, golgeMal(YV, YF, ek)); a.frustumCulled = b.frustumCulled = false; a.visible = b.visible = false; sahne.add(a); golgeS.add(b); MZ.push({ a, b, ek }); } }
  /** Ucu yonün baktığı yere, egim: 0 yatay, -1.57 dik aşağı */
  const mzKoy = (i, x, y, z, yon, egim) => { const m = MZ[i]; if (!m) return; m.ek.uKon.value.set(x, y, z); m.ek.uDon.value.set(egim - Math.PI / 2, yon - Math.PI / 2); m.a.visible = m.b.visible = true; };

  // ---------- sürünün canlıları ----------
  const uye = (s, i) => { const T = HAYVAN[s.tur], id = `${s.tur}${s.no}:${i}`; return { tur: s.tur, s, i, id, boy: (i ? .86 + .14 * hash(s.no, i, 1) : 1.04), x: 0, z: 0, y: 0, ac: hash(s.no, i, 2) * 6, faz: hash(s.no, i, 4) * 6, gc: 0, ot: 0, otu: 0, kirk: 0, kuy: .1, bak: 0, td: hash(s.no, i, 5), hal: '', v: 0, guv: 0, T }; };
  const ofs = (s, i, k) => { const a = hash(s.no * 7 + i, k, 1) * 6.283, r = i ? 2.2 + 4.2 * hash(s.no * 7 + i, k, 2) : .6; return [Math.cos(a) * r, Math.sin(a) * r]; };
  function canlan(s, sn) { const q = nerede(s, sn); s.ted = 0; s.kz = []; s.yr = null; s.kac = null; s.H = []; for (let i = 0; i < s.n; i++) { const h = uye(s, i); if (olu(h.id)) continue; const f = ofs(s, i, q.k); h.x = q.x + f[0]; h.z = q.z + f[1]; if (!gec(h.x, h.z)) { h.x = q.x; h.z = q.z; } if (S().evc?.id === h.id && Date.now() - S().evc.t < 2 * SA) h.guv = S().evc.n; s.H.push(h); } }
  /** Yakındaki sürüler; uzaklaşınca bırakılır */
  G.yakin = [];
  function urk(s, B, sebep) { if (s.kac || !s.H.some(h => !h.hal && h !== G.evc)) return; const q = s.H[0]; s.kac = { t: U.uT.value, a: Math.atan2(q.x - B.x, q.z - B.z) + (hash(s.no, Math.floor(U.uT.value)) - .5) * .9, sn: 6.5 + 2.5 * hash(s.no, 8), sebep }; s.ted = 1; ses.hayvan?.('keci', .5); }
  function suruAdim(s, dt, t, sn, B) {
    const q = nerede(s, sn), c = s.yr && s.yr.bit > sn ? s.yr : q, D = U.uHava.value; let ub = 1e9, en = null; for (const h of s.H) if (!h.hal && h !== G.evc) { const u = Math.hypot(h.x - B.x, h.z - B.z); if (u < ub) { ub = u; en = h; } } s.ub = ub;
    if (en) { const yel = kis(((en.x - B.x) * D.z + (en.z - B.z) * D.w) / Math.max(1, ub), -1, 1) * Math.min(1, ruzG()), R = B.binek ? 40 : urkR(B.hiz, yel, oz().dik || 0, en.guv || (s.tur === 'ykeci' && B.hiz < 1.9 && (S().env.bugday || 0) > 1 ? 1 : 0)); s.R = R; if (!s.kac) { s.ted = kis(s.ted + dt * (ub < R ? .55 + 1.5 * (1 - ub / R) : ub < R * 1.45 && B.hiz > .3 ? .10 : -.14), 0, 1.01); if (s.ted > 1) urk(s, B); } }
    if (s.kac && t - s.kac.t > s.kac.sn) { const h = s.H.find(h => !h.hal && h !== G.evc); if (h) s.yr = { x: h.x, z: h.z, bit: sn + 110, k: s.kac.t }; s.kac = null; s.ted = .35; }
    for (const h of s.H) {
      let v = 0, yon = h.ac, ot = 0, otu = 0, tx = h.x, tz = h.z; const T = h.T;
      if (h === G.evc) { const a = B.ac + 2.7, u = Math.hypot(h.x - B.x, h.z - B.z), L = G.kir ??= [], sn_ = L.at(-1); if (!sn_ || Math.hypot(sn_[0] - B.x, sn_[1] - B.z) > .9) L.push([B.x, B.z]); while (L.length && (L.length > 70 || Math.hypot(L[0][0] - h.x, L[0][1] - h.z) < .8)) L.shift(); /* geride kalınca senin bastığın yerden gelir: ağaca, kayaya takılmaz */ if (u > 4.2 && L.length > 1) { tx = L[0][0]; tz = L[0][1]; } else { tx = B.x + Math.sin(a) * 1.9; tz = B.z + Math.cos(a) * 1.9; } const d = Math.hypot(tx - h.x, tz - h.z); if (d > .5 && u > 1.6) { v = kis(Math.max(d, u > 4.2 ? u : 0) * 1.6, .7, 7.6); yon = Math.atan2(tx - h.x, tz - h.z); } else yon = Math.atan2(B.x - h.x, B.z - h.z); h.kuy = .9; }
      else if (h.hal === 'vur') { v = kar(6.4, 1.2, yum(0, h.sure, t - h.ht)); yon = h.yn + Math.sin(t * 5 + h.i) * .22; if (t - h.ht > h.sure) { h.hal = 'yat'; h.ht = t; if (h.mz) { h.mz.x = +h.x.toFixed(2); h.mz.z = +h.z.toFixed(2); } ses.dus?.(); } }
      else if (h.hal === 'yat') { otu = 1; ot = .85; }
      else if (s.kac) { v = (s.tur === 'ceylan' ? 9.2 : 7.8) * (1 - .55 * yum(s.kac.sn - 2, s.kac.sn, t - s.kac.t)) * (.93 + .12 * h.td); yon = s.kac.a + (h.td - .5) * .5 + (h.dn || 0); }
      else { const f = ofs(s, h.i, q.k), X = c.x + f[0], Z = c.z + f[1], d = Math.hypot(X - h.x, Z - h.z); if (s.ted > .42) { yon = Math.atan2(B.x - h.x, B.z - h.z); } else if (d > 1.4) { v = kis(d * .5, .5, c === q && q.yuru ? 1.7 : 3.2); yon = Math.atan2(X - h.x, Z - h.z); } else { const p = Math.sin(t * .11 + h.td * 40 + h.i * 2.2); ot = h.besle > t ? .9 : p > -.35 ? 1 : 0; if (U.uN.value > .6 && h.td > .35) { otu = 1; ot = 0; } } }
      if (v > .05) { const g = v * dt; let nx = h.x + Math.sin(yon) * g, nz = h.z + Math.cos(yon) * g; if (gec(nx + Math.sin(yon) * .5, nz + Math.cos(yon) * .5) || h === G.evc && o.kara(nx, nz)) { h.x = nx; h.z = nz; h.dn = (h.dn || 0) * (1 - dt); } else { h.dn = (h.dn || 0) + dt * 6 * (h.td > .5 ? 1 : -1); if (h.hal === 'vur') h.sure = 0; if (!s.kac && h !== G.evc) { h.x = kar(h.x, c.x, dt); h.z = kar(h.z, c.z, dt); } } if (s.kac || h.hal) { const k = h.sk; if (!k || Math.hypot(h.x - k[0], h.z - k[1]) > 1.5) { h.sk = [h.x, h.z]; s.kz.push([h.x, h.z, yon, sn]); if (s.kz.length > 70) s.kz.shift(); } } }
      h.v = v; const e = Math.min(1, dt * 6); h.ac += fark(yon, h.ac) * Math.min(1, dt * (v > 4 ? 10 : 4.5)); h.gc = kar(h.gc, v > .15 ? kis(.42 + v * .13, .45, 1.35) : 0, e); h.faz += v * dt / (T.adim * h.boy * (v > 4 ? 1.9 : 1)) * 6.283; h.ot = kar(h.ot, v > .3 ? 0 : ot, Math.min(1, dt * 3)); h.otu = kar(h.otu, otu, Math.min(1, dt * (h.hal === 'yat' ? 5 : 2))); if (h !== G.evc) h.kuy = kar(h.kuy, s.kac ? .9 : .15, e);
      const by = h.hal ? 0 : s.ted > .3 || h === G.evc ? kis(fark(Math.atan2(B.x - h.x, B.z - h.z), h.ac), -1.1, 1.1) : Math.sin(t * .31 + h.i * 2.3) * .4 * (1 - h.ot); h.bak = kar(h.bak, by, Math.min(1, dt * 4)); h.y = Math.max(0, o.yuk(h.x, h.z)) + (s.kac && s.tur === 'ceylan' && !h.hal ? .16 * Math.max(0, Math.sin(h.faz)) * h.gc : 0);
    }
  }

  // ---------- izler ----------
  /** Yakındaki toynak izleri: [x, z, yön, yaş 0-1, sürü, izin sırası] */
  function izler(B, sn, R) {
    const L = []; for (const s of G.yakin) { const q = nerede(s, sn), yaz = (A, C, bas, sure) => { const ex = C[0] - A[0], ez = C[1] - A[1], d = Math.hypot(ex, ez); if (d < 1) return; const a = Math.atan2(ex, ez), n = Math.floor(d / 1.15), uz = Math.abs((B.x - A[0]) * ez - (B.z - A[1]) * ex) / d; if (uz > R + 3) return; for (let i = 0; i < n; i++) { const f = (i + .5) / n, t0 = bas + sure * f; if (t0 > sn) break; const y = (sn - t0) / IZ_OMUR; if (y > 1) continue; const m = i % Math.min(3, s.n), yn = (i % 2 ? .13 : -.13) + (m - 1) * .75 + Math.sin(f * 9 + s.no) * .7, x = A[0] + ex * f + Math.cos(a) * yn, z = A[1] + ez * f - Math.sin(a) * yn; if (Math.hypot(x - B.x, z - B.z) < R) L.push([x, z, a, y, s, bas + f * sure]); } };
      if (!s.yr || s.yr.bit < sn) yaz(q.A, q.B, q.bas, q.d / 1.25); const A2 = durakNe(s, q.k - 2), d2 = Math.hypot(q.A[0] - A2[0], q.A[1] - A2[1]); yaz(A2, q.A, q.bas - PER, d2 / 1.25); for (const [x, z, a, t0] of s.kz) { const y = (sn - t0) / IZ_OMUR; if (y < 1 && Math.hypot(x - B.x, z - B.z) < R) L.push([x, z, a, y, s, t0]); } }
    return L;
  }
  function izCiz(B, sn, t, z) { let n = 0; if (z < 26) { const R = 15 * (1 + (oz().dik || 0)); G.izL = izler(B, sn, Math.max(R, G.sur && G.sur.bit > t ? 34 : 0)); G.izL.sort((a, b) => Math.hypot(a[0] - B.x, a[1] - B.z) - Math.hypot(b[0] - B.x, b[1] - B.z)); for (const [x, zz, a, y, s, t0] of G.izL.slice(0, 150)) { const u = Math.hypot(x - B.x, zz - B.z), sr = G.sur && G.sur.s === s && G.sur.bit > t && t0 >= G.sur.t0 - 2 ? .55 + .45 * Math.sin(t * 3.2 - t0 * 1.4) : 0, k = (1 - y) ** .7 * (sr ? 1 : yum(R, R * .55, u)); if (k < .03) continue; izC.koy(n++, x, Math.max(0, o.yuk(x, zz)), zz, a, (sr ? .30 : .21) * (s.tur === 'ceylan' ? .88 : 1.05), (sr ? .40 : .28) * (s.tur === 'ceylan' ? .9 : 1.05), k, sr * .9); } } else G.izL = []; izC.bit(n); }
  /** Sürülen izin üstünde otun arasından seçilen altın kıvılcımlar. koy(x, y, z, boy, güç) */
  G.isilti = (t, koy) => { const q = G.sur; if (!q || q.bit < t || !G.izL) return; const B = o.ben, son = yum(0, 8, q.bit - t); let n = 0; for (const [x, z, , , s, t0] of G.izL) { if (s !== q.s || t0 < q.t0 - 2) continue; if (n++ > 26) break; const f = .5 + .5 * Math.sin(t * 2.6 - t0 * 1.3), y = Math.max(0, o.yuk(x, z)); koy(x, y + .16 + .10 * f, z, .085 + .070 * f, (.45 + .55 * f) * son * yum(34, 22, Math.hypot(x - B.x, z - B.z))); } };
  /** İzi okuyunca nereye gittikleri parlar */
  function izSur(iz) { const [x, z, a, y, s, t0] = iz, b = o.ben; b.ac = Math.atan2(x - b.x, z - b.z); o.elIsi({ poz: 'al', sn: 1.7, an: 1.0, uz: [.04, .5], f: () => { const q = s.yr && s.yr.bit > simdi() ? s.yr : nerede(s, simdi()), yn = Math.atan2(q.x - b.x, q.z - b.z), kc = YONLER[Math.round(((Math.PI - yn) / 6.283 * 8 + 8)) % 8]; G.sur = { s, t0, bit: U.uT.value + 100 }; const O = oz(); O.dik = kis((O.dik || 0) + .012 * (1 - (O.dik || 0)) ** 1.6, 0, 1); o.xp('kasif', 3); ses.nisan?.(); A.bildir(`${HAYVAN[s.tur].ad} izi, ${y < .25 ? 'taze' : y < .6 ? 'bir iki saatlik' : 'eskimiş'}. ${kuc(kc)[0].toLocaleUpperCase('tr') + kc.slice(1)} gitmişler. Parlayan izi sür.`, '', 5600); } }); }

  // ---------- mızrak ----------
  function firlat(h, u) {
    const b = o.ben, s = h.s, kos = !!s.kac, tuttu = Math.random() < tutma(u, kos, oz().dik || 0, S().can.din < 20), no = S().boh.reduce((t, q) => Math.max(t, q.no), 0) + 1, w = { no, x: b.x, z: b.z, e: { mizrak: 1 }, mz: 1, d: 0 }; o.aletEskit('mizrak', 1.1); if (!S().env.mizrak) return; if (!o.hareket('bir', [no], () => o.harca({ mizrak: 1 }))) return; S().boh.push(w); o.elBirak(); o.giyin();
    const T = u / 17, a0 = Math.atan2(h.x - b.x, h.z - b.z), hx = h.x + Math.sin(h.ac) * h.v * T * (tuttu ? 1 : .4), hz = h.z + Math.cos(h.ac) * h.v * T * (tuttu ? 1 : .4), sp = tuttu ? 0 : (.9 + Math.random() * 1.1) * (Math.random() < .5 ? -1 : 1), uz = tuttu ? 0 : 1.5 + Math.random() * 3.5, X = hx + Math.cos(a0) * sp + Math.sin(a0) * uz, Z = hz - Math.sin(a0) * sp + Math.cos(a0) * uz, y0 = b.y + 1.55, y1 = Math.max(0, o.yuk(X, Z)) + (tuttu ? .62 : .02);
    G.uc = { w, h: tuttu ? h : null, t: U.uT.value, T: Math.hypot(X - b.x, Z - b.z) / 17, a: [b.x + Math.sin(a0) * .5, y0, b.z + Math.cos(a0) * .5], b: [X, y1, Z], d: Math.atan2(X - b.x, Z - b.z), s }; ses.vur?.('odun'); w.x = +X.toFixed(2); w.z = +Z.toFixed(2); w.d = +G.uc.d.toFixed(2); o.bohTaze?.();
  }
  function ucAdim(t) { const q = G.uc; if (!q) return; const f = (t - q.t) / q.T; if (f < 1) { const y = kar(q.a[1], q.b[1], f) + .9 * q.T * 4 * f * (1 - f), vy = (q.b[1] - q.a[1] + .9 * q.T * 4 * (1 - 2 * f)) / (q.T * 17); mzKoy(0, kar(q.a[0], q.b[0], f), y, kar(q.a[2], q.b[2], f), q.d, Math.atan(vy)); return; } G.uc = null; if (q.h) { const h = q.h, yk = Math.hypot(q.a[0] - q.b[0], q.a[2] - q.b[2]) < 6; h.hal = 'vur'; h.ht = t; h.sure = yk ? .7 : 1.6 + 2.2 * h.td; h.yn = q.d + (h.td - .5) * .8; h.mz = q.w; if (G.evc === h) G.evc = null; ses.vur?.('kil'); A.titre?.(30); } else { ses.vur?.('kil'); A.bildir('Iskaladın. Mızrağın yere saplandı, onu al.'); o.toz(q.b[0], q.b[1], q.b[2], 'kil'); } urk(q.s, o.ben, 1); }
  /** Yatan hayvandan et ve deri alınır; mızrağın da oradadır */
  function yuz(h) {
    const b = o.ben, V = AV[h.tur], u = Math.hypot(h.x - b.x, h.z - b.z), yap = () => { b.ac = Math.atan2(h.x - b.x, h.z - b.z); o.elIsi({ poz: 'yogur', al: 'tbicak', sn: 5.6, an: 5.4, tut: 1, on: -1, f: () => { if (!h.s.H.includes(h)) return; h.s.H = h.s.H.filter(w => w !== h); (S().avl ??= {})[h.id] = Date.now(); for (const k in S().avl) if (!olu(k)) delete S().avl[k]; const al = {}, boh = {}; o.hareket('av', [h.id], () => { for (const k in V.ver) { const n = Math.min(V.ver[k], o.sigan(k)); o.kazan(k, V.ver[k], true); if (V.ver[k] > n) boh[k] = V.ver[k] - n; al[k] = V.ver[k]; } }); if (Object.keys(boh).length) o.bohcala(boh, 1); let i = 0; for (const k in al) A.ucan(k, al[k], o.ekrana(h.x, h.y + .5 + .25 * i++, h.z)); if (h.mz && S().boh.includes(h.mz)) { S().boh = S().boh.filter(q => q !== h.mz); o.hareket('boh', [h.mz.no], () => o.kazan('mizrak', 1, true)); if (!S().kus.el) { S().kus.el = 'mizrak'; o.giyin?.(); } o.bohTaze?.(); } o.aletEskit('tasbicak', .5); S().ist.av = (S().ist.av || 0) + 1; o.xp('kasif', 6); ses.topla(); if (S().ist.av === 1) A.bildir('Karnınız doyacak. Eti közde pişir ya da askıda kurut, deriden tulum dikilir.', 'nisan', 6200); o.nisanBak(); o.kaydet(); A.tazele(); } }); };
    if (u < 1.35) return yap(); const k = 1.0 / u; o.git(h.x + (b.x - h.x) * k, h.z + (b.z - h.z) * k, () => { if (o.TUS.b || o.TUS.kilit) yap(); });
  }

  // ---------- keçiyi alıştırma ----------
  const agil = () => S().yapi.find(q => q.t === 'agil' && q.p === undefined && (q.hay || 0) < 4);
  function besle(h) { const b = o.ben, t = U.uT.value; b.ac = Math.atan2(h.x - b.x, h.z - b.z); o.elIsi({ poz: 'ver', al: 'bohca', sn: 3.2, an: 3.0, tut: 1, on: -1, f: () => { let ok = false; o.hareket('-', 0, () => { ok = o.harca({ bugday: 2 }); }); if (!ok) return; h.guv = Math.min(3, h.guv + 1); h.besle = t + 9; h.bz = t + 14; h.s.ted = 0; S().evc = { id: h.id, n: h.guv, t: Date.now() }; ses.hayvan?.('keci', .6); if (h.guv >= 3) { G.evc = h; G.kir = []; A.bildir('Sana alıştı, peşinden geliyor. Onu ağılına götür, koşma.', 'nisan', 6200); } else A.bildir(h.guv === 1 ? 'Elinden yedi ama hâlâ çekiniyor. Kıpırdama, biraz sonra yine ver.' : 'Artık senden kaçmıyor. Bir avuç daha ver.', '', 4800); o.kaydet(); } }); }
  function evcAdim(t) { const h = G.evc; if (!h) return; const b = o.ben, u = Math.hypot(h.x - b.x, h.z - b.z); if (u > 30 || b.binek) { G.evc = null; h.guv = 2; S().evc = { id: h.id, n: 2, t: Date.now() }; return A.bildir('Keçi senden ayrı düştü, sürüsüne döndü.'); } const q = agil(); if (!q || Math.hypot(h.x - q.x, h.z - q.z) > o.kurB.agil.r - .4) return; G.evc = null; h.s.H = h.s.H.filter(w => w !== h); (S().avl ??= {})[h.id] = Date.now(); q.hay = (q.hay || 0) + 1; delete S().evc; S().ist.evcil = (S().ist.evcil || 0) + 1; o.xp('ciftci', 18); o.agilBak?.(); o.oba?.taze(); ses.seviye(); A.bildir(q.hay === 1 ? 'Yaban keçisi ağılına girdi. Artık senin: günü gelince sütünü sağarsın.' : `Ağılında ${q.hay} keçi oldu.`, 'nisan', 6800); o.gunluk('Bir yaban keçisini ağılına alıştırdın.'); o.nisanBak(); o.kaydet(true); A.tazele(); }

  // ---------- iş tuşu ----------
  G.hedef = bak => {
    const b = o.ben, t = U.uT.value, el = S().kus.el === 'mizrak' && S().env.mizrak > 0; if (b.binek || S().omuz) return; let en = null, eu = 1e9; for (const s of G.yakin) for (const h of s.H) { const u = Math.hypot(h.x - b.x, h.z - b.z); if (h.hal === 'yat') { if (u < 3) bak(u - 1.2, 1.9, () => { const y = !((S().env.tasbicak || 0) > 0); return { tur: 'koy', ad: y ? 'Taş bıçak gerek' : ad(h), soz: 'Yüz', ik: 'deri', yok: y, yer: [h.x, h.z, .6], r: 1, no: 'av' + h.id, yap: () => y ? A.bildir('Yüzmek için taş bıçak gerek.') : yuz(h) }; }); continue; } if (h.hal || h === G.evc) continue; if (h.tur === 'ykeci' && u < 3.5 && !s.kac && (S().env.bugday || 0) > 1 && !(h.bz > t) && !el && (h.guv || !s.H.some(w => w.guv))) { const q = agil(); bak(u - 2.6, 1, () => ({ tur: 'el', ad: q ? `Yaban keçisi ${h.guv}/3` : 'Önce ağıl kur', soz: 'Elinden yedir', ik: 'bugday', yok: !q, yer: [h.x, h.z, 1.2], r: 1, no: 'bs' + h.id, yap: () => q ? besle(h) : A.bildir('Keçiyi koyacak bitmiş bir ağılın olmalı.') })); } const f = Math.abs(fark(Math.atan2(h.x - b.x, h.z - b.z), o.C.yaw + Math.PI)); if (u < eu && u < 19 && f < .8 && gorus(h.x, h.z)) { eu = u; en = h; } }
    if (el && en && !G.uc) { const p = tutma(eu, !!en.s.kac, oz().dik || 0, S().can.din < 20); bak(-1, 3, () => ({ tur: 'at', ad: `${ad(en)}, ${Math.round(eu / .75)} adım`, soz: p > .72 ? 'Fırlat' : en.s.kac ? 'Kaçıyor, yine de at' : p > .4 ? 'Uzak, yine de at' : 'Çok uzak', ik: 'mizrak', yer: [en.x, en.z, 1.1], r: .9, no: 'at' + en.id, yap: () => { { const n = o.ekSor('olmaz', 'av'); if (n) { ses.hata?.(); return A.bildir(n + '.'); } } b.ac = Math.atan2(en.x - b.x, en.z - b.z); o.elIsi({ poz: 'at', al: 'mizrak', sn: 1.25, an: .86, tut: 1, on: -1, f: () => { if (!en.hal) firlat(en, Math.hypot(en.x - b.x, en.z - b.z)); } }); } })); }
    const iz = G.izL?.[0]; if (iz && !(G.sur && G.sur.s === iz[4] && G.sur.bit - 70 > t)) { const u = Math.hypot(iz[0] - b.x, iz[1] - b.z); if (u < 1.7) bak(u + .2, 2, () => ({ tur: 'el', ad: iz[3] < .3 ? 'Taze iz' : 'Eski iz', soz: 'İzi oku', ik: 'iz', yer: [iz[0], iz[1], .2], r: .5, no: 'iz' + iz[4].no, yap: () => izSur(iz) })); }
  };
  /** En yakın otlak: rehber oraya yollar */
  G.otlak = tur => { const b = o.ben; let en = null, u = 1e9; for (const s of G.L) if (!tur || s.tur === tur) { const d = Math.hypot(s.x - b.x, s.z - b.z); if (d < u) { u = d; en = s; } } return en && [Math.round(en.x), Math.round(en.z), en.tur]; };
  /** Mızrak bir hayvanın üstünde mi: öyleyse yerden ayrıca alınmaz */
  G.sapli = w => w === G.uc?.w || G.yakin.some(s => s.H.some(h => h.mz === w));
  G.canli = () => G.yakin.flatMap(s => s.H).filter(h => !h.hal);

  // ---------- her karede ----------
  G.adim = (dt, t, z, golge) => {
    const B = o.ben, sn = simdi(); for (const k in kd) kd[k].bas(); for (const m of MZ) m.a.visible = m.b.visible = false; if (o.asama !== 'oyun' || !B) { izC.bit(0); for (const k in kd) kd[k].bit(false); return; }
    if ((G.izN -= dt) < 0) { G.izN = 1; for (const s of G.L) { const u = Math.hypot(s.x - B.x, s.z - B.z); if (u < 190 && !s.H) { canlan(s, sn); G.yakin.push(s); } else if (u > 240 && s.H && !s.H.includes(G.evc)) { s.H = null; G.yakin = G.yakin.filter(q => q !== s); } } }
    for (const s of G.yakin) suruAdim(s, Math.min(dt, .05), t, sn, B); evcAdim(t); ucAdim(t); izCiz(B, sn, t, z); if (z < 140) for (const s of G.yakin) for (const h of s.H) if (o.gor_(h.x, h.z) > .4 && gorus(h.x, h.z)) kd[h.tur].koy(h, h.boy); for (const k in kd) kd[k].bit(golge);
    let i = 1; for (const w of S().boh) if (w.mz && w !== G.uc?.w && Math.hypot(w.x - B.x, w.z - B.z) < 60 && i < 4 && !G.yakin.some(s => s.H.some(h => h.mz === w && h.hal === 'vur'))) { const yt = G.yakin.some(s => s.H.some(h => h.mz === w)), y = Math.max(0, o.yuk(w.x, w.z)); mzKoy(i++, w.x - Math.sin(w.d) * (yt ? .55 : .62), y + (yt ? .98 : .74), w.z - Math.cos(w.d) * (yt ? .55 : .62), w.d, yt ? -.85 : -.80); }
  };
  void ESYA; return G;
}
