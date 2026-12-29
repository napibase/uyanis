// Oduncunun kütüğü: yarma takozu, üstündeki tomruk, vuruşta ikiye ayrılıp iki yana düşen parçalar, çevresinde birikmiş yarma odun
import { THREE, KAT } from './temel.js?v=4cd6bd46';
import { Kalip, M, sil, bukum, sabitMesh } from './yapi.js?v=4cd6bd46';
const YUZ = { k: KAT.tahta, r: '#e9c793', o: .55 }, KAB = { k: KAT.mesekabuk, r: '#b9a184', o: .55, yum: 1 }, OZ = 6.28318;
/** Yarım ya da çeyrek tomruk: kabuğu dışta, yarılan yüzü içte. a: açı payı, h: boy */
function dilim(r, h, a, to) {
  const n = Math.max(4, Math.round(a / .45)), P = [], X = [], K = i => { const t = -a / 2 + a * i / n, q = r * (1 + .05 * Math.sin(t * 3 + to) + .03 * Math.sin(t * 7 + to * 2)); return [Math.cos(t) * q, Math.sin(t) * q]; }, dis = new THREE.BufferGeometry(), ic = new THREE.BufferGeometry(), Q = [], uz = (x, z) => .012 * Math.sin(x * 40 + to) + .008 * Math.sin(z * 55 + to * 3);
  for (let i = 0; i <= n; i++) { const [x, z] = K(i); P.push(x, 0, z, x, h + uz(x, z), z); if (i < n) { const o = i * 2; X.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); } } dis.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); dis.setIndex(X);
  for (let i = 0; i < n; i++) { const [a0, b0] = K(i), [a1, b1] = K(i + 1); Q.push(0, h, 0, a1, h + uz(a1, b1), b1, a0, h + uz(a0, b0), b0, 0, 0, 0, a0, 0, b0, a1, 0, b1); } for (const [i, t] of [[0, 0], [n, 1]]) { const [x, z] = K(i), y = h + uz(x, z), m = [x / 2 + (t ? .006 : -.004), h * .5, z / 2 + .007]; const S = [[0, 0, 0], [x, 0, z], [x, y, z], [0, h, 0]]; for (let e = 0; e < 4; e++) { const u = S[e], w = S[(e + 1) % 4]; t ? Q.push(...m, ...w, ...u) : Q.push(...m, ...u, ...w); } }
  { const m = [r * .42, h / 2, 0]; for (let i = 0; i < Q.length; i += 9) { const u = [0, 1, 2].map(e => Q[i + 3 + e] - Q[i + e]), v = [0, 1, 2].map(e => Q[i + 6 + e] - Q[i + e]), nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0]; if (nx * (Q[i] - m[0]) + ny * (Q[i + 1] - m[1]) + nz * (Q[i + 2] - m[2]) < 0) for (let e = 0; e < 3; e++) { const t = Q[i + 3 + e]; Q[i + 3 + e] = Q[i + 6 + e]; Q[i + 6 + e] = t; } } } ic.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); return [dis, ic];
}
const koy = (K, r, h, a, to, m) => { const [d, i] = dilim(r, h, a, to); K.ekle(d, KAB, m); K.ekle(i, YUZ, m); };
const LH = .295, TAKOZ = .37; // tomruğun ve takozun boyu
/** Yerde duran takım: takoz ve dağınık yarma odunlar. K: kalıp */
export function takozCiz(K) {
  const lob = v => { const a = Math.atan2(v.z, v.x), k = 1 + .06 * Math.sin(a * 5 + 1) + .04 * Math.sin(a * 9 + 2) + .10 * Math.max(0, 1 - v.y / .2 - .9); v.x *= k; v.z *= k; }; K.ekle(bukum(sil(.262, .285, TAKOZ, 18, true), lob), { ...KAB, o: .9, ao: q => .55 + .45 * Math.min(1, q.y / .2) }, M(0, TAKOZ / 2 - .01, 0));
  K.ekle(bukum(sil(.258, .262, .012, 18), v => { lob(v); v.y += .006 * Math.sin(v.x * 30) + .005 * Math.sin(v.z * 37 + 1); }), { k: KAT.tahta, r: '#c79f6c', o: .8 }, M(0, TAKOZ - .010, 0)); for (const [r, c] of [[.205, '#b28652'], [.135, '#a87a47'], [.06, '#8f6338']]) K.ekle(sil(r, r, .004, 16), { k: KAT.tahta, r: c, o: .5 }, M(.012, TAKOZ - .002, -.008)); for (const [x, z, d] of [[.03, .02, .5], [-.06, .05, 1.9], [.07, -.08, 2.6]]) K.ekle(sil(.004, .004, .16, 4), { k: KAT.tahta, r: '#5b3d22', o: .5 }, M(x, TAKOZ, z, d, 0, Math.PI / 2));
  const R = [[.62, .30, .4], [.74, -.22, 2.1], [-.58, .46, 1.2], [-.70, .10, 2.8], [.50, .66, .1], [-.40, .78, 2.3], [.86, .12, 1.0], [-.86, .52, .2], [.36, -.62, 1.7]]; R.forEach(([x, z, d], i) => koy(K, .088 + (i % 3) * .008, .27 + (i % 4) * .018, i % 2 ? Math.PI : Math.PI / 2, i * 1.7, M(x, .045 + (i % 2) * .004, z, d, 0, Math.PI / 2 - .04).multiply(M(0, 0, 0, i * 2.1))));
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .30 + .55 * ((i * .618) % 1); K.ekle(bukum(sil(.018, .012, .05, 4), v => { v.z *= .25; }), { k: KAT.tahta, r: i % 3 ? '#e0bb84' : '#c99c62', o: .4 }, M(Math.cos(a) * r, .008, Math.sin(a) * r, i, 0, 1.45)); } // yongalar
}
/** Oduncunun önündeki tomruk: iki yarım yan yana durur, vuruşta ayrılıp iki yana devrilir. T: hareketin kaydı (vuruş payı, tomruğun yeri) */
export class Yarma {
  constructor(sahne, golgeS, T, x, y, z) {
    this.T = T; this.son = 0; this.o = 0; this.ek = 0; this.L = [0, 1, 2, 3].map(i => { const K = new Kalip(); koy(K, .105, LH, Math.PI, 4.2 + (i % 2) * 9, M(0, 0, 0)); const m = sabitMesh(sahne, golgeS, K, new THREE.Vector3(x, y, z), 1, true); m.goster(false); return m; });
  }
  /** p: oduncu; yk(x, z): yerin yüksekliği; gor: çizilsin mi. Yere düşen yarımlar bir sonraki vuruşa kadar orada kalır */
  bas(p, yk, gor, dt) {
    const T = this.T, is = p.poz === 'yar' && p.yarU !== undefined; if (is) { if (p.yarU < this.o - 1e-6) this.ek = Math.floor(this.son) + 1; this.o = p.yarU; this.son = p.yarU + this.ek; } else if (this.son % 1 > T.vur) this.son = Math.min(Math.floor(this.son) + .9999, this.son + dt * T.fps / T.n); const u = this.son, tur = Math.floor(u), g = (u - tur - T.vur) * T.n / T.fps, sn = T.n / T.fps, [kx, , kz] = T.kutuk, h = p.ac0 ?? p.ac, c = Math.cos(h), s = Math.sin(h), X = p.x0 + c * kx + s * kz, Z = p.z0 + c * kz - s * kx, y0 = yk(X, Z);
    for (let i = 0; i < 4; i++) {
      const m = this.L[i], yan = i % 2 ? Math.PI : 0, cift = i >> 1, t = cift ? (g < 0 && tur > 0 ? sn + g : -1) : g; m.goster(gor && (!cift || t >= 0)); if (!gor || cift && t < 0) continue; const ac = h + yan, k = m.u.uKon.value, d = m.u.uDon.value; // 0-1: takozun üstündeki, 2-3: bir önceki vuruştan yerde yatan
      if (t < 0) { k.set(X, y0 + TAKOZ, Z); d.set(0, ac); continue; }
      const e = Math.min(1, t / .42), q = Math.min(1, t / .56), f = .012 + (.40 + .05 * Math.sin((cift ? tur - 1 : tur) * 2.3 + i % 2)) * (1 - (1 - e) ** 2), px = X + Math.cos(ac) * f, pz = Z - Math.sin(ac) * f; k.set(px, e < 1 ? y0 + TAKOZ * (1 - e * e) + .10 * e * e + .07 * Math.sin(e * 3.14) : yk(px, pz) + .098, pz); d.set(-1.545 * q * q * (3 - 2 * q), ac);
    }
  }
}
