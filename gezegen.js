// Dolu gezegen: altı yüzlü küre, veri okuma ve küre geometrisi. Oyun, işçi ve sunucu aynı dosyayı kullanır; ekran kartına dokunmaz.
// Düzen: her an çevremizdeki 4096 metrelik kare (pencere) düz ızgara olarak elde durur, küreye çapasından değer. Uzaklık ve yön çapadan bakınca tam doğrudur.
export const GN = 512, GM = 256, GR = 2831; // yüz kenarı (göz), iklim ızgarası, yarıçap (metre). Çevre 17,8 km
export const KUSAK = ['kutup', 'tundra', 'tayga', 'orman', 'bozkir', 'akdeniz', 'col', 'sicak'], KUSAK_AD = ['Kutup buzu', 'Tundra', 'Tayga', 'Ilıman orman', 'Bozkır', 'Akdeniz kıyısı', 'Çöl', 'Sıcak orman'];
const FN = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], FS = [[0, 0, -1], [0, 0, 1], [1, 0, 0], [1, 0, 0], [1, 0, 0], [-1, 0, 0]], FT = [[0, -1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0], [0, -1, 0]];
export const YUZ_EKSEN = { FN, FS, FT };
const kis = (x, a, b) => x < a ? a : x > b ? b : x, dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const nokta = dt, capraz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const birim = a => { const l = 1 / (Math.hypot(a[0], a[1], a[2]) || 1); return [a[0] * l, a[1] * l, a[2] * l]; };
/** Yüzün içindeki u, v (0-1) yerinin birim yönü. Göz kenarları küre üstünde eşit açıdadır */
export function yon(f, u, v, o = [0, 0, 0]) { const a = Math.tan((u * 2 - 1) * Math.PI / 4), b = Math.tan((v * 2 - 1) * Math.PI / 4), n = FN[f], s = FS[f], t = FT[f], x = n[0] + a * s[0] + b * t[0], y = n[1] + a * s[1] + b * t[1], z = n[2] + a * s[2] + b * t[2], l = 1 / Math.sqrt(x * x + y * y + z * z); o[0] = x * l; o[1] = y * l; o[2] = z * l; return o; }
const Bq = { f: 0, u: 0, v: 0 };
/** Yönün düştüğü yüz ve içindeki yeri. Dönen nesne hep aynıdır */
export function yuzBul(x, y, z) { const ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z), f = ax >= ay && ax >= az ? (x > 0 ? 0 : 1) : ay >= az ? (y > 0 ? 2 : 3) : z > 0 ? 4 : 5, n = FN[f], s = FS[f], t = FT[f], d = x * n[0] + y * n[1] + z * n[2]; Bq.f = f; Bq.u = (Math.atan((x * s[0] + y * s[1] + z * s[2]) / d) * 4 / Math.PI + 1) * .5; Bq.v = (Math.atan((x * t[0] + y * t[1] + z * t[2]) / d) * 4 / Math.PI + 1) * .5; return Bq; }

// ---------- pencere: çapa noktası A, doğu yönü X, güney yönü Z ----------
/** Ev: bugünkü adalar. Enlem 37 kuzey, boylam 0 */
const E0 = 37 * Math.PI / 180;
export const EV = { A: [0, Math.sin(E0), Math.cos(E0)], X: [1, 0, 0], Z: [0, -Math.cos(E0), Math.sin(E0)] };
/** Pencerenin düz yerinden (metre) kürenin yönüne */
export function kureye(P, x, z, o = [0, 0, 0]) { const r = Math.sqrt(x * x + z * z), a = r / GR, c = Math.cos(a), s = r > 1e-9 ? Math.sin(a) / r : 1 / GR, A = P.A, X = P.X, Z = P.Z; for (let i = 0; i < 3; i++) o[i] = A[i] * c + (X[i] * x + Z[i] * z) * s; return o; }
/** Kürenin yönünden pencerenin düz yerine */
export function duze(P, n, o = [0, 0]) { const c = kis(dt(n, P.A), -1, 1), x = dt(n, P.X), z = dt(n, P.Z), s = Math.sqrt(x * x + z * z), a = Math.atan2(s, c), k = s > 1e-12 ? a / s * GR : GR; o[0] = x * k; o[1] = z * k; return o; }
/** Çapadaki eksenler en kısa yoldan n noktasına taşınır: orada bakış yönü değişmez */
export function tasi(P, n) { const c = 1 + dt(P.A, n), t = v => { const k = dt(v, n) / Math.max(1e-9, c); return [v[0] - k * (P.A[0] + n[0]), v[1] - k * (P.A[1] + n[1]), v[2] - k * (P.A[2] + n[2])]; }; const X = birim(t(P.X)); return { A: [n[0], n[1], n[2]], X, Z: capraz(X, n) }; }
/** Pencerenin x, z yerinde gerçek kuzeyin açısı (0 = -z yönü, saat yönünde artı) */
export function kuzey(P, x, z) { const n = kureye(P, x, z), T = tasi(P, n), k = [-n[1] * n[0], 1 - n[1] * n[1], -n[1] * n[2]]; return Math.atan2(dt(k, T.X), -dt(k, T.Z)); }
/** Bir pencerenin yerini ve yönünü ötekine çevirir. Dönen: [x, z, yön farkı] */
export function cevir(P, Q, x, z, o = [0, 0, 0]) { const n = kureye(P, x, z); duze(Q, n, o); const a = tasi(P, n), b = tasi(Q, n); o[2] = Math.atan2(dt(a.X, b.Z), dt(a.X, b.X)); return o; }
export const yonu = (la, lo) => { const a = la * Math.PI / 180, b = lo * Math.PI / 180; return [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)]; };
export const enlem = n => Math.asin(kis(n[1], -1, 1)) * 180 / Math.PI, boylam = n => Math.atan2(n[0], n[2]) * 180 / Math.PI;
/** İki yer arası, yeryüzünden (metre) */
export const aralik = (a, b) => Math.atan2(Math.hypot(...capraz(a, b)), dt(a, b)) * GR;

// ---------- veri ----------
const OC = 110; // yüksekliğin saklanışı: karekök, alçakta ince uzakta kaba
export const yukPaket = h => Math.round(Math.sign(h) * Math.sqrt(Math.abs(h)) * OC), yukAc = q => { const a = q / OC; return a < 0 ? -a * a : a * a; };
/** Açılmış baytlardan gezegen. H: yükseklik, S: tatlı su, T: sıcaklık, Y: nem, D: havza (dere) */
export function gezegenAc(b) {
  const M = 6 * GN * GN, K = 6 * GM * GM; let p = 0; const H = new Float32Array(M), S = new Uint8Array(M), T = new Uint8Array(K), Y = new Uint8Array(K), D = new Uint8Array(K);
  { const lo = p, hi = p + M, q = new Int16Array(GN); for (let f = 0; f < 6; f++) for (let j = 0; j < GN; j++) { const o = (f * GN + j) * GN; let sol = 0; for (let i = 0; i < GN; i++) { const d = b[lo + o + i] | b[hi + o + i] << 8, e = d >> 1 ^ -(d & 1), u = j ? q[i] : 0, uk = j && i ? sonK : 0, t = j && i ? kis(sol + u - uk, Math.min(sol, u), Math.max(sol, u)) : j ? u : sol; var sonK = u; const v = t + e; q[i] = v; sol = v; H[o + i] = yukAc(v); } } p += 2 * M; }
  for (let i = 0; i < M; i += 8) { const v = b[p++]; for (let e = 0; e < 8; e++) S[i + e] = v >> e & 1; }
  for (const a of [T, Y]) { for (let f = 0; f < 6; f++) for (let j = 0; j < GM; j++) { const o = (f * GM + j) * GM; for (let i = 0; i < GM; i++) { const t = j && i ? a[o + i - 1] + a[o + i - GM] - a[o + i - GM - 1] : j ? a[o + i - GM] : i ? a[o + i - 1] : 0; a[o + i] = b[p++] + t; } } }
  D.set(b.subarray(p, p + K)); return { H, S, T, Y, D, HK: kenarli(H, GN), TK: kenarli(T, GM), YK: kenarli(Y, GM) };
}
/** Yüzün çevresine bir gözlük komşu şeridi eklenir: yüzden yüze geçerken dikiş kalmaz */
function kenarli(a, N) { const W = N + 2, o = new Float32Array(6 * W * W), p = [0, 0, 0]; for (let f = 0; f < 6; f++) for (let j = -1; j <= N; j++) { const y = (f * W + j + 1) * W + 1; if (j >= 0 && j < N) o.set(a.subarray((f * N + j) * N, (f * N + j) * N + N), y); for (let i = -1; i <= N; i += j < 0 || j === N ? 1 : N + 1) { yon(f, (i + .5) / N, (j + .5) / N, p); const q = yuzBul(p[0], p[1], p[2]), u = kis(q.u * N - .5, 0, N - 1), v = kis(q.v * N - .5, 0, N - 1), I = Math.min(N - 2, u | 0), J = Math.min(N - 2, v | 0), x = u - I, z = v - J, k = (q.f * N + J) * N + I; o[y + i] = (a[k] * (1 - x) + a[k + 1] * x) * (1 - z) + (a[k + N] * (1 - x) + a[k + N + 1] * x) * z; } } return o; }
const dort = (a, N, f, u, v) => { const W = N + 2; u = kis(u * N + .5, 0, N + .9999); v = kis(v * N + .5, 0, N + .9999); const i = u | 0, j = v | 0, x = u - i, y = v - j, k = (f * W + j) * W + i; return (a[k] * (1 - x) + a[k + 1] * x) * (1 - y) + (a[k + W] * (1 - x) + a[k + W + 1] * x) * y; };
/** Yüzün kenarına yarım gözden yakın yerde komşu yüzün değeriyle ortalanır: kenarın iki yanından bakınca aynı sayı çıkar */
const yuzde_ = (a, N, f, x, y, z) => { const n = FN[f], s = FS[f], t = FT[f], d = x * n[0] + y * n[1] + z * n[2]; return dort(a, N, f, (Math.atan((x * s[0] + y * s[1] + z * s[2]) / d) * 4 / Math.PI + 1) * .5, (Math.atan((x * t[0] + y * t[1] + z * t[2]) / d) * 4 / Math.PI + 1) * .5); };
const kenarda = (a, N, f, u, v, x, y, z) => {
  const h = dort(a, N, f, u, v), du = Math.min(u, 1 - u) * N, dv = Math.min(v, 1 - v) * N; if (du >= .5 && dv >= .5) return h; let T = h, W = 1; const s = FS[f], t = FT[f];
  if (du < .5) { const i = u < .5 ? -1 : 1, g = 1 - 2 * du, f2 = s[0] ? (s[0] * i > 0 ? 0 : 1) : s[1] ? (s[1] * i > 0 ? 2 : 3) : s[2] * i > 0 ? 4 : 5; T += g * yuzde_(a, N, f2, x, y, z); W += g; }
  if (dv < .5) { const i = v < .5 ? -1 : 1, g = 1 - 2 * dv, f2 = t[0] ? (t[0] * i > 0 ? 0 : 1) : t[1] ? (t[1] * i > 0 ? 2 : 3) : t[2] * i > 0 ? 4 : 5; T += g * yuzde_(a, N, f2, x, y, z); W += g; } return T / W; };
/** Yönün üstündeki yükseklik */
export const gYuk = (G, x, y, z) => { const q = yuzBul(x, y, z); return kenarda(G.HK, GN, q.f, q.u, q.v, x, y, z); };
export function gIklim(G, x, y, z, o = [0, 0, 0]) { const q = yuzBul(x, y, z); const f = q.f, u = q.u, v = q.v; o[0] = kenarda(G.TK, GM, f, u, v, x, y, z) / 255 * 70 - 35; o[1] = kenarda(G.YK, GM, f, u, v, x, y, z) / 255; const i = kis(u * GM | 0, 0, GM - 1), j = kis(v * GM | 0, 0, GM - 1); o[2] = G.D[(f * GM + j) * GM + i]; return o; }
export function gTatli(G, x, y, z) { const q = yuzBul(x, y, z), i = kis(q.u * GN | 0, 0, GN - 1), j = kis(q.v * GN | 0, 0, GN - 1); return G.S[(q.f * GN + j) * GN + i]; }
const ys = (a, b, x) => { x = kis((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
/** Sekiz iklim kuşağının payı. t: sıcaklık (derece), y: nem (0-1). Toplamı 1 */
export function iklimPay(t, y, o = new Float32Array(8)) {
  const a = ys(-9, -6, t), b = ys(-2.4, .2, t), c = ys(4, 6.4, t), d = ys(13.4, 15.6, t), e = ys(19.8, 22.2, t), k = .035; o.fill(0); o[0] = 1 - a; o[1] = a * (1 - b);
  { const w = b * (1 - c), m = ys(.30 - k, .30 + k, y); o[2] += w * m; o[1] += w * (1 - m); } { const w = c * (1 - d), m = ys(.42 - k, .42 + k, y); o[3] += w * m; o[4] += w * (1 - m); }
  { const w = d * (1 - e), p = ys(.25 - k, .25 + k, y), q = ys(.40 - k, .40 + k, y), r = ys(.62 - k, .62 + k, y); o[6] += w * (1 - p); o[4] += w * p * (1 - q); o[5] += w * q * (1 - r); o[3] += w * r; }
  { const w = e, p = ys(.30 - k, .30 + k, y), q = ys(.47 - k, .47 + k, y); o[6] += w * (1 - p); o[4] += w * p * (1 - q); o[7] += w * q; } return o;
}
export const kusakNe = w => { let k = 0; for (let i = 1; i < 8; i++) if (w[i] > w[k]) k = i; return k; };
/** Sıkıştırılmış dosyayı açar. Eski tarayıcıda hazır açıcı yoksa kendi açıcımız çalışır */
export async function gezegenOku(buf) { let b = null; if (typeof DecompressionStream === 'function') try { b = new Uint8Array(await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); } catch { } return gezegenAc(b || sisir(new Uint8Array(buf), 2 * 6 * GN * GN + 6 * GN * GN / 8 + 3 * 6 * GM * GM)); }
/** Küçük deflate açıcı (RFC 1951) */
export function sisir(s, n) {
  const o = new Uint8Array(n); let p = 0, b = 0, k = 0, c = 0; const al = m => { while (k < m) { b |= s[p++] << k; k += 8; } const v = b & (1 << m) - 1; b >>>= m; k -= m; return v; }, agac = L => { const a = new Uint16Array(16), y = new Uint16Array(L.length), of = new Uint16Array(16); for (const l of L) a[l]++; a[0] = 0; for (let i = 1; i < 16; i++) of[i] = of[i - 1] + a[i - 1]; for (let i = 0; i < L.length; i++) if (L[i]) y[of[L[i]]++] = i; return [a, y]; }, coz = ([a, y]) => { let q = 0, f = 0, i = 0; for (let l = 1; ; l++) { q |= al(1); const m = a[l]; if (q - m < f) return y[i + q - f]; i += m; f = f + m << 1; q <<= 1; } };
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DE = i => i < 2 ? 0 : (i >> 1) - 1;
  for (let son = 0; !son;) { son = al(1); const t = al(2); if (t === 0) { b = k = 0; const l = s[p] | s[p + 1] << 8; p += 4; o.set(s.subarray(p, p + l), c); p += l; c += l; continue; } let A, D_; if (t === 1) { const L = new Uint8Array(288); for (let i = 0; i < 288; i++) L[i] = i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8; A = agac(L); D_ = agac(new Uint8Array(30).fill(5)); } else { const h = al(5) + 257, d = al(5) + 1, m = al(4) + 4, L = new Uint8Array(19); for (let i = 0; i < m; i++) L[[16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15][i]] = al(3); const C = agac(L), U = new Uint8Array(h + d); for (let i = 0; i < h + d;) { const q = coz(C); if (q < 16) U[i++] = q; else { const v = q === 16 ? U[i - 1] : 0; let r = q === 16 ? 3 + al(2) : q === 17 ? 3 + al(3) : 11 + al(7); while (r--) U[i++] = v; } } A = agac(U.subarray(0, h)); D_ = agac(U.subarray(h)); }
    for (; ;) { const q = coz(A); if (q < 256) o[c++] = q; else if (q === 256) break; else { let l = LB[q - 257] + al(LE[q - 257]); const e = coz(D_), u = DB[e] + al(DE(e)); while (l--) { o[c] = o[c - u]; c++; } } } }
  return o;
}

// ---------- yer adları: [ad, enlem, boylam, tür, önem]. Ev adalarının adları dunya.js'tedir ----------
export const YER_AD = [
  ['Davul Ormanı', -1.7, 166.3, 'kara', 3], ['Sağanak Ormanı', 5.6, -70.7, 'kara', 3], ['Yosunlu Düz', -69.4, -142.1, 'kara', 2], ['Altın Kum', 26.3, -144.5, 'kara', 3], ['Güney Buzu', -86.7, 18.4, 'kara', 3], ['Yılkı Bozkırı', -14.9, 149.4, 'kara', 2], ['Serap Çölü', -18.6, 131.8, 'kara', 2], ['Susuz Kum', 26, 107.2, 'kara', 3], ['Rüzgâr Ovası', -39.5, -56.6, 'kara', 3], ['Tuz Çölü', -22, 57.3, 'kara', 3],
  ['Kurt Ormanı', -57.2, -59.9, 'kara', 2], ['Sarı Ot', 35.4, 121.3, 'kara', 2], ['Kızıl Kum', -21.1, -23.6, 'kara', 3], ['Meşe Yurdu', -43.8, -83.3, 'kara', 2], ['Palamut Ormanı', -46, -162.1, 'kara', 3], ['Turna Ovası', -34.2, 51, 'kara', 2], ['Reçine Ormanı', -51.6, 86.9, 'kara', 2], ['Kervan Düzü', 14.1, -129, 'kara', 2], ['Akrep Kumu', -27.8, -66.4, 'kara', 1], ['Gölgesiz Kum', -27.6, -164.2, 'kara', 1],
  ['Toygar Ovası', 41.7, -127.1, 'kara', 2], ['Geyik Ormanı', -47.2, 60.9, 'kara', 2], ['Öte Orman', 41.8, 176.8, 'kara', 3], ['Boz Yayla', -25.4, 9.5, 'kara', 2], ['Karanlık Çamlar', -57.9, -173.8, 'kara', 2], ['Karşı Orman', -39, 2.5, 'kara', 2], ['Kuzey Buzu', 88.5, -45, 'kara', 3], ['Kımız Ovası', 40.7, -170.5, 'kara', 1], ['Doğu Kapısı', 13.6, 83.3, 'kara', 2], ['Böğürtlenlik', 46.1, -139.5, 'kara', 1],
  ['Taşlı Düz', -16.5, -88.2, 'kara', 1], ['Kestane Dağı', 45.7, 123.8, 'kara', 1], ['Ak Çamlar', -56.2, 132.3, 'kara', 2], ['At Meydanı', -35.2, 143.8, 'kara', 1], ['Batı Kapısı', 14.3, -81.2, 'kara', 2], ['Kekik Düzü', 15.5, -167.7, 'kara', 1], ['Zeytinli Kıyı', -35.3, -169, 'kara', 1], ['Fok Adası', 62.9, -92.1, 'kara', 1], ['Issız Ada', 61.1, 169.1, 'kara', 1], ['Kuş Adası', 57.4, -167.2, 'kara', 1], ['Yalnız Kaya', 61.6, -128.7, 'kara', 1], ['Kaplumbağa Adası', -31.1, -110, 'kara', 1],
  ['Ulu Deniz', 65.4, 124.2, 'deniz', 3], ['Sedef Denizi', -40, 105.8, 'deniz', 3], ['Kurşun Denizi', -47.7, -131.9, 'deniz', 3], ['Ilık Deniz', 7.9, -153.6, 'deniz', 2], ['Kamış Gölü', -33.6, -34.8, 'gol', 2], ['Acı Göl', -5.2, 98.8, 'gol', 1], ['Sazan Gölü', -30.1, -10.9, 'gol', 1], ['Yarım Göl', -7.2, 75.6, 'gol', 1], ['Angıt Gölü', 25.3, -169.1, 'gol', 1], ['Timsah Gölü', -7.4, -179.6, 'gol', 1], ['Tuzlu Göl', -19.3, 51, 'gol', 1], ['Buzlu Göl', -51.1, -39.3, 'gol', 1],
].map(([ad, la, lo, tur, on]) => ({ ad, tur, on, n: yonu(la, lo) }));
/** En yakın ad. su: denizler ve göller arasından. Dönen: { ad, u: metre } */
export function yerAdi(n, su) { let en = null, eu = -2; for (const q of YER_AD) { if ((q.tur !== 'kara') !== !!su) continue; const c = dt(q.n, n) + (q.on - 1) * .012; if (c > eu) { eu = c; en = q; } } return { ad: en.ad, yer: en, u: Math.acos(kis(dt(en.n, n), -1, 1)) * GR }; }
