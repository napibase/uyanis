// Oyun zamanı. Gerçek bir saniye oyunda bir dakikadır: gün 24 dakika, ay 20 gün, yıl 12 ay sürer. Üç gerçek gün tam dokuz ay eder.
// Oyuncunun gördüğü her süre ve tarih buradan geçer; hiçbir ekranda gerçek süre yazmaz.
export const DAKIKA = 1e3, SAAT_ = 60 * DAKIKA, GUN = 24 * SAAT_, AY_ = 20 * GUN, YIL = 12 * AY_;
/** Yeni uyananın saati: 09.18 */
export const SABAH = 9.3 * SAAT_;

const iki = (a, ad, b, bd) => b ? `${a} ${ad} ${b} ${bd}` : `${a} ${ad}`;
/** Gerçek milisaniye -> oyun süresi: "35 dk", "4 saat 20 dk", "15 gün", "1 ay 10 gün", "9 ay", "2 yıl". kaba: tek birim */
export function sureY(ms, kaba) {
  const d = Math.max(0, Math.round(ms / DAKIKA)); if (d < 60) return `${d} dk`;
  if (d < 360 && !kaba) return iki(Math.floor(d / 60), 'saat', d % 60, 'dk');
  const s = Math.round(d / 60); if (s < 24) return `${s} saat`;
  if (s < 72 && !kaba) return iki(Math.floor(s / 24), 'gün', s % 24, 'saat');
  const g = Math.round(s / 24); if (g < 20 || kaba && g > 20 && g < 40) return `${g} gün`;
  if (g < 60 && !kaba) return iki(Math.floor(g / 20), 'ay', g % 20, 'gün');
  const a = Math.round(g / 20); if (a < (kaba ? 24 : 12)) return `${a} ay`;
  if (a < 60 && !kaba) return iki(Math.floor(a / 12), 'yıl', a % 12, 'ay');
  return `${Math.round(a / 12)} yıl`;
}
export const onceY = ms => ms < SAAT_ ? 'az önce' : `${sureY(ms, 1)} önce`;
/** Yapılacak iş, oyun süresiyle: "7 günlük iş" */
export const isSureY = ms => { const [n, b] = sureY(ms, 1).split(' '); return `${n} ${{ dk: 'dakikalık', saat: 'saatlik', gün: 'günlük', ay: 'aylık', yıl: 'yıllık' }[b]} iş`; };

/** t anı, sıfır noktasından (ilk günün gece yarısı) sayılınca: yıl, ay, gün 1'den başlar; saat 0 ile 24 arası */
export function tarih(t, sifir) {
  const g = Math.floor((t - sifir) / GUN), s = (t - sifir - g * GUN) / SAAT_, G = Math.max(0, g); return { yil: Math.floor(G / 240) + 1, ay: Math.floor(G % 240 / 20) + 1, gun: G % 20 + 1, saat: s, no: G };
}
export const saatYaz = (h, adim = 1) => { const d = Math.floor(h * 60 / adim + 1e-6) * adim; return `${String(Math.floor(d / 60) % 24).padStart(2, '0')}.${String(d % 60).padStart(2, '0')}`; };
/** "2. yıl, 5. ay, 12. gün, 09.35"; ilk yılda yıl yazılmaz */
export const tarihY = (t, sifir, saatli = 1) => { const q = tarih(t, sifir); return `${q.yil > 1 ? `${q.yil}. yıl, ` : ''}${q.ay}. ay, ${q.gun}. gün${saatli ? `, ${saatYaz(q.saat)}` : ''}`; };
const BIR = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'], ON = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
/** 14 -> "on dördüncü" */
export const sirasi = n => { if (!(n > 0) || n > 99) return `${n}.`; const b = n % 10, o = ON[Math.floor(n / 10)]; if (!b) return o + { on: 'uncu', yirmi: 'nci', otuz: 'uncu', kırk: 'ıncı', elli: 'nci', altmış: 'ıncı', yetmiş: 'inci', seksen: 'inci', doksan: 'ıncı' }[o]; return `${o ? o + ' ' : ''}${['', 'birinci', 'ikinci', 'üçüncü', 'dördüncü', 'beşinci', 'altıncı', 'yedinci', 'sekizinci', 'dokuzuncu'][b]}`; };
