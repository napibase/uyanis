// Parça düzeni: her yapının hangi parçadan, hangi sırayla, nereye kurulduğu; elde taşınan malzeme; ev hakkı; yıkınca geri dönen.
// Yalnız kural ve sayı: ekranı, dünyayı bilmez. Oyun ile sunucu aynı dosyayı kullanır.
import { KURULUM } from './veri.js?v=8e44b163';
import { plan2 } from './plan2.js?v=8e44b163';
import { KOY_K, elHiz } from './cag.js?v=8e44b163';
const kis = (x, a, b) => x < a ? a : x > b ? b : x, kar = (a, b, t) => a + (b - a) * t;
const zar = t => { let s = t % 2147483647 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

/** Kurmanın sırası */
export const ASAMA = ['Temel', 'Direk', 'Duvar', 'Çatı', 'Sıva'];
/** Heybeye girmeyen, elde ya da omuzda taşınan malzeme. kg: ağırlığı, el: ne kadar çalışınca hazır, iki: iki kişi taşır */
export const TASINAN = {
  kutuk: { ad: 'Kütük', kg: 26, al: 'Omzuna al', yer: 'omuz', ac: 'Kesilen ağacın gövdesinden çıkar. Heybeye girmez, omuzda taşınır.' },
  iritas: { ad: 'İri taş', kg: 18, al: 'Kucağına al', yer: 'kucak', ac: 'Kayanın dibinde, taşlık yerde durur. Heybeye girmez, kucakta taşınır.' },
  kiris: { ad: 'Uzun kiriş', kg: 52, al: 'Ucundan kaldır', yer: 'omuz', iki: 1, ac: 'Tezgâhta bir kütükten yontulur. İki kişi taşır; tek başına ancak sürüklenir.' },
  kapi: { ad: 'Kapı', kg: 20, al: 'Kucağına al', yer: 'kucak', ac: 'Tezgâhta bir kütükten çatılır, kucakta taşınır.' },
};
/** Tezgâhta kütükten işlenen parçalar yapıda kütük diye sayılır */
export const ISLENMIS = { kiris: 'kutuk', kapi: 'kutuk' };
/** Malzeme istemeyen, yerinde emekle ilerleyen iş: tuşa basılı tuttukça parça tamamlanır. poz: duruşu, al: işi gören aletler (ilki yoksa elle, yavaş) */
export const ISLEK = {
  kaz: { ad: 'Kazı', soz: 'Kaz', poz: 'kaz', al: ['kurek', 'taskazma', 'kazma'], ik: 'taskazma', ses: 'toprak' }, capa: { ad: 'Çapa', soz: 'Çapala', poz: 'kaz', al: ['kurek', 'taskazma', 'kazma'], ik: 'taskazma', ses: 'toprak' }, duz: { ad: 'Zemin', soz: 'Düzle', poz: 'yogur', al: [], ik: 'kil', ses: 'toprak' },
  dikit: { ad: 'Dikilitaş', soz: 'Yont', poz: 'cekic', al: ['cekic', 'tasbicak'], ik: 'cekic', ses: 'tas' }, boya: { ad: 'Duvar resmi', soz: 'Boya', poz: 'ver', al: [], ik: 'kokboya', ses: null }, boga: { ad: 'Boğa başı', soz: 'Biçimle', poz: 'yogur', al: [], ik: 'kil', ses: null },
};
/** Dikilitaşın son payı: yontulan taş ayağa kalkar. O sırada beş el ister, yoksa üç katı sürer */
export const DIKME = .12;
/** Bir parçayı yerine oturtmanın saniyesi */
export const KOY_SN = { kutuk: 2.4, iritas: 2.0, kiris: 4.2, kapi: 3.4 }, KOY_AZ = .85;
/** Bir parçanın bütün emeği: kesmek, taşımak, yerleştirmek (saniye; taş alet, usta olmayan kişi) */
const EMEK = { kutuk: 100, saz: 38, kerpic: 27, tas: 34, iritas: 34, dal: 6, ip: 32, kil: 20, odun: 26, kereste: 60, tugla: 40, bugday: 9, kiris: 220, kapi: 200 };
export const emekSn = ver => { let t = 0; for (const k in ver) t += (EMEK[k] || 20) * ver[k]; return t; };
export const parcaEmek = m => EMEK[m] || 20;
/** Ortak işin katsayısı: deneme köyünde onda bir, herkesin girdiği dünyada bir */
let KAT_ = KOY_K; export const katKoy = k => { KAT_ = k; for (const id in PL) delete PL[id]; };
/** Parçayı tamamlamak için kaç birim malzeme ya da kaç saniye emek gerekir */
export const gerekP = w => w.m === 'emek' ? w.sn * KAT_ : Math.max(1, Math.round((w.kt || 1) * KAT_));
/** Parçanın bir kişiye kaç saniyelik iş çıkardığı */
export const parcaSn = w => w.m === 'emek' ? w.sn * KAT_ : gerekP(w) * parcaEmek(w.is || w.m);

// ---------- biçimler ----------
// Her parça: { m: malzeme, a: aşama, k: kat (küçük olan önce), b: biçim, v: sayılar }. Yer ve ölçü metre, yapının ortası sıfır, önü +z.
// c: çubuk [x0, y0, z0, x1, y1, z1, r0, r1]; t: taş [x, y, z, r, tohum, dönüş, yassılık]; s: saz demeti [üst uç, alt uç, en, dışa bakan yön, kalınlık]
// h: yay [x, y, z, yarıçap, a0, a1, boy, kalınlık, tür]; i: ip düğümü [x, y, z, r, yönü]; p: kapı [x, y, z, en, boy]; o: eski modelden kesilen pay [no, kaç]
const c = (m, a, k, x0, y0, z0, x1, y1, z1, r0 = .12, r1 = r0) => ({ m, a, k, b: 'c', v: [x0, y0, z0, x1, y1, z1, r0, r1] }), t = (m, a, k, x, y, z, r, no = 0, d = 0, ys = .8) => ({ m, a, k, b: 't', v: [x, y, z, r, no, d, ys] });
const s = (a, k, ust, alt, en, yon, ka = .15) => ({ m: 'saz', a, k, b: 's', v: [...ust, ...alt, en, ...yon, ka] }), i = (a, k, x, y, z, r = .06, yon = 0) => ({ m: 'ip', a, k, b: 'i', v: [x, y, z, r, yon] }), h = (m, a, k, x, y, z, r, a0, a1, boy, ka, tur = 0) => ({ m, a, k, b: 'h', v: [x, y, z, r, a0, a1, boy, ka, tur] });

const PLAN = {
  ...plan2({ c, t, s, i, h, zar }),
  /** Ateş yeri: sekiz taş çember, üstünde on dal */
  ocak() { const L = []; for (let n = 0; n < 8; n++) { const u = n / 8 * 6.283; L.push(t('tas', 0, 0, Math.cos(u) * .62, .07, Math.sin(u) * .62, .19 + (n * 5 % 3) * .016, n, u, .82)); } for (let n = 0; n < 10; n++) { const u = n / 10 * 6.283 + .2, r = n % 2 ? .40 : .30, y = n % 2 ? .50 : .58; L.push(c('dal', 1, n % 2, Math.cos(u) * r, .05, Math.sin(u) * r, -Math.cos(u) * .05, y, -Math.sin(u) * .05, .034, .024)); } return L; },
  /** Yontma yeri: örs taşı ile iki oturma taşı */
  yontma: () => [t('iritas', 0, 0, 0, .16, 0, .46, 2, .4, .62), t('iritas', 0, 0, -.98, .13, .42, .34, 5, 1.7, .74), t('iritas', 0, 0, .92, .12, .52, .32, 7, 2.9, .72)],
  /** Kurutma askısı: üç çatal ayak, iki sırık, altı ince çıta */
  aski() { const L = []; for (const x of [-1.25, 0, 1.25]) for (const z of [-1, 1]) L.push(c('dal', 0, 0, x + .04 * z, 0, z * .62, x - .02 * z, 1.86, -z * .09, .034, .026)); for (const [n, y] of [[0, 1.72], [1, 1.70]]) L.push(c('dal', 1, 1, -1.62, y, n ? .05 : -.05, 1.62, y + .03, n ? .05 : -.05, .030, .026)); for (let n = 0; n < 6; n++) { const z = n < 3 ? -1 : 1, x = -.95 + (n % 3) * .95; L.push(c('dal', 2, 2, x - .46, 1.14 + (n % 3) * .02, z * .30, x + .50, 1.16, z * .30, .017, .014)); } for (const x of [-1.25, 0, 1.25]) L.push(i(1, 2, x, 1.72, 0, .075, 0)); return L; },
  /** Rüzgârlık: iki çatal, bir sırık, eğik dal sırası, üstüne saz */
  ruzgarlik() { const L = []; for (const x of [-1.3, 1.3]) { L.push(c('dal', 0, 0, x, 0, .55, x, 1.62, .50, .045, .036)); L.push(c('dal', 0, 0, x * 1.02, 0, 1.02, x, 1.40, .50, .032, .026)); } L.push(c('dal', 1, 1, -1.55, 1.60, .50, 1.55, 1.63, .50, .042, .036)); L.push(c('dal', 1, 1, -1.5, .78, -.42, 1.5, .80, -.42, .026, .022)); for (let n = 0; n < 18; n++) { const x = -1.42 + n * 2.84 / 17; L.push(c('dal', 2, 2, x + (n * 7 % 5 - 2) * .012, 0, -1.10 + (n * 3 % 4) * .03, x, 1.72, .56, .024, .017)); } for (let n = 0; n < 6; n++) { const x = -1.24 + n * .496; L.push(s(3, 3, [x, 1.74, .62], [x, .22, -1.06], .52, [0, .72, -.70], .11)); } return L; },
  /** Çadır: dal iskelet, üstü saz. Beşik biçimli, ağzı önde */
  cadir() {
    const L = [], w = 1.35, d = 1.75, y = 2.02, n5 = 7; for (const z of [-d, d]) for (const x of [-1, 1]) L.push(c('dal', 0, 0, x * w, 0, z, -x * .11, y + .16, z, .042, .032)); for (const x of [-1, 1]) L.push(c('dal', 0, 0, x * w, 0, 0, -x * .10, y + .12, 0, .038, .030)); L.push(c('dal', 0, 1, -.0, y, -d - .22, 0, y + .02, d + .22, .042, .036)); L.push(c('dal', 0, 1, 0, 0, -d - .05, 0, y, -d, .038, .030));
    for (const x of [-1, 1]) for (let n = 0; n < n5; n++) { const z = -d + .25 + n * (2 * d - .5) / (n5 - 1); if (n === 3) continue; L.push(c('dal', 1, 2, x * (w + .02), 0, z, 0, y + .02, z, .026, .020)); } for (const x of [-1, 1]) for (const f of [.28, .55, .80]) L.push(c('dal', 1, 3, x * w * (1 - f), y * f + .02, -d - .1, x * w * (1 - f), y * f + .04, d + .1, .022, .018)); for (const [x0, y0, x1, y1] of [[-.80, .62, .80, .64], [-.45, 1.22, .45, 1.24]]) L.push(c('dal', 1, 3, x0, y0, -d - .03, x1, y1, -d - .03, .022, .018)); L.push(c('dal', 1, 3, -.62, .98, d + .02, .62, 1.0, d + .02, .024, .02), c('dal', 1, 3, 0, .0, -d - .28, 0, .98, -d - .06, .026, .02));
    for (const [z, u] of [[-d, 0], [d, 0], [0, 0]]) L.push(i(0, 2, 0, y + .02, z, .085, 0)); for (const x of [-1, 1]) for (const z of [-d + .25, d - .25]) L.push(i(1, 4, x * w * .45, y * .55 + .03, z, .05, 1)); L.push(i(1, 4, 0, .98, -d - .05, .05, 0));
    for (let r = 0; r < 2; r++) for (const x of [-1, 1]) for (let n = 0; n < 8; n++) { const z = -d + .02 + n * (2 * d - .04) / 7, a = r ? .53 : 1.02, b = r ? -.07 : .42, X = f => x * (w + .06) * (r ? Math.max(f, -.05) : f), Yy = f => y + .12 - (y + .06) * f; L.push(s(2, r + 5, [X(b) + x * .03, Yy(b) + .05, z], [X(a) + x * .05, Math.max(.0, Yy(a)), z], .54, [x * .83, .55, 0], .13)); }
    for (let n = 0; n < 8; n++) { const r = n < 5 ? 0 : 1, x = r ? -.34 + (n - 5) * .34 : -.96 + n * .48, bt = r ? 1.86 - Math.abs(x) * 1.2 : Math.min(1.12, 2.02 * (1 - Math.abs(x) / 1.36) + .12), al = r ? .92 : 0; L.push(s(2, 4 + r, [x, bt, -d - .10], [x, al, -d - .16], .50, [0, .08, -1], .11)); } return L;
  },
  /** Tezgâh: dört iri taş ayak, üstüne dört kütük, iki yerinden bağlı */
  tezgah() { const L = []; for (const x of [-.82, .82]) { L.push(t('iritas', 0, 0, x, .17, 0, .33, x > 0 ? 3 : 1, 1.2 * x, .66)); L.push(t('iritas', 0, 1, x * .97, .47, .01, .29, x > 0 ? 6 : 4, 2 + x, .62)); } for (let n = 0; n < 4; n++) L.push(c('kutuk', 1, 2, -1.22 + (n % 2) * .05, .76, -.33 + n * .22, 1.20 - (n % 3) * .04, .76, -.33 + n * .22, .118, .110)); for (const x of [-.62, .62]) L.push(i(1, 3, x, .76, 0, .47, 2)); return L; },
  /** Öğütme taşı: oyuk alt taş, elde sürülen üst taş */
  ogutme: () => [{ m: 'iritas', a: 0, k: 0, b: 'g', v: [0, .16, 0, .52, 0] }, { m: 'iritas', a: 1, k: 1, b: 'g', v: [0, .36, .05, .22, 1] }],
  /** Tandır: taş taban, kil gövde, saz siper */
  tandir() { const L = []; for (let n = 0; n < 18; n++) { const u = n / 18 * 6.283; L.push(t('tas', 0, 0, Math.cos(u) * .92, .06, Math.sin(u) * .92, .17 + (n * 7 % 4) * .010, n, u, .7)); } for (let n = 0; n < 12; n++) { const u = n / 12 * 6.283 + .1, r = n % 2 ? .62 : .34; L.push(t('tas', 0, 1, Math.cos(u) * r, .04, Math.sin(u) * r, .18, n + 3, u, .42)); } for (let r = 0; r < 5; r++) for (let n = 0; n < 8; n++) { const u = n / 8 * 6.283 + (r % 2) * .39, R = [.56, .575, .56, .515, .44]; L.push(h('kil', 2, 2 + r, 0, .10 + r * .165, 0, R[r], u, u + .80, .175, .085, 0)); } for (let n = 0; n < 4; n++) L.push(s(3, 8, [-.78 + n * .52, 1.42, -1.02], [-.78 + n * .52, .02, -1.12], .54, [0, 0, -1], .10)); return L; },
  /** Kütük ev: 71 kütük (üçü uzun kiriş, biri kapı), 72 saz, 26 iri taş */
  kulube() {
    const L = [], W = 2.55, D = 2.05, H = 2.16, r = zar(7), T = H + 1.52; { const C = 4 * (W + D); for (let n = 0; n < 26; n++) { let u = (n + .5) / 26 * C, x, z; if (u < 2 * W) { x = -W + u; z = -D; } else if ((u -= 2 * W) < 2 * D) { x = W; z = -D + u; } else if ((u -= 2 * D) < 2 * W) { x = W - u; z = D; } else { x = -W; z = D - (u - 2 * W); } L.push(t('iritas', 0, 0, x + (r() - .5) * .07, .085, z + (r() - .5) * .07, .27 + r() * .06, n, r() * 6.28, .72)); } }
    for (const [x, z] of [[-W, -D], [W, -D], [W, D], [-W, D], [0, -D], [-.56, D], [.56, D]]) L.push(c('kutuk', 1, 0, x, .06, z, x, H + .04, z, .145, .128)); L.push(c('kutuk', 1, 1, -.62, .20, D + .02, .62, .20, D + .02, .10));
    for (let n = 0; n < 8; n++) { const y = .36 + n * .233, R = () => .112 + r() * .012; L.push(c('kutuk', 2, n, -W, y, -D, W, y, -D, R(), R())); if (n < 7) { L.push(c('kutuk', 2, n, -W, y, D, -.56, y, D, R(), R())); L.push(c('kutuk', 2, n, .56, y, D, W, y, D, R(), R())); } else L.push(c('kutuk', 2, n, -W, y, D, W, y, D, .120, .116)); for (const x of [-W, W]) L.push(c('kutuk', 2, n, x, y, -D, x, y, D, R(), R())); }
    for (const z of [-D, D]) L.push({ ...c('kutuk', 3, 0, -W - .34, H + .10, z, W + .34, H + .10, z, .135, .125), is: 'kiris' }); for (let n = 0; n < 5; n++) { const y = H + .10 + n * .262, e = (D + .05) * (1 - (y - H + .06) / (T - H + .10)); for (const x of [-W, W]) L.push(c('kutuk', 3, 1 + n, x, y, -e, x, y, e, .118, .114)); }
    L.push({ ...c('kutuk', 3, 6, -W - .42, T, 0, W + .42, T, 0, .140, .130), is: 'kiris' }); for (let n = 0; n < 5; n++) { const x = -W - .16 + n * (2 * W + .32) / 4; for (const z of [-1, 1]) L.push(c('kutuk', 3, 7, x, T + .13, -z * .05, x, H + .06, z * (D + .40), .085, .075)); }
    const h0 = T + .27, dy = T + .22 - H, dz = D + .56, ny = dz / Math.hypot(dy, dz), nz = dy / Math.hypot(dy, dz); for (let q = 0; q < 3; q++) for (const z of [-1, 1]) for (let n = 0; n < 12; n++) { const x = -W - .27 + n * (2 * W + .54) / 11, a = .60 - q * .31, b = a + .46, up = .03 + q * .035, Q = f => [x, h0 - dy * f + ny * up, z * (dz * f + nz * up)]; L.push(s(3, 8 + q, Q(Math.max(a, -.04)), Q(b), .56, [0, ny, z * nz], .17)); }
    L.push({ m: 'kutuk', is: 'kapi', a: 4, k: 0, b: 'p', v: [0, .28, D + .02, .94, 1.66] }); return L;
  },
  /** Dokuma tezgâhı: iki dikme, üstte merdane, sarkan çözgü ipleri, dipte kil ağırlıklar */
  dokuma() { const L = []; for (const x of [-.82, .82]) { L.push(c('dal', 0, 0, x, 0, .10, x, 2.02, -.12, .050, .040)); L.push(c('dal', 0, 0, x, 0, -.62, x, 1.50, -.08, .036, .030)); } L.push(c('dal', 1, 1, -1.02, 1.94, -.10, 1.02, 1.94, -.10, .048, .044), c('dal', 1, 1, -.92, .92, .02, .92, .92, .02, .024, .022), c('dal', 1, 1, -.88, .30, .08, .88, .30, .08, .024, .022), c('dal', 1, 1, -.90, 1.18, .10, .90, 1.18, .10, .020, .018)); for (let n = 0; n < 4; n++) L.push({ m: 'ip', a: 2, k: 2, b: 'z', v: [-.60 + n * .40, 1.92, -.06, .22, .10, .38] }); for (let n = 0; n < 6; n++) L.push(h('kil', 2, 3, -.66 + n * .264, .19, .12, .062, 0, 6.283, .075, .036, 1)); return L; },
  /** Çömlek ocağı: taş taban, kerpiç gövde, saz ile örtülen ağız */
  /** Su küpü: altı taşın üstünde, kil halkalardan örülmüş karınlı küp */
  kup() { const L = []; for (let n = 0; n < 6; n++) { const u = n / 6 * 6.283; L.push(t('tas', 0, 0, Math.cos(u) * .36, .06, Math.sin(u) * .36, .17, n + 1, u, .62)); } /* halkanın dilimi, tür 3: r açının başı, a0-a1 yüksekliğin başı ve sonu, ka kulp */ const T = [0, .17, .34, .52, .70, .86, 1]; for (let r = 0; r < 6; r++) for (let n = 0; n < 4; n++) L.push(h('kil', 2, 1 + r, 0, .13, 0, n * Math.PI / 2 + (r % 2) * .785, T[r], T[r + 1], .17, r === 4 && n % 2 ? 1 : 0, 3)); return L; },
  comlek() { const L = []; for (let n = 0; n < 12; n++) { const u = n / 12 * 6.283; L.push(t('tas', 0, 0, Math.cos(u) * .92, .08, Math.sin(u) * .92, .22, n + 2, u, .66)); } for (let r = 0; r < 4; r++) for (let n = 0; n < 6; n++) { const u = n / 6 * 6.283 + (r % 2) * .5 + .3, R = [.86, .84, .76, .62]; L.push(h('kerpic', 2, 1 + r, 0, .14 + r * .235, 0, R[r], u, u + 1.05, .245, .16, 2)); } for (let n = 0; n < 4; n++) { const u = n / 4 * 6.283 + .4; L.push(s(3, 6, [Math.cos(u) * .02, 1.42, Math.sin(u) * .02], [Math.cos(u) * .66, 1.06, Math.sin(u) * .66], .70, [Math.cos(u) * .4, .9, Math.sin(u) * .4], .10)); } return L; },
  /** Çit: üç kazık, üç sırık */
  cit() { const L = []; for (const x of [-1.9, 0, 1.9]) L.push(c('dal', 0, 0, x, 0, 0, x + .02, 1.18, 0, .062, .050)); for (const [y, z] of [[.40, .05], [.74, -.05], [1.04, .05]]) L.push(c('dal', 1, 1, -2.1, y, z, 2.1, y + .03, z, .040, .034)); return L; },
};
/** Eski modeli olan yapıda malzemenin sırası: hangi aşama, hangi yükseklikten başlar */
const OTO_A = { tas: 0, odun: 1, kutuk: 1, kereste: 1, dal: 2, ip: 1, kil: 2, kerpic: 2, tugla: 2, saz: 3, bugday: 3 };
/** Yapının bütün parçaları, kurulma sırasıyla. Her çağrıda aynı liste döner */
const PL = {}, KB = Object.fromEntries(KURULUM.map(k => [k.id, k]));
export function parcalar(id) {
  if (PL[id]) return PL[id]; const b = KB[id]; let L; if (!b) return PL[id] = [];
  if (PLAN[id]) L = PLAN[id](); else { L = []; for (const m in b.ver) for (let n = 0; n < b.ver[m]; n++) L.push({ m, a: OTO_A[m] ?? 1, k: n, b: 'o', v: [0, 1] }); }
  L = L.map((q, n) => ({ ...q, n })).sort((x, y) => x.a - y.a || x.k - y.k || x.n - y.n).map((q, n) => { delete q.n; q.no = n; return q; }); if (!PLAN[id]) L.forEach((q, n) => { q.v = [n, L.length]; }); return PL[id] = L;
}
export const elPlanli = id => !!PLAN[id];
/** Parça listesinden malzeme toplamı. islenmis: kiriş ile kapı ayrı sayılır */
export const parcaVer = (id, islenmis) => { const v = {}; for (const q of parcalar(id)) { if (q.m === 'emek') continue; const m = islenmis ? q.is || q.m : q.m; v[m] = (v[m] || 0) + gerekP(q); } return v; };
/** Yapının emekle ilerleyen işi, saniye: { dikit: 2592, … } */
export const parcaIs = id => { const v = {}; for (const q of parcalar(id)) if (q.m === 'emek') v[q.is] = (v[q.is] || 0) + gerekP(q); return v; };
/** Yapının bir kişiye bütün işi, saniye */
export const toplamSn = id => { let t = 0; for (const q of parcalar(id)) t += parcaSn(q); return t; };
/** Kalan iş, saniye. em: yarım parçaların kaydı { no: birim } */
export const kalanSn = (id, p, em) => { let t = 0; for (const q of parcalar(id)) if (p !== undefined && p !== null && !konmus(p, q.no)) t += parcaSn(q) * (1 - Math.min(1, (em?.[q.no] || 0) / gerekP(q))); return t; };

// ---------- şantiyenin kaydı: q.p konan parçaların işareti (onaltılık, her basamak dört parça) ----------
export const bosP = id => '0'.repeat(Math.ceil(parcalar(id).length / 4));
export const konmus = (p, n) => (parseInt(p[n >> 2] || '0', 16) >> (n & 3) & 1) === 1;
export function koyP(p, n, v = 1) { const i = n >> 2, b = parseInt(p[i] || '0', 16), y = v ? b | 1 << (n & 3) : b & ~(1 << (n & 3)); return p.slice(0, i) + y.toString(16) + p.slice(i + 1); }
/** Dışarıdan gelen kaydı denetler: bozuksa null, hepsi konmuşsa '' (bitmiş) */
export function temizP(id, p) { const L = parcalar(id); if (typeof p !== 'string' || !/^[0-9a-f]+$/.test(p) || !L.length) return null; p = p.slice(0, Math.ceil(L.length / 4)).padEnd(Math.ceil(L.length / 4), '0'); return L.every(q => konmus(p, q.no)) ? '' : p; }
/** Sıradaki aşama ve kat: bir kat bitmeden üstüne konmaz. Aynı katın malzemeleri karışık konabilir */
export function siradaki(id, p) {
  const L = parcalar(id), bos = L.filter(q => !konmus(p, q.no)); if (!bos.length) return []; const a = bos[0].a, ac = bos.filter(q => q.a === a), en = {}; if (ac.some(q => q.gr)) return ac.filter(q => !ust(L, p, q)); for (const q of ac) en[q.is || q.m] = Math.min(en[q.is || q.m] ?? 1e9, q.k); const k0 = Math.min(...ac.map(q => q.k));
  return ac.filter(q => q.k === en[q.is || q.m] && (q.k === k0 || !ust(L, p, q)));
}
/** Bu parçanın altında daha konmamış, onu taşıyan bir şey var mı: duvarın üst sırası alt sırayı bekler, saz iskeleti bekler */
const ust = (L, p, q) => L.some(w => w.a === q.a && w.gr === q.gr && w.k < q.k && !konmus(p, w.no));
/** Malzeme sayımı: { kutuk: [konan, hepsi], … } */
export function sayim(id, p, islenmis) { const r = {}; for (const q of parcalar(id)) { if (q.m === 'emek') continue; const m = islenmis ? q.is || q.m : q.m, w = r[m] ??= [0, 0]; w[1]++; if (!p || konmus(p, q.no)) w[0]++; } return r; }
export const oranP = (id, p, em) => { const L = parcalar(id); if (L.some(q => q.m === 'emek')) { const t = toplamSn(id); return t ? 1 - kalanSn(id, p, em) / t : 1; } let n = 0; for (const q of L) if (konmus(p, q.no)) n++; return n / Math.max(1, L.length); };
/** Aşamadaki işin aynı anda istediği el sayısı ve o kadar el yoksa hızı */
export const elNe = (w, em, var_) => { const son = w.is === 'dikit' ? (em || 0) / gerekP(w) >= 1 - DIKME : w.is === 'kiris'; const g = son ? w.el || 1 : 1; return { gerek: g, hiz: elHiz(var_, g), dikiliyor: son && w.is === 'dikit' }; };
/** Aşama bitti mi. Yarım yapı da işe yarar: duvarı biten rüzgârı keser, çatısı biten yağmuru tutar */
export const asamaTam = (id, p, a) => { const L = parcalar(id).filter(q => q.a === a); return !p || L.length > 0 && L.every(q => konmus(p, q.no)); };
export const siperNe = (id, p) => { const d = asamaTam(id, p, 2) || !!p && !parcalar(id).some(q => q.a === 2) && asamaTam(id, p, 1), t = asamaTam(id, p, 3) || !!p && !parcalar(id).some(q => q.a === 3) && d; return { duvar: d, dam: t }; };

// ---------- geri dönen ----------
export const GERI = .7;
/** Üçüncü adımdan önce kurulmuş yapıların malzemesi: yıkılınca bunun yüzde yetmişi döner */
export const ESKI_VER = { ocak: { tas: 5, odun: 6 }, cadir: { dal: 12, ip: 4, odun: 8 }, kulube: { odun: 40, saz: 30, dal: 20 }, tezgah: { odun: 18, dal: 8, ip: 2 } };
/** Vazgeçince ya da yıkınca dönen: konmuş olanın yüzde yetmişi, malzeme malzeme aşağı yuvarlanır (en az bir). İşlenmiş parça kütük olarak döner */
export function geriDoner(id, p, dy = GERI) { const w = sayim(id, p), r = {}; for (const m in w) if (w[m][0]) r[m] = Math.max(1, Math.floor(w[m][0] * dy + 1e-6)); return r; }

// ---------- ev hakkı ----------
/** Çağ sırasıyla kişi başı ev */
export const EV_HAK = [1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6];
/** Uyunan yapılar ve kurulabildikleri en erken çağ. yatak: kaç kişi yatar */
export const EVLER = { cadir: { cag: 0, yatak: 1 }, kerpicev: { cag: 1, yatak: 4 }, kulube: { cag: 1, yatak: 4 }, avlulu: { cag: 2, yatak: 4 }, ev: { cag: 3, yatak: 5 }, konak: { cag: 4, yatak: 5 } };
/** Aynı anda en çok bu kadar yarım yapın olabilir */
export const SANTIYE_EN = 6;
export const evHak = cag => EV_HAK[kis(cag | 0, 0, EV_HAK.length - 1)];
/** Bitmiş de olsa yarım da olsa her ev haktan düşer */
export const evSay = yapi => yapi.filter(q => EVLER[q.t] && !q.aile).length;
/** Yeni ev kurulabilir mi. Döner: '' ya da sebebi */
export function evOlmaz(id, yapi, cag) { if (!EVLER[id]) return ''; if (cag < 1 && id !== 'cadir') return 'Bu çağın evi yalnız çadırdır'; return evSay(yapi) >= evHak(cag) ? 'Önce birini yık' : ''; }
/** Levhanın malzemesi: ilk çağda deri, Dikilitaş'ta ahşap, Bakır'dan sonra taş */
export const levhaNe = cag => cag < 1 ? 'deri' : cag < 3 ? 'ahsap' : 'tas';
/** Ada iyelik eki: Sefa'nın, Elif'in, Gül'ün, Osman'ın, Ömer'in */
export function iyelik(ad) { ad = String(ad || '').trim(); const u = ad.toLocaleLowerCase('tr').match(/[aeıioöuüâîû]/g)?.at(-1) || 'i', e = { a: 'ı', ı: 'ı', o: 'u', u: 'u', e: 'i', i: 'i', ö: 'ü', ü: 'ü', â: 'ı', î: 'i', û: 'ü' }[u], sesli = /[aeıioöuüâîû]$/i.test(ad.toLocaleLowerCase('tr')); return `${ad}'${sesli ? 'n' : ''}${e}n`; }
export const mulkSoz = ad => `${iyelik(ad)} mülkü`;
