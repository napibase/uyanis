// Parçaların biçimi: parca.js'teki sayılardan kütük, taş, saz, kil, ip, kapı çizer. Yarım yapı, saydam yapı ve taşınan malzeme de buradadır.
import { THREE, KAT, mal, golgeMal, SON } from './temel.js?v=4cd6bd46';
import { Kalip, M, YAPI, YV, YF, kutu, sil, kure, torna, bukum, kaya, uc, dort, zar } from './yapi.js?v=4cd6bd46';
import { KURULUM } from './veri.js?v=4cd6bd46';
import { parcalar, elPlanli, konmus, siradaki } from './parca.js?v=4cd6bd46';
import { bicim2, sadeKoy } from './bicim2.js?v=4cd6bd46';
const KB = Object.fromEntries(KURULUM.map(k => [k.id, k])), V = (x, y, z) => new THREE.Vector3(x, y, z), YUK = V(0, 1, 0);
const KABUK = { k: KAT.mesekabuk, r: '#ffffff', o: .9 }, DAL = { k: KAT.mesekabuk, r: '#cdb597', o: .5 }, KESIK = { k: KAT.kece, r: '#dcb98a', o: .8 }, SAZ = { k: KAT.saz, r: '#ffffff', o: 1.5 }, IP = { k: KAT.dokuma, r: '#c9ac74', o: .2 }, KILR = ['#c39b7c', '#b48b6c', '#cba686'];

/** İki uç arasına çubuk oturtan döndürme */
const ucla = (a, b) => { const d = b.clone().sub(a), L = d.length(); return [new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(YUK, d.divideScalar(L)), V(1, 1, 1)), L]; };
/** Kütük: pürüzlü kabuk, budak izi, uçları halka halka kesik */
export function kutukCiz(K, a, b, r0, r1, no = 1) {
  const [m, L] = ucla(a, b), f = no * 1.7, n = 11, kes = v => { const u = Math.atan2(v.z, v.x), y = v.y, k = 1 + .045 * Math.sin(u * 3 + f + y * .9) + .03 * Math.sin(u * 7 + f * 2) + .05 * Math.exp(-(((y - L * .21 * Math.sin(f)) / .10) ** 2)) * Math.max(0, Math.sin(u + f)); v.x *= k; v.z *= k; };
  K.ekle(bukum(sil(r1, r0, L, n, true), kes), { ...KABUK, yum: 1, r: no % 3 ? '#ffffff' : '#ecdfcf' }, m); for (const s of [-1, 1]) { const r = s > 0 ? r1 : r0; K.ekle(bukum(sil(r * .985, r * .985, .012, n), kes), { ...KESIK, r: no % 2 ? '#e6c698' : '#d9b684' }, m.clone().multiply(M(0, s * (L / 2 + .003), 0))); K.ekle(bukum(sil(r * .52, r * .52, .014, 9), kes), { ...KESIK, r: '#cda271' }, m.clone().multiply(M(0, s * (L / 2 + .004), 0))); }
}
function dalCiz(K, a, b, r0, r1, no) { const [m, L] = ucla(a, b), f = no * 2.3, e = Math.min(.035, L * .016); K.ekle(bukum(new THREE.CylinderGeometry(r1, r0, L, 6, L > 1.2 ? 4 : 2), v => { const t = v.y / L + .5, k = Math.sin(t * Math.PI); v.x += Math.sin(f + t * 5) * e * k; v.z += Math.cos(f * 1.3 + t * 4) * e * k; }), { ...DAL, r: ['#cdb597', '#bfa585', '#d8c3a6'][no % 3] }, m); }
/** Saz demeti: üstü kabarık, alt ucu saçaklı */
function sazCiz(K, ust, alt, en, yon, ka, no) {
  const a = V(...ust), b = V(...alt), y = V(...yon).normalize(), d = b.clone().sub(a), L = d.length(); d.divideScalar(L); y.addScaledVector(d, -y.dot(d)).normalize(); const x = V(0, 0, 0).crossVectors(d, y).normalize(), n = 9, m = 3, r = zar(no * 37 + 11), P = [], G = [];
  const sac = Array.from({ length: n + 1 }, () => r()), kab = Array.from({ length: n + 1 }, (_, i) => { const u = i / n * 2 - 1; return ka * (1 - .62 * u * u) * (.82 + .30 * sac[i]); }), nok = (i, j, alt_) => { const u = i / n - .5, t = j / m, boy = L * t + (j === m ? (sac[i] - .5) * .16 : 0); return a.clone().addScaledVector(x, u * en).addScaledVector(d, boy).addScaledVector(y, alt_ ? -.02 : kab[i] * (.72 + .28 * t)).toArray(); };
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) P.push(...dort(nok(i, j), nok(i + 1, j), nok(i + 1, j + 1), nok(i, j + 1))); for (let i = 0; i < n; i++) { P.push(...dort(nok(i, m), nok(i + 1, m), nok(i + 1, m, 1), nok(i, m, 1))); P.push(...dort(nok(i, m, 1), nok(i + 1, m, 1), nok(i + 1, 0, 1), nok(i, 0, 1))); } for (const i of [0, n]) for (let j = 0; j < m; j++) { const Q = dort(nok(i, j), nok(i, j + 1), nok(i, j + 1, 1), nok(i, j, 1)); P.push(...(i ? [Q[0], Q[2], Q[1], Q[3], Q[5], Q[4]] : Q)); }
  const g = uc(P), k = K.kok, ys = V(0, 0, 0); K.ekle(g, { ...SAZ, r: ['#fff6e2', '#f2e2c2', '#fffaf0', '#e9d6b2'][no % 4], ao: q => { ys.copy(a).applyMatrix4(k); const t = Math.min(1, ys.distanceTo(q) / L); return .62 + .38 * Math.min(1, Math.max(0, (t - .30) / .45)); } });
  // demetin ucu düz kesilmez: saplar bir uzun bir kısa sarkar, üstünde birkaç sap kabarık durur
  const p = [], nn = [], U = [], I = [], C = [], sap = (P0, u, boy, g, c) => { const i = C.length, Q = [P0.clone().addScaledVector(x, -g / 2), P0.clone().addScaledVector(x, g / 2), P0.clone().addScaledVector(u, boy).addScaledVector(x, (r() - .5) * .35 * boy)], w = r() * 2; Q.forEach((q, e) => { p.push(q.x, q.y, q.z); nn.push(y.x, y.y, y.z); U.push(w + (e === 1 ? g : e ? g / 2 : 0), e > 1 ? -boy : 0); C.push(c * (e > 1 ? .9 : 1)); }); I.push(i, i + 1, i + 2); }, yer = (u, t) => { const e = 1 - .62 * (u * 2) ** 2; return a.clone().addScaledVector(x, u * en).addScaledVector(d, L * t).addScaledVector(y, ka * e * .92); }, uc_ = d.clone().addScaledVector(YUK, -.35).normalize(), N = Math.round(en * 46);
  for (let i = 0; i < N; i++) { const u = (i + r()) / N - .5; sap(yer(u, .955), i & 1 ? d : uc_, .07 + .17 * r() ** 1.5, .020 + .018 * r(), .82 + .34 * r()); sap(yer(u, .95).addScaledVector(y, -ka * .6), uc_, .05 + .13 * r(), .020 + .016 * r(), .55 + .2 * r()); if (i % 3 === 0) sap(yer(u * .9, .25 + .6 * r()), d.clone().addScaledVector(y, .10 + .1 * r()).normalize(), .10 + .14 * r(), .016 + .012 * r(), .86 + .34 * r()); }
  K.ham(p, nn, U, I, { ...SAZ, c: C });
}
/** Su küpünün yan çizgisi (yükseklik 0-1, yarıçap): dar taban, geniş omuz, omzunda bir set, kısa boyun, kalın ağız */
const KUP_C = [[0, .185], [.04, .215], [.16, .305], [.32, .39], [.48, .436], [.60, .438], [.655, .428], [.668, .444], [.69, .444], [.703, .418], [.78, .368], [.86, .285], [.905, .255], [.94, .258], [.955, .292], [.985, .300], [1, .288]], KUP_H = 1.02;
const kupR = t => { let i = 1; while (i < KUP_C.length - 1 && KUP_C[i][0] < t) i++; const [a, p] = KUP_C[i - 1], [b, q] = KUP_C[i], u = Math.max(0, Math.min(1, (t - a) / (b - a))); return p + (q - p) * u; };
/** Küpün bir dilimi: elle sarılan kil şeridi. t0-t1 yükseklik, ph açının başı. sap: omuzda kulp */
function kupDilim(K, x, y, z, t0, t1, ph, sap, no) {
  const pr = [t0, ...KUP_C.map(v => v[0]).filter(t => t > t0 + .004 && t < t1 - .004), t1].map(t => new THREE.Vector2(kupR(t), t * KUP_H)), S_ = { k: KAT.siva, r: '#b67c58', o: 1.1, nor: 1, ao: q => { const e = K.kok.elements, h = (q.y - e[13]) / KUP_H, a = Math.atan2(q.x - e[12], q.z - e[14]), l = Math.sin(a * 2 + h * 5.1 + 1.3) * Math.sin(a * 3 - h * 3.7); return (.70 + .30 * Math.min(1, h * 5)) * (l > .35 ? 1 - (l - .35) * .55 : 1); } };
  K.it(M(x, y, z)); K.ekle(new THREE.LatheGeometry(pr, 6, ph, Math.PI / 2), S_); if (t0 < .01) K.ekle(new THREE.LatheGeometry([new THREE.Vector2(.19, .012), new THREE.Vector2(.0001, .012)], 6, ph, Math.PI / 2), { k: KAT.siva, r: '#8f5f43', o: 1.1, nor: 1, ao: .7 });
  if (t0 > .5 && t0 < .6) { const P = [], q = (i, t) => { const a = ph + i * Math.PI / 12, R = kupR(t) + .0075; return [Math.sin(a) * R, t * KUP_H, Math.cos(a) * R]; }; for (let i = 0; i < 6; i++) { const a = i % 2 ? .626 : .546, b = i % 2 ? .546 : .626; P.push(...dort(q(i, a), q(i + 1, b), q(i + 1, b + .024), q(i, a + .024))); } K.ekle(uc(P), { k: KAT.siva, r: '#7a3324', o: 1.2 }); } /* omuzda aşı boyası zikzak */
  if (t1 > .99) { K.ekle(new THREE.LatheGeometry([[.288, 1], [.236, .972], [.225, .91], [.27, .84]].map(([r, t]) => new THREE.Vector2(r, t * KUP_H)), 6, ph, Math.PI / 2), { k: KAT.siva, r: '#8f5f43', o: 1.1, nor: 1, ao: .55 }); K.ekle(new THREE.LatheGeometry([[.29, .845], [.0001, .845]].map(([r, t]) => new THREE.Vector2(r, t * KUP_H)), 6, ph, Math.PI / 2), { k: KAT.kece, r: '#35525e', o: .8, ao: .8 }); }
  if (sap) { const a = ph + Math.PI / 4; K.it(M(Math.sin(a) * .385, .765 * KUP_H, Math.cos(a) * .385, a)); K.ekle(new THREE.TorusGeometry(.078, .021, 7, 12, Math.PI), { k: KAT.siva, r: '#ab7250', o: .8, yum: 1 }, M(0, 0, 0, Math.PI / 2, 0, -Math.PI / 2 + .55)); K.cek(); }
  K.cek();
}
/** Halkanın bir dilimi: tandırın kil şeridi, ocağın kerpici, tezgâhın ağırlığı */
function yayCiz(K, x, y, z, r, a0, a1, boy, ka, tur, no) {
  if (tur === 3) return kupDilim(K, x, y, z, a0, a1, r, ka, no);
  if (tur === 1) { K.ekle(new THREE.TorusGeometry(r, ka, 7, 12), { k: KAT.kece, r: '#a8714c', o: .4, yum: 1 }, M(x, y, z)); return; }
  const n = Math.max(3, Math.round((a1 - a0) / .26)), P = [], q = (u, R, Y) => [x + Math.cos(u) * R, y + Y, z + Math.sin(u) * R], ob = tur === 2 ? 0 : ka * .22, b = tur === 2 ? .008 : .004, e0 = a0 + (tur === 2 ? .012 : 0), e1 = a1 - (tur === 2 ? .012 : 0), Y0 = -boy / 2 + b, Y1 = boy / 2 - b, U = i => e0 + (e1 - e0) * i / n;
  const h = [[r - ka / 2, Y0], [r + ka / 2, Y0], [r + ka / 2 + ob, 0], [r + ka / 2, Y1], [r - ka / 2, Y1], [r - ka / 2 - ob * .4, 0]]; for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const [R0, y0] = h[j], [R1, y1] = h[(j + 1) % 6]; P.push(...dort(q(U(i), R0, y0), q(U(i), R1, y1), q(U(i + 1), R1, y1), q(U(i + 1), R0, y0))); } for (const [u, s] of [[e0, 1], [e1, 0]]) for (let j = 1; j < 5; j++) { const T = [q(u, ...h[0]), q(u, ...h[j]), q(u, ...h[j + 1])]; P.push(...(s ? T : [T[0], T[2], T[1]])); }
  K.ekle(uc(P), tur === 2 ? { k: KAT.siva, r: ['#b3906a', '#a5825c', '#bd9b76'][no % 3], o: .9 } : { k: KAT.siva, r: KILR[no % 3], o: 1.3 });
}
/** Tek parçayı kalıba çizer. yk(x, z): o noktada zemin tabandan ne kadar aşağıda (eksi) */
export function parcaCiz(K, q, yk) {
  if (yk?.uy && q.b !== 'y') { const v = q.v; K.it(M(0, q.b === 'c' ? (yk(v[0], v[2]) + yk(v[3], v[5])) / 2 : yk(v[0], v[2]), 0)); parcaCiz(K, q, null); return K.cek(); }
  if (bicim2(K, q, yk)) return; const v = q.v, no = q.no; if (q.b === 'c') { const dy = yk && v[1] < .1 ? Math.min(0, yk(v[0], v[2])) - .10 : 0, a = V(v[0], v[1] + dy, v[2]), b = V(v[3], v[4], v[5]); if (q.nt) for (let i = 1; i < 8; i++) { const p = a.clone().lerp(b, i / 8.6); K.ekle(sil(.026, .024, .62, 7), DAL, M(p.x, p.y, p.z, 0, Math.PI / 2)); } return q.m === 'kutuk' ? q.is === 'kiris' ? kirisCiz(K, a, b, v[6]) : kutukCiz(K, a, b, v[6], v[7], no) : dalCiz(K, a, b, v[6], v[7], no); }
  if (q.b === 't') { const g = yk && q.a === 0 ? Math.max(0, -yk(v[0], v[2])) : 0, h = v[3] * v[6] * .62, ys = v[6] * (1 + g / (2 * h)); K.it(M(v[0], v[1] - g / 2, v[2], v[5])); K.ekle(bukum(kaya(v[4], v[3], q.m === 'iritas' ? 2 : 1), p => { p.y *= ys; }), { k: KAT.taslik, r: ['#d9d2c5', '#c9c2b5', '#e4ddd0'][no % 3], o: 1.3, ao: p => .62 + .38 * Math.min(1, Math.max(0, (p.y - K.kok.elements[13] + h) / (2 * h))) }); return K.cek(); }
  if (q.b === 's') return sazCiz(K, v.slice(0, 3), v.slice(3, 6), v[6], v.slice(7, 10), v[10], no); if (q.b === 'h') return yayCiz(K, ...v, no);
  if (q.b === 'i') { const [x, y, z, r, yon] = v; if (yon === 2) { for (let i = 0; i < 4; i++) { const X = x + (i - 1.5) * .034, e = .008 * Math.sin(i * 2.3); for (const [cy, h] of [[.128, 0], [-.128, 0]]) K.ekle(kutu(.028, .022, r * 2 - .04), IP, M(X + e, y + cy, z)); for (const s of [-1, 1]) K.ekle(kutu(.028, .25, .022), IP, M(X - e, y, z + s * (r - .02))); } return; } for (let i = 0; i < 4; i++) K.ekle(new THREE.TorusGeometry(r * (1 + .06 * (i % 2)), .011, 5, 12), IP, M(x + (yon ? (i - 1.5) * .018 : 0), y + (yon ? 0 : -.01 * (i % 2)), z + (yon ? 0 : (i - 1.5) * .024), 0, 0, i % 2 ? .5 : -.4)); return; }
  if (q.b === 'z') { const [x, y0, z0, y1, z1, en] = v; for (let i = 0; i < 9; i++) { const X = x - en / 2 + (i + .5) * en / 9, a = V(X, y0, z0), b = V(X, y1, z1), [m, L] = ucla(a, b); K.ekle(kutu(.007, L, .007), { ...IP, r: '#e8ddc4' }, m); } const a = V(x, y0 - .03, z0 + .004), b = V(x, y0 - .60, z0 + (z1 - z0) * .36), [m, L] = ucla(a, b); K.ekle(kutu(en, L, .012), { k: KAT.kilim, r: '#ffffff', o: .8 }, m); return; }
  if (q.b === 'g') { const [x, y, z, r, tur] = v; K.it(M(x, y, z, tur ? .3 : .8)); K.ekle(bukum(kure(r, 20, 12), p => { const u = Math.hypot(p.x, p.z) / r; p.x *= tur ? 1.25 : 1; p.z *= tur ? .55 : .78; p.y *= tur ? .42 : .46; if (!tur && p.y > 0) p.y -= .16 * (1 - u * u); const k = 1 + .03 * Math.sin(p.x * 11 + p.z * 7); p.x *= k; p.z *= k; }), { k: KAT.taslik, r: tur ? '#c4bdb0' : '#d8d1c4', o: 1.1, yum: 1 }); if (!tur) K.ekle(sil(.20, .20, .006, 16), { k: KAT.kum, r: '#efe4cd', o: .5 }, M(.05, .10, .02)); return K.cek(); }
  if (q.b === 'p') { const [x, y, z, w, h] = v; K.it(M(x, y, z)); for (let i = 0; i < 5; i++) K.ekle(bukum(kutu(w / 5 - .008, h - (i * 7 % 3) * .02, .055), p => { p.x += .004 * Math.sin(p.y * 6 + i * 2); }), { k: KAT.kalas, r: ['#e6cdb0', '#d6b996', '#f0dcc2'][i % 3], o: 1.25 }, M(-w / 2 + (i + .5) * w / 5, h / 2, 0)); for (const u of [.28, h - .30]) { K.ekle(kutu(w - .05, .12, .035), { k: KAT.kiris, r: '#cbb091', o: 1.1, d: 1 }, M(0, u, .042)); for (const s of [-1, 1]) K.ekle(sil(.016, .016, .06, 7), KESIK, M(s * w * .36, u, .06, 0, Math.PI / 2)); } for (const u of [.28, h - .30]) K.ekle(new THREE.TorusGeometry(.04, .012, 5, 10), IP, M(-w / 2 - .01, u, .02, 0, 0, 0)); K.ekle(new THREE.TorusGeometry(.055, .012, 6, 12), { ...DAL, r: '#8a6a48' }, M(w * .34, h * .52, .055)); return K.cek(); }
}
/** Uzun kiriş: dört yüzü baltayla düzeltilmiş kütük, balta izli */
function kirisCiz(K, a, b, r) { const [m, L] = ucla(a, b), e = r * 1.72; K.ekle(bukum(new THREE.BoxGeometry(e, L, e, 2, 10, 2), v => { const k = Math.max(Math.abs(v.x), Math.abs(v.z)) / (e / 2), c = Math.abs(v.x) > e * .45 && Math.abs(v.z) > e * .45 ? .90 : 1; v.x *= c * (1 + .018 * Math.sin(v.y * 9 + v.z * 20)); v.z *= c * (1 + .018 * Math.sin(v.y * 7.3 + v.x * 20)); if (k > 2) v.y += 0; }), { k: KAT.kece, r: '#cfa36c', o: 1.1 }, m); }

// ---------- eski modeller: gövde ince dilimlere kesilir, her malzeme payına düşeni getirir ----------
/** Üçgenleri yatay düzlemlerle keser. Döner: göz göz üçgen listesi, aşağıdan yukarı */
function dilimle(K, dy, sek) {
  const o = new Kalip(), G = new Map(), { p, n, u, r, k: kn } = K; let cx = 0, cz = 0, N = p.length / 3; for (let i = 0; i < N; i++) { cx += p[i * 3]; cz += p[i * 3 + 2]; } cx /= N; cz /= N;
  const kes = (L, h, us) => { const c = []; for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length], da = (a[1] - h) * us, db = (b[1] - h) * us; if (da >= 0) c.push(a); if (da >= 0 !== db >= 0) { const t = da / (da - db); c.push(a.map((v, e) => v + (b[e] - v) * t)); } } return c; };
  for (let i = 0; i < N; i += 3) { const T = [0, 1, 2].map(e => { const j = i + e; return [p[j * 3], p[j * 3 + 1], p[j * 3 + 2], u[j * 2], u[j * 2 + 1], n[j * 4], n[j * 4 + 1], n[j * 4 + 2], n[j * 4 + 3], kn[j * 4], kn[j * 4 + 1]]; }), y0 = Math.min(T[0][1], T[1][1], T[2][1]), y1 = Math.max(T[0][1], T[1][1], T[2][1]), a = Math.floor(y0 / dy + 1e-4), b = Math.max(a, Math.ceil(y1 / dy - 1e-4) - 1); for (let k = a; k <= b; k++) { let L = T; if (b > a) { L = kes(L, k * dy, 1); if (L.length > 2) L = kes(L, (k + 1) * dy, -1); if (L.length < 3) continue; } let X = 0, Z = 0; for (const q of L) { X += q[0]; Z += q[2]; } const s = Math.floor(((Math.atan2(Z / L.length - cz, X / L.length - cx) / 6.28319) + 1.001) % 1 * sek), an = k * 64 + s; (G.get(an) || G.set(an, []).get(an)).push([L, i]); } }
  const H = [...G.keys()].sort((a, b) => a - b).map(an => { const bas = o.p.length / 3; for (const [L, i] of G.get(an)) for (let e = 1; e < L.length - 1; e++) for (const q of [L[0], L[e], L[e + 1]]) { o.p.push(q[0], q[1], q[2]); o.u.push(q[3], q[4]); o.n.push(q[5], q[6], q[7], q[8]); o.r.push(r[i * 4], r[i * 4 + 1], r[i * 4 + 2], r[i * 4 + 3]); o.k.push(q[9], q[10], kn[i * 4 + 2], kn[i * 4 + 3]); } return [bas, o.p.length / 3]; }); return [o, H];
}
const HZ = {};
/** Yapının kalıbı ve her parçanın köşe aralığı. yk verilirse taban taşları yamaca iner (o zaman saklanmaz) */
export function parcaKalip(id, yk, ozel, sade) {
  const hz = id + (sade ? '_s' : ''); if (!yk && !ozel && HZ[hz]) return HZ[hz]; sadeKoy(sade ? 1 : 0); const L = parcalar(id), K = new Kalip(), A = []; if (elPlanli(id)) for (const q of L) { const b = K.p.length / 3; parcaCiz(K, q, yk); A.push([[b, K.p.length / 3]]); }
  else { const h = new Kalip(); ozel ? ozel(h) : YAPI[KB[id].m](h); const [, , , r] = h.kure(); let k = null; for (const [d, s] of [[r / 7, 8], [r / 11, 12], [r / 16, 16], [r / 24, 24], [r / 36, 32], [r / 60, 40]]) { k = dilimle(h, d, s); if (k[1].length >= L.length * 1.15) break; } const [o, H] = k, n = L.length; for (let i = 0; i < n; i++) A.push(H.slice(Math.floor(i * H.length / n), Math.floor((i + 1) * H.length / n))); K.p = o.p; K.n = o.n; K.u = o.u; K.r = o.r; K.k = o.k; }
  const y = { K, A, L }; sadeKoy(0); if (!yk && !ozel) HZ[hz] = y; return y;
}
for (const k of KURULUM) if (k.m.startsWith('p_')) YAPI[k.m] = K => { K.kat(parcaKalip(k.id, null, null, 1).K); };

// ---------- yarım yapı ----------
/** Saydam yapı: soluk altın, kenarı parlak. uHay: taban, kenar, parlaklık, yer uygun değilse 1 */
const HF = `varying vec3 vP,vN,vC; varying vec2 vU,vW; varying float vK,vA,vG,vY; uniform vec4 uHay;
void main(){ vec3 v=normalize(uKam-vP), n=normalize(vN); float f=pow(1.-abs(dot(n,v)),1.7), g=dot(uGunR*.30*vG+uGokR*.55,vec3(.333));
  vec3 c=mix(vec3(1.,.60,.18),vec3(1.,.84,.50),f); if(uHay.w>.5) c=mix(vec3(.95,.16,.07),vec3(1.,.42,.28),f); c*=(.55+.55*g)*uHay.z; gl_FragColor=vec4(ton(pus(c,vP)),clamp(uHay.x+uHay.y*f,0.,1.)*smoothstep(1.2,6.5,length(uKam-vP))); }`;
const U0 = () => ({ uInsa: { value: new THREE.Vector4(999, 0, 0, 0) }, uIsi: { value: 0 }, uDon: { value: new THREE.Vector2(0, -99) } });
/** Şantiye: konan parçalar gerçek, ötekiler saydam, sıradaki parlak. Üçü de aynı köşeleri çizer, yalnız sıra dizisi değişir */
export class Santiye {
  constructor(sahne, golgeS, id, yk, ozel) {
    this.id = id; const { K, A, L } = parcaKalip(id, yk, ozel); this.A = A; this.L = L; this.sahne = sahne; this.golgeS = golgeS; const g = K.geo(), N = K.p.length / 3; this.N = N; const ek = { uKon: { value: this.yer = V(0, 0, 0) }, ...U0() }; this.uK = ek; this.uH = { uKon: ek.uKon, uDon: ek.uDon, uHay: { value: new THREE.Vector4(.10, .42, 1, 0) } }; this.uS = { uKon: ek.uKon, uDon: ek.uDon, uHay: { value: new THREE.Vector4(.50, .45, 1.35, 0) } };
    this.ix = new THREE.BufferAttribute(new Uint32Array(N), 1); const kur = () => { const q = new THREE.BufferGeometry(); for (const a in g.attributes) q.setAttribute(a, g.attributes[a]); q.setIndex(this.ix); q.setDrawRange(0, 0); return q; }, ekle = (S, m, sr) => { const o = new THREE.Mesh(kur(), m); o.frustumCulled = false; if (sr) o.renderOrder = sr; S.add(o); return o; };
    this.k = ekle(sahne, mal(YV, YF, ek, { side: THREE.DoubleSide })); this.h = ekle(sahne, mal(YV, HF, this.uH, { transparent: true, depthWrite: false, side: THREE.DoubleSide }), 7); this.s = ekle(sahne, mal(YV, HF, this.uS, { transparent: true, depthWrite: false, side: THREE.DoubleSide }), 7.1); this.b = ekle(golgeS, golgeMal(YV, YF, ek)); this.g = g; this.kur(null); this.goster(true);
    this.orta = A.map(R => { let x = 0, y = 0, z = 0, n = 0; for (const [a, b] of R) for (let i = a; i < b; i++) { x += K.p[i * 3]; y += K.p[i * 3 + 1]; z += K.p[i * 3 + 2]; n++; } return n ? [x / n, y / n, z / n] : [0, 0, 0]; }); this.yari = A.map((R, i) => { const c = this.orta[i]; let u = 0; for (const [a, b] of R) for (let j = a; j < b; j++) u = Math.max(u, Math.hypot(K.p[j * 3] - c[0], K.p[j * 3 + 2] - c[2])); return u; }); this.boy = K.p.reduce((t, v, i) => i % 3 === 1 ? Math.max(t, v) : t, 0);
  }
  /** Köşe sırası: önce konanlar, sonra sıradakiler, sonra kalan. p null: hepsi saydam. sec: parlayacak parçanın numarası */
  kur(p, sec = -1) { const X = this.ix.array; let o = 0; const yaz = R => { for (const [a, b] of R) for (let i = a; i < b; i++) X[o++] = i; }; for (const q of this.L) if (p && konmus(p, q.no)) yaz(this.A[q.no]); const n1 = o; if (sec >= 0) yaz(this.A[sec]); const n2 = o; const as = p && KB[this.id].eser && KB[this.id].r > 5 ? siradaki(this.id, p)[0]?.a : undefined; for (const q of this.L) if (q.no !== sec && !(p && konmus(p, q.no)) && (as === undefined || q.a === as)) yaz(this.A[q.no]); const n3 = o; /* büyük eserde yalnız sıradaki aşama saydam görünür: içine girince göz perdelenmez */ this.ix.needsUpdate = true; this.k.geometry.setDrawRange(0, n1); this.b.geometry.setDrawRange(0, n1); this.s.geometry.setDrawRange(n1, n2 - n1); this.h.geometry.setDrawRange(n2, n3 - n2); this.n = [n1, n2 - n1, n3 - n2]; this.goster(this.v, this.gv); }
  goster(v, g = v) { this.v = v; this.gv = g; const n = this.n || [0, 0, 0]; this.k.visible = !!v && n[0] > 0; this.s.visible = !!v && n[1] > 0; this.h.visible = !!v && n[2] > 0; this.b.visible = !!g && n[0] > 0; }
  sil() { for (const o of [this.k, this.h, this.s]) { this.sahne.remove(o); o.geometry.dispose(); o.material.dispose(); } this.golgeS.remove(this.b); this.b.geometry.dispose(); this.b.material.dispose(); this.g.dispose(); }
}
// ---------- elde ve yerde duran malzeme ----------
/** Taşınan malzemenin modeli: ortası sıfır, uzunu z boyunca */
export const TASI3 = {
  kutuk: K => kutukCiz(K, V(0, 0, -.98), V(0, 0, .98), .125, .115, 4),
  iritas: K => K.ekle(bukum(kaya(4, .25, 2), v => { v.y *= .8; }), { k: KAT.taslik, r: '#d9d2c5', o: 1.2 }),
  kiris: K => kirisCiz(K, V(0, 0, -2.3), V(0, 0, 2.3), .125),
  kapi: K => { K.it(M(0, -.05, -.83, 0, Math.PI / 2)); parcaCiz(K, { b: 'p', v: [0, 0, 0, .94, 1.66], no: 0 }); K.cek(); },
};

// ---------- mülk levhası ----------
/** Levhanın yeri: [x, y, z, yön, en, direkli mi]. Direksiz olan kapının yanında duvara çakılıdır */
export const LEVHA_Y = { p_kerpicev: [1.36, 1.46, 2.27, 0, 1.06, 0], p_avlulu: [1.36, 1.46, .57, 0, 1.06, 0], p_kulube: [1.50, 1.42, 2.24, 0, 1.36, 0], p_cadir: [1.62, .86, 2.06, .28, .92, 1], ev2: [-.22, 1.62, 1.80, 0, .92, 0], cadir: [2.62, .86, 2.18, .3, .92, 1], ev1: [.76, 1.98, 2.33, 0, .98, 0], ev0: [.36, 1.72, 2.64, 0, 1.06, 0], sergi: [0, .50, 0, 0, .66, 1] };
const LF = `varying vec3 vP,vN,vC; varying vec2 vU,vW; varying float vK,vA,vG,vY; uniform sampler2D uLv;
void main(){ vec4 t=texture2D(uLv,vU); if(t.a<.02) discard; vec3 n=normalize(vN), c=lin(t.rgb); float g=golge(vP,dot(n,uL))*vG; vec3 r=isik(c,n,vP,g,1.); gl_FragColor=vec4(ton(pus(r,vP)),t.a); }`;
/** Yazı tuvali: derinin üstüne dağlanmış, ahşaba oyulmuş, taşa kazılmış harfler */
function yaziTuval(yz, tur) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 144; const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; let b = 74; do x.font = `700 ${b}px EM, serif`; while (x.measureText(yz).width > 440 && (b -= 3) > 24);
  const [koyu, acik] = { deri: ['#2a130aee', '#d9a87440'], ahsap: ['#1d0d04', '#ffe9c0b0'], tas: ['#38332cf0', '#ffffff66'] }[tur]; x.fillStyle = acik; x.fillText(yz, 256 + 1.5, 76 + 2.5); x.fillStyle = koyu; x.fillText(yz, 256, 75); return c;
}
/** Levhanın tahtası ile direkleri; yazısı ayrıdır */
export function levhaCiz(K, en, ly, direk, tur) {
  const boy = en * .30; if (direk) for (const s of [-1, 1]) K.ekle(sil(.026, .034, ly + boy, 7), DAL, M(s * (en / 2 - .07), (ly + boy) / 2 - .06, -.035)); K.it(M(0, ly, 0));
  if (tur === 'deri') { K.ekle(bukum(new THREE.PlaneGeometry(en, boy * 1.12, 14, 5), v => { const u = v.x / en * 2; v.z += .010 * Math.sin(v.x * 11) - .02 * u * u; v.y += .012 * Math.sin(v.x * 17 + 1) * Math.sign(v.y); }), { k: KAT.kece, r: '#b98a5c', o: .7, yum: 1 }); for (const s of [-1, 1]) for (const e of [-1, 1]) K.ekle(new THREE.TorusGeometry(.028, .007, 5, 9), IP, M(s * (en / 2 - .05), e * boy * .44, .006, 0, Math.PI / 2)); }
  else { const t = tur === 'tas'; K.ekle(bukum(new THREE.BoxGeometry(en, boy, .045, 8, 2, 1), v => { v.x += .006 * Math.sin(v.y * 40); v.y += .005 * Math.sin(v.x * 21); }), t ? { k: KAT.taslik, r: '#e4ddd0', o: .9 } : { k: KAT.kece, r: '#d2a368', o: .9 }, M(0, 0, -.022)); for (const s of [-1, 1]) K.ekle(sil(.014, .014, .02, 7), t ? KESIK : { ...DAL, r: '#5a3d26' }, M(s * (en / 2 - .055), 0, .008, 0, Math.PI / 2)); }
  K.cek();
}
export class Levha {
  /** q: yapının kaydı, y: tabanı, m: modelinin adı, yk: zemin */
  constructor(sahne, golgeS, q, y, m, yz, tur, yuk) {
    const [lx, ly, lz, d, en, direk] = LEVHA_Y[m] || LEVHA_Y.p_cadir, boy = en * .30, K = new Kalip(), co = Math.cos(q.d), si = Math.sin(q.d), X = q.x + co * lx + si * lz, Z = q.z + co * lz - si * lx, Y0 = direk ? yuk(X, Z) - .02 : y, a = q.d + d; this.sahne = sahne; this.golgeS = golgeS;
    const ek = { uKon: { value: V(X, Y0, Z) }, ...U0() }; if (!q.yalin) { K.it(M(0, 0, 0, a)); levhaCiz(K, en, ly, direk, tur); K.cek(); const g = this.g = K.geo(); this.a = new THREE.Mesh(g, mal(YV, YF, ek, { side: THREE.DoubleSide })); this.b = new THREE.Mesh(g, golgeMal(YV, YF, ek)); }
    const t = this.t = new THREE.CanvasTexture(yaziTuval(yz, tur)); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.premultiplyAlpha = false; t.colorSpace = THREE.NoColorSpace;
    const w = this.w = new THREE.BufferGeometry(), c = Math.cos(a), s = Math.sin(a), P = [], N = [], Uu = [], e2 = en * .47, b2 = e2 * 144 / 512, z = .012, KO = [[-e2, -b2, 0, 1], [e2, -b2, 1, 1], [e2, b2, 1, 0], [-e2, -b2, 0, 1], [e2, b2, 1, 0], [-e2, b2, 0, 0]]; for (const [x, yy, u, v] of KO) { P.push(c * x + s * z, ly + yy, c * z - s * x); N.push(s * 127, 0, c * 127, 127); Uu.push(u, v); } w.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); w.setAttribute('nor4', new THREE.BufferAttribute(Int8Array.from(N), 4, true)); w.setAttribute('uv', new THREE.Float32BufferAttribute(Uu, 2)); w.setAttribute('renk', new THREE.BufferAttribute(new Uint8Array(24).fill(255), 4, true));
    this.y = new THREE.Mesh(w, mal(YV, LF, { uKon: ek.uKon, uDon: ek.uDon, uLv: { value: t } }, { transparent: true, depthWrite: false, side: THREE.DoubleSide, premultipliedAlpha: false })); this.y.renderOrder = 6.5; for (const o of [this.a, this.b, this.y]) if (o) o.frustumCulled = false; if (this.a) { sahne.add(this.a); golgeS.add(this.b); } sahne.add(this.y); this.konum = [X, Y0 + ly, Z];
  }
  goster(v, g) { this.y.visible = v; if (this.a) { this.a.visible = v; this.b.visible = v && g; } }
  sil() { this.sahne.remove(this.y); if (this.a) { this.sahne.remove(this.a); this.golgeS.remove(this.b); this.a.material.dispose(); this.b.material.dispose(); this.g.dispose(); } this.y.material.dispose(); this.t.dispose(); this.w.dispose(); }
}
