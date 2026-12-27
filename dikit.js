// Yontulan dikilitaş: önce kütüklerin üstünde yatan ham blok, yontuldukça biçimini alır; sonra iplerle ağır ağır ayağa kalkar.
import { THREE, KAT, mal, golgeMal } from './temel.js?v=06505c85';
import { Kalip, M, YV, YF, sil, bukum, uc, dort } from './yapi.js?v=06505c85';
import * as PR from './parca.js?v=06505c85';
import { dikilitasCiz } from './bicim2.js?v=06505c85';
const yum = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, HB = .5, IPN = 6, SG = 6;
const U0 = () => ({ uKon: { value: new THREE.Vector3() }, uInsa: { value: new THREE.Vector4(999, 0, 0, 0) }, uIsi: { value: 0 }, uDon: { value: new THREE.Vector2(0, 0) } });
/** Taşın ölçüleri ve hangi yana yattığı: çevredekiler halka boyunca, ortadakiler kapıya doğru yatar */
const olcu = v => { const boy = v[4], bu = v[5] > 10, ka = boy * (bu ? .115 : .118), en = boy * (bu ? .30 : .325); return { boy, bu, ka, en, pv: (bu ? en : ka) / 2, yon: bu ? -Math.PI / 2 : 0 }; };
export class DikitM {
  constructor(o, sahne, golgeS, gs) { this.o = o; this.sahne = sahne; this.golgeS = golgeS; this.gs = gs; this.L = new Map(); this.gz = 0; }
  /** Yatma eksenindeki yerel noktayı dünyaya çevirir: a yatış yönünde, b yanda (metre) */
  yer(q, w, a, b) { const v = w.v, k = olcu(v), y = v[3] + k.yon, x = v[0] + Math.cos(y) * a + Math.sin(y) * b, z = v[2] + Math.cos(y) * b - Math.sin(y) * a, c = Math.cos(q.d), s = Math.sin(q.d); return [q.x + c * x + s * z, q.z + c * z - s * x]; }
  /** Taşı dikerken i. kişinin ipe asıldığı yer: taşın yattığı yanın tersinde */
  cekYer(q, w, i) { const k = olcu(w.v), a = -(k.boy * .52 + .95 + Math.floor(i / 2) * .95), b = (k.bu ? 0 : .55) + (i % 2 ? .62 : -.32); return this.yer(q, w, a, b); }
  kur(q, w, ham) {
    const k = olcu(w.v), K = new Kalip(), ek = U0(), mk = K => { const g = K.geo(), a = new THREE.Mesh(g, mal(YV, YF, ek, { side: THREE.DoubleSide })), b = new THREE.Mesh(g, golgeMal(YV, YF, ek)); a.frustumCulled = b.frustumCulled = false; this.sahne.add(a); this.golgeS.add(b); return { a, b, g, ek }; }; K.it(M(-k.pv, 0, 0, k.bu ? Math.PI / 2 : 0)); dikilitasCiz(K, [0, 0, 0, 0, k.boy, w.v[5]], ham); K.cek(); const T = mk(K);
    const ek2 = U0(), J = new Kalip(), AH = { k: KAT.mesekabuk, r: '#cdb597', o: .7 }; for (let i = 0; i < 5; i++) J.ekle(bukum(sil(.10, .10, (k.bu ? k.ka : k.en) + 1.1, 9), v => { v.x += .01 * Math.sin(v.y * 5 + i); }), AH, M(.35 + i * (k.boy - .5) / 4, .10, 0, 0, Math.PI / 2)); for (const s of [-1, 1]) J.ekle(sil(.07, .08, k.boy * .96, 8), { ...AH, r: '#b89f80' }, M(k.boy / 2, .24, s * (k.bu ? k.ka : k.en) * .34, 0, 0, Math.PI / 2)); const g2 = J.geo(), a2 = new THREE.Mesh(g2, mal(YV, YF, ek2, { side: THREE.DoubleSide })); a2.frustumCulled = false; this.sahne.add(a2);
    return { ...T, ham, k, J: a2, ek2, w };
  }
  sil(e) { for (const m of [e.a, e.J]) { this.sahne.remove(m); m.geometry.dispose(); m.material.dispose(); } this.golgeS.remove(e.b); e.b.material.dispose(); }
  ipKur() { const n = IPN * SG * 18, g = new THREE.BufferGeometry(), at = (ad, a) => { a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(ad, a); }; at('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); at('nor4', new THREE.BufferAttribute(new Int8Array(n * 4), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); const r = new Uint8Array(n * 4); for (let i = 0; i < n; i++) r.set([201, 172, 116, KAT.dokuma], i * 4); g.setAttribute('renk', new THREE.BufferAttribute(r, 4, true)); this.ipE = U0(); this.ipE.uDon.value.y = -99; const m = this.ip = new THREE.Mesh(g, mal(YV, YF, this.ipE, { side: THREE.DoubleSide })); m.frustumCulled = false; m.visible = false; this.sahne.add(m); }
  /** Taşın tepesinden çekenlerin eline inen ipler. U_: [[tepe noktası], [el noktası]] */
  ipCiz(U_) {
    if (!this.ip) { if (!U_.length) return; this.ipKur(); } const m = this.ip; m.visible = U_.length > 0; if (!m.visible) return; const P = m.geometry.attributes.position, N = m.geometry.attributes.nor4, [X, , Z] = U_[0][0]; this.ipE.uKon.value.set(X, 0, Z); let j = 0; const R = .016, yaz = (p, n) => { P.array[j * 3] = p[0] - X; P.array[j * 3 + 1] = p[1]; P.array[j * 3 + 2] = p[2] - Z; N.array[j * 4] = n[0] * 127; N.array[j * 4 + 1] = n[1] * 127; N.array[j * 4 + 2] = n[2] * 127; N.array[j * 4 + 3] = 127; j++; };
    for (const [a, b] of U_.slice(0, IPN)) { const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, y1 = [-dz / l, 0, dx / l], nok = i => { const t = i / SG; return [a[0] + dx * t, a[1] + (b[1] - a[1]) * t - .10 * Math.sin(t * Math.PI), a[2] + dz * t]; }, hal = i => { const c = nok(i); return [0, 1, 2].map(q => { const u = q * 2.094, n = [y1[0] * Math.cos(u), Math.sin(u), y1[2] * Math.cos(u)]; return [[c[0] + n[0] * R, c[1] + n[1] * R, c[2] + n[2] * R], n]; }); }; for (let i = 0; i < SG; i++) { const A = hal(i), B = hal(i + 1); for (let q = 0; q < 3; q++) { const r = (q + 1) % 3; for (const e of [A[q], A[r], B[r], A[q], B[r], B[q]]) yaz(...e); } } } m.geometry.setDrawRange(0, j); P.needsUpdate = N.needsUpdate = true;
  }
  adim(dt, t, z) {
    const o = this.o, gor = new Set(), IP = []; let kalkan = false; if (z < 90) for (const q of this.gs.kalan()) if (q.em && Math.hypot(q.x - o.ben.x, q.z - o.ben.z) < 90) for (const no in q.em) {
      const w = PR.parcalar(q.t)[no]; if (w?.is !== 'dikit') continue; const an = `${q.x}:${q.z}:${no}`, e = q.em[no] / PR.gerekP(w), ham = e < HB; gor.add(an); let m = this.L.get(an); if (m && m.ham !== ham) { this.sil(m); m = null; } if (!m) { m = this.kur(q, w, ham); this.L.set(an, m); o.golgeZor(); } const { k } = m, M_ = this.gs.mesh(q), y0 = M_ ? M_.yer.y : o.yuk(q.x, q.z), h = Math.max(0, (e - 1 + PR.DIKME) / PR.DIKME), cek = this.gs.is_ && this.gs.is_.w === w && t - this.gs.is_.t < .4, hd = yum(0, 1, h), sal = cek && h > 0 ? .012 * Math.sin(t * 5.2) * (1 - h) : 0; m.a_ = m.a_ === undefined ? hd : m.a_ + (hd - m.a_) * Math.min(1, dt * 4); const ac = -Math.PI / 2 * (1 - m.a_) + sal, [X, Z] = this.yer(q, w, k.pv, 0), yn = q.d + w.v[3] + k.yon;
      m.ek.uKon.value.set(X, y0 + .33 * Math.max(0, 1 - m.a_ * 5) + .02, Z); m.ek.uDon.value.set(ac, yn); m.ek2.uKon.value.set(X, y0 + .01, Z); m.ek2.uDon.value.set(0, yn); m.J.visible = m.a_ < .2; if (h > 0 && h < 1) { kalkan = true; const T = [X + Math.cos(yn) * -Math.sin(ac) * k.boy * .94, y0 + Math.cos(ac) * k.boy * .94 + .2, Z - Math.sin(yn) * -Math.sin(ac) * k.boy * .94], el = p => { const a = p.yer(8), b = p.yer(12); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; }; if (cek && o.ben.P) IP.push([T, el(o.ben)]); for (const u of this.gs.usta) if (u.q === q && u.hal === 'yan' && u.p.a.visible && u.p.P) IP.push([T, el(u.p)]); }
    }
    for (const [an, m] of this.L) if (!gor.has(an)) { this.sil(m); this.L.delete(an); o.golgeZor(); } this.ipCiz(IP); if (kalkan && (this.gz -= dt) < 0) { this.gz = .9; o.golgeZor(); }
  }
}
void uc; void dort;
