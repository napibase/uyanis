// Uyanış Adası: çarpma alanı. Gördüğün neyse seni durduran odur: her katının yeri kendi modelinden çıkarılır.
// Dünya 16 metrelik parçalara bölünür. Parça ilk gerektiğinde kurulur: 20 cm'lik gözlerde katı, çatı yüksekliği, basılacak yüz ve en yakın katıya uzaklık.
export const GOZ = .2, PB = 16, PN = 80, MENZIL = 2; const YAR = 2048, PS = 256, PE = 768, YOK = -1e4, KY = 63; // KY: uzaklık bir baytta durur
const ALT = .30, UST = 1.65; // dizin altındaki taşa basılır, başın üstündeki saçağın altından geçilir

/** Üçgen yığınından kalıp. P: x, y, z üçlüleri. zemin(x, z): aynı düzlemde yerin yüksekliği. o.disk: [x, z, r] dolu sayılacak daire, o.acik: içi doldurulmaz */
export function kalipla(P, i0 = 0, i1 = P.length, zemin = () => 0, o = {}) {
  let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (let i = i0; i < i1; i += 3) { const x = P[i], z = P[i + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; } for (const [x, z, r] of o.disk || []) { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); z0 = Math.min(z0, z - r); z1 = Math.max(z1, z + r); }
  if (x1 < x0) return null; const X = Math.floor(x0 / GOZ) - 1, Z = Math.floor(z0 / GOZ) - 1, w = Math.floor(x1 / GOZ) + 2 - X, d = Math.floor(z1 / GOZ) + 2 - Z, dolu = new Uint8Array(w * d), tepe = new Float32Array(w * d).fill(YOK), taban = new Float32Array(w * d).fill(YOK), renk = o.renk ? new Uint32Array(w * d) : null; let tb = false;
  for (let i = i0; i < i1; i += 9) { if (o.sn && o.sn[i / 9] & 1) continue; // ince işçilik çarpmaz
    const ax = P[i], ay = P[i + 1], az = P[i + 2], ux = P[i + 3] - ax, uy = P[i + 4] - ay, uz = P[i + 5] - az, vx = P[i + 6] - ax, vy = P[i + 7] - ay, vz = P[i + 8] - az, ny = uz * vx - ux * vz, nl = Math.hypot(uy * vz - uz * vy, ny, ux * vy - uy * vx); if (nl < 1e-9) continue;
    const en = Math.max(Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz), Math.hypot(ux - vx, uy - vy, uz - vz)), k = Math.min(240, Math.max(1, Math.ceil(en / (GOZ * .55)))), yatik = Math.abs(ny) / nl > .55, ri = i / 3 * 4, rk = renk ? (o.renk[ri] << 16 | o.renk[ri + 1] << 8 | o.renk[ri + 2]) + o.renk[ri + 3] * 16777216 : 0;
    for (let a = 0; a <= k; a++) for (let b = 0; b <= k - a; b++) {
      const p = a / k, q = b / k, x = ax + ux * p + vx * q, y = ay + uy * p + vy * q, z = az + uz * p + vz * q, n = (Math.floor(z / GOZ) - Z) * w + Math.floor(x / GOZ) - X, g = y - zemin(x, z);
      if (g > ALT) { if (g < UST) dolu[n] = 1; if (y > tepe[n]) { tepe[n] = y; if (renk) renk[n] = rk; } } else if (g > .02 && yatik && y > taban[n]) { taban[n] = y; tb = true; }
    }
  }
  for (const [x, z, r] of o.disk || []) for (let b = 0; b < d; b++) for (let a = 0; a < w; a++) if (Math.hypot((a + X + .5) * GOZ - x, (b + Z + .5) * GOZ - z) < r + .1) dolu[b * w + a] = 1;
  if (!o.acik) { // dışarıdan ulaşılamayan boşluk da katıdır: evin içi, kuyunun ağzı, ipin çevirdiği arsa
    const L = [], g = new Uint8Array(w * d), bak = n => { if (!g[n] && !dolu[n]) { g[n] = 1; L.push(n); } }; for (let a = 0; a < w; a++) { bak(a); bak((d - 1) * w + a); } for (let b = 0; b < d; b++) { bak(b * w); bak(b * w + w - 1); }
    while (L.length) { const n = L.pop(), a = n % w, b = (n / w) | 0; if (a) bak(n - 1); if (a < w - 1) bak(n + 1); if (b) bak(n - w); if (b < d - 1) bak(n + w); } for (let n = 0; n < w * d; n++) if (!g[n]) dolu[n] = 1;
  }
  return { X, Z, w, d, dolu, tepe, renk, taban: tb ? taban : null, r: Math.hypot(Math.max(-x0, x1), Math.max(-z0, z1)) };
}

const par = new Array(PE * PS), yigin = new Map(); let kurulu = [], daire = () => { }; // yığın: parça -> üstüne düşen katılar
/** f(x0, z0, x1, z1, koy): alandaki ağaç gövdeleri ve kayalar koy(x, z, r) ile bildirilir */
export const daireler = f => { daire = f; };
const alan = K => { const { t, x, z, d = 0 } = K, c = Math.cos(d), s = Math.sin(d); let a = 1e9, b = 1e9, e = -1e9, f = -1e9; for (const i of [t.X, t.X + t.w]) for (const j of [t.Z, t.Z + t.d]) { const lx = i * GOZ, lz = j * GOZ, wx = x + c * lx + s * lz, wz = z + c * lz - s * lx; a = Math.min(a, wx); b = Math.min(b, wz); e = Math.max(e, wx); f = Math.max(f, wz); } return [a, b, e, f]; };
const parcalar = ([a, b, e, f], is, pay = 0) => { for (let j = Math.max(0, Math.floor((b - pay + YAR) / PB)); j <= Math.min(PS - 1, Math.floor((f + pay + YAR) / PB)); j++) for (let i = Math.max(0, Math.floor((a - pay + YAR) / PB)); i <= Math.min(PE - 1, Math.floor((e + pay + YAR) / PB)); i++) is(j * PE + i); };
/** Alandaki parçalar bir daha gerekince baştan kurulur */
/** Her yapı değişikliğinde artar: saklanan gölgeler buna bakar */
export let surum = 0;
export const kirlet = (a, b, e, f) => { surum++; parcalar([a, b, e, f], n => { par[n] = undefined; }, MENZIL + GOZ); };
/** K: { t: kalıp, x, z, d: yön, y: kalıbın sıfırı, ... } Bilinen alanlar dışındakiler dokununca geri verilir */
export function ekle(K) { if (!K.t) return K; K.y ??= 0; K.a = alan(K); parcalar(K.a, n => { const L = yigin.get(n); L ? L.push(K) : yigin.set(n, [K]); }); kirlet(...K.a); return K; }
export function cikar(K) { if (!K?.a) return; parcalar(K.a, n => { const L = yigin.get(n); if (!L) return; const i = L.indexOf(K); if (i >= 0) L.splice(i, 1); if (!L.length) yigin.delete(n); }); kirlet(...K.a); K.a = null; }

function kur(n) { // parçanın katı gözleri
  const px = (n % PE) * PB - YAR, pz = ((n / PE) | 0) * PB - YAR, P = par[n] = { dolu: null, tepe: null, taban: null, kim: null, L: null, mes: undefined, z: 0 }; kurulu.push(n); const L = yigin.get(n), d = () => P.dolu ??= new Uint8Array(PN * PN);
  if (L) { P.L = L.slice(); for (let k = 0; k < L.length; k++) { const K = L[k], { t, x, z, y } = K, r = K.d || 0, c = Math.cos(r), s = Math.sin(r), tv = K.tavan ?? 1e9, i0 = Math.max(0, Math.floor((K.a[0] - px) / GOZ)), i1 = Math.min(PN - 1, Math.floor((K.a[2] - px) / GOZ)), j0 = Math.max(0, Math.floor((K.a[1] - pz) / GOZ)), j1 = Math.min(PN - 1, Math.floor((K.a[3] - pz) / GOZ)); d();
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const ex = px + (i + .5) * GOZ - x, ez = pz + (j + .5) * GOZ - z, a = Math.floor((c * ex - s * ez) / GOZ) - t.X, b = Math.floor((s * ex + c * ez) / GOZ) - t.Z; if (a < 0 || b < 0 || a >= t.w || b >= t.d) continue; const q = b * t.w + a, m = j * PN + i; if (t.dolu[q]) P.dolu[m] = 1; const h = Math.min(tv, t.tepe[q] + y); if (t.tepe[q] > YOK) { P.tepe ??= new Float32Array(PN * PN).fill(YOK); P.kim ??= new Uint8Array(PN * PN); if (h > P.tepe[m]) { P.tepe[m] = h; P.kim[m] = k + 1; } } else if (t.dolu[q]) { P.kim ??= new Uint8Array(PN * PN); P.kim[m] ||= k + 1; } if (t.taban && t.taban[q] > YOK) { P.taban ??= new Float32Array(PN * PN).fill(YOK); if (t.taban[q] + y > P.taban[m]) P.taban[m] = t.taban[q] + y; } } } }
  daire(px - 1.5, pz - 1.5, px + PB + 1.5, pz + PB + 1.5, (x, z, r) => { const q = r + .1, i0 = Math.max(0, Math.floor((x - q - px) / GOZ)), i1 = Math.min(PN - 1, Math.floor((x + q - px) / GOZ)), j0 = Math.max(0, Math.floor((z - q - pz) / GOZ)), j1 = Math.min(PN - 1, Math.floor((z + q - pz) / GOZ)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (Math.hypot(px + (i + .5) * GOZ - x, pz + (j + .5) * GOZ - z) < r + .1) d()[j * PN + i] = 1; });
  if (kurulu.length > 700) { const E = kurulu; kurulu = [n]; for (const k of E) if (k !== n) par[k] = undefined; } return P;
}
const al = n => par[n] || kur(n);
const MG = 10, EN = PN + 2 * MG, _d = new Uint8Array(EN * EN), _g = new Uint8Array(EN * EN), _s = new Float32Array(PN * PN), KOK = Float32Array.from({ length: 512 }, (_, i) => Math.sqrt(i));
function uzaklik(hedef) { // _d gözleri 'hedef' olanlara uzaklık, on göz menzille
  const BY = MG + 1; for (let j = 0; j < EN; j++) { let u = BY; for (let i = 0; i < EN; i++) { const n = j * EN + i; u = _d[n] === hedef ? 0 : Math.min(BY, u + 1); _g[n] = u; } u = BY; for (let i = EN - 1; i >= 0; i--) { const n = j * EN + i; u = _d[n] === hedef ? 0 : Math.min(BY, u + 1); if (u < _g[n]) _g[n] = u; } }
  for (let j = 0; j < PN; j++) for (let i = 0; i < PN; i++) { const n = (j + MG) * EN + i + MG; if (_d[n] === hedef) continue; let en = BY * BY; for (let k = -MG; k <= MG; k++) { const g = _g[n + k * EN], u = g * g + k * k; if (g < BY && u < en) en = u; } _s[j * PN + i] = hedef ? KOK[en] * GOZ : (1 - KOK[en]) * GOZ; } // yüz, katı gözün ortasından geçer
}
function mesKur(n) {
  const P = al(n), I = n % PE, J = (n / PE) | 0; let var_ = 0; _d.fill(0); for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const i = I + a, j = J + b; if (i < 0 || j < 0 || i >= PE || j >= PS) continue; const D = al(j * PE + i).dolu; if (!D) continue; const x0 = a < 0 ? PN - MG : 0, x1 = a > 0 ? MG : PN, z0 = b < 0 ? PN - MG : 0, z1 = b > 0 ? MG : PN; for (let v = z0; v < z1; v++) for (let u = x0; u < x1; u++) if (D[v * PN + u]) { _d[(v + b * PN + MG) * EN + u + a * PN + MG] = 1; var_ = 1; } }
  if (!var_) return P.mes = null; uzaklik(1); if (P.dolu) uzaklik(0); const M = P.mes = new Int8Array(PN * PN); for (let k = 0; k < PN * PN; k++) M[k] = Math.max(-126, Math.min(126, Math.round(_s[k] * KY))); return M;
}
const _m = (i, j) => { const n = ((j / PN) | 0) * PE + ((i / PN) | 0), P = par[n], M = P && P.mes !== undefined ? P.mes : mesKur(n); return M ? M[(j % PN) * PN + i % PN] : 126; };
/** En yakın katının yüzüne metre olarak uzaklık. Eksi: içindesin. İki metreden ötesi iki sayılır */
export function mesafe(x, z) { const u = (x + YAR) / GOZ - .5, v = (z + YAR) / GOZ - .5, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= PE * PN - 1 || j >= PS * PN - 1) return MENZIL; const f = u - i, g = v - j; return ((_m(i, j) * (1 - f) + _m(i + 1, j) * f) * (1 - g) + (_m(i, j + 1) * (1 - f) + _m(i + 1, j + 1) * f) * g) / KY; }
const goz = (x, z) => { const i = Math.floor((x + YAR) / GOZ), j = Math.floor((z + YAR) / GOZ); if (i < 0 || j < 0 || i >= PE * PN || j >= PS * PN) return null; goz.m = (j % PN) * PN + i % PN; return al(((j / PN) | 0) * PE + ((i / PN) | 0)); };
/** O noktadaki yapının en yüksek yeri (metre, denizden). Yapı yoksa -10000 */
export const tepeN = (x, z) => { const P = goz(x, z); return P?.tepe ? P.tepe[goz.m] : YOK; };
/** Alanın tepeden görünüşü: n x n göz, her biri m metre. H: en üstteki yüzün yüksekliği, C: rengi (üst bayt yüzeyin türü) */
export function tepeden(x0, z0, n, m, H, C) {
  const S = new Set(); parcalar([x0, z0, x0 + n * m, z0 + n * m], q => yigin.get(q)?.forEach(K => S.add(K))); for (const K of S) { const { t, x, z, y } = K; if (!t.renk) continue; const r = K.d || 0, c = Math.cos(r), s = Math.sin(r), i0 = Math.max(0, Math.floor((K.a[0] - x0) / m)), i1 = Math.min(n - 1, Math.floor((K.a[2] - x0) / m)), j0 = Math.max(0, Math.floor((K.a[1] - z0) / m)), j1 = Math.min(n - 1, Math.floor((K.a[3] - z0) / m));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const ex = x0 + (i + .5) * m - x, ez = z0 + (j + .5) * m - z, a = Math.floor((c * ex - s * ez) / GOZ) - t.X, b = Math.floor((s * ex + c * ez) / GOZ) - t.Z; if (a < 0 || b < 0 || a >= t.w || b >= t.d) continue; const q = b * t.w + a, k = j * n + i, h = t.tepe[q] + y; if (t.tepe[q] > YOK && h > H[k]) { H[k] = h; C[k] = t.renk[q]; } } }
}
/** O noktadaki yapının kaydı */
export const kimN = (x, z) => { const P = goz(x, z), k = P?.kim ? P.kim[goz.m] : 0; return k ? P.L[k - 1] : null; };
/** Basılacak alçak yüz: eşik, sundurma taşı. Yoksa -10000 */
export const tabanN = (x, z) => { const P = goz(x, z); return P?.taban ? P.taban[goz.m] : YOK; };
/** O parçada yapı var mı: dokunma ışını yalnız burada sık adımlar */
export const yapiVar = (x, z) => { const i = Math.floor((x + YAR) / PB), j = Math.floor((z + YAR) / PB); return i >= 0 && j >= 0 && i < PE && j < PS && yigin.has(j * PE + i); };

/** Katının içine gireni en kısa yoldan dışarı alır. Sonuç it.x, it.z; dokunduysa it.n ve yüzün yönü it.gx, it.gz */
export const it = (x, z, r) => {
  it.n = 0; it.gx = it.gz = 0; for (let k = 0; k < 5; k++) { const d = mesafe(x, z); if (d >= r - .002) break; const e = .14; let gx = mesafe(x + e, z) - mesafe(x - e, z), gz = mesafe(x, z + e) - mesafe(x, z - e), L = Math.hypot(gx, gz); if (L < .012) { let en = d; gx = 0; gz = 0; for (let a = 0; a < 8; a++) { const s = Math.sin(a * .785), c = Math.cos(a * .785), q = mesafe(x + s * .7, z + c * .7); if (q > en + .01) { en = q; gx = s; gz = c; } } L = Math.hypot(gx, gz); if (!L) break; } it.gx = gx /= L; it.gz = gz /= L; const a = Math.min(r - d, .34); x += gx * a; z += gz * a; it.n++; }
  it.x = x; it.z = z; return it.n > 0;
};
/** (x, z) çevresinde ayak basılacak en yakın boş yer. yan: eşit uzaklıkta bu noktaya yakın olan seçilir */
export function yakinBos(x, z, r, uy, en = 10, yan = null, agir = .3) {
  if (mesafe(x, z) >= r && uy(x, z)) return [x, z]; let iyi = null, ip = 1e9; const b0 = yan ? Math.hypot(yan[0] - x, yan[1] - z) : 0; for (let q = .3; q <= en && q * (yan ? 1 - agir : 1) <= ip; q += q < 4 ? .3 : .8) { const n = Math.max(10, Math.ceil(q * 9)); for (let k = 0; k < n; k++) { const a = k / n * 6.2832, X = x + Math.sin(a) * q, Z = z + Math.cos(a) * q; if (mesafe(X, Z) < r || !uy(X, Z)) continue; const p = q + (yan ? (Math.hypot(yan[0] - X, yan[1] - Z) - b0) * agir : 0); if (p < ip) { ip = p; iyi = [X, Z]; } } } return iyi;
}
/** Doğru çizgide engele kadar kaç metre açık. Sonuna kadar açıksa uzunluğun kendisi */
export function dogru(x0, z0, x1, z1, r, uy) {
  const ex = x1 - x0, ez = z1 - z0, L = Math.hypot(ex, ez); if (L < 1e-6) return 0; const a = ex / L, b = ez / L; let t = 0, on = mesafe(x0, z0), ls = 0; for (; ;) { const x = x0 + a * t, z = z0 + b * t, d = mesafe(x, z); if (d < r - .015 && !(t < .7 && d >= on - .004)) return Math.max(0, t - .05); if (t - ls > .8 || t >= L) { ls = t; if (!uy(x, z)) return Math.max(0, t - .8); } if (t >= L) return L; on = d; t = Math.min(L, t + Math.max(.14, Math.min(1.4, d - r))); }
}

// ---------- yakın yol: 40 cm'lik ızgarada A* ----------
const G = .4, YN = 62000, yg = new Float32Array(YN), yo = new Int32Array(YN), yd = new Float32Array(YN), yz = new Int32Array(YN), ym = new Int32Array(YN); let yno = 0;
/** Engellerin arasından yol. Hedefe varılamazsa en yakın yere kadar gider, tam yanlış döner */
export function yakinYol(x0, z0, x1, z1, r, uy, pay = 14) {
  let ax = Math.min(x0, x1) - pay, az = Math.min(z0, z1) - pay, w = Math.ceil((Math.abs(x1 - x0) + 2 * pay) / G) + 1, h = Math.ceil((Math.abs(z1 - z0) + 2 * pay) / G) + 1; if (w * h > YN) return null; const no = ++yno, X = i => ax + i * G, Z = j => az + j * G, uz = (a, b) => { a = Math.abs(a); b = Math.abs(b); return Math.max(a, b) + .414 * Math.min(a, b); };
  const bos = n => { if (ym[n] !== no) { ym[n] = no; const x = X(n % w), z = Z((n / w) | 0), d = mesafe(x, z); yd[n] = d >= r && uy(x, z) ? d : -1; } return yd[n]; };
  const yak = (x, z) => { const i = Math.round((x - ax) / G), j = Math.round((z - az) / G); let en = -1, eu = 1e9; for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) { const p = i + a, q = j + b; if (p < 0 || q < 0 || p >= w || q >= h) continue; const u = Math.hypot(X(p) - x, Z(q) - z); if (u < eu && bos(q * w + p) >= 0) { eu = u; en = q * w + p; } } return en; };
  const s = yak(x0, z0), t = yak(x1, z1); if (s < 0 || t < 0) return null; const ti = t % w, tj = (t / w) | 0, Yk = [], Yf = [];
  const koy = (k, f) => { let i = Yk.length; Yk.push(k); Yf.push(f); while (i > 0) { const p = (i - 1) >> 1; if (Yf[p] <= f) break; Yk[i] = Yk[p]; Yf[i] = Yf[p]; i = p; } Yk[i] = k; Yf[i] = f; }, cek = () => { const v = Yk[0], k = Yk.pop(), f = Yf.pop(), n = Yk.length; if (n) { let i = 0; for (; ;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && Yf[c + 1] < Yf[c]) c++; if (Yf[c] >= f) break; Yk[i] = Yk[c]; Yf[i] = Yf[c]; i = c; } Yk[i] = k; Yf[i] = f; } return v; };
  yg[s] = 0; yo[s] = -1; yz[s] = no; koy(s, 0); let en = s, eu = uz(s % w - ti, ((s / w) | 0) - tj), son = -1; const kap = new Set();
  while (Yk.length) { const k = cek(); if (kap.has(k)) continue; kap.add(k); if (k === t) { son = k; break; } const i = k % w, j = (k / w) | 0, u = uz(i - ti, j - tj); if (u < eu) { eu = u; en = k; }
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { if (!a && !b) continue; const p = i + a, q = j + b; if (p < 0 || q < 0 || p >= w || q >= h) continue; const n = q * w + p, d = bos(n); if (d < 0 || a && b && (bos(k + a) < 0 || bos(k + b * w) < 0)) continue; const y = yg[k] + (a && b ? 1.414 : 1) * (1 + 1.3 * Math.max(0, .8 - d)); if (yz[n] === no && yg[n] <= y) continue; yz[n] = no; yg[n] = y; yo[n] = k; koy(n, y + uz(p - ti, q - tj)); } }
  const tam = son >= 0, P = []; for (let k = tam ? son : en; k >= 0; k = yo[k]) P.push([X(k % w), Z((k / w) | 0)]); P.reverse(); if (tam && Math.hypot(P.at(-1)[0] - x1, P.at(-1)[1] - z1) < G * 1.5 && mesafe(x1, z1) >= r - .02) P.push([x1, z1]);
  const Y = []; let o = [x0, z0], i = 0; while (i < P.length) { let j = P.length - 1; while (j > i) { const L = Math.hypot(P[j][0] - o[0], P[j][1] - o[1]); if (dogru(o[0], o[1], P[j][0], P[j][1], r * .94, uy) >= L - .001) break; j -= j - i > 12 ? 3 : 1; } j = Math.max(i, j); if (Math.hypot(P[j][0] - o[0], P[j][1] - o[1]) > .02) Y.push(P[j]); o = P[j]; i = j + 1; } return { yol: Y, tam };
}
export const kurSay = () => kurulu.length;
