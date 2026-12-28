// Günlük hayat: iskeleye yanaşan gezgin gemi ve Nene'nin ateş başında anlattıkları
import { ESYA, SAKIN, ISTEK, hash } from './veri.js?v=55cd969a';
const zar = t => { let s = (t * 7919 + 13) % 2147483647 || 1; for (let i = 0; i < 4; i++) s = s * 16807 % 2147483647; return () => (s = s * 16807 % 2147483647) / 2147483647; };

// ---- gezgin gemi: on oyun gününde bir gelir (gerçekte dört saat), iki buçuk gün kalır. Saatler herkeste aynıdır
export const GEMI_ARA = 144e5, GEMI_KAL = 36e5;
const GEMI = ['Poyraz', 'Turna', 'Ak Martı', 'Sabır', 'Yakamoz', 'Lodos', 'Kısmet', 'Nazar'], KAPTAN = ['Rıza', 'Nuri', 'İdris', 'Halit', 'Şakir'], SOZ = ['Altı ada gezdim, hepsi odun soruyor.', 'Rüzgâr dönerse beklemem, çabuk karar ver.', 'Bu bezler uzaktan. Nereden, deme.', 'Demiri sizin dağdan alıp size satıyorlar, haberiniz yok.', 'Geçen sefer burada kuyu yoktu. Maşallah.', 'Pazarlık yaparım ama iki kere yapmam.'];
// getirdikleri: burada zor bulunan mal. İstedikleri: burada bol olan mal
const GETIRIR = [['altin', 1], ['kulce', 2], ['harita', 1], ['bez', 3], ['kokboya', 2], ['demir', 4], ['bakir', 5], ['kemence', 1], ['kazma', 1], ['balta', 1], ['bal', 4], ['komur', 10], ['tugla', 12], ['yun', 8], ['gumus', 1]].filter(q => ESYA[q[0]]), ISTER = ['odun', 'tas', 'balik', 'bugday', 'kereste', 'mantar', 'kabuk', 'ip', 'kozbalik', 'bogurtlen', 'saz', 'kil'].filter(k => ESYA[k]);
const gemiB = new Map();
export function gemiNe(t = Date.now()) {
  const no = Math.floor(t / GEMI_ARA), b = no * GEMI_ARA; let g = gemiB.get(no);
  if (!g) {
    const r = zar(no), L = [], G = [...GETIRIR], sec = D => D.splice(Math.floor(r() * D.length), 1)[0];
    for (let i = 0; i < 4; i++) { const [k, n] = sec(G), deger = ESYA[k].d * n * 1.08, iki = deger > 40, pay = deger / (iki ? 2 : 1), I = ISTER.filter(q => q !== k && pay / ESYA[q].d <= 40), iste = {}; for (let j = 0; j < (iki ? 2 : 1); j++) { const q = I.length ? sec(I) : 'kereste'; iste[q] = (iste[q] || 0) + Math.max(1, Math.round(pay / ESYA[q].d)); } L.push({ ver: { [k]: n }, iste }); }
    g = { no, ad: GEMI[no % 8], kaptan: KAPTAN[no % 5], soz: SOZ[Math.floor(r() * SOZ.length)], L, c: no % 5 }; gemiB.clear(); gemiB.set(no, g);
  }
  return Object.assign(g, { var: t - b < GEMI_KAL, gec: t - b, kal: b + GEMI_KAL - t, gelecek: b + GEMI_ARA - t, saat: b + GEMI_ARA });
}

// ---- Nene'nin masalları: her biri bir eski izin yerini de söyler
export const MASAL_ARA = 288e5;
export const MASAL = [
  { ad: 'Yedi taş', y: 'Eskiden bu adada yedi kişi varmış. Yedisi de bir taş dikmiş, boyu kendi boyuna denk. Sen onların ortasında uyandın.', iz: 'el' },
  { ad: 'Sandalcı', y: 'İlk gelen denizden gelmiş. Sandalını kuma çekmiş, bir daha da binmemiş. Dönecek yerim yok, demiş, geldiğim yer burası olsun.', iz: 'sandal' },
  { ad: 'Kuyucu', y: 'Suyu bulduğu gün susmuş. Arkadaşlarının adını bileziğe birer çentik diye kazımış. Sonuncuyu bitirememiş, kendi adı aklına gelmemiş.', iz: 'kor' },
  { ad: 'Arıların kapısı', y: 'Kışın arılar üşümesin diye kovuğun ağzını balçıkla daraltan bir kadın varmış. Bal için değil, ses için. Orman susunca korkarım, dermiş.', iz: 'kovuk' },
  { ad: 'Fırıncının kızı', y: 'Kız hamura parmağını basarmış, babası da kızmış gibi yaparmış. O son ekmeği kimse yiyememiş. Fırının ağzını örüp içinde bırakmışlar.', iz: 'ocak' },
  { ad: 'Yarım yol', y: 'Biri gölün ortasına yol yapmış. Karşıya mı gidiyorsun, diye sormuşlar. Ortasına, demiş. Orada ses kesiliyor.', iz: 'kazik' },
  { ad: 'Altı ateş', y: 'Altı adanın tepesine altı ateş yeri kurmuşlar. Biri yanınca öbürü de yakar, herkes yalnız olmadığını bilirmiş. Sönmeyen bir bu kaldı.', iz: 'gozcu' },
  { ad: 'Ay kazıyan', y: 'Madendeki adam altını görmüş, kazmayı bırakmış. Duvara bir ay çizmiş. Altın bekler, demiş, dolunay beklemez.', iz: 'galeri' },
  { ad: 'Kağnının yükü', y: 'Kağnı yolda kırılınca yükün üstünü örtmüşler. Dönüp alacağız, demişler. Örtüyü kaldıran olursa bilsin, hâlâ dönecekler.', iz: 'kagni' },
  { ad: 'Kendi çalan çan', y: 'Sis basınca çanı çalarlarmış, denizdeki yolunu bulsun diye. Bir gece çan kendi kendine çalmış. O gece herkes evdeymiş.', iz: 'can' },
  { ad: 'Bir çift çarık', y: 'Tohumluk küplerin yanına bir küp daha gömmüşler. İçinde küçük bir çift çarık. Büyüyünce giyer, demişler ama kime, onu söylememişler.', iz: 'kup' },
  { ad: 'Bez bağlayanlar', y: 'Adadan giden herkes ağaca bir bez bağlarmış, dönen çözermiş. Git say. Ben saydım, kimseye söylemedim.', iz: 'dilek' },
  { ad: 'Küçük halka', y: 'Yanık adada çocuklar büyüklerin taşlarını oyuna çevirmiş. Yedi küçük taş dizer, ortasına biri yatarmış. Öbürleri onu uyandırırmış.', iz: 'kul' },
  { ad: 'Son giden', y: 'En son giden kendi taşını yatırmış, dinlensin diye. Gelenler diker, demiş. Geldiniz işte. Benim masalım burada biter, sizinki başlar.', iz: 'son' },
];

// ---- günün istekleri ve sakinlerin ilanları: aynı gün herkes aynısını görür, sunucu da aynısını hesaplar
export const gunNo = (t = Date.now()) => Math.floor((t + 108e5) / 864e5);
const arasi = (x, a, b) => x < a ? a : x > b ? b : x;
/** Her gün birkaç sakinin bir isteği olur; konak kurulunca iki kişi daha ister */
export function istekL(g, konak) {
  const L = [], n = 4 + (konak ? 2 : 0), kul = new Set(); for (let j = 0; L.length < n && j < 40; j++) { const i = Math.floor(hash(g, j, 11) * SAKIN.length); if (kul.has(i)) continue; kul.add(i); const [id, ad, soz] = ISTEK[i][Math.floor(hash(g, i, 12) * ISTEK[i].length)], M0 = Object.keys(SAKIN[i].mal).filter(k => k !== id && !['sandal', 'kemence', 'altin', 'su'].includes(k)), or = k => ad * ESYA[id].d * 1.7 / ESYA[k].d, M1 = M0.filter(k => or(k) <= 24 && or(k) > .7), M = M1.length ? M1 : M0.sort((a, b) => Math.abs(Math.log(or(a))) - Math.abs(Math.log(or(b)))).slice(0, 1), w = M[Math.floor(hash(g, i, 13) * M.length)] || 'kabuk', m = arasi(Math.round(ad * ESYA[id].d * 1.7 / ESYA[w].d), 1, 24); L.push({ i, id, n: ad, soz, odul: { [w]: m } }); } return L;
}
/** Sakinler her gün altı ilan asar, kuzey evleri bitince dokuz: pazar kimse yokken bile boş kalmaz, terazidekinden biraz kârlıdır */
const ISTENEN = ['odun', 'tas', 'kil', 'dal', 'lif', 'saz', 'balik', 'mantar', 'bogurtlen', 'yun', 'yumurta', 'bugday', 'ip', 'kabuk', 'sut', 'kozbalik', 'kereste', 'tugla', 'sepet'];
export function sakinIlanL(g, kuzey) {
  const L = [], en = kuzey ? 9 : 6; for (let i = 0; i < en; i++) { const r = Math.floor(hash(g, i, 1) * SAKIN.length), M = Object.keys(SAKIN[r].mal).filter(k => !['sandal', 'kemence', 'harita', 'altin', 'su'].includes(k)), v = M[Math.floor(hash(g, i, 2) * M.length)]; if (!v) continue; const top = 14 + 34 * hash(g, i, 3), n = arasi(Math.round(top / ESYA[v].d), 1, 20), dg = n * ESYA[v].d * .82, I0 = ISTENEN.filter(k => k !== v && !SAKIN[r].mal[k]), I1 = I0.filter(k => dg / ESYA[k].d <= 24 && dg / ESYA[k].d > .7), I = I1.length ? I1 : ['kereste'], w = I[Math.floor(hash(g, i, 4) * I.length)], m = Math.max(1, Math.ceil(dg / ESYA[w].d - .3)); L.push({ id: `s${g}-${i}`, no: i, sk: r, kim: 'sakin', ad: SAKIN[r].ad, ver: { [v]: n }, iste: { [w]: m }, kime: null, dur: 'acik', t: g * 864e5 - 108e5 + 25e5 * i }); } return L;
}
