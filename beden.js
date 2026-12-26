// Beden: dinçlik, su, tokluk, uyku, yük, üşüme, yara, mide, su kapları, ev uykusu ve dört özellik.
// Yalnız kural ve sayı: ekranı, dünyayı bilmez. Oyun ile sunucu aynı dosyayı kullanır. Süreler gerçek dakikadır (oyunda bir gün 24 dakika).
const kis = (x, a, b) => x < a ? a : x > b ? b : x;

// ---------- hız ve işin ağırlığı ----------
/** Saniyede metre: yürüyüş, tempolu koşu, depar */
export const HIZ = { yuru: 2.4, tempo: 4.5, depar: 8 };
/** İşin ağırlığı (MET): dinlenmenin kaç katı enerji ister */
export const MET = { uyu: .9, otur: 1.2, dur: 1.6, yuru: 3.5, tempo: 8, depar: 14, kurek: 3.4, el: 2.5, topla: 3, odun: 6.5, tas: 7.5, komur: 7.5, bakir: 7.5, demir: 7.5, altin: 7.5, kil: 6, bugday: 5, balik: 2.4, imece: 5.6 };
const HM = [[0, 1.6], [1.2, 2.6], [2.4, 3.5], [4.5, 8], [8, 14]];
/** İstenen hızın ağırlığı. Yük ya da yokuş yavaşlatsa da harcanan güç istenen hızınkidir */
export const metHiz = v => { for (let i = 1; i < HM.length; i++) if (v <= HM[i][0]) { const [a, p] = HM[i - 1], [b, q] = HM[i]; return p + (q - p) * (v - a) / (b - a); } return 14; };
/** Yüklü yürümenin ek gücü (Pandolf ve arkadaşları, 1977; 70 kiloluk insan) */
export const pandolf = (L, V = 1.4, G = 70) => (1.5 * G + 2 * (G + L) * (L / G) ** 2 + (G + L) * 1.5 * V * V) / (1.5 * G + G * 1.5 * V * V);
/** Yaptığı işin yükle birlikte ağırlığı. gider: yer değiştiriyor mu */
export const efor = (m, kg = 0, gider = false) => m * (gider ? pandolf(kg) : 1 + kg / 70 * .25);

// ---------- yük ----------
/** Basamaklar: [en çok kaç kilo, adı, hız çarpanı, susama çarpanı] */
export const YUK = [[20, 'Rahat yük', 1, 1], [32, 'Orta yük', .92, 1.2], [42, 'Ağır yük', .8, 1.6], [60, 'Çok ağır yük', .62, 2.2], [1e9, 'Taşınmaz yük', 0, 2.2]];
/** Küfe her basamağı 6 kilo, güç özelliği tavanda 10 kilo yukarı kaydırır */
export const yukEk = (kufe, guc = 0) => (kufe ? 6 : 0) + 10 * kis(guc, 0, 1);
export function yukBak(kg, ek = 0) { kg = +kg || 0; const i = YUK.findIndex(q => kg <= q[0] + ek + .05); return { t: kg, i, ad: YUK[i][1], hiz: YUK[i][2], su: YUK[i][3], S: YUK.map(q => Math.round((q[0] + ek) * 10) / 10) }; }

// ---------- dinçlik, su, tokluk, uyku ----------
/** Son beşte birde çizgi titrer; tavan da bunun altına inmez */
export const TITRE = 20, TAV_EN = 20;
/** Dakikada giden su ve tokluk. ks: yükün susatması */
export const suHiz = (m, ks = 1) => (.30 + .15 * m) * ks, tokHiz = m => .12 + .055 * m, UYKU_DK = 180;
/** Dakikada dinçlik: eksiyse biter, artıysa dolar. day: dayanıklılık özelliği */
export const dincHiz = (m, su = 100, uyku = 100, day = 0) => m > 5 ? -1.6 * (m - 5) ** 1.6 * (su < 25 ? 1.35 : 1) / (1 + .25 * day) : (3 + 2.2 * (5 - m)) * (uyku > 20 ? 1 : .5);
/** Yeni beden. mide: bozulmanın kalan saniyesi, yara: açık yara, us: üşümüşlük (0..1), nef: nefes (0..1), ust: çizginin o an dolabileceği yer, oz: özellikler */
export const bedenYeni = () => ({ mide: 0, yara: 0, us: 0, nef: 1, ust: 100, oz: { guc: 0, day: 0, el: 0, dik: 0 } });
export const canYeni = () => ({ tok: 82, su: 80, uyku: 90, din: 100, tav: 100 });
const sayi = (x, v, a = 0, b = 100) => Number.isFinite(+x) ? kis(+x, a, b) : v;
/** Eski ya da bozuk kaydı düzeltir */
export function canTemiz(c, b) {
  const y = canYeni(), z = bedenYeni(); c = c || {}; b = b || {}; const oz = {}; for (const k in z.oz) oz[k] = sayi(b.oz?.[k], 0, 0, 1);
  return [{ tok: sayi(c.tok, y.tok), su: sayi(c.su, y.su), uyku: sayi(c.uyku, y.uyku), din: sayi(c.din, y.din), tav: sayi(c.tav, y.tav, TAV_EN) }, { mide: sayi(b.mide, 0, 0, MIDE_SN), yara: b.yara ? 1 : 0, us: sayi(b.us, 0, 0, 1), nef: 1, ust: sayi(b.ust, 100, TAV_EN), oz }];
}
/** Üşüme bu kadar olunca dinçlik gider, ısınana dek dolmaz */
export const USUR = .4, MIDE_SN = 180;
/** Çizginin varacağı tavan: yara, uykusuzluk ve inen tavan birlikte */
export const tavanNe = (c, b) => Math.max(TAV_EN, Math.min(b.ek?.tavan ?? 100, c.tav - (b.yara ? 15 : 0)) * (c.uyku < 20 ? .5 : 1));
/** Tavan neden inik? Çizginin yanında bu yazar */
export const nedenNe = (c, b) => b.mide > 0 ? 'Miden bozuk' : b.us > USUR ? 'Üşüyorsun' : c.su <= 0 ? 'Susuz kaldın' : c.tok <= 0 ? 'Aç kaldın' : b.yara ? 'Yaran açık' : c.uyku < 20 ? 'Uykun var' : c.tav < Math.min(97, b.ek?.tavan ?? 100) ? 'Toparlanıyorsun' : b.ek?.soz || '';
/** Bedenin bir adımı. ne: { m: işin ağırlığı, ks: susama çarpanı, soguk: dakikada kaç dinçlik (0: üşütmez), sicak: ateş başında mı, yorul: yorgunluk çarpanı } */
export function bedenAdim(c, b, ne, dt) {
  const dk = dt / 60, m = ne.m, s = ne.soguk || 0; c.su = Math.max(0, c.su - suHiz(m, ne.ks || 1) * dk); c.tok = Math.max(0, c.tok - tokHiz(m) * (b.ek?.ac || 1) * dk); c.uyku = Math.max(0, c.uyku - 100 / UYKU_DK * dk);
  b.us = kis(b.us + dk * (s > 0 ? .22 * s : ne.sicak ? -5 : -1.4), 0, 1); const us = b.us > USUR; let h = dincHiz(m, c.su, c.uyku, b.oz.day); if (h < 0) h *= (ne.yorul || 1) * (b.ek?.yor || 1);
  if (b.mide > 0) { b.mide = Math.max(0, b.mide - dt); h = Math.min(h, 0) - 4; } if (us) h = Math.min(h, 0) - (s > 0 ? kis(s, 2, 6) : 2);
  const t = (c.su <= 0 ? -4 : 0) + (c.tok <= 0 ? -1.5 : 0) + (us ? -1 : 0); c.tav = kis(c.tav + (t || 2) * dk, TAV_EN, 100);
  const T = tavanNe(c, b); b.ust += kis(T - b.ust, -30 * dk, 30 * dk); c.din = h > 0 ? c.din < b.ust ? Math.min(b.ust, c.din + h * dk) : c.din : Math.max(0, c.din + h * dk); if (c.din > b.ust) c.din = Math.max(b.ust, c.din - 30 * dk); return h;
}
/** Bir anda giden dinçlik (düşme, ısırık). Döner: bitti mi */
export const vurgun = (c, n) => (c.din = Math.max(0, c.din - n)) <= 0;
/** Dinçlik bitince: yarı yarıya hemen, ya da 2 ile 3 saniye sonra. r: 0..1 arası iki rastgele sayı */
export const dusmeSn = (r = Math.random(), q = Math.random()) => r < .5 ? 0 : 2 + q;
/** Kaç metreden düştü: üç metreden sonra metre başına 12 */
export const dusmeZarar = h => h > 3 ? (h - 3) * 12 : 0;
export const KURT_ISIRIK = 18, ATES_SN = 8, KAYMA = 5;

// ---------- nefes: iş tuşunun çevresindeki halka ----------
export const NEFES = { bit: 18, dol: 5 }, GUC = { tam: 1.6, bitik: .8, kilit: 1.12 };
/** Nefesi ilerletir, o anki iş gücünü döndürür. tut: parmak tuşta mı, kilit: kendi temposunda mı, is: gerçekten çalışıyor mu */
export function nefesAdim(b, tut, kilit, is, dt) {
  if (is && kilit) { b.nef = kis(b.nef + dt / 60, 0, 1); return GUC.kilit; } if (is && tut) { b.nef = Math.max(0, b.nef - dt / NEFES.bit); return b.nef > 0 ? GUC.tam : GUC.bitik; } b.nef = Math.min(1, b.nef + dt / NEFES.dol); return 0;
}

// ---------- dört özellik ----------
/** İlk günlerde çabuk, sonra gittikçe yavaş; tavan herkeste 1. dk: o işin yapıldığı dakika */
const OZ_HIZ = { guc: .0024, day: .0018, el: .0030, dik: .0016 };
export const OZELLIK = { guc: { ad: 'Güç', ac: 'Ağır taşıdıkça, kestikçe, kazdıkça', ver: 'Daha ağır yük, daha güçlü vuruş' }, day: { ad: 'Dayanıklılık', ac: 'Yürüdükçe, koştukça, uzun iş gördükçe', ver: 'Dinçliğin geç biter' }, el: { ad: 'El yatkınlığı', ac: 'Yonttukça, ördükçe, yapı kurdukça', ver: 'El işin çabuk ve düzgün çıkar' }, dik: { ad: 'Dikkat', ac: 'Gezdikçe, iz buldukça', ver: 'Yerdekileri ve izleri uzaktan görürsün' } };
export const ozGelis = (b, k, dk) => { const v = b.oz[k] || 0; b.oz[k] = kis(v + OZ_HIZ[k] * dk * (1 - v) ** 1.6, 0, 1); };
/** Özelliğin sözü: sayı yerine bu yazar */
export const ozSoz = v => ['Yeni', 'Alışıyor', 'Yatkın', 'Güçlü', 'Usta', 'Doruk'][v < .05 ? 0 : v < .25 ? 1 : v < .5 ? 2 : v < .75 ? 3 : v < .95 ? 4 : 5];
export const vurGuc = b => 1 + .15 * b.oz.guc, elHiz = b => 1 + .20 * b.oz.el, gorUzak = b => 1 + b.oz.dik;

// ---------- su ----------
/** Suyun yeri ve hasta etme ihtimali */
export const SU_YER = { kaynamis: [0, 'Kaynamış su'], yagmur: [0, 'Yağmur suyu'], kuyu: [0, 'Kuyu suyu'], irmak: [.25, 'Irmak suyu'], gol: [.6, 'Göl suyu'], durgun: [.9, 'Durgun su'], deniz: [1, 'Deniz suyu'], kullu: [.95, 'Küllü su'], dinlen: [0, 'Dinlenmiş su'] };
/** Su küpü kaç ölçek alır, su kaç milisaniyede durulur (bir oyun günü) */
export const KUP_EN = 40, KUP_DIN = 144e4;
/** Kaplar: kaç ölçek su alır, ağzı açık mı. Açık tas koşarken dökülür */
export const KAP = { kabuktas: { n: 1, acik: 1 }, ahsaptas: { n: 2, acik: 1 }, sukabagi: { n: 3 }, tas_testi: { n: 4 }, kova: { n: 5, acik: 1 }, tulum: { n: 6 } };
/** Üstündeki kaplar ve içlerindeki su. env.su: temiz, env.hamsu: temizlenmemiş */
export function kapNe(env) { let n = 0, kapali = 0; for (const k in KAP) { const m = env[k] || 0; n += m * KAP[k].n; if (!KAP[k].acik) kapali += m * KAP[k].n; } const dolu = (env.su || 0) + (env.hamsu || 0); return { n, kapali, dolu, bos: Math.max(0, n - dolu), acikta: Math.max(0, Math.min(dolu, n) - kapali) }; }
export const OLCEK_SU = 30, AVUC_SU = 12;
/** Suyu içince hasta etti mi */
export const hastaMi = (p, r = Math.random()) => p > 0 && r < p;
/** İkinci içişte süre baştan başlar, üst üste binmez */
export const mideBoz = b => { b.mide = MIDE_SN; };

// ---------- ev ve uyku ----------
/** Uyunan evler: sn uykunun süresi, tav tavana eklenen, kg sandığın aldığı, ay: başka evde uyanmak kaç oyun gününde bir */
export const EV = { cadir: { sn: 40, tav: 25, kg: 60 }, kerpicev: { sn: 30, tav: 50, kg: 120 }, kulube: { sn: 30, tav: 50, kg: 120 }, avlulu: { sn: 28, tav: 60, kg: 180 }, ev: { sn: 25, tav: 50, kg: 240 }, konak: { sn: 20, tav: 100, kg: 360 } }, SANDIK = { ...Object.fromEntries(Object.entries(EV).map(([k, q]) => [k, q.kg])), ambar: 400 };
/** Başka evde uyanma en çok üç oyun gününde bir; bir oyun gününden uzun ara verene girişte de sorulur */
export const GUN_MS = 144e4, EV_ARA = 3 * GUN_MS, BOHCA_OZEL = 864e5;
export function uyan(c, b, ev) { c.uyku = 100; c.tav = Math.min(100, c.tav + (EV[ev]?.tav ?? 25)); b.us = 0; b.nef = 1; b.ust = tavanNe(c, b); c.din = b.ust; }
/** Oyunda yokken geçen süre: uyku sekiz dakikada dolar, dinçlik toparlanır. Su ile tokluk eksilmez */
export function ayri(c, b, ms) { const dk = Math.max(0, ms) / 6e4; c.uyku = Math.min(100, c.uyku + dk * 12.5); c.tav = Math.min(100, c.tav + dk * 2); b.mide = Math.max(0, b.mide - dk * 60); b.us = Math.max(0, b.us - dk); b.ust = tavanNe(c, b); c.din = Math.min(b.ust, Math.max(c.din, dk > .5 ? 50 : 0) + dk * 11); }
/** Yanındakilerin ne kadar kilo ettiği. kgT: eşya -> kilo */
export const kilo = (env, kgT) => { let t = 0; for (const k in env) t += (kgT(k) || 0) * env[k]; return t; };
