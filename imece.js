// Köyün ortak işleri. Her iş malzeme ve çalışma ister, dolunca herkese bir şey açar. İstemci de sunucu da bu dosyayı kullanır.
import { ESYA, TARIF, CAG } from './veri.js?v=55cd969a';
const kis = (x, a, b) => x < a ? a : x > b ? b : x;
/** Bir işçi bir saatte ne çıkarır: emeğin gerçek ölçüsü */
export const HIZ_S = { odun: 30, tas: 24, kil: 28, bugday: 36, balik: 20, komur: 18, bakir: 12, demir: 10, altin: 2 };
const EL_S = { dal: .008, lif: .006, saz: .005, mantar: .012, bogurtlen: .006, kabuk: .03, yun: .04, sut: .06, yumurta: .03, su: .01, zeytin: .02, bal: .2, harita: .5, cakmak: .03, obsidyen: .08, tuz: .03, hurma: .008, yabanmersini: .006, uzum: .007, gubre: .006 };
const emekM = {}; /** Bir parçanın içinde kaç saat emek var */
export const emekS = id => emekM[id] ??= (() => { emekM[id] = .02; if (HIZ_S[id]) return 1 / HIZ_S[id]; if (EL_S[id]) return EL_S[id]; const t = TARIF.find(t => t.al === id); if (!t) return (ESYA[id]?.d || 1) * .02; return (Object.keys(t.ver).reduce((s, k) => s + emekS(k) * t.ver[k], 0) + t.sn / 3600) / t.n; })();

// yer: köy meydanına göre [sağ, ileri, dönüş]; m: yapi.js modeli; ist: açtığı ocak ya da tezgâh; ver: malzeme; saat: çalışma
/** gun: işin en erken biteceği gün, kuruluştan sayılır. Kalabalık iş yükünü böler, harcın kurumasını hızlandıramaz */
export const IMECE = [
  // Kıyı çağı
  { id: 'kuyu', c: 0, ad: 'Köy kuyusu', m: 'kuyu', yer: [12.6, 1.6, -1.2], r: 2.2, ist: 'kuyu', ver: { tas: 40, odun: 12, ip: 3 }, saat: 2, ac: 'Suyu köyün içinden doldurursun.', nd: 'Su şimdilik uzaktaki ırmaktan geliyor, Baran sırtında taşıyor.', bt: 'Artık herkes testisini meydanda dolduruyor.' },
  { id: 'firin', c: 0, ad: 'Taş fırın', m: 'firin', yer: [-10.6, -1.6, 1.4], r: 2.2, ist: 'firin', ver: { tas: 50, kil: 70, odun: 20 }, saat: 4, ac: 'Ekmek, tuğla ve çömlek burada pişer.', nd: 'Hatice un öğütüyor ama ekmeği pişirecek yer yok.', bt: 'Köy ekmek kokuyor. Tuğla ve çömlek de burada pişer.' },
  { id: 'fener', c: 0, gun: 1, ad: 'Meydan fenerleri', m: 'fener', yer: [7.4, 1.4, 1], r: 1, ver: { odun: 36, ip: 10, bal: 1 }, saat: 3, ac: 'Gece meydan ve yollar aydınlanır.', nd: 'Karanlık çökünce herkes ateşin başına sıkışıyor.', bt: 'Meydan artık gece de görünüyor.' },
  { id: 'demirci', c: 0, gun: 2, ad: 'Demirci ocağı', m: 'demirci', yer: [13.5, 13.4, -2.3], r: 3, ist: 'demirci', ver: { tas: 160, kil: 90, odun: 90, komur: 20 }, saat: 14, ac: 'Cevher erir, demir balta ve kazma dövülür.', nd: "Kerem'in baltası taştan, ayda bir kırılıyor.", bt: 'Örs çınlıyor. Demir alet taştan çok daha uzun dayanır.' },
  { id: 'oda', c: 0, gun: 3, ad: 'Köy odası', m: 'ev1', yer: [-20, 6, 1.25], r: 4.6, ver: { tas: 140, odun: 180, kil: 80, saz: 60 }, saat: 20, ac: 'Bilenler burada oturur, dersler yarı sürede biter.', nd: 'Bir şey öğrenmek isteyen, ustayı köyün bir ucundan öbürüne kovalıyor.', bt: 'Ustalar odada oturuyor, dersler yarı sürede bitiyor.' },
  // Köy çağı
  { id: 'degirmen', c: 1, gun: 6, ad: 'Yel değirmeni', m: 'degirmen', yer: [-24, -52, .43], r: 3.4, ist: 'degirmen', ver: { tas: 900, kereste: 260, bez: 24, ip: 60 }, saat: 160, ac: 'Unu üç kat hızlı öğütür, bir buğdaydan bir un çıkar.', nd: 'Un hâlâ elde, iki taş arasında öğütülüyor.', bt: 'Kanatlar dönüyor, un bollaştı.' },
  { id: 'ev_kuzey', c: 1, gun: 9, ad: 'Taş evler', m: 'ev1', yer: [-13, 22, 2.5], ek: [[30, 17, -1.9]], r: 4.6, ver: { tas: 700, kereste: 220, tugla: 260 }, saat: 140, ac: 'Pazara üç ilan daha asılır.', nd: 'Beş aile hâlâ çadırda yatıyor.', bt: 'İki aile çadırdan çıktı, pazar canlandı.' },
  { id: 'hamam', c: 1, gun: 13, ad: 'Hamam', m: 'hamam', yer: [14, 27, -2.66], r: 4.4, ist: 'hamam', ver: { tas: 1100, tugla: 420, komur: 160, bakir: 40 }, saat: 220, ac: 'Yıkanan beş gün boyunca %10 fazla toplar.', nd: 'İşten dönen, denizde yıkanıp titriyor.', bt: 'Kubbeden buhar tütüyor.' },
  { id: 'konak', c: 1, gun: 17, ad: 'Köy konağı', m: 'ev0', yer: [1.2, 28.6, 3.02], r: 5, ver: { tas: 900, kereste: 420, tugla: 380, bez: 30 }, saat: 260, ac: 'Köyde iki kişi daha senden bir şey ister.', nd: 'Uzaktan gelen misafiri ağırlayacak yer yok.', bt: 'Konağın kapısı herkese açık.' },
  { id: 'mektep', c: 1, gun: 21, ad: 'Mektep', m: 'mektep', yer: [20, 4, -1.45], r: 5, ver: { tas: 1000, kereste: 460, tugla: 460 }, saat: 280, ac: 'Dersler dört kat hızlı biter.', nd: 'Çocuklar harfleri kuma çiziyor.', bt: 'Mektebin zili çaldı.' },
  // Ocak çağı
  { id: 'galeri', c: 2, gun: 45, ad: 'Maden galerisi', ver: { tas: 6000, kereste: 3000, kulce: 300 }, saat: 2400, ac: 'Cevher iki kat hızlı çıkar.' }, { id: 'kervan', c: 2, gun: 70, ad: 'Kervansaray', ver: { tas: 9000, kereste: 2600, tugla: 6000 }, saat: 2600, ac: 'Uzak adalardan mal gelir.' }, { id: 'darphane', c: 2, gun: 90, ad: 'Darphane', ver: { tas: 5000, kulce: 700, bakir: 2500, altin: 60 }, saat: 3000, ac: 'Köy kendi parasını basar.' },
  // Liman çağı
  { id: 'tersane', c: 3, gun: 150, ad: 'Tersane', ver: { kereste: 24000, kulce: 2000, bez: 3000 }, saat: 16000, ac: 'Büyük gemi yapılır.' }, { id: 'denizfeneri', c: 3, gun: 210, ad: 'Deniz feneri', ver: { tas: 60000, tugla: 30000, kulce: 1200 }, saat: 18000, ac: 'Gece de denize açılırsın.' }, { id: 'liman', c: 3, gun: 270, ad: 'Taş liman', ver: { tas: 120000, kereste: 16000 }, saat: 26000, ac: 'Adalar arası ticaret başlar.' },
  // Işık çağı
  { id: 'baraj', c: 4, gun: 400, ad: 'Su bendi', ver: { tas: 400000, tugla: 160000, kulce: 14000 }, saat: 120000, ac: 'Su her eve gider.' }, { id: 'santral', c: 4, gun: 540, ad: 'Santral', ver: { kulce: 40000, bakir: 120000, tugla: 90000 }, saat: 160000, ac: 'Elektrik.' },
  // Gözlemevi
  { id: 'gozlem', c: 5, gun: 730, ad: 'Gözlemevi', ver: { tas: 500000, kulce: 60000, altin: 4000 }, saat: 300000, ac: 'Gökyüzünün haritası çıkar.' },
];
export const IMB = Object.fromEntries(IMECE.map(q => [q.id, q]));
/** İşin toplam emeği, saat olarak */
export const isEmek = q => q.te ??= q.saat + Object.keys(q.ver).reduce((t, k) => t + emekS(k) * q.ver[k], 0);
// Sakinler her işin en çok bu kadarını kendileri görür, gerisi oyuncuların elindedir. Günde toplam verdikleri emek de bellidir.
const SAKIN_PAY = .4, SAKIN_GUN = 22;
const sakinP = []; { let t = 0; for (const q of IMECE) { sakinP.push(t); t += isEmek(q) * SAKIN_PAY; } }
const sayi = (n, b) => Number.isFinite(+n) ? kis(+n, 0, b) : 0;
/** Başkasından gelen emek kaydını temizler: { kuyu: { tas: 12, s: 1.5 } } */
export const temizIm = im => { const r = {}; if (im && typeof im === 'object') for (const q of IMECE) { const v = im[q.id]; if (!v || typeof v !== 'object') continue; const o = {}; for (const k in q.ver) { const n = Math.floor(sayi(v[k], q.ver[k])); if (n > 0) o[k] = n; } const s = +sayi(v.s, q.saat).toFixed(2); if (s > 0) o.s = s; if (Object.keys(o).length) r[q.id] = o; } return r; };
export const temizBt = b => Array.isArray(b) ? IMECE.filter(q => b.includes(q.id)).map(q => q.id) : [];
/** Köyün hali: gun = kuruluştan bu yana gün, L = [{ im, bt }] herkesin verdiği */
export function koyHal(gun, L) {
  const bt = new Set(); for (const k of L) for (const id of k.bt || []) bt.add(id); const is = {}; let cag = CAG.length - 1;
  IMECE.forEach((q, i) => {
    const pay = kis((Math.max(0, gun) * SAKIN_GUN - sakinP[i]) / (isEmek(q) * SAKIN_PAY), 0, 1) * SAKIN_PAY, h = { q, ver: {}, saat: q.saat * pay, sakin: pay, kuru: 0, dolu: false, bitti: bt.has(q.id) }; for (const k in q.ver) h.ver[k] = Math.floor(q.ver[k] * pay);
    if (!h.bitti) { for (const { im } of L) { const v = im?.[q.id]; if (!v) continue; for (const k in q.ver) h.ver[k] += v[k] || 0; h.saat += v.s || 0; } let te = Math.min(h.saat, q.saat), dolu = h.saat >= q.saat - .005; for (const k in q.ver) { h.ver[k] = Math.min(h.ver[k], q.ver[k]); te += emekS(k) * h.ver[k]; if (h.ver[k] < q.ver[k]) dolu = false; } h.saat = Math.min(h.saat, q.saat); h.oran = te / isEmek(q); h.dolu = dolu; h.kuru = dolu ? Math.max(0, (q.gun || 0) - gun) : 0; h.bitti = dolu && !h.kuru; }
    if (h.bitti) { h.oran = 1; h.saat = q.saat; for (const k in q.ver) h.ver[k] = q.ver[k]; } is[q.id] = h;
  });
  for (let c = 0; c < CAG.length; c++) if (IMECE.some(q => q.c === c && !is[q.id].bitti)) { cag = c; break; }
  const kal = IMECE.filter(q => q.c === cag && !is[q.id].bitti), ac = [...kal.filter(q => !is[q.id].dolu).slice(0, cag ? 3 : 2), ...kal.filter(q => is[q.id].dolu)].map(q => q.id); for (const id in is) is[id].acik = ac.includes(id);
  return { is, cag, gun, acik: ac, biten: IMECE.filter(q => q.c === cag && is[q.id].bitti).length, kac: IMECE.filter(q => q.c === cag).length };
}
