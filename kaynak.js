// Nerede ne çıkar, ne kadar azalır, toprak nasıl sınanır. Saf kurallar: üretici, oyun ve sunucu aynı dosyayı okur.
const ys = (a, b, x) => { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
export const KUTUP = 0, TUNDRA = 1, TAYGA = 2, ORMAN = 3, BOZKIR = 4, AKDENIZ = 5, COL = 6, SICAK = 7;
/** Yerin özeti q: w sekiz iklim payı, h yükseklik, nem 0-1, su tatlı suya uzaklık (m), deniz denize uzaklık (m), dag 0-1, egim, dere 0-15, agac orman sıklığı, kir kireçtaşı, vol yanardağ eteği, tuz kuru göl, kalay, bak bakır yöresi, dem demir yöresi.
 *  Dönen: 12 metrelik gözde elle toplanacak şeylerin payları. Toplamı en çok .34, yani hektara 25 */
export function yerPay(q, o = {}) {
  const w = q.w, a = q.agac, sicak = 1 - w[0] - w[1], alcak = ys(26, 8, q.h), kiyi = ys(34, 6, q.su), kn = 4 * a * (1 - a); for (const k in o) delete o[k]; const e = (k, v) => { if (v > .0015) o[k] = v; };
  e('dal', .17 * a * (1 - w[1])); e('recine', q.k === 4 ? 0 : .085 * a * w[2]); e('mantar', a * (.055 * w[3] + .025 * w[2] + .02 * w[7])); e('bogurtlen', (w[3] + w[5] * .45 + w[2] * .25) * (.055 * kn + .07 * kiyi)); e('yabanmersini', .085 * w[1] * ys(60, 25, q.h) + .03 * w[2] * kn);
  e('lif', (w[3] + w[7] * .8 + w[5] * .45 + w[2] * .2 + w[4] * .25 * kiyi) * alcak * (.05 * ys(.45, .75, q.nem) + .06 * kiyi)); e('saz', q.su < 26 && q.h < 4.5 ? .24 * sicak * (1 - w[6] * .7) : 0);
  e('tas', .10 * ys(18, 5, q.su) + .10 * q.dag * ys(.12, .4, q.egim) + .035 * ys(.2, .5, q.egim)); e('iritas', .06 * q.dag + .012 * w[4] + .010 * w[6]); e('kabuk', q.deniz < 14 && q.h < 2.6 ? .17 * (1 - w[0]) : 0);
  e('cakmak', .11 * q.kir * (1 - w[7])); e('obsidyen', .16 * q.vol); e('tuz', .20 * q.tuz + (q.deniz < 16 && q.h < 2 ? .03 * (w[6] + w[5] * .5) : 0)); e('hurma', w[6] * ys(40, 12, q.su) * .10); e('sukabagi', .030 * w[7]); e('kokboya', .022 * w[7] + .010 * w[5]); e('uzum', .024 * w[5] * alcak);
  let t = 0; for (const k in o) t += o[k]; if (t > .34) for (const k in o) o[k] *= .34 / t; return o;
}
/** 35 metrelik gözde damar, yatak ya da yaban ekini: alet ister */
export function damarPay(q, o = {}) {
  const w = q.w, duz = ys(.35, .12, q.egim); for (const k in o) delete o[k]; const e = (k, v) => { if (v > .001) o[k] = v; };
  e('bugday', (w[4] * .085 * ys(.24, .34, q.nem) + w[5] * .02) * duz * ys(70, 30, q.h)); e('kil', q.su < 30 && q.h < 6 ? .20 * (1 - w[0] - w[1]) : 0); e('tas', .05 * ys(.25, .5, q.egim) + .03 * q.dag); e('bakir', .10 * q.dag * q.bak); e('demir', .065 * q.dag * q.dem + .022 * w[4] * q.dem); e('komur', .035 * q.dag * (w[2] + w[3]));
  e('kalay', .45 * q.kalay); e('altin', q.su < 24 && q.dere >= 8 ? .10 * ys(8, 12, q.dere) * (.35 + q.dagyakin) : 0); e('tuz', .16 * q.tuz); e('cakmak', .05 * q.kir * (1 - w[7])); e('obsidyen', .13 * q.vol); return o;
}
/** Paylardan birini seçer. r: 0-1. Boşsa '' */
export const payCek = (o, r) => { for (const k in o) if ((r -= o[k]) < 0) return k; return ''; };
/** Ağaç türü: 0 servi, 1 meşe, 2 çam, 3 zeytin, 4 kavak, 5 çalı, 6 kuru, 7 çınar, 8 ladin, 9 hurma, 10 dev. s: yama gürültüsü (-1..1) */
export function agacSik(q, s) { const w = q.w, y = ys(-.25, .35, s); return (w[1] * .05 + w[2] * (.26 + .30 * y) + w[3] * (.14 + .42 * y) + w[4] * (.012 + .03 * ys(30, 10, q.su)) + w[5] * (.05 + .24 * y) + w[6] * (.006 + .26 * ys(34, 12, q.su)) + w[7] * (.34 + .26 * y)) * (1 - ys(110, 190, q.h) * .85) * (1 - q.tuz) * (1 - .8 * q.vol); }
export function agacTur(q, r, r2) {
  const w = q.w, su = q.su < 26; let k = 0, t = r2; for (; k < 7; k++) if ((t -= w[k]) < 0) break; // hangi kuşağın ağacı
  switch (k) { case 0: return -1; case 1: return r < .8 ? 5 : 8; case 2: return r < .62 ? 8 : r < .92 ? 2 : 6; case 3: return su && r < .4 ? 4 : r < .58 ? 1 : r < .72 ? 4 : r < .84 ? 2 : r < .865 ? 7 : 5; case 4: return su ? (r < .7 ? 4 : 5) : r < .72 ? 5 : r < .9 ? 1 : 6; case 5: return r < .34 ? q.k === 5 ? 3 : 5 : r < .54 ? 0 : r < .70 ? 2 : r < .78 ? 1 : 5; case 6: return su ? (r < .8 ? 9 : 5) : r < .6 ? 5 : 6; default: return r < .56 ? 10 : r < .74 ? 9 : 5; }
}

// ---------- azalma ve dolma ----------
export const GUN_ = 864e5;
/** Damarın dolu hali (parça) ve boşaldıktan sonra dolma süresi (gerçek gün) */
export const DAMAR = { bugday: [40, 5], kil: [120, 10], tas: [160, 21], bakir: [50, 21], demir: [50, 21], komur: [80, 21], kalay: [18, 28], altin: [5, 28], tuz: [60, 14], cakmak: [40, 21], obsidyen: [24, 28], balik: [45, 3] };
/** d: [alınan, ne zaman] ya da boş. Dönen: şu an kaç parça var */
export const damarKal = (t, d, simdi) => { const q = DAMAR[t]; if (!q) return 1e9; if (!d) return q[0]; return Math.min(q[0], q[0] - d[0] + Math.max(0, simdi - d[1]) / (q[1] * GUN_) * q[0]); };
/** n parça alındı: yeni kayıt */
export const damarAl = (t, d, n, simdi) => { const q = DAMAR[t]; return q ? [+Math.min(q[0], q[0] - damarKal(t, d, simdi) + n).toFixed(2), simdi] : null; };
/** Yörenin yorgunluğu: 70 metrelik gözden alınan her şey ekler, dört günde yarıya iner */
export const yoreYuk = (y, simdi) => y ? y[0] * Math.pow(.5, Math.max(0, simdi - y[1]) / (4 * GUN_)) : 0;
export const yoreEkle = (y, simdi, n = 1) => [+(yoreYuk(y, simdi) + n).toFixed(2), simdi];
/** Toplanan şeyin yerine yenisi kaç saatte gelir: dinlenmiş yerde altı saat, sömürülmüş yerde haftalar */
export const donusSa = yuk => Math.min(504, 6 * (1 + (yuk / 7) ** 1.7));

// ---------- toprak ----------
/** Toprağın dört hali ve ekine verimi */
export const TOPRAK = { semiz: ['Semiz', 1.6], orta: ['Orta', 1], zayif: ['Zayıf', .4], tuzlu: ['Tuzlu', 0], donuk: ['Donmuş', 0] };
/** q: { ber: bereket 0-1, nem 0-1, k: kuşak, dag 0-1, tuz: denize ya da kuru göle yakın, kar 0-1 } */
export function toprakNe(q) { if (q.k === 0 || q.kar > .5) return 'donuk'; if (q.tuz) return 'tuzlu'; const p = q.ber * .75 + q.nem * .40 - (q.k === 6 ? .22 : q.k === 1 ? .16 : 0) - q.dag * .30; return p > .60 ? 'semiz' : p < .37 ? 'zayif' : 'orta'; }
/** Dört sınama. yan: tek başına yanılma payı */
export const SINAMA = {
  bak: { ad: 'Bitkiye bak', ac: 'Ne bitiyorsa altındaki toprağı söyler', sn: 2.6, yan: .28, poz: 'dur', soz: { semiz: 'Yonca, böğürtlen, ısırgan sık bitiyor.', orta: 'Ot karışık, ne gür ne cılız.', zayif: 'Diken ile kekik, aralarında çıplak toprak.', tuzlu: 'Kızılımsı, etli bir ot; başka şey yok.' } },
  yogur: { ad: 'Islat, yoğur', ac: 'Bir avuç toprağı bir ölçek suyla yoğur', sn: 4.2, yan: .16, poz: 'yogur', su: 1, soz: { semiz: 'Ele macun gibi yapıştı, uzadı kopmadı.', orta: 'Topak tuttu, bastırınca çatladı.', zayif: 'Avucunda dağıldı, un gibi aktı.', tuzlu: 'Topak tuttu, kuruyunca üstü beyazladı.' } },
  cukur: { ad: 'Çukuru geri doldur', ac: 'Kazdığın toprağı aynı çukura bas', sn: 7.5, yan: .13, poz: 'topla', alet: 'kurek', soz: { semiz: 'Toprak çukura sığmadı, tepesi kabardı.', orta: 'Çukur tam doldu, düz kaldı.', zayif: 'Toprak çukura yetmedi, ortası çöktü.', tuzlu: 'Çukur tam doldu, altı nemli ve beyaz benekli.' } },
  tat: { ad: 'Süz ve tat', ac: 'Toprağı suya karıştır, süz, suyunu tat', sn: 5.0, yan: 0, poz: 'ic', su: 1, soz: { semiz: 'Su tatlı, toprak kokuyor.', orta: 'Su tatlı, toprak kokuyor.', zayif: 'Su tatlı, toprak kokuyor.', tuzlu: 'Dilini yaktı: acı ve tuzlu.' } },
};
/** Bir sınamanın gösterdiği hal. Aynı yerde aynı sınama hep aynı şeyi söyler. zar: 0-1 */
export function sinamaNe(ad, tur, zar) { if (tur === 'donuk') return 'donuk'; if (ad === 'tat') return tur === 'tuzlu' ? 'tuzlu' : 'orta'; if (zar >= SINAMA[ad].yan) return tur; const L = ['zayif', 'orta', 'semiz'], i = L.indexOf(tur); return i < 0 ? 'orta' : i === 1 ? (zar * 997 % 1 < .5 ? 'zayif' : 'semiz') : 'orta'; }
/** Tarlanın yorgunluğu: her hasat .28 ekler, boş durdukça iki günde .28 iner, gübre bütünüyle toparlar. Dönen: verim çarpanı */
export const yorgunluk = (q, simdi) => Math.max(0, (q.yo || 0) - (q.ek ? 0 : Math.max(0, simdi - (q.yz || simdi)) / (2 * GUN_) * .28));
export const tarlaVerim = (tur, yo) => (TOPRAK[tur]?.[1] ?? 1) * (1 - .62 * Math.min(1, yo));
