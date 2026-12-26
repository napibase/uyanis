// Çağ düzeni: topluluğun kaydı, çağı açan dört şart, emek sayacı, yapı kilitleri, sınavlar, birleşme.
// Yalnız kural ve sayı: ekranı, dünyayı bilmez. Oyun ile sunucu aynı dosyayı kullanır.
const kis = (x, a, b) => x < a ? a : x > b ? b : x, SA = 36e5, GUN = 24 * 6e4, AY = 20 * GUN; // gerçek milisaniye: oyun günü 24 dakika, ay 20 gün

/** On bir çağ ve istedikleri nüfus. Ayrıntısı hazır olmayan çağ hiçbir topluluğa açılmaz */
export const CAGLAR = ['Göçebe', 'Dikilitaş', 'Çömlek', 'Bakır', 'Tunç', 'Demir', 'Antik', 'Kervan', 'Liman', 'Işık', 'Gözlemevi'];
export const CAG_NUFUS = [1, 5, 15, 30, 60, 100, 200, 300, 500, 750, 1000];
export const CAG_YIL = ["MÖ 9600'den önce", 'MÖ 9600 ile 7000', 'MÖ 7000 ile 5500', 'MÖ 5500 ile 3000', 'MÖ 3000 ile 1200', 'MÖ 1200 ile 330', 'MÖ 330 ile MS 1071', '1071 ile 1500', '1500 ile 1800', '1800 ile 1950', '1950 sonrası'];
/** Son hazır çağ: Çömlek. Sonrakinin sınavı ve yapıları gelmeden kapısı açılmaz */
export const HAZIR = 2;
/** Deneme köyünde topluluğun ortak emeği ve sınavın takvimi onda bire iner; yoksa çağları denemek aylar sürer */
export const KOY_K = .1;

// ---------- dört şart ----------
/** Bir üst çağa geçerken obada bilinmesi gereken hünerler, çağ sırasıyla */
export const BILGI_ID = [['ates', 'yont', 'kayna', 'tahil'], ['tohum', 'kerpic', 'kuyu', 'keci'], ['comlek', 'bez', 'ark', 'yesil'], ['bergit', 'muhur', 'kagni', 'galeri'], ['tunc', 'yazi', 'bent', 'pas']];
/** Çağın büyük eseri. saat: toplam emek, enAz: en az kaç güne yayılır, el: taşı kaç kişi kaldırır, yapi: kurulan yapının adı */
export const ESER = [
  { id: 'kurulus', ad: 'Kuruluş ateşi', saat: .5, enAz: 1, el: 1, ac: 'Beş kişi kendi taşını kendi eliyle koyar' },
  { id: 'cember', ad: 'Dikilitaş çemberi', saat: 110, enAz: 7, el: 5, ac: 'On iki dikilitaş yontulur, beş kişi birlikte diker' },
  { id: 'toplanti', ad: 'Boğalı toplantı evi', saat: 190, enAz: 10, el: 3, ac: 'Boğa başlı büyük ev, herkes bir çatı altında' },
  { id: 'muhurevi', ad: 'Mühür evi', saat: 320, enAz: 14, el: 5 }, { id: 'aslanli', ad: 'Aslanlı kapı', saat: 520, enAz: 21, el: 5 }, { id: 'kralyolu', ad: 'Kral yolu', saat: 850, enAz: 30, el: 5 },
];
/** Çağın kapısındaki olay. haber: kaç ay önceden duyulur, sure: kaç ay sürer (0: bir gece), tekrar: yitirince kaç ay sonra yeniden */
export const SINAV = [
  { id: 'firtina', ad: 'Büyük fırtına', haber: 1, sure: 0, tekrar: 9, ac: 'Bir gece boyunca kuruluş ateşini söndürmeyin' },
  { id: 'yanardag', ad: 'Yanardağ', haber: 1, sure: 3, tekrar: 9, ac: 'Üç ay kül yağar: stokla yaşarsınız' },
  { id: 'karakis', ad: 'Kara kış', haber: 1, sure: 3, tekrar: 9, ac: 'Üç ay kar kalkmaz' },
  { id: 'yangin', ad: 'Saray yangını', haber: 1, sure: 0, tekrar: 9 }, { id: 'kuraklik', ad: 'Büyük kuraklık', haber: 1, sure: 3, tekrar: 9 },
];

// ---------- topluluğun kaydı ----------
/** Yeni topluluk. x, z: kuruluş ateşinin yeri (yakılana dek boş). uye: çağrılan köylüler ya da öteki oyuncular */
export const yeniOba = (ad, t) => ({ ad, t0: t, cag: 0, x: null, z: null, uye: [], az: 0, ac: 0, odun: 0, em: { g: 0, k: {}, s: 0 }, sn: null, gec: [[0, t]] });
/** Dışarıdan gelen kaydı temizler */
export function temizOba(o, ad, t) {
  const y = yeniOba(ad, t); if (!o || typeof o !== 'object') return y; const s = (v, a, b, d = 0) => Number.isFinite(+v) ? kis(+v, a, b) : d;
  if (typeof o.ad === 'string' && o.ad.trim()) y.ad = o.ad.trim().slice(0, 28); y.t0 = s(o.t0, 0, t, t); y.cag = Math.floor(s(o.cag, 0, HAZIR)); if (Number.isFinite(o.x) && Number.isFinite(o.z)) { y.x = o.x; y.z = o.z; }
  if (Array.isArray(o.uye)) { const g = new Set(); y.uye = o.uye.filter(q => q && Number.isInteger(q.no) && q.no >= 0 && !g.has(q.no) && g.add(q.no)).map(q => ({ no: q.no, t: s(q.t, 0, t, t), ...(q.ac ? { ac: 1 } : {}) })); }
  y.az = s(o.az, 0, 9999); y.ac = s(o.ac, 0, 1e9); y.odun = Math.floor(s(o.odun, 0, 999)); if (o.em && typeof o.em === 'object') { y.em.g = Math.floor(s(o.em.g, 0, 1e9)); y.em.s = s(o.em.s, 0, 1e9); for (const k in o.em.k || {}) y.em.k[k] = s(o.em.k[k], 0, 1e6); }
  for (const k of ['sol', 'tas', 'kil']) if (o[k] > 0) y[k] = s(o[k], 0, 1e13); for (const k of ['kork', 'kec']) if (o[k]) y[k] = 1;
  if (o.sn && SINAV.some(q => q.id === o.sn.id) && ['haber', 'surer', 'kaldi', 'gecti'].includes(o.sn.hal)) y.sn = { ...o.sn, bas: s(o.sn.bas, 0, 1e14), son: s(o.sn.son, 0, 1e14) }; if (Array.isArray(o.gec)) { y.gec = o.gec.filter(q => Array.isArray(q) && q[0] >= 0 && q[0] <= y.cag && Number.isFinite(q[1])); if (!y.gec.length) y.gec = [[0, y.t0]]; }
  if (o.cikar && typeof o.cikar === 'object') y.cikar = { ...o.cikar }; return y;
}
/** Topluluğun toprağı: kuruluş ateşinin çevresi, çağ ilerledikçe genişler (metre) */
export const toprakR = cag => [70, 110, 150, 200, 260, 330][kis(cag | 0, 0, 5)];
export const toprakta = (o, x, z, pay = 0) => !!o && o.x !== null && Math.hypot(x - o.x, z - o.z) <= toprakR(o.cag) + pay;

/** Nüfus: yatağı ve azığı olan herkes sayılır. kisi: [{ ad, tur, yatak, ac }]. Döner: { n, L: [{ …, sebep }] } */
export function nufusSay(kisi) { const L = kisi.map(k => ({ ...k, sebep: !k.yatak ? 'Yatağı yok' : k.ac ? 'Aç' : '' })); return { n: L.filter(k => !k.sebep).length, L }; }
/** Dört şart. bilinen: obada bilinen hüner adları, eser: 0-1, nufus: sayılan kişi */
export function sartlar(o, { nufus, bilinen, eser }) {
  const c = o.cag, son = c + 1 >= CAGLAR.length, B = BILGI_ID[c] || [], b = B.filter(k => bilinen.has(k)).length, s = SINAV[c], gec = !!s && o.sn?.id === s.id && o.sn.hal === 'gecti', N = CAG_NUFUS[c + 1] || 0;
  const r = { nufus: [Math.min(nufus, N), N], bilgi: [b, B.length], eser: [kis(eser, 0, 1), 1], sinav: gec ? [1, 1] : [0, 1] }; r.uc = r.nufus[0] >= N && b >= B.length && eser >= 1; r.tamam = !son && r.uc && gec; r.oran = (r.nufus[0] / Math.max(1, N) + b / Math.max(1, B.length) + r.eser[0] + r.sinav[0]) / 4; r.acik = c + 1 <= HAZIR; return r;
}

// ---------- emek ----------
/** Bir gerçek günde ilk iki saat tam, sonraki iki saat yarım sayılır; ötesi sayılmaz (saniye) */
export const EMEK_TAM = 7200, EMEK_YARIM = 7200;
/** Eserde yanında çalışan her kişi çeyrek saatlik iş çıkarır; oyuncu başına en çok dördü */
export const YARDIM = .25, YARDIM_EN = 4;
/** Aynı anda istenen eli bulamayan işi üç katı sürede çeker */
export const elHiz = (var_, gerek) => var_ >= gerek ? 1 : 1 / 3;
/** Çalışılan saniyeyi günün sınırıyla sayar, kayda yazar. Döner: sayılan saniye. gun: gerçek gün numarası, en: şantiyenin günlük sınırı (saniye) */
export function emekYaz(E, kim, sn, gun, en = 1e9) {
  if (E.g !== gun) { E.g = gun; E.k = {}; E.s = 0; } const v = E.k[kim] || 0, tam = kis(EMEK_TAM - v, 0, sn), yar = kis(EMEK_TAM + EMEK_YARIM - Math.max(v, EMEK_TAM), 0, sn - tam); E.k[kim] = Math.min(EMEK_TAM + EMEK_YARIM, v + sn);
  const say = Math.min(tam + yar * .5, Math.max(0, en - E.s)); E.s += say; return say;
}
/** Bugün bu kişinin emeği nasıl sayılır: 1 tam, .5 yarım, 0 sınırı doldu */
export const emekNe = (E, kim, gun) => { const v = E.g === gun ? E.k[kim] || 0 : 0; return v < EMEK_TAM ? 1 : v < EMEK_TAM + EMEK_YARIM ? .5 : 0; };
/** Şantiyeye bir günde sığan emek (saniye) */
export const santiyeGun = es => es.saat / es.enAz * 3600;

// ---------- kilitler ----------
/** Bu yapının adı ve resmi görünür mü: iki çağ sonrasına kadar açık, ötesini kimse bilmez */
export const CAG_GORUNUR = 2;
/** Bilgisi eksik yapının yanında yazan sebep */
export const BILMEZ = { kerpic: 'Obada kerpiç dökebilen yok', kuyu: 'Obada kuyu kazabilen yok', tohum: 'Obada tohum ekebilen yok', keci: 'Obada keçiye bakabilen yok', comlek: 'Obada çömlek yapabilen yok', bez: 'Obada bez dokuyabilen yok', ark: 'Obada ark açabilen yok', kayna: 'Obada su kaynatabilen yok', yont: 'Obada taş yontabilen yok' };
/** Yapı kurulabilir mi. Döner: '' ya da sebebi. b: { cag, ortak, bil }, bilinen: Set, yer: { toprak: bool, oba: bool } */
export function kilit(b, cag, bilinen, yer) {
  if ((b.cag | 0) > cag) return `${CAGLAR[b.cag]} çağını ister`; if (b.bil && !bilinen.has(b.bil)) return BILMEZ[b.bil] || 'Obada bilen yok';
  if (yer && (b.ortak || b.toprak)) { if (!yer.oba) return 'Önce obanı kur'; if (!yer.toprak) return 'Obanın toprağında kurulur'; } return '';
}

// ---------- azık ----------
/** Kişi başı üç oyun gününde bir öğün; yalnız topluluktan biri oyundayken sayılır */
export const OGUN_ARA = 3 * GUN;
/** Yemeğin kaç öğün ettiği: doyurduğuna göre */
export const ogunNe = tok => tok >= 28 ? 2 : tok >= 18 ? 1 : 0;
/** Bir yıllık azık, kişi başı öğün */
export const YIL_OGUN = 80;

// ---------- sınav ----------
export const sinavSure = (id, k = 1) => { const s = SINAV.find(q => q.id === id); return { haber: s.haber * AY * k, sure: s.sure * AY * k, tekrar: s.tekrar * AY * k }; };
/** Sınavın takvimi. ol: { uc: üç şart tamam mı, gece: gece başladı mı, sabah: gün ağardı mı, tuttu: sınav hâlâ tutuluyor mu, k: köy katsayısı }. Döner: değişen hâl ya da '' */
export function sinavAdim(o, t, ol) {
  const s = SINAV[o.cag]; if (!s || o.cag + 1 > HAZIR) return ''; const d = sinavSure(s.id, ol.k ?? 1), n = o.sn;
  if (!n || n.id !== s.id) { if (!ol.uc) return ''; o.sn = { id: s.id, hal: 'haber', t, bas: t + d.haber, son: 0 }; return 'haber'; }
  if (n.hal === 'haber') { if (t < n.bas || !ol.burada || s.sure === 0 && !ol.gece) return ''; n.hal = 'surer'; n.bas = t; n.son = s.sure ? t + d.sure : 0; return 'surer'; }
  if (n.hal === 'surer') { if (!ol.tuttu) { n.hal = 'kaldi'; n.bas = t + d.tekrar; n.kez = (n.kez || 0) + 1; return 'kaldi'; } if (s.sure ? t >= n.son : ol.sabah) { n.hal = 'gecti'; n.son = t; return 'gecti'; } return ''; }
  if (n.hal === 'kaldi' && ol.uc && t >= n.bas) { n.hal = 'haber'; n.bas = t + d.haber; return 'haber'; } return '';
}
/** Sınav geçildiyse yeni çağ başlar */
export function cagAc(o, t) { if (o.cag + 1 > HAZIR || o.sn?.hal !== 'gecti') return false; o.cag++; o.gec.push([o.cag, t]); o.sn = null; return true; }

// fırtına gecesi: ateşin koru 0 ile 100 arası, sönünce sınav yitirilir
/** Geceyi kesen ani esintiler. sn: fırtınanın başından beri saniye. Döner: { es: düz esinti 0-1, bora: 0-1, yon: geldiği açı, uyari: birazdan geliyor } */
export function esintiNe(sn, toh = 1) { const T = 44, n = Math.floor(sn / T), h = k => { const s = Math.sin((n + 1) * 127.1 + k * 311.7 + toh * 74.7) * 43758.5453; return s - Math.floor(s); }, b0 = 12 + h(1) * 18, u = sn - n * T - b0; return { es: kis(.40 + .26 * Math.sin(sn * .21 + toh) + .16 * Math.sin(sn * .53), 0, 1), bora: u < 0 || u > 8 ? 0 : Math.min(1, u / 1.2, (8 - u) / 1.6), yon: h(2) * 6.283, uyari: u > -4.5 && u < 0 }; }
/** Kor saniyede ne kadar iner. e: esintiNe, yag: yağmur 0-1, siper: ateşin yanında rüzgârlık var mı, govde: biri esintinin önünde duruyor mu */
export const korIn = (e, yag, siper, govde) => (.16 + .34 * e.es + .16 * yag + 2.9 * e.bora * (govde ? .25 : 1)) * (siper ? .62 : 1);
export const KOR_VER = { odun: 9, dal: 2, kutuk: 30, recine: 4 };
/** Obadan ateşin başında duran her kişi (en çok dördü) bu kadar saniyede bir odun atar */
export const KOR_ARA = 90, KOR_EL = 4;
/** Külün altında her kişi sınav boyunca bu kadar öğün yer */
export const KUL_OGUN = 2;
/** Gerçek gün numarası (Türkiye saatiyle gece yarısı döner): emeğin sınırı buna göre sayılır, oyunda "bu mevsim" yazar */
export const gercekGun = t => Math.floor((t + 3 * SA) / (24 * SA));

// ---------- birleşme ----------
/** İki topluluk birleşir: iki tarafın da oyu gerekir (yarısından çoğu), nüfus toplanır, ileri olanın çağı ve toprağı sayılır */
export function birles(a, b, oyA, oyB, t) {
  const cok = L => L.length > 0 && L.filter(Boolean).length * 2 > L.length; if (!cok(oyA) || !cok(oyB)) return null; const [i, g] = b.cag > a.cag || b.cag === a.cag && b.uye.length > a.uye.length ? [b, a] : [a, b];
  const no = new Set(i.uye.map(q => q.no)); return { ...i, uye: [...i.uye, ...g.uye.filter(q => !no.has(q.no))], az: i.az + g.az, odun: i.odun + g.odun, em: { g: 0, k: {}, s: 0 }, gec: [...i.gec], bir: [g.ad, t] };
}
/** Bir oyuncunun payına en çok on dokuz çocuk ve torun düşer */
export const SOY_EN = 19;
/** Yakında en çok bu kadar kişi çizilir, ötekiler defterde sayı olarak durur */
export const CIZ_EN = 24;
