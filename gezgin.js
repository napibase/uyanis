// Gezen pencere: oyuncu gezegende yürüdükçe çevresinin haritası işçide hazırlanır, ekran kartına parça parça yüklenir, hazır olunca tek karede değişir.
// Ev bölgesi hep bellekte kalır; köy, sen uzaktayken de yaşar. Yerlerin kalıcı adresi evin haritasındaki koordinattır.
import { THREE, U, KR, bolgeDokulari, dokuTak } from './temel.js?v=55cd969a';
import { EV, kureye, duze, tasi, cevir, aralik } from './gezegen.js?v=55cd969a';
const VV = 1025 * 1025, KK = 512 * 512, FO = 8192, BOS = [], C3 = [0, 0, 0];
export const EV_CIK = 1985, EV_DON = 1950, EV_HAZ = 1500, GEZ_YENI = 760, GEZ_SON = 1500; // metre: evden çıkış, eve dönüş, hazırlığa başlama, yeni pencere, bekleme sınırı
export function gezginKur(D) {
  const G = { f: 0, P: EV, haz: null, doku: null, pis: null, no: 0, gecis: 0, son: null };
  const yerel = () => [D.ben.x - KR.ox, D.ben.z];
  /** Canlı yer -> kalıcı yer (ev haritası). Evin karesindekiler olduğu gibidir */
  G.kalici = (x, z, d = 0) => x > 4096 ? (cevir(G.P, EV, x - FO, z, C3), [C3[0], C3[1], d - C3[2]]) : [x, z, d];
  /** Kalıcı yer -> canlı yer. Etkin pencerede değilse null */
  G.canli = (X, Z, d = 0) => { if (Math.abs(X) < 2048 && Math.abs(Z) < 2048) return [X, Z, d]; if (!G.f) return null; cevir(EV, G.P, X, Z, C3); return Math.abs(C3[0]) < 2036 && Math.abs(C3[1]) < 2036 ? [C3[0] + FO, C3[1], d - C3[2]] : null; };
  G.yon = (x, z) => x > 4096 ? kureye(G.P, x - FO, z) : kureye(EV, x, z);
  // ---------- hazırlık: her karede bir iki küçük iş ----------
  function* evHazir(h) { const W = D.W; h.doku = bolgeDokulari({ E: D.E.subarray(0, KK), IR: D.evIR, Y1: W.Y1, Y2: W.Y2, Q1: W.Q1.subarray(0, VV * 4), Q2: W.Q2.subarray(0, VV * 4), YH: W.YH }); yield* ortak(h, null); h.L = G.evL; h.AG = W.evAG; }
  function* gezHazir(h) {
    const w = h.w, W = D.W; h.doku = bolgeDokulari({ E: w.E, IR: w.IR, Y1: w.Y1, Y2: w.Y2, Q1: w.Q1, Q2: w.Q2, YH: w.YH }); yield* ortak(h, w);
    h.kova = w.AG.map(() => new Array(4096)); h.AG = w.AG.map((q, t) => { const a = new Float32Array(W.evAG[t].length + q.length); a.set(W.evAG[t]); return a; }); let c = 0;
    for (let t = 0; t < w.AG.length; t++) { const q = w.AG[t], a = h.AG[t], n0 = W.evAG[t].length, k = h.kova[t]; for (let i = 0; i < q.length; i += 4) { a[n0 + i] = q[i] + FO; a[n0 + i + 1] = q[i + 1]; a[n0 + i + 2] = q[i + 2]; a[n0 + i + 3] = q[i + 3]; const g = Math.floor((q[i + 1] + 2048) / 64) * 64 + Math.floor((q[i] + 2048) / 64); (k[g] ||= []).push(n0 + i); if (++c % 1500 === 0) yield; } }
    const yuk = (x, z) => { const u = (x - FO + 2048) / 4, v = (z + 2048) / 4, i = Math.min(1023, u | 0), j = Math.min(1023, v | 0), f = u - i, g = v - j, k = j * 1025 + i, H = w.H; return f + g <= 1 ? H[k] + (H[k + 1] - H[k]) * f + (H[k + 1025] - H[k]) * g : H[k + 1026] + (H[k + 1025] - H[k + 1026]) * (1 - f) + (H[k + 1] - H[k + 1026]) * (1 - g); };
    const U_ = D.orman.uzakta, eski = U_.yuk; h.L = []; const g = U_.diz(h.AG, h.kova.map(k => { const o = []; o.length = 8192; for (let i = 0; i < 4096; i++) if (k[i]) o[4096 + i] = k[i]; return o; }), 1, h.L); let r, n = 0; for (; ;) { U_.yuk = yuk; r = g.next(); U_.yuk = eski; if (r.done) break; n = r.value; yield; } h.n = n;
    // elle toplananlar on iki metrelik gözlere: bir gözde bir şey
    h.YR = new Map(); for (const [a, x, z, no] of w.YR) { let i = Math.floor((x + FO) / 12), j = Math.floor(z / 12), k = i * 7919 + j; if (h.YR.has(k)) { let y = false; for (const [p, q] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const m = (i + p) * 7919 + j + q; if (!h.YR.has(m)) { k = m; y = true; break; } } if (!y) continue; } h.YR.set(k, [a, x + FO, z, 'y' + no]); } yield;
    h.KAY = w.KAY.map(([t, x, z, no]) => [t, x + FO, z, 0, undefined, 0, 'd' + no]);
  }
  /** Dokuların yüklenmesi, uzaktan toprak rengi, arazi parçaları */
  function* ortak(h, w) {
    for (const k in h.doku) { D.R.initTexture(h.doku[k]); yield; } const uy = {}; for (const k in h.doku) uy[k] = { value: h.doku[k] }; uy.uPw = { value: new THREE.Vector4(h.f ? FO : 0, 0, h.of[0], h.of[1]) };
    let bitti = null, devam = null; D.pisir(uy, () => new Promise(c => { devam = c; })).then(r => { bitti = r; }); while (!bitti) { if (devam) { const c = devam; devam = null; c(); } yield 'kare'; } h.pis = bitti;
    h.uzak = []; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const m = D.uzakParca(i, j, h.f, w); if (m) h.uzak.push(m); if (i % 2) yield; }
    h.yakin = new Map(); const q = G.hedefYer(h), ci = Math.floor((q[0] + 2048) / 128), cj = Math.floor((q[1] + 2048) / 128); for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) if (i >= 0 && j >= 0 && i < 32 && j < 32) { h.yakin.set(j * 32 + i, D.yakinParca(i, j, h.f, w)); yield; }
  }
  /** Oyuncunun hazırlanan penceredeki yeri */
  G.hedefYer = h => { const [x, z] = yerel(); return cevir(G.P, h.P, x, z, [0, 0, 0]); };
  /** Doku kayması: oyuncunun ayağının altındaki desen değişmez. Evde kayma sıfırdır */
  const kayma = h => { if (!h.f) return [0, 0]; const [x, z] = yerel(), y = G.hedefYer(h); return [x + KR.ox + U.uPw.value.z - y[0] - FO, z + U.uPw.value.w - y[1]]; };
  function basla(f, P) { const h = G.haz = { f, P, no: ++G.no, is: null, w: null, hazir: false, of: [0, 0] }; h.of = kayma(h); if (!f) { h.is = evHazir(h); return h; } D.iste(P, D.kure.E.slice()).then(w => { if (G.haz !== h) return; h.w = w; h.is = gezHazir(h); }, e => { console.warn('pencere kurulamadı', e); if (G.haz === h) { G.haz = null; G.hata = performance.now(); } }); return h; }
  const at = h => { if (!h) return; for (const k in h.doku || {}) h.doku[k].dispose(); h.pis?.dispose(); for (const m of [...(h.uzak || []), ...(h.yakin?.values() || [])]) m.geometry.dispose(); };
  /** Değişim anı. Dönen: çeviri işlevi (eski canlı yer -> yeni canlı yer) */
  G.gec = () => {
    const h = G.haz, W = D.W, eP = G.P, eox = KR.ox, of = kayma(h), cv = (x, z, d = 0) => { cevir(eP, h.P, x - eox, z, C3); return [C3[0] + (h.f ? FO : 0), C3[1], d - C3[2]]; }; G.haz = null; D.once(cv, h.f);
    if (h.f) { const [px, pz] = cv(D.ben.x, D.ben.z), ci = Math.floor((px - FO + 2048) / 8), cj = Math.floor((pz + 2048) / 8), y = [0, 0, 0]; for (let j = Math.max(0, cj - 30); j <= Math.min(511, cj + 30); j++) for (let i = Math.max(0, ci - 30); i <= Math.min(511, ci + 30); i++) { cevir(h.P, eP, i * 8 - 2044, j * 8 - 2044, y); const g = D.gor(y[0] + eox, y[1]) * 255, k = j * 512 + i; if (g > h.w.E[k]) h.w.E[k] = g; } } // yakındaki açık yerler olduğu gibi taşınır
    if (h.f) { const w = h.w; W.H.set(w.H, VV); W.T.set(w.T, VV); W.D.set(w.D, VV); W.Q1.set(w.Q1, VV * 4); W.Q2.set(w.Q2, VV * 4); W.K.set(w.K, VV); W.TS.set(w.TS, VV); W.SI.set(w.SI, 66049); W.NE.set(w.NE, 66049); D.YUR.set(w.YUR, VV); D.YZ.set(w.YUR, VV); D.E.set(w.E, KK); D.ET.set(w.E, KK); h.doku.uE.image.data = D.E.subarray(KK); h.doku.uE.needsUpdate = true; h.doku.uQ2.image.data = W.Q2.subarray(VV * 4); for (let t = 0; t < h.kova.length; t++) { const k = W.kova[t], q = h.kova[t]; for (let i = 0; i < 4096; i++) k[4096 + i] = q[i] || BOS; } W.agNo = w.AN; W.HR = w.HR; W.gY1 = w.Y1; }
    W.AG = h.AG; for (const m of D.uzakP) { D.sahne.remove(m); m.geometry.dispose(); } D.uzakP.length = 0; for (const m of h.uzak) { D.sahne.add(m); D.uzakP.push(m); } for (const m of D.yakin.values()) { D.sahne.remove(m); m.geometry.dispose(); } D.yakin.clear(); for (const [k, m] of h.yakin) { D.sahne.add(m); D.yakin.set(k, m); }
    const ed = G.doku, ep = G.pis; dokuTak(h.doku); U.uPis.value = h.pis.texture; for (const k in ed) if (ed[k] !== h.doku[k]) ed[k].dispose(); ep?.dispose(); G.doku = h.doku; G.pis = h.pis; G.f = h.f; G.P = h.P; KR.P = h.P; KR.ox = h.f ? FO : 0; U.uPw.value.set(KR.ox, 0, of[0], of[1]);
    const u = D.orman.uzakta; if (h.f) u.yerAc(h.n); u.gec(h.L, h.f); W.KAY.length = W.evKAY; if (h.f) for (const q of h.KAY) W.KAY.push(q); W.YR = h.f ? h.YR : null; G.gecis++; G.son = { f: h.f, t: performance.now() }; D.sonra(cv, h.f); return cv;
  };
  /** Bir sonraki bölge hangisi olmalı: [f, P] ya da null */
  G.gerek = () => { const [x, z] = yerel(); if (!G.f) return Math.max(Math.abs(x), Math.abs(z)) > EV_HAZ ? [1, tasi(EV, kureye(EV, x, z))] : null; const n = kureye(G.P, x, z), e = duze(EV, n), m = Math.max(Math.abs(e[0]), Math.abs(e[1])); if (m < EV_DON + 60) return [0, EV]; return Math.hypot(x, z) > GEZ_YENI ? [1, tasi(G.P, n)] : null; };
  const vakti = () => { const h = G.haz; if (!h?.hazir) return false; const [x, z] = yerel(); if (!G.f) return Math.max(Math.abs(x), Math.abs(z)) > EV_CIK; if (!h.f) { const e = duze(EV, kureye(G.P, x, z)); return Math.max(Math.abs(e[0]), Math.abs(e[1])) < EV_DON; } return true; };
  /** Her karede. butce: bu kareye ayrılan süre (ms). mesgul: iş, kurulum ya da uzak bakış varken geçilmez */
  G.adim = (butce, mesgul) => {
    const h = G.haz; if (!h) { if (G.hata && performance.now() - G.hata < 8000) return false; const g = G.gerek(); if (g) basla(...g); return false; }
    if (h.is && !h.hazir) { const t = performance.now(); do { const r = h.is.next(); if (r.done) { h.hazir = true; break; } if (r.value === 'kare') break; } while (performance.now() - t < butce); return false; }
    if (!h.hazir) return false; const g = G.gerek(); // hazırlanan artık işe yaramıyorsa bırakılır
    if (!g || g[0] !== h.f || h.f && aralik(g[1].A, h.P.A) > 900) { if (!(G.f === 0 && h.f && g === null && Math.max(...yerel().map(Math.abs)) > EV_HAZ - 120)) { at(h); G.haz = null; return false; } }
    if (mesgul || !vakti()) return false; G.gec(); return true;
  };
  /** Yürünecek yer pencerenin dışına taşmasın */
  G.sinir = () => { const [x, z] = yerel(); return G.f ? Math.hypot(x, z) > GEZ_SON : Math.max(Math.abs(x), Math.abs(z)) > 2030; };
  /** Açılışta ya da uyanınca: istenen kalıcı yerin penceresi kurulana kadar bekler */
  G.git = async (X, Z, ilerle) => { if (Math.abs(X) < EV_CIK && Math.abs(Z) < EV_CIK) { if (!G.f) return; at(G.haz); basla(0, EV); } else { at(G.haz); G.haz = null; const n = kureye(EV, X, Z); basla(1, tasi(EV, n)); } const h = G.haz; h.of = [h.f ? -FO : 0, 0]; let c = 0; while (!h.hazir) { if (!G.haz) throw Error('pencere hazırlanamadı'); if (h.is) { for (let i = 0; i < 6 && !h.hazir; i++) { const r = h.is.next(); if (r.done) h.hazir = true; else if (r.value === 'kare') break; } } ilerle?.(++c); await new Promise(r => setTimeout(r)); } const eski = [D.ben.x, D.ben.z]; void eski; G.gec(); const y = G.canli(X, Z) || [G.f ? FO : 0, 0, 0]; D.ben.x = y[0]; D.ben.z = y[1]; };
  return G;
}
