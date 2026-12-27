// Yanında çalışanlar: geçim derdindeki insanlar, hikâyeleri, iş sırası. Sayılar ve hesap burada; istemci de sunucu da bu dosyayı kullanır.
import { ESYA, IS, ALET, SART } from './veri.js?v=eccda35a';
const kis = (x, a, b) => x < a ? a : x > b ? b : x;

/** Bir yardımcının bir parçayı kaç saniyede çıkardığı. Oyuncu elle bunun altı katı hızlıdır, ama yardımcı sen yokken de çalışır */
export const YAR_SN = { odun: 24, tas: 30, kil: 28, dal: 14, lif: 12, saz: 10, bugday: 22, mantar: 30, balik: 40, komur: 45, bakir: 60, demir: 75, altin: 420 };
export const YAR_IS = Object.keys(YAR_SN), YAR_N = [10, 25, 50, 100, 200, 400], YAR_SIRA = 8;
/** Önünde ne yapar, hangi kaynağın başında durur */
export const YAR_YER = { dal: 'odun', mantar: 'odun', lif: 'bugday', saz: 'balik' };
const FIIL = { yapi: 'Yapında çalışıyor', dal: 'Dal topluyor', lif: 'Lif topluyor', saz: 'Saz kesiyor', mantar: 'Mantar topluyor' };
export const yarFiil = t => IS[t]?.fiil || FIIL[t] || 'Çalışıyor';

// sel: ilk söz, hal: hikâyesi, is: çalışır mısın sorusuna cevabı, sart: başlamak için neye muhtaç, kab: anlaşınca, guc: eli yatkın olduğu işler
// duy: [hangi sakin söyler, ne der], buy: çalıştıkça hayatı nasıl değişir [saat, söz], {abi}: karşısındakine göre abla ya da ağabey
export const GARIP = [
  { id: 'ramazan', ad: 'Ramazan', kim: 'Selden gelen delikanlı', yer: 'iskele', g: { c: 'e', sac: 'kivircik', sacR: 0, sakal: 'yok', ten: 2, giysi: 7, desen: 0, baslik: 'yok', kesim: 2, gozR: 1 }, guc: ['odun', 'dal'], guN: 'Ağaçta büyümüş, baltayı iyi tutar',
    duy: [0, 'İskelenin başında bir delikanlı oturuyor. Üç gündür ağzına lokma koyduğunu görmedim. Sordum, iyiyim dedi.'],
    sel: 'Selam {abi}. Dalmışım, geldiğini duymadım.', hal: 'Köyümüzü sel aldı. Anamla bacımı dayımın yanına bıraktım, iş bulurum diye bu adaya geçtim. Üç gündür kimseye soracak yüz bulamadım.',
    is: 'Çalışırım elbet {abi}, ağaçta büyüdüm ben. Yalnız iki gündür bir şey yemedim, gözüm kararıyor. Önce bir lokma yesem.', sart: { tur: 'azik' }, kab: 'Allah razı olsun. Topladığımın onda biri bana yeter, gerisi senin. Nereden başlayayım?',
    buy: [[1, 'Anama haber saldım, iyiyim dedim.'], [5, 'İlk kazandığımı anama yolladım {abi}.'], [14, 'Bacıma bir yazma aldım. Görsen nasıl sevinmiş.'], [30, 'Anamla bacım yola çıkmış, buraya geliyorlar.']] },
  { id: 'done', ad: 'Döne', kim: 'İki çocuk annesi', yer: 'bati', g: { c: 'k', sac: 'orgu', sacR: 1, ten: 1, giysi: 8, desen: 0, baslik: 'yazma', kesim: 0, gozR: 0 }, guc: ['bugday', 'saz', 'lif'], guN: 'Eli çabuktur: başak, saz, lif',
    duy: [4, "Döne'nin ocağı iki gündür tütmüyor. Orman kıyısında çalı topluyor. Söylesen utanır, sen ona iş ver."],
    sel: 'Hoş geldin. Buyur diyecek bir çayım bile yok, kusuruma bakma.', hal: 'Kocam balığa çıktı, deniz geri vermedi. İki çocuğum var. El kapısında yün eğirdim, çamaşır yıkadım, o iş de bitti.',
    is: 'Ne iş olsa yaparım. Yalnız akşamları çocukların başında olurum, baştan söyleyeyim.', sart: null, kab: 'Acıdığın için değil, işe yaradığım için tuttun ya, o bana yeter. Onda bir payla anlaşalım.',
    buy: [[1, 'Bu akşam ocağım tüttü.'], [5, 'Büyük oğlana ayakkabı aldım, uyurken bile çıkarmıyor.'], [14, 'Borcumu bitirdim. Yıllar sonra ilk kez rahat uyudum.'], [30, 'Küçük kız okumaya heveslendi, mektep bitince yollarım.']] },
  { id: 'seyit', ad: 'Seyit', kim: 'Ocağı kapanmış madenci', yer: 'ocak', g: { c: 'e', sac: 'kisa', sacR: 7, sakal: 'uzun', ten: 2, giysi: 2, desen: 0, baslik: 'yok', kesim: 2, gozR: 2 }, guc: ['tas', 'komur', 'bakir', 'demir'], guN: 'Kırk yıllık madenci: taş ve damar',
    duy: [7, 'Ustam Seyit taş ocağının orada oturur. Ocak kapanınca kazmasını sattı, un aldı. Elinden iyisi gelmez.'],
    sel: 'Aleykümselam evlat. Otur şöyle, taş serindir.', hal: 'Kırk yıl dağın içinde çalıştım. Ocak çöktü. Kimseye bir şey olmadı çok şükür, ama iş de bitti. Kazmamı sattım, un aldım.',
    is: 'Çalışırım çalışmasına da kazmam yok evlat. Bana bir kazma bul, gerisini dağ bilir.', sart: { tur: 'alet', L: ['taskazma', 'kazma'] }, kab: 'Eline yakışır alet bu. Damarın yerini gözüm kapalı bulurum. Onda bir payım olsun, fazlasını istemem.',
    buy: [[1, 'Kolum açıldı evlat, eskisi gibi.'], [5, 'Torunuma şeker aldım. Dedem işe gidiyor demiş herkese.'], [14, 'Kırk yıllık öksürüğüm geçti, temiz havadan.'], [30, 'Gençlere dağı öğretmek istiyorum, bilgi benimle gitmesin.']] },
  { id: 'halil', ad: 'Halil', kim: 'Sürüsünü yitirmiş çoban', yer: 'mera', g: { c: 'e', sac: 'kisa', sacR: 3, sakal: 'pala', ten: 3, giysi: 9, desen: 0, baslik: 'yok', kesim: 2, gozR: 0 }, guc: ['kil', 'mantar', 'tas'], guN: 'Yorulmaz: kil, mantar, taş',
    duy: [13, "Halil'in sürüsünü boran aldı, kırk koyun. Şimdi benim sürünün kıyısında oturup uzaklara bakıyor."],
    sel: 'Ha, selam. Koyunların sesi eskiyi aklıma getirdi.', hal: 'Kırk koyunum vardı. Bir gece boran çıktı, sabaha dördü kaldı. Onları da borca verdim. Çoban sürüsüz ne yapar, bilemedim.',
    is: 'Taşırım, kazarım, yürürüm. Yeter ki elim boş durmasın. Gece yattığım yer soğuk, sırtıma alacak biraz yün bulsam.', sart: { tur: 'mal', ver: { yun: 3 } }, kab: 'Bunu örer sırtıma alırım. Sen söyle, ben gideyim. Onda biri benim olsun, bir gün yine koyun alırım.',
    buy: [[1, 'Yorulunca insan daha az düşünüyor. İyi geldi.'], [5, 'Bir kuzu aldım. Adını Umut koydum.'], [14, 'Kuzu üç oldu. Dursun kendi sürüsünün yanına kattı.'], [30, 'Dokuz koyunum var. Senin sayende yeniden çobanım.']] },
  { id: 'idris', ad: 'İdris', kim: 'Kayığı batmış balıkçı', yer: 'kumsal', g: { c: 'e', sac: 'kivircik', sacR: 1, sakal: 'kisa', ten: 4, giysi: 5, desen: 0, baslik: 'yok', kesim: 2, gozR: 3 }, guc: ['balik', 'saz'], guN: 'Denizi bilir: balık ve saz',
    duy: [6, 'Kumsalda biri var, kayığı batmış. Elinde bir parça ip, düğümleyip düğümleyip çözüyor.'],
    sel: 'Selam. Buralarda bir yelken gördün mü? Yok, nereden göreceksin.', hal: 'Kayığım kayaya vurdu, yüzerek çıktım. Karşı adada yaşlı babam var, beni öldü biliyor. Dönmek için yeni bir kayık yapmam lazım.',
    is: 'Denizi bilirim. Bana bir olta ver, balığı ben getireyim. Karada da çalışırım, gocunmam.', sart: { tur: 'alet', L: ['olta'] }, kab: 'Tamamdır. Onda birini ayırırım, bir gün kayığımı yeniden yaparım.',
    buy: [[1, 'Deniz bugün yüzüme güldü.'], [5, 'Kaptanla babama haber yolladım, yaşıyorum diye.'], [14, 'Kayığın omurgasını kestim. Kızılçam, eğilmez.'], [30, 'Babam gemiyle geldi. İskelede sarıldık, ikimiz de konuşamadık.']] },
  { id: 'gulsum', ad: 'Gülsüm', kim: 'Hasta annesine bakan kız', yer: 'cadir', g: { c: 'k', sac: 'kuyruk', sacR: 5, ten: 0, giysi: 6, desen: 0, baslik: 'yok', kesim: 1, gozR: 4 }, guc: ['lif', 'dal', 'mantar'], guN: 'Çevik: lif, dal, mantar',
    duy: [10, "Gülsüm'ün anası yatağa düştü. Kız gündüz çalı topluyor, gece başında bekliyor. Bir tas çorba ne iyi olurdu."],
    sel: 'Selam. Sesini alçalt olur mu, anam yeni daldı.', hal: 'Anam hasta, kışı zor çıkardık. Başında beklerken iş tutamıyorum, iş tutmayınca da ilacını alamıyorum.',
    is: 'Yakın yere giderim, çabuk dönerim. Yalnız anama sıcak bir çorba ya da biraz bal bulabilsem.', sart: { tur: 'biri', L: ['corba', 'bal', 'sut'] }, kab: 'Anam gülümsedi, kaç gündür ilk. Ne lazımsa söyle, onda birini ayırsam bize yeter.',
    buy: [[1, 'Anam bu sabah iki lokma yedi.'], [5, 'İlacını aldım. Ateşi düştü.'], [14, 'Anam kapıya kadar yürüdü, güneşe çıktık.'], [30, 'Anam iyileşti. Seni yemeğe bekliyor, mutlaka gel dedi.']] },
];
export const GARIP_B = Object.fromEntries(GARIP.map(q => [q.id, q]));
/** İki gün aç kalana yetecek lokma: [yiyecek, kaç tane] */
export const LOKMA = [['ekmek', 1], ['kozbalik', 1], ['omlet', 1], ['peynir', 1], ['corba', 1], ['zeytin', 4], ['yumurta', 4], ['bogurtlen', 6], ['mantar', 5]];

export const yarYeni = () => ({ tan: 0, duy: 0, q: [], z: 0, tokB: 0, al: {}, top: {}, sa: 0, bs: 0, bit: [] });
/** Kayıttan gelen yardımcıyı temizler */
export const yarTemiz = y => { const r = yarYeni(); if (!y || typeof y !== 'object') return r; for (const k of ['tan', 'duy', 'z', 'tokB', 'sa', 'bs']) if (Number.isFinite(+y[k])) r[k] = +y[k]; r.tan = kis(Math.floor(r.tan), 0, 3); if (Array.isArray(y.q)) r.q = y.q.filter(q => Array.isArray(q) && (YAR_SN[q[0]] || q[0] === 'yapi') && q[1] > 0).slice(0, YAR_SIRA).map(q => [q[0], kis(Math.floor(q[1]), 1, 999), kis(Math.floor(q[2]) || 0, 0, 999)]); for (const k in y.al || {}) if (ESYA[k]?.day && y.al[k] > 0) r.al[k] = Math.min(ESYA[k].day * 1.5, +y.al[k]); for (const k in y.top || {}) if (ESYA[k] && y.top[k] > 0) r.top[k] = Math.floor(y.top[k]); if (Array.isArray(y.bit)) r.bit = y.bit.filter(q => Array.isArray(q) && ESYA[q[0]]).slice(-6); return r; };
/** İşe yarayan aleti: en iyisi. Alet istemeyen işte null */
export const yarAlet = (y, t) => (ALET[t] || []).filter(a => y.al[a] > 0).pop() || null;
export const aletsiz = (y, t) => !!SART[t] && !yarAlet(y, t);
/** Bir parça kaç saniye: eli yatkınsa, karnı toksa, aleti iyiyse, çalıştıkça hızlanır. Onda bir payı süreye katılmıştır */
export const yarSn = (y, G, t, simdi) => YAR_SN[t] * 1.1 / ((G.guc.includes(t) ? 1.25 : 1) * (y.tokB > simdi ? 1.25 : 1) * (1 + Math.min(.2, y.sa * .01)) * (yarAlet(y, t) ? Math.max(1, ESYA[yarAlet(y, t)].g) : ALET[t] ? .75 : 1));
const YOL_MS = 25e3; // iki iş arasında yürüdüğü süre
/**
 * Geçen sürenin işini yapar. Döner: { gel: { odun: 12 }, bit: [['odun', 100]], dur: 'alet' | null }
 * y.z işin en son nereye kadar hesaplandığıdır; artan süre bir sonraki parçaya kalır
 */
export function yarIsle(y, G, simdi) {
  const r = { gel: {}, bit: [], kir: [], dur: null }; if (y.tan < 3) return r; if (!y.q.length) { y.z = simdi; return r; } if (!(y.z > 0) || y.z > simdi + 6e4) y.z = simdi;
  if (y.q[0][0] === 'yapi') { r.sn = Math.min(72 * 3600, (simdi - y.z) / 1000); y.sa = +(y.sa + r.sn / 3600).toFixed(4); y.z = simdi; return r; } // parça taşıyor: hesabı şantiyededir
  for (let tur = 0; tur < 60 && y.q.length; tur++) {
    const q = y.q[0], [t, n] = q; if (aletsiz(y, t)) { y.z = simdi; r.dur = 'alet'; break; } const sn = yarSn(y, G, t, y.z) * 1000, tok = y.tokB > y.z; let k = Math.floor((simdi - y.z) / sn); if (k <= 0) break; if (tok) k = Math.min(k, Math.max(1, Math.ceil((y.tokB - y.z) / sn))); k = Math.min(k, n - q[2]);
    const a = yarAlet(y, t); if (a) { const pay = 1 / (IS[t].hiz * ESYA[a].g), en = Math.max(1, Math.floor(y.al[a] / pay + 1e-6)); k = Math.min(k, en); y.al[a] -= k * pay; if (y.al[a] < pay * .5) { delete y.al[a]; r.kir.push(a); } }
    q[2] += k; y.z += k * sn; y.sa = +(y.sa + k * sn / 36e5).toFixed(4); y.top[t] = (y.top[t] || 0) + k; r.gel[t] = (r.gel[t] || 0) + k; if (q[2] >= n) { r.bit.push([t, n]); y.bit.push([t, n, Math.round(y.z)]); if (y.bit.length > 6) y.bit.shift(); y.q.shift(); y.z += YOL_MS; }
  }
  return r;
}
/** Süren işin yüzdesi ve kalan süresi: çizgi parça parça değil, akarak dolar */
export const yarDurum = (y, G, simdi) => { const q = y.q[0]; if (!q || y.tan < 3) return null; if (q[0] === 'yapi') return { t: 'yapi', n: 1, y: 0, yol: false, oran: 0, kal: 0 }; const sn = yarSn(y, G, q[0], simdi), f = aletsiz(y, q[0]) ? 0 : kis((simdi - y.z) / 1000 / sn, 0, 1), v = simdi < y.z; return { t: q[0], n: q[1], y: q[2], yol: v, oran: kis((q[2] + (v ? 0 : f)) / q[1], 0, 1), kal: Math.max(0, (q[1] - q[2]) * sn * 1000 - Math.max(0, simdi - y.z)) }; };
/** Kaç kişi çalıştırabilir: başta bir, dam altına girdikçe artar */
export const yarHak = yapi => { const v = t => yapi.some(q => q.t === t); return 1 + (v('cadir') || v('kulube') ? 1 : 0) + (v('ev') || v('konak') ? 1 : 0) + (v('konak') ? 1 : 0); };
