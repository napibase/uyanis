// Kişinin bedeni: taranmış yüzler, bizim diktiğimiz ve kumaş gibi oturttuğumuz giysiler. Veriyi insan2/disa.py ile dokupaket.py üretir.
// Köşe 28 bayt: yer (3 x 16 bit + gölge payı), dikme (3 x 8 bit + giysi sırası), resim yeri, dört kemik, dört ağırlık, kumaşın metresi.
import { THREE, U, P4, N4, SON, ikili, indirJ } from './temel.js?v=f6205b47';
export const NK = 21, NC = 25, KB_ = 28, OLC = 2.0479375 / 32767; // 21 beden kemiği; çizimde üst göz kapağı, iki göz ve eldeki alet eklenir
export let KV = null, BIN = null; const kis = (x, a, b) => x < a ? a : x > b ? b : x, yum = (a, b, x) => { x = kis((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export async function kisiYukle() { const [j, b] = await Promise.all([indirJ('./kisi.json'), ikili('./kisi.wasm')]); BIN = b.slice(0); KV = j; KV.P = Object.fromEntries(j.parca.map(q => [q[0], q.slice(1)])); return j; }
/** Yüzler: her biri başka bir insandan. Kılıkta yüz yazmıyorsa ten, göz ve saçtan hep aynı yüz çıkar */
export const YUZLER = { e: ['e07', 'e15', 'e03', 'e08', 'e19', 'e20', 'e05', 'e14', 'e02'], k: ['k07', 'k06', 'k05', 'k02', 'k15', 'k11', 'k09', 'k17'] };
export function yuzNo(g) { const n = YUZLER[g.c].length; if (Number.isInteger(g.yuz)) return ((g.yuz % n) + n) % n; let h = 7; for (const s of [g.c, g.ten, g.gozR, g.sacR]) h = Math.imul(h ^ String(s).charCodeAt(0) + 13, 16777619) >>> 0; return (h >>> 7) % n; }
const SACK = { e: { kisa: 'e07', daginik: 'e01', uzun: 'e02', orgu: 'e09', ikiorgu: 'e09', kuyruk: 'e09', topuz: 'e09', kivircik: 'e04' }, k: { kisa: 'k14', daginik: 'k05', uzun: 'k15', orgu: 'k02', ikiorgu: 'k02', kuyruk: 'k01', topuz: 'k17', kivircik: 'k11' } }, KEL = { e: 'e05', k: 'k02' };
const SAKAL = { yok: 0, kisa: 1, uzun: 2, biyik: 3, pala: 4, keci: 5 }, SAPKA = new Set(['bere', 'sarik', 'hasir', 'kalpak']);
/** Kılığın baş düzeni: kullanılan yüz, saç ve sakal katmanları */
export function basDuzen(g) {
  const c = g.c, by = g.baslik || 'yok', ortu = by === 'yazma', sap = SAPKA.has(by) || ortu && c === 'e', ist = g.sac || 'kisa', orgulu = ist === 'orgu' || ist === 'ikiorgu', s = ortu && c === 'k' ? orgulu ? ist : 'kel' : ist, yz = YUZLER[c][yuzNo(g)], sc = s === 'kel' ? 'kel_' + c : SACK[c][s] || SACK[c].kisa, K = KV.katman;
  return { c, by, ortu, sap, s, yz, sc, hac: s === 'kel' || sap || ortu ? KEL[c] : sc, kat: [K[yz], K[sc], c === 'e' ? SAKAL[g.sakal] || 0 : 0, KV.tel[sc] ?? 0] };
}
const yerler = (c, a) => new Int16Array(BIN, KV.kafa[c].yer[a], KV.kafa[c].n * 3);
/** Baş örgüsü: yüzün köşeleri ile saçın kabarıklığı karışır, sakal öne ve aşağı büyür. Döner: köşeler (metre), dikmeler, tepenin kutusu */
function basKur(g, D) {
  const K = KV.kafa[D.c], n = K.n, A = yerler(D.c, D.yz), B = yerler(D.c, D.hac), M = new Uint16Array(BIN, K.o, n * KB_ / 2), T = new Uint16Array(BIN, K.T[0], K.T[1]), V = new Uint16Array(BIN, K.vid, n), P = new Float32Array(n * 3), N = new Float32Array(n * 3), S = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const w = M[i * 14 + 12] / 65535; for (let e = 0; e < 3; e++) P[i * 3 + e] = (A[i * 3 + e] * (1 - w) + B[i * 3 + e] * w) * OLC; }
  const dikme = () => { S.fill(0); for (let i = 0; i < T.length; i += 3) { const a = T[i] * 3, b = T[i + 1] * 3, c = T[i + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const j of [a, b, c]) { const k = V[j / 3] * 3; S[k] += x; S[k + 1] += y; S[k + 2] += z; } } for (let i = 0; i < n; i++) { const k = V[i] * 3, l = 1 / (Math.hypot(S[k], S[k + 1], S[k + 2]) || 1); for (let e = 0; e < 3; e++) N[i * 3 + e] = S[k + e] * l; } };
  dikme(); const sk = D.kat[2]; if (sk > 1) { for (let i = 0; i < n; i++) { const u = M[i * 14 + 6] / 65535 - .5, v = 1 - M[i * 14 + 7] / 65535, w = M[i * 14 + 13] / 65535; let d = 0, a = 0; if (sk === 2) { const t = yum(.60, .46, v); d = w * (.006 + .012 * t); a = w * t * .030; } else if (sk === 5) { const t = yum(.575, .47, v) * yum(.105, .05, Math.abs(u)); d = w * .010 * t; a = w * .026 * t; } else if (sk === 4 || sk === 3) d = yum(.592, .606, v) * yum(.650, .636, v) * yum(sk === 4 ? .125 : .095, .05, Math.abs(u)) * (sk === 4 ? .0075 : .0045); if (d || a) { for (let e = 0; e < 3; e++) P[i * 3 + e] += N[i * 3 + e] * d; P[i * 3 + 1] -= a; P[i * 3 + 2] += a * .35; } } dikme(); }
  let x0 = 9, x1 = -9, y1 = -9, z0 = 9, z1 = -9; for (let i = 0; i < n; i++) if (M[i * 14 + 12] > 32767) y1 = Math.max(y1, P[i * 3 + 1]); for (let i = 0; i < n; i++) if (M[i * 14 + 12] > 19660 && P[i * 3 + 1] > y1 - .13) { x0 = Math.min(x0, P[i * 3]); x1 = Math.max(x1, P[i * 3]); z0 = Math.min(z0, P[i * 3 + 2]); z1 = Math.max(z1, P[i * 3 + 2]); }
  return { P, N, kutu: [x0, x1, y1, z0, z1] };
}
// ---------- parça listesi ----------
const Z = { yuz: 0, ten: 1, desenli: 2, kumas: 3, deri: 4, sac: 5, tel: 6, orgu: 9, post: 10, hasir: 11, sacak: 12, dolak: 13, onluk: 14 };
const kr = h => { const c = parseInt(h.slice(1), 16); return [c >> 16, c >> 8 & 255, c & 255]; };
/** Üstteki giysi alttakini örter: dolak < paça < gömlek < ... Sayı arttıkça öne gelir */
const SIRA = { dolakL: 1, dolakR: 1, salvar: 2, paca: 1, gomlek: 1, etek: 3, onluk: 4, yelek: 4, kusak: 6, carikL: 2, carikR: 2, post: 2, postust: 1, yazma: 5, yazma_tel: 5.4, kulah: 1, posu: 2, kufe: 5, boyn: .3, hasir: 1, kalpak: 1 };
/** [parça, renk, tür, doku sayfası, başlık mı] */
function parcalar(g, D, u, G, sacR, tut) {
  const c = g.c, L = [], b = '#ffffff', k = (ad, r, m, s = c === 'e' ? 0 : 1, sap = 0, son = u) => L.push([`${c}_${ad}${KV.P[`${c}_${ad}${son}`] ? son : ''}`, kr(r), m, s, sap, ad]);
  if (g.yabani) { k('govten', b, Z.ten); k('bacak', b, Z.ten); k('ayak', b, Z.ten); k('bilek', b, Z.ten); k('post', '#7a5a3e', Z.post); k('postust', '#7a5a3e', Z.post); }
  else {
    k('gomlek', G[0], Z.desenli); if (c === 'k') k('boyn', b, Z.ten); k('carikL', '#6a4428', Z.deri, 0); k('carikR', '#6a4428', Z.deri, 0); k('kusak', G[2], Z.kumas); if (c === 'k' && !g.kesim) { k('etek', G[0], Z.desenli); k('onluk', G[3], Z.onluk); k('paca', G[1], Z.kumas); } else { k('salvar', G[1], Z.kumas, 0); k('dolakL', '#cdbf9c', Z.dolak, 0); k('dolakR', '#cdbf9c', Z.dolak, 0); } if (g.kesim === 2 || g.kesim === undefined && c === 'e') k('yelek', G[3], Z.kumas);
  }
  k(tut & 1 ? 'eltutL' : 'elL', b, Z.ten); k(tut & 2 ? 'eltutR' : 'elR', b, Z.ten);
  const by = D.by; if (by === 'hasir') k('hasir', '#e0c48c', Z.hasir, 0, 1); if (by === 'kalpak') k('kalpak', '#2c2420', Z.post, 0, 1); if (by === 'bere' || by === 'sarik' || by === 'yazma' && c === 'e') { k('kulah', by === 'bere' ? G[3] : '#6b5f50', Z.kumas, 0, 1); if (by !== 'bere') k('posu', by === 'sarik' ? g.giysi === 14 ? '#4a4744' : '#e6dcc4' : G[2], by === 'sarik' ? Z.kumas : Z.desenli, 0, 1); }
  if (D.ortu && c === 'k') { k('yazma', G[2], Z.desenli); if (!u) k('yazma_tel', G[2], Z.sacak, 0, 0, ''); }
  if (g.sirt === 'kufe' && !u) k('kufe', '#b08c58', Z.hasir, 0);
  if (D.s === 'orgu' || D.s === 'ikiorgu') k(`sac_${D.s}_ek`, sacR, Z.orgu, 0, D.sap || D.ortu ? 0 : 0, ''); else if (D.s !== 'kel' && !(D.ortu && c === 'k')) for (const [ad, tur] of KV.kafa[c].ek[D.sc] || []) L.push([ad, kr(sacR), tur === 'tel' ? Z.tel : Z.sac, 0, 0, 'saclik']);
  return L;
}
/** Şapkanın alt kenarı: önde, arkada ve yanlarda en alt nokta; bunun üstünde kalan saç telleri çizilmez */
const KEN = {}; function kenar(ad) { if (KEN[ad]) return KEN[ad]; const [a, n] = KV.P[ad], p = new Int16Array(BIN, a, n * 14); let zo = 0; for (let i = 0; i < n; i++) zo += p[i * 14 + 2]; zo /= n; let on = 9e9, ar = 9e9, za = 0, zb = 0; for (let i = 0; i < n; i++) { const y = p[i * 14 + 1], z = p[i * 14 + 2]; if (Math.abs(p[i * 14]) > 900) continue; if (z > zo) { if (y < on) { on = y; za = z; } } else if (y < ar) { ar = y; zb = z; } } const b = (on - ar) / (za - zb || 1); return KEN[ad] = [(on - b * za) * OLC, b]; }
/** Eldeki aletle birlikte bütün kişi. sar: aletin geometrisi {p, n, u, r}, el: [tutma noktası, sap yönü, avuç yönü, kemik], tut: hangi el kapalı (1 sol, 2 sağ), sekil: köşeleri değiştiren ek */
export function kisiGeo(g, G, sacR, uzak, al, el, tut, sekil) {
  const D = basDuzen(g), c = g.c, K = KV.kafa[c], L = parcalar(g, D, uzak ? '_u' : '', G, sacR, tut).filter(q => KV.P[q[0]]), B = basKur(g, D), BT = new Uint16Array(BIN, ...(uzak ? K.Tu : K.T)), kul = new Int32Array(K.n).fill(-1); let bn = 0; for (const i of BT) if (kul[i] < 0) kul[i] = bn++;
  // şapkalar bu başın tepesine oturur
  const [lo, hi, ty] = K.tepe, [x0, x1, y1, z0, z1] = B.kutu, ox = (x1 - x0) / (hi[0] - lo[0]), oz = (z1 - z0) / (hi[2] - lo[2]), oy = (ox + oz) / 2, sp = v => [(v[0] - (lo[0] + hi[0]) / 2) * ox + (x0 + x1) / 2, (v[1] - ty) * oy + y1 + .001, (v[2] - (lo[2] + hi[2]) / 2) * oz + (z0 + z1) / 2]; let kes = null; if (D.sap) { const q = L.filter(q => q[4]).pop(); if (q) { const [a, b] = kenar(q[0]); kes = (x, y, z) => { const zz = (z - (z0 + z1) / 2) / oz + (lo[2] + hi[2]) / 2, yy = (y - y1) / oy + ty; return yy > a + b * zz + .006; }; } }
  let n = bn, ni = BT.length; for (const [ad] of L) { n += KV.P[ad][1]; ni += KV.P[ad][3]; } const na = al ? al.p.length / 3 : 0, N = n + na, d = new Uint8Array(N * KB_), sh = new Int16Array(d.buffer), by = new Int8Array(d.buffer), R = new Uint8Array(N * 4), I = new Uint32Array(ni + na); let o = 0, oi = 0;
  // baş
  { const kay = new Uint8Array(BIN, K.o, K.n * KB_); for (let i = 0; i < K.n; i++) { const j = kul[i]; if (j < 0) continue; d.set(kay.subarray(i * KB_, i * KB_ + KB_), j * KB_); for (let e = 0; e < 3; e++) { sh[j * 14 + e] = Math.round(B.P[i * 3 + e] / OLC); by[j * KB_ + 8 + e] = Math.round(B.N[i * 3 + e] * 127); } sh[j * 14 + 3] = 32767; by[j * KB_ + 11] = 0; R.set([255, 255, 255, Z.yuz], j * 4); } for (const i of BT) I[oi++] = kul[i]; sekil?.('bas', d, 0, bn, g); o = bn; }
  for (const [ad, r, m, s, sap, ka] of L) {
    const [a, k, b, ks] = KV.P[ad], x = new Uint16Array(BIN, b, ks), kt = SIRA[ka] ?? (ka === 'saclik' ? 1 : 0); d.set(new Uint8Array(BIN, a, k * KB_), o * KB_); if (kt) for (let i = 0; i < k; i++) by[(o + i) * KB_ + 11] = Math.round(kt * 12);
    if (sap) for (let i = 0; i < k; i++) { const q = (o + i) * 14, v = sp([sh[q] * OLC, sh[q + 1] * OLC, sh[q + 2] * OLC]); for (let e = 0; e < 3; e++) sh[q + e] = Math.round(v[e] / OLC); }
    sekil?.(ka, d, o, k, g); const kod = m + s * 16; for (let i = 0; i < k; i++) { const q = (o + i) * 4; R[q] = r[0]; R[q + 1] = r[1]; R[q + 2] = r[2]; R[q + 3] = kod; }
    const ust = kes && (ka === 'saclik') ? i => { const q = (o + i) * 14; return kes(sh[q] * OLC, sh[q + 1] * OLC, sh[q + 2] * OLC); } : null; for (let i = 0; i < ks; i += 3) { if (ust && ust(x[i]) && ust(x[i + 1]) && ust(x[i + 2])) continue; I[oi++] = x[i] + o; I[oi++] = x[i + 1] + o; I[oi++] = x[i + 2] + o; } o += k;
  }
  if (al) {
    const [m, ax, il, agiz] = el, v = new DataView(d.buffer), z = new THREE.Vector3(...ax), y = new THREE.Vector3(...il), x = new THREE.Vector3().crossVectors(z, y).normalize(), Tm = agiz ? new THREE.Matrix4().makeBasis(y, z, x.negate()) : new THREE.Matrix4().makeBasis(y.clone().negate(), z, x); Tm.setPosition(m[0], m[1], m[2]); const nm = new THREE.Matrix3().getNormalMatrix(Tm), p = new THREE.Vector3();
    for (let i = 0; i < na; i++) { const q = (o + i) * KB_; p.set(al.p[i * 3], al.p[i * 3 + 1], al.p[i * 3 + 2]).applyMatrix4(Tm); for (let e = 0; e < 3; e++) v.setInt16(q + e * 2, kis(p.getComponent(e) * 16000, -32767, 32767), true); v.setInt16(q + 6, 32767, true); p.set(al.n[i * 4], al.n[i * 4 + 1], al.n[i * 4 + 2]).applyMatrix3(nm).normalize(); for (let e = 0; e < 3; e++) v.setInt8(q + 8 + e, p.getComponent(e) * 127); for (const f of [12, 24]) { v.setUint16(q + f, ((al.u[i * 2] % 8 + 8) % 8) * 8191, true); v.setUint16(q + f + 2, ((al.u[i * 2 + 1] % 8 + 8) % 8) * 8191, true); } d[q + 16] = 24; d[q + 20] = 255; const w = (o + i) * 4; R[w] = al.r[i * 4]; R[w + 1] = al.r[i * 4 + 1]; R[w + 2] = al.r[i * 4 + 2]; R[w + 3] = 32 + al.r[i * 4 + 3]; I[oi++] = o + i; }
  }
  const O = new THREE.BufferGeometry(), at = (a, X, s, k, of, nr) => O.setAttribute(a, new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new X(d.buffer), s), k, of, nr)); at('pos4', Int16Array, 14, 4, 0, true); at('nor4', Int8Array, 28, 4, 8, true); at('uv', Uint16Array, 14, 2, 6, true); at('kem', Uint8Array, 28, 4, 16, false); at('agir', Uint8Array, 28, 4, 20, true); at('uvm', Uint16Array, 14, 2, 12, true); O.setAttribute('renk', new THREE.BufferAttribute(R, 4, true)); const J = I.subarray(0, oi); O.setIndex(new THREE.BufferAttribute(N > 65535 ? J.slice() : Uint16Array.from(J), 1)); return O;
}
/** Aletin kemiği tutan ele bağlıdır; fi: sapın çevresinde dönüş, kay: elin içinde sap boyunca kayma */
export function aletKemik(K, k, T, fi, kay) {
  const A = K[k * 3], B = K[k * 3 + 1], C = K[k * 3 + 2]; if (!fi && !kay) { K[72].copy(A); K[73].copy(B); K[74].copy(C); return; } const [m, a] = T, s = Math.sin(fi), c = Math.cos(fi), u = 1 - c, [x, y, z] = a, r = [c + x * x * u, x * y * u - z * s, x * z * u + y * s, y * x * u + z * s, c + y * y * u, y * z * u - x * s, z * x * u - y * s, z * y * u + x * s, c + z * z * u], t = [0, 1, 2].map(i => m[i] + a[i] * kay - r[i * 3] * m[0] - r[i * 3 + 1] * m[1] - r[i * 3 + 2] * m[2]);
  [A, B, C].forEach((q, i) => K[72 + i].set(q.x * r[0] + q.y * r[3] + q.z * r[6], q.x * r[1] + q.y * r[4] + q.z * r[7], q.x * r[2] + q.y * r[5] + q.z * r[8], q.x * t[0] + q.y * t[1] + q.z * t[2] + q.w));
}
/** Kapak ve göz kemikleri başa bağlıdır: kap 0 açık, 1 kapalı; bx, by: bakışın yana ve yukarı açısı */
export function gozKemik(K, c, kap, bx, by) {
  const G = KV.goz[c], A = K[12], B = K[13], C = K[14], yaz = (k, m, p) => { const t = [p[0] - m[0] * p[0] - m[1] * p[1] - m[2] * p[2], p[1] - m[3] * p[0] - m[4] * p[1] - m[5] * p[2], p[2] - m[6] * p[0] - m[7] * p[1] - m[8] * p[2]]; [A, B, C].forEach((q, i) => K[k * 3 + i].set(q.x * m[0] + q.y * m[3] + q.z * m[6], q.x * m[1] + q.y * m[4] + q.z * m[7], q.x * m[2] + q.y * m[5] + q.z * m[8], q.x * t[0] + q.y * t[1] + q.z * t[2] + q.w)); };
  const a = kap * .36 - by * .45, s = Math.sin(a), k = Math.cos(a), o = [0, (G.L[1] + G.R[1]) / 2, (G.L[2] + G.R[2]) / 2]; yaz(21, [1, 0, 0, 0, k, -s, 0, s, k], o); const cy = Math.cos(bx), sy = Math.sin(bx), cp = Math.cos(-by), sp = Math.sin(-by), m = [cy, sy * sp, sy * cp, 0, cp, -sp, -sy, cy * sp, cy * cp]; yaz(22, m, G.L); yaz(23, m, G.R);
}

// ---------- gölgelendirici ----------
export const IV = P4 + N4 + `
attribute vec4 kem,agir,renk; attribute vec2 uvm; uniform vec4 uK[${NC * 3}]; uniform vec4 uMk; varying vec3 vP,vN,vO,vC; varying vec4 vU; varying float vZ,vA,vG;
vec3 kp(int k,vec4 p){ return vec3(dot(uK[k*3],p),dot(uK[k*3+1],p),dot(uK[k*3+2],p)); } vec3 kd(int k,vec3 n){ return vec3(dot(uK[k*3].xyz,n),dot(uK[k*3+1].xyz,n),dot(uK[k*3+2].xyz,n)); }
void main(){ vec3 o=position.xyz*2.0479375; vec4 p=vec4(o,1.); vec3 q=vec3(0.),n=vec3(0.); for(int i=0;i<4;i++){ float w=agir[i]; if(w<=0.) continue; int k=int(kem[i]+.5); q+=kp(k,p)*w; n+=kd(k,normal.xyz)*w; } float cs=cos(uMk.w),sn=sin(uMk.w); q.xz=vec2(cs*q.x+sn*q.z,cs*q.z-sn*q.x); n.xz=vec2(cs*n.x+sn*n.z,cs*n.z-sn*n.x);
  vO=o; vN=n; vC=renk.rgb; vZ=floor(renk.a*255.+.5); vU=vec4(uv,uvm*8.); vA=position.w; vG=gunesG(uMk.xz); vP=bend(uMk.xyz+q); ${SON}
#ifndef GOLGE
  if(normal.w>0.){ vec4 g=viewMatrix*vec4(vP,1.); vec4 k=projectionMatrix*vec4(g.xy,g.z+normal.w*.060*(1.+gl_Position.w*.05),1.); gl_Position.z=k.z/k.w*gl_Position.w; }
#endif
 }`;
export const IF = `
varying vec3 vP,vN,vO,vC; varying vec4 vU; varying float vZ,vA,vG; uniform vec3 uTen,uSac,uDes,uGozR; uniform vec4 uAy,uYu; // uAy: desen, -, kadın mı, çamur | uYu: yüz, saç, sakal türü, saç teli katmanı | vU: resim yeri, kumaşın metresi
uniform sampler2DArray uYzR,uYzE,uGyD;
void main(){ int zh=int(vZ+.5), z=zh>31?zh:zh-(zh/16)*16; float sf=zh>31?0.:float(zh/16); vec4 tl=vec4(1.); if(z==6||z==12){ tl=texture(uYzR,vec3(vU.xy,z==12?37.:uYu.w)); if(tl.a<.38) discard; }
#ifdef GOLGE
  gl_FragColor=golgeYaz(0.);
#else
  vec3 n=normalize(vN); if(!gl_FrontFacing&&z!=6&&z!=12) n=-n; vec3 v=normalize(uKam-vP), h=normalize(uL+v), c=lin(vC); float ao=vA, sp=0., gl=20., sar=0.;
  vec3 dx=dFdx(vP),dy=dFdy(vP); vec2 ux=dFdx(vU.xy),uy=dFdy(vU.xy); float ds=ux.x*uy.y-ux.y*uy.x<0.?-1.:1.; vec3 T=(dx*uy.y-dy*ux.y)*ds,B=(dy*ux.x-dx*uy.x)*ds; vec4 g=vec4(.5,.5,1.,0.);
  if(z<5&&z>0||z>12&&z<15){ g=texture(uGyD,vec3(vU.xy,sf)); float il=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-24)); n=normalize(n+T*il*(g.x*2.-1.)+B*il*(g.y*2.-1.)); ao*=g.z; }
  if(z==0||z==5){ // baş: yüz ile saç katmanı saçlı derinin payına göre karışır, renkleri kişinin teni ve saçıyla çarpılır
    float vy=1.-vU.y, W=z==5?1.:clamp((vU.z*.125-.35)*3.4,0.,1.); vec4 tA=texture(uYzR,vec3(vU.xy,uYu.x)), tB=texture(uYzR,vec3(vU.xy,uYu.y)); if(uYu.y==12.||uYu.y==23.) tB.a*=.22; if(z==0&&vy>.755) W=max(W,tB.a); vec4 t=mix(tA,tB,W); vec3 kt=lin(uTen)*vec3(.98,.83,.73), ks=lin(uSac)*3.2+.010; c=lin(t.rgb); if(z==5) c=ks*(dot(c,vec3(.33))*mix(1.9,1.,t.a)+.03); else c*=mix(kt,ks,t.a); vec3 e=mix(texture(uYzE,vec3(vU.xy,uYu.x)).rgb,texture(uYzE,vec3(vU.xy,uYu.y)).rgb,W);
    if(z==0&&uYu.z>.5){ vec2 q=vec2(abs(vU.x-.5),vy); float s=uYu.z, agz=smoothstep(.598,.606,vy); vec4 tC=texture(uYzR,vec3(vU.xy,s<1.5?24.:4.)); float r=tC.a*smoothstep(.700,.650,vy)*smoothstep(.425,.450,vy); if(s<1.5) r*=.94; else if(s>4.5) r*=smoothstep(.090,.060,q.x)*(1.-agz); else if(s>2.5) r*=agz*smoothstep(.652,.640,vy)*smoothstep(s>3.5?.128:.100,s>3.5?.100:.070,q.x); c=mix(c,lin(tC.rgb)*ks,r); t.a=max(t.a,r); }
    sar=1.-t.a*.85; sp=.05+.30*e.z*(1.-t.a); gl=mix(16.,9.,t.a);
    if(z==0&&vU.x<.36&&vy<.40-vU.x*.62){ c=lin(tA.rgb); float d=length(vec2(vU.x-.265,vy-.067)); if(d<.06){ float ir=smoothstep(.0200,.0170,d)*smoothstep(.0052,.0072,d); c=mix(c*.82,lin(uGozR)*(.45+7.*dot(c,vec3(.3,.5,.2))),ir); ao=.80; sp=1.3; gl=190.; } sar=0.; } else { e.xy=e.xy*2.-1.; n=normalize(n*sqrt(max(.05,1.-dot(e.xy,e.xy)))+normalize(T+1e-9)*e.x-normalize(B+1e-9)*e.y); }
  } else if(z==1){ if(vU.x>.998){ ao=vA; n=normalize(vN); if(!gl_FrontFacing) n=-n; } c=lin(uTen)*vec3(.44,.365,.32); c*=mix(vec3(1.),vec3(1.05,.88,.84),clamp((1.-ao)*1.3,0.,1.)); float gz=texture(uRenk,vec3(vO.xy*17.+vO.z*9.,21.)).b; c*=.90+.20*gz; if(uAy.w>0.){ float cm=texture(uRenk,vec3(vO.xy*vec2(.55,.35)+vO.z*.4,21.)).r*.65+texture(uRenk,vec3(vO.zy*vec2(2.1,1.3)+vO.x,21.)).b*.35; c=mix(c,c*vec3(.55,.47,.40),smoothstep(.36,.68,cm)*uAy.w*.8); } sar=1.; sp=.12; gl=15.; }
  else if(z==6||z==9){ vec3 ks=lin(uSac), S=normalize(B+1e-9); if(z==6) c=ks*3.6*lin(vec3(tl.r)).r+.004; else { c=ks*(.62+.75*texture(uRenk,vec3(vec2(vO.x*14.+vO.z*9.,vO.y*1.2),21.)).b); S=normalize(cross(n,cross(vec3(0.,1.,.05),n))); }
    float th=dot(S,h), s1=pow(sqrt(max(0.,1.-th*th)),60.), gg=golge(vP,.6)*vG, d=clamp(dot(n,uL)*.60+.40,0.,1.); c=mix(c,vec3(.28,.27,.255),uKul*.40*smoothstep(.25,.95,n.y)); vec3 r=c*(uGunR*d*gg*ao+mix(uYerR,uGokR,n.y*.5+.5)*ao+atesI(vP,n))+(c*1.8+.02)*uGunR*s1*.24*gg*ao; gl_FragColor=vec4(ton(pus(r,vP)),1.); return; }
  else if(z>=32){ float k=float(z-32); if(k>29.5) c*=2.5+uAtG*3.; else { c*=lin(texture(uRenk,vec3(vU.zw,k)).rgb); sp=k==18.?.8:.05; gl=k==18.?40.:12.; } }
  else { // kumaş, deri, post
    vec2 q=vU.zw; bool eski=z==10||z==11, kms=!eski&&z!=4; if(eski){ float a=atan(vO.x,vO.z-.03); q=vec2(a*.16,vO.y); }
    if(kms){ float l=dot(c,vec3(.30,.55,.15)); c=mix(vec3(l),c,.74)*vec3(.86,.82,.78)*.95+vec3(.0125,.0115,.0105); } // kök boya: çiğ renk yok
    vec3 d2=lin(uDes); d2=mix(vec3(dot(d2,vec3(.30,.55,.15))),d2,.72)*vec3(.74,.68,.57); vec3 kn=z==13?vec3(.050,.032,.021):d2; if(z==12){ c*=.72+.5*lin(vec3(tl.r)).r; if(dot(n,v)<0.) n=-n; }
    if(z==2){ int ds=int(uAy.x+.5); float k=0.; if(ds==1) k=step(.62,fract(q.y*17.))*.9; else if(ds==2) k=step(.70,fract(q.x*34.)); else if(ds==3){ vec2 e=fract(vec2(q.x*20.+floor(q.y*20.)*.5,q.y*20.))-.5; k=1.-smoothstep(.17,.21,length(e)); } else if(ds==4){ vec2 e=abs(fract(vec2(q.x*13.,q.y*9.))-.5); k=step(e.x+e.y,.30)-step(e.x+e.y,.13); } else if(ds==6){ k=step(.55,fract(q.y*9.+abs(fract(q.x*9.)-.5)*1.7))*.95; } else if(ds==7){ vec2 e=vec2(fract(q.x*7.),fract(q.y*5.5))-.5; e.x=abs(e.x); float kc=length(e-vec2(.17,.10)); k=max(smoothstep(.055,.03,abs(kc-.115))*step(-.02,e.y+e.x*.3),step(e.x,.045)*step(e.y,.12)*step(-.36,e.y)); k=max(k,step(abs(e.x+e.y+.30),.035)*step(e.x,.22)*step(e.y,-.06)); k=max(k,step(.46,abs(e.y))*.9); } else if(ds==8){ vec2 e=vec2(fract(q.x*11.+floor(q.y*10.)*.5),fract(q.y*10.))-.5; float a=atan(e.y,e.x), r=length(e); k=smoothstep(.02,-.02,r-.17-.085*cos(a*5.))*(1.-smoothstep(.075,.055,r)); c=mix(c,vec3(.80,.52,.10),smoothstep(.07,.05,r)*step(r,.3)); } else if(ds==9){ float a=step(.62,fract(q.x*12.)),b=step(.62,fract(q.y*9.)); k=(a+b)*.42; k=max(k,step(.90,fract(q.x*12.+.35))*.8); k=max(k,step(.90,fract(q.y*9.+.35))*.8); } else if(ds==5){ c=mix(c,c*.35+lin(texture(uRenk,vec3(q*vec2(3.2,3.2),16.)).rgb)*.75,step(.5,fract(q.y*2.6+.15))); } c=mix(c,d2,k*(ds==1||ds==2?.62:.74)); }
    else if(z==14){ float y=fract(q.y*1.67), b=step(.80,y)-step(.90,y)+step(.93,y)-step(.955,y)+step(.66,y)-step(.685,y), zg=step(.5,fract(q.x*22.+abs(fract(q.y*22.)-.5)*1.)); c=mix(c,d2,clamp(b,0.,1.)*.85*mix(1.,zg,step(.80,y)*step(y,.90))); c=mix(c,c*1.35,step(.86,fract(q.x*26.))*.5); }
    c=mix(c,kn,g.a);
    float kt=z==4?17.:z==10?14.:z==11?19.:15., ol=z==10?2.6:z==11?6.5:z==4?3.:5.5; vec3 t=lin(texture(uRenk,vec3(q*ol,kt)).rgb); c*=z==10?t*1.6:z==11?t*1.5:z==4?t*1.05:t*1.45;
    if(uAy.w>0.&&uAy.w<.7&&kms){ float cm=texture(uRenk,vec3(q*vec2(1.9,1.3)+.31,21.)).r; c=mix(c,c*vec3(.52,.44,.36)+vec3(.012,.009,.006),smoothstep(.28,.60,cm+(1.1-vO.y)*.16)*uAy.w); vec2 w=q*vec2(5.6,4.4),id=floor(w),f=fract(w)-.5; float ys=fract(sin(dot(id+vec2(uAy.x,3.),vec2(12.9898,78.233)))*43758.5453); if(ys<uAy.w*.42){ float m=max(abs(f.x),abs(f.y)); c=mix(c,(ys<.07?vec3(.20,.13,.08):ys<.14?vec3(.075,.095,.13):vec3(.23,.19,.12))*(.7+.6*cm),step(m,.34)*.92); c=mix(c,vec3(.45,.38,.27),step(.34,m)*step(m,.40)*step(.45,fract((f.x-f.y)*8.))*.75); } } // yamalı, tozlu giysi
    if(z==10){ float f=texture(uRenk,vec3(vec2(q.x*26.,q.y*4.),21.)).b; c*=.55+.95*f; sar=.6; }
    if(kms||z==4) c*=mix(.80,1.,smoothstep(.10,.42,vO.y)); // paçada toz
#ifndef DUSUK
    { vec3 y=texture(uYuzey,vec3(q*ol,kt)).rgb; vec2 e=(y.xy*2.-1.)*(z==10?1.3:.55); if(eski){ vec3 T1=normalize(cross(vec3(0.,1.,0.),n)+vec3(1e-4)); n=normalize(n+T1*e.x+cross(n,T1)*e.y); } else { vec2 mx=dFdx(q),my=dFdy(q); float dm=mx.x*my.y-mx.y*my.x<0.?-1.:1.; vec3 T1=(dx*my.y-dy*mx.y)*dm,B1=(dy*mx.x-dx*my.x)*dm; float il=inversesqrt(max(max(dot(T1,T1),dot(B1,B1)),1e-24)); n=normalize(n+T1*il*e.x+B1*il*e.y); } }
#endif
    float kv=1.-max(dot(n,v),0.); c*=1.+kv*kv*.32; sp=z==4?.22:.02; gl=z==4?22.:8.; }
  float nl=dot(n,uL), g_=golge(vP,max(nl,.2))*vG; vec3 df=mix(vec3(max(nl,0.)),vec3(smoothstep(-.34,1.,nl),smoothstep(-.12,1.,nl)*.97,smoothstep(-.06,1.,nl)*.95)*1.02,sar); c=mix(c,vec3(.28,.27,.255),uKul*.34*smoothstep(.35,.95,n.y)); vec3 r=c*(uGunR*df*mix(g_,1.,sar*.06)*mix(ao,1.,.45)+mix(uYerR,uGokR,n.y*.5+.5)*ao+atesI(vP,n)); r+=uGunR*sp*pow(max(dot(n,h),0.),gl)*g_*.5; r+=uGokR*kenar(n,v)*.05*ao;
  r*=1.-.20*uIslak.x*smoothstep(-.5,.6,n.y); r+=uGokR*kenar(n,v)*.10*uIslak.x*ao; gl_FragColor=vec4(ton(pus(r,vP)),1.);
#endif
}`;
/** Kişinin her köşesinin önceki karede ekranın neresinde olduğu: kol, bacak ve etek sallanırken de kareler üst üste oturur. Görünen yüzeyin derinliğiyle karşılaştırılır, arkada kalan parça yazılmaz */
export const HIV = P4 + N4 + `
attribute vec4 kem,agir; uniform vec4 uK[${NC * 3}],uK0[${NC * 3}],uMk,uMk0,uFk,uYn; uniform mat4 uVp,uVp0; varying vec3 vA,vB;
vec3 kp(int k,vec4 p){ return vec3(dot(uK[k*3],p),dot(uK[k*3+1],p),dot(uK[k*3+2],p)); } vec3 ke(int k,vec4 p){ return vec3(dot(uK0[k*3],p),dot(uK0[k*3+1],p),dot(uK0[k*3+2],p)); }
vec3 yer(vec4 m,vec3 q){ float c=cos(m.w),s=sin(m.w); q.xz=vec2(c*q.x+s*q.z,c*q.z-s*q.x); return bend(m.xyz+q); }
void main(){ vec4 p=vec4(position.xyz*2.0479375,1.); vec3 q=vec3(0.),e=vec3(0.); for(int i=0;i<4;i++){ float w=agir[i]; if(w<=0.) continue; int k=int(kem[i]+.5); q+=kp(k,p)*w; e+=ke(k,p)*w; } q=yer(uMk,q); e=yer(uMk0,e);
  vec4 a=uVp0*vec4(e,1.)-uYn*(uFk.w*dot(e.xz,uFk.xz)), b=uVp*vec4(q,1.); vA=a.xyw; vB=b.xyw; gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); if(normal.w>0.){ vec4 g=viewMatrix*vec4(q,1.); vec4 k=projectionMatrix*vec4(g.xy,g.z+normal.w*.060*(1.+gl_Position.w*.05),1.); gl_Position.z=k.z/k.w*gl_Position.w; } }`;
export const HIF = `
varying vec3 vA,vB; uniform highp sampler2D uDr; uniform vec4 uFk;
void main(){ float d=texelFetch(uDr,ivec2(gl_FragCoord.xy),0).r, u=1.-d; if(abs(d-gl_FragCoord.z)>u*u*uFk.y+2e-6) discard; vec2 h=vA.xy/vA.z*.5-vB.xy/vB.z*.5, x=floor(clamp(h*2.,-.999,.999)*32767.+.5)+32768.; x.y=floor(x.y*.5)*2.; vec2 b=floor(x/256.); gl_FragColor=vec4(b.x,x.x-256.*b.x,b.y,x.y-256.*b.y)/255.; }`;
