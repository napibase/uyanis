// Oyunun bilgisi: eşyalar, zanaatlar, tarifler, yapılar, görevler, çağlar, sakinler. Sayılar öneridir, denedikçe değişir.
export const TUR = { malzeme: 'Malzeme', yiyecek: 'Yiyecek', alet: 'Alet', giysi: 'Giysi', deger: 'Değerli' };
// kg: ağırlık, d: takas değeri, kul: kullanınca (tok, su, din), day: alet ömrü (iş saati), yer: kuşanma yeri
export const ESYA = {
  odun: { ad: 'Odun', t: 'malzeme', kg: 1.5, d: 2, ac: 'Meşe ve çamdan kesilir. Ateşin, evin, teknenin başı.' },
  dal: { ad: 'Dal', t: 'malzeme', kg: .3, d: 1, ac: 'Yerden toplanır. Alet sapı ve çit olur.' },
  tas: { ad: 'Taş', t: 'malzeme', kg: 2, d: 2, ac: 'Temel, duvar ve ilk aletler için.' },
  kil: { ad: 'Kil', t: 'malzeme', kg: 1.6, d: 3, ac: 'Çömlek, tuğla ve kiremit çamuru.' },
  saz: { ad: 'Saz', t: 'malzeme', kg: .2, d: 1, ac: 'Kıyıda ve ırmak boyunda biter. Dam ve hasır olur.' },
  lif: { ad: 'Lif', t: 'malzeme', kg: .1, d: 1, ac: 'Çalı ve ısırgandan çıkar, bükülünce ip olur.' },
  ip: { ad: 'İp', ya: 'Alet, olta ve yapı bağlar', t: 'malzeme', kg: .2, d: 4, ac: 'Üç lifin bükümü. Olta, sepet ve direk bağı.' },
  bugday: { ad: 'Buğday', t: 'malzeme', kg: .4, d: 3, ac: 'Yabani başak. Öğütülünce un olur.' },
  un: { ad: 'Un', ya: 'Ekmeğin hamuru', t: 'malzeme', kg: .4, d: 6, ac: 'El değirmeninden geçmiş buğday.' },
  yun: { ad: 'Yün', t: 'malzeme', kg: .3, d: 5, ac: 'Kırkımdan kalan yumuşak tutam.' },
  bez: { ad: 'Bez', ya: 'Yelken, giysi ve değirmen kanadı olur', t: 'malzeme', kg: .3, d: 11, ac: 'Tezgâhta dokunmuş kaba kumaş.' },
  kereste: { ad: 'Kereste', ya: 'Ev, değirmen ve sandal ister', t: 'malzeme', kg: 2.2, d: 7, ac: 'Biçilmiş, düzeltilmiş tahta.' },
  tugla: { ad: 'Tuğla', ya: 'Taş ev ve ocak ister', t: 'malzeme', kg: 1.8, d: 7, ac: 'Fırında pişmiş kil.' },
  komur: { ad: 'Kömür', t: 'malzeme', kg: 1.2, d: 6, ac: 'Odundan daha uzun ve sıcak yanar.' },
  bakir: { ad: 'Bakır cevheri', t: 'malzeme', kg: 2.4, d: 12, ac: 'Yeşil damarlı taş. Eritilirse kızıl metal verir.' },
  demir: { ad: 'Demir cevheri', t: 'malzeme', kg: 2.8, d: 15, ac: 'Pas rengi ağır taş.' },
  kulce: { ad: 'Demir külçe', ya: 'Bütün demir aletlerin başı', t: 'malzeme', kg: 3, d: 42, ac: 'Ocakta eritilip dökülmüş demir.' },
  altin: { ad: 'Altın tozu', t: 'deger', kg: .1, d: 60, ac: 'Avuçta birkaç tane. Herkesin gözü parlar.' },
  kabuk: { ad: 'Deniz kabuğu', t: 'deger', kg: .1, d: 5, ac: 'Kulağa tutunca deniz konuşur.' },
  harita: { ad: 'Harita parçası', t: 'deger', kg: .1, d: 24, ac: 'Haritacının elinden çıkma. Açınca sis kalkar.', kul: { harita: 1 } },
  balik: { ad: 'Balık', t: 'yiyecek', kg: .6, d: 4, kul: { tok: 6 }, ac: 'Taze. Bir günde bozulur, közde daha doyurucu.' },
  kozbalik: { ad: 'Közde balık', ya: 'En kolay azık', t: 'yiyecek', kg: .5, d: 8, kul: { tok: 26, din: 6 }, ac: 'Derisi çıtır, içi yumuşak.' },
  bogurtlen: { ad: 'Böğürtlen', t: 'yiyecek', kg: .1, d: 1, kul: { tok: 4, su: 5 }, ac: 'Çalı dibinden. Elleri boyar.' },
  mantar: { ad: 'Mantar', t: 'yiyecek', kg: .1, d: 2, kul: { tok: 5 }, ac: 'Orman altından. Kırmızısını elleme.' },
  zeytin: { ad: 'Zeytin', t: 'yiyecek', kg: .2, d: 3, kul: { tok: 7 }, ac: 'Kurak yamacın sabırlı ağacından.' },
  bal: { ad: 'Bal', t: 'yiyecek', kg: .4, d: 13, kul: { tok: 14, din: 22 }, ac: 'Kaya kovuğundan. Arılar pek memnun değildi.' },
  ekmek: { ad: 'Ekmek', ya: 'Uzun işe azık', t: 'yiyecek', kg: .5, d: 10, kul: { tok: 34, din: 4 }, ac: 'Taş fırından, dumanı üstünde.' },
  corba: { ad: 'Çorba', ya: 'Hem doyurur hem su verir', t: 'yiyecek', kg: .7, d: 14, kul: { tok: 38, su: 22, din: 12 }, ac: 'Kazanda ne varsa. En iyisi kalabalıkla içilir.' },
  su: { ad: 'Su testisi', t: 'yiyecek', kg: 1, d: 3, kul: { su: 45 }, ac: 'Kuyudan ya da ırmaktan doldurulur.' },
  tasbalta: { ad: 'Taş balta', t: 'alet', kg: 1.4, d: 9, yer: 'el', el: 'tbalta', day: 12, g: 1, is: ['odun'], ya: 'Ağaç kesmek için şart', ac: 'Taş, dal ve lifle bağlanır. Baltasız ağaç kesilmez. Üç yüz altmış odun keser, sonra kırılır.' },
  balta: { ad: 'Demir balta', t: 'alet', kg: 1.6, d: 60, yer: 'el', el: 'balta', day: 90, g: 1.6, is: ['odun'], ya: 'Taş baltadan hızlı, on iki kat uzun ömürlü', ac: 'Örste dövülür. Taş baltadan %60 hızlı keser, dört bin odunu geçer.' },
  taskazma: { ad: 'Taş kazma', t: 'alet', kg: 1.8, d: 11, yer: 'el', el: 'tkazma', day: 12, g: 1, is: ['tas', 'komur', 'bakir', 'demir'], ya: 'Taş, kömür ve cevher için şart', ac: 'Kayayı ve damarı bununla kırarsın. Üç yüz taşa yakın dayanır, sonra kırılır.' },
  kazma: { ad: 'Demir kazma', t: 'alet', kg: 2, d: 66, yer: 'el', el: 'kazma', day: 90, g: 1.6, is: ['tas', 'komur', 'bakir', 'demir', 'altin'], ya: 'Altın damarına yalnız bu işler', ac: 'Taş kazmadan %60 hızlı. Altın damarını yalnız demir kazma açar.' },
  orak: { ad: 'Orak', t: 'alet', kg: .7, d: 16, yer: 'el', el: 'orak', day: 30, g: 1.3, is: ['bugday'], ya: 'Ekini elden iki kat hızlı biçer', ac: 'Elle yolmaktan iki kat hızlıdır. Kendi tarlanda da fazladan buğday verir.' },
  olta: { ad: 'Olta', t: 'alet', kg: .5, d: 12, yer: 'el', el: 'oltat', day: 24, g: 1, is: ['balik'], ya: 'Balık tutmak için şart', ac: 'Oltasız balık tutulmaz. Beş yüz balığa yakın dayanır.' },
  cekic: { ad: 'Çekiç', t: 'alet', kg: 1, d: 14, yer: 'el', el: 'cekic', day: 40, g: 1.25, is: ['kur', 'imece'], ya: 'Yapıyı ve ortak işi hızlandırır', ac: 'Elindeyken yapıların %25 hızlı kurulur, köyün ortak işinde emeğin %25 fazla sayılır.' },
  kurek: { ad: 'Kürek', t: 'alet', kg: 1.3, d: 14, yer: 'el', el: 'kurek', day: 40, g: 1.3, is: ['kil'], ya: 'Kili elden iki kat hızlı kazar', ac: 'Elle eşelemekten iki kat hızlıdır.' },
  mesale: { ad: 'Meşale', ya: 'Geceyi aydınlatır', t: 'alet', kg: .5, d: 5, yer: 'el', el: 'mesale', day: .75, bit: 'yandı bitti', ac: 'Elindeyken yanar, 45 dakika dayanır. Yağmurda söner, yağmur dinince yeniden yanar.' },
  asa: { ad: 'Yol asası', ya: 'Yürürken seni hızlandırır', t: 'alet', kg: .8, d: 10, yer: 'el', el: 'asa', day: 99, hiz: 1.06, ac: 'Yürürken seni az daha hızlı kılar.' },
  kemence: { ad: 'Kemençe', ya: 'Çalınca etrafına toplanırlar', t: 'alet', kg: .6, d: 38, yer: 'el', el: 'kemence', day: 200, ac: 'Üç telli. Çınarın altında çalınınca etrafına toplanırlar.' },
  hasir: { ad: 'Hasır şapka', ya: 'Başına takarsın', t: 'giysi', kg: .3, d: 10, yer: 'bas', ac: 'Güneşte daha az yorulursun.' },
  bere: { ad: 'Takke', ya: 'Başına takarsın', t: 'giysi', kg: .1, d: 9, yer: 'bas', ac: 'Örme, serin sabahlara.' },
  yazma: { ad: 'Yazma', ya: 'Başına takarsın', t: 'giysi', kg: .1, d: 11, yer: 'bas', ac: 'Kenarı oyalı.' },
  sarik: { ad: 'Sarık', ya: 'Başına takarsın', t: 'giysi', kg: .3, d: 14, yer: 'bas', ac: 'Beş arşın bez, dört dolam.' },
  kalpak: { ad: 'Kalpak', ya: 'Başına takarsın', t: 'giysi', kg: .5, d: 24, yer: 'bas', ac: 'Karlı adanın soğuğuna.' },
  kufe: { ad: 'Sırt küfesi', ya: 'Heyben 25 kg daha alır', t: 'giysi', kg: 1.2, d: 20, yer: 'sirt', tasi: 25, ac: 'Heyben 25 kg daha alır.' },
  tas_testi: { ad: 'Çömlek', ya: 'Takasta iyi para eder', t: 'malzeme', kg: 1, d: 12, ac: 'Kaynatmaya, saklamaya, takasa.' },
  sepet: { ad: 'Sepet', ya: 'Sakinler çok ister', t: 'malzeme', kg: .6, d: 9, ac: 'Sazdan örülmüş. İçine her şey sığar.' },
  sandal: { ad: 'Sandal', ya: 'Öteki adalara geçirir', t: 'alet', kg: 0, d: 120, yer: 'binek', ac: 'Kıyıda suya dokun, bin. Öteki adalara böyle geçilir.' },
  yumurta: { ad: 'Yumurta', t: 'yiyecek', kg: .1, d: 3, kul: { tok: 6 }, ac: 'Folluktan, daha sıcak. Çiği de içilir, omleti başkadır.' },
  sut: { ad: 'Süt', t: 'yiyecek', kg: .8, d: 6, kul: { tok: 12, su: 14 }, ac: 'Keçi sütü. Üstü köpük köpük.' },
  omlet: { ad: 'Omlet', ya: 'Çabuk azık', t: 'yiyecek', kg: .3, d: 14, kul: { tok: 36, din: 8 }, ac: 'Sacın üstünde kabarır, sıcak yenir.' },
  peynir: { ad: 'Peynir', ya: 'Bozulmayan azık', t: 'yiyecek', kg: .4, d: 17, kul: { tok: 30, din: 6 }, ac: 'Sütün sabırla durmuş hali.' },
  kokboya: { ad: 'Kökboya', ya: 'Terzi bununla boyar', t: 'malzeme', kg: .2, d: 10, ac: 'Kökten, yemişten kaynatılır. Kumaşa renk verir.' },
};
export const IKON = Object.keys(ESYA);
/** Hangi işi hangi alet görür (kolay yapılandan zora). SART olanlarda alet yoksa iş hiç olmaz, ötekiler elle yavaş gider. */
/** İş başında elinle yapmanın adı: düğmede ve vuruş ekranında yazar */
export const EL_IS = { odun: ['Elinle kes', 'Vur'], tas: ['Elinle kır', 'Vur'], balik: ['Oltayı çek', 'Çek'], bugday: ['Elinle biç', 'Biç'], kil: ['Elinle kaz', 'Kaz'], imece: ['Elinle çalış', 'Vur'] };
export const ALET = { odun: ['tasbalta', 'balta'], tas: ['taskazma', 'kazma'], komur: ['taskazma', 'kazma'], bakir: ['taskazma', 'kazma'], demir: ['taskazma', 'kazma'], altin: ['kazma'], balik: ['olta'], kil: ['kurek'], bugday: ['orak'], imece: ['cekic'] };
export const SART = { odun: 'Baltasız ağaç kesilmez.', tas: 'Kazmasız kaya kırılmaz.', komur: 'Kazmasız damar açılmaz.', bakir: 'Kazmasız damar açılmaz.', demir: 'Kazmasız damar açılmaz.', altin: 'Altın damarını yalnız demir kazma açar.', balik: 'Oltasız balık tutulmaz.' }, EL_HIZ = .6;
/** Yerden toplananlar nerede durur */
export const YERDE_NE = { dal: 'Ağaç diplerinde, yerde durur.', tas: 'Çayırda ve kıyıda, yerde durur.', lif: 'Çayırda, çalı ve ısırgan dibinde biter.', saz: 'Kıyıda ve su kenarında biter.', mantar: 'Orman içinde, gölgede biter.', bogurtlen: 'Orman kıyısındaki çalılardadır.', kabuk: 'Kumsalda, dalganın bıraktığı yerdedir.' };
/** Uzun işin azığı: süre (dakika) -> gereken tokluk ve su. Azıksız gidilir ama %40'a kadar az toplanır. */
export const AZIK = { 240: { tok: 30, su: 30 }, 480: { tok: 60, su: 60 } };

// Zanaatlar: çalıştıkça ilerler. 3. basamağa kadar herkes öğrenir, ötesi için en fazla iki zanaat seçilir.
export const ZANAAT = {
  oduncu: { ad: 'Oduncu', is: ['odun'], ac: 'Her basamak odunu %4 artırır.' }, tasci: { ad: 'Taşçı', is: ['tas', 'kil'], ac: 'Her basamak taşı ve kili %4 artırır.' }, madenci: { ad: 'Madenci', is: ['komur', 'bakir', 'demir', 'altin'], ac: 'Her basamak madeni %4 artırır.' },
  balikci: { ad: 'Balıkçı', is: ['balik'], ac: 'Her basamak balığı %4 artırır.' }, ciftci: { ad: 'Çiftçi', is: ['bugday'], ac: 'Her basamak ekini %4 artırır.' }, marangoz: { ad: 'Marangoz', is: ['kur'], ac: 'Ahşap işleri ve yapılar hızlanır.' },
  comlekci: { ad: 'Çömlekçi', is: [], ac: 'Kil işleri hızlanır.' }, demirci: { ad: 'Demirci', is: [], ac: 'Ocak işleri hızlanır, aletler uzun yaşar.' }, asci: { ad: 'Aşçı', is: [], ac: 'Yemekler daha çok doyurur.' }, kasif: { ad: 'Kâşif', is: [], ac: 'Sis daha uzaktan kalkar.' }, tuccar: { ad: 'Tüccar', is: [], ac: 'Terazide payın artar.' },
};
export const basamak = xp => { let n = 1, g = 60; while (xp >= g && n < 20) { xp -= g; n++; g = Math.round(g * 1.45); } return { n, xp: Math.floor(xp), g }; };

// kim: [öğreten sakin, istediği dostluk, ders dakikası]; yoksa herkes bilir.
// Tarifler: ver -> al, sn: süre, yer: gereken ocak/tezgâh, z: zanaat
export const TARIF = [
  { al: 'ip', n: 1, ver: { lif: 3 }, sn: 20, z: 'comlekci', g: 'temel' }, { al: 'mesale', n: 1, ver: { dal: 2, lif: 1 }, sn: 20, g: 'temel' }, { al: 'tasbalta', n: 1, ver: { tas: 3, dal: 2, lif: 2 }, sn: 60, g: 'alet' }, { al: 'taskazma', kim: [7, 1, 5], n: 1, ver: { tas: 4, dal: 2, lif: 2 }, sn: 60, g: 'alet' },
  { al: 'olta', kim: [0, 1, 5], n: 1, ver: { dal: 3, ip: 2 }, sn: 90, g: 'alet' }, { al: 'asa', kim: [8, 1, 5], n: 1, ver: { dal: 4, ip: 1 }, sn: 60, g: 'alet' }, { al: 'cekic', kim: [1, 1, 5], n: 1, ver: { tas: 3, dal: 2, ip: 1 }, sn: 90, g: 'alet' }, { al: 'kurek', kim: [5, 1, 5], n: 1, ver: { odun: 3, tas: 2, ip: 1 }, sn: 120, g: 'alet' },
  { al: 'orak', kim: [7, 3, 20], n: 1, ver: { kulce: 1, dal: 1 }, sn: 300, yer: 'demirci', z: 'demirci', g: 'alet' }, { al: 'balta', kim: [1, 3, 30], n: 1, ver: { kulce: 2, odun: 2, ip: 1 }, sn: 600, yer: 'demirci', z: 'demirci', g: 'alet' }, { al: 'kazma', kim: [7, 3, 30], n: 1, ver: { kulce: 2, odun: 2, ip: 1 }, sn: 600, yer: 'demirci', z: 'demirci', g: 'alet' },
  { al: 'kozbalik', n: 1, ver: { balik: 1 }, sn: 30, yer: 'ates', z: 'asci', g: 'yemek' }, { al: 'ekmek', kim: [4, 2, 10], n: 2, ver: { un: 3, su: 1 }, sn: 180, yer: 'firin', z: 'asci', g: 'yemek' }, { al: 'corba', kim: [10, 2, 10], n: 2, ver: { balik: 1, mantar: 3, su: 1 }, sn: 240, yer: 'ates', z: 'asci', g: 'yemek' }, { al: 'un', n: 1, ver: { bugday: 3 }, sn: 60, z: 'ciftci', g: 'yemek' },
  { al: 'kereste', kim: [1, 2, 10], n: 1, ver: { odun: 3 }, sn: 90, yer: 'tezgah', z: 'marangoz', g: 'malzeme' }, { al: 'tugla', kim: [5, 2, 10], n: 2, ver: { kil: 3, odun: 1 }, sn: 180, yer: 'firin', z: 'comlekci', g: 'malzeme' }, { al: 'tas_testi', kim: [5, 3, 20], n: 1, ver: { kil: 4, odun: 1 }, sn: 180, yer: 'firin', z: 'comlekci', g: 'malzeme' }, { al: 'sepet', kim: [3, 1, 5], n: 1, ver: { saz: 8 }, sn: 120, g: 'malzeme' }, { al: 'bez', kim: [12, 1, 10], n: 1, ver: { yun: 4 }, sn: 240, yer: 'tezgah', g: 'malzeme' }, { al: 'kulce', kim: [7, 4, 40], n: 1, ver: { demir: 4, komur: 3 }, sn: 600, yer: 'demirci', z: 'demirci', g: 'malzeme' },
  { al: 'hasir', kim: [3, 1, 5], n: 1, ver: { saz: 10 }, sn: 120, g: 'giysi' }, { al: 'bere', kim: [10, 1, 5], n: 1, ver: { yun: 3 }, sn: 180, g: 'giysi' }, { al: 'yazma', kim: [12, 1, 5], n: 1, ver: { bez: 1 }, sn: 180, g: 'giysi' }, { al: 'sarik', kim: [12, 2, 10], n: 1, ver: { bez: 2 }, sn: 120, g: 'giysi' }, { al: 'kalpak', kim: [13, 3, 15], n: 1, ver: { yun: 6, ip: 1 }, sn: 300, g: 'giysi' }, { al: 'kufe', kim: [3, 2, 10], n: 1, ver: { saz: 12, dal: 6, ip: 2 }, sn: 300, g: 'giysi' },
  { al: 'omlet', kim: [9, 1, 5], n: 1, ver: { yumurta: 3, mantar: 2 }, sn: 60, yer: 'ates', z: 'asci', g: 'yemek' }, { al: 'peynir', kim: [13, 2, 15], n: 1, ver: { sut: 3 }, sn: 600, yer: 'ates', z: 'asci', g: 'yemek' }, { al: 'kokboya', kim: [12, 2, 10], n: 2, ver: { bogurtlen: 5, lif: 3, su: 1 }, sn: 240, yer: 'ates', z: 'comlekci', g: 'malzeme' },
  { al: 'kemence', kim: [2, 4, 40], n: 1, ver: { kereste: 2, ip: 3 }, sn: 900, yer: 'tezgah', z: 'marangoz', g: 'giysi' }, { al: 'sandal', kim: [0, 4, 60], n: 1, ver: { kereste: 12, ip: 6, bez: 1 }, sn: 3600, yer: 'tezgah', z: 'marangoz', g: 'yapi' },
];
export const TARIF_GRUP = { temel: 'Temel', alet: 'Alet', yemek: 'Yemek', malzeme: 'Malzeme', giysi: 'Giysi ve eşya', yapi: 'Tekne' };
export const YER_AD = { ates: 'Ateş başı', firin: 'Fırın', tezgah: 'Tezgâh', demirci: 'Demirci ocağı', degirmen: 'Değirmen' };

// Kurulabilenler: m: yapi.js modeli, r: yarıçap, dk: kurma süresi (dakika), ist: sağladığı istasyon
export const KURULUM = [
  { id: 'ocak', ad: 'Ocak', m: 'ates', ver: { tas: 5, odun: 6 }, dk: 2, r: 1.4, ist: 'ates', ac: 'Yerini belli eder, yemek pişirir.' }, { id: 'cadir', ad: 'Kara çadır', m: 'cadir', ver: { dal: 12, ip: 4, odun: 8 }, dk: 10, r: 3.4, ac: 'İlk gece için. Dinçlik burada iki kat hızlı dolar.' }, { id: 'kulube', ad: 'Kulübe', m: 'ev2', ver: { odun: 40, saz: 30, dal: 20 }, dk: 60, r: 3.8, ac: 'Örme duvar, saz dam. Eşyan 60 kg daha sığar.' }, { id: 'ev', ad: 'Sundurmalı ev', m: 'ev1', ver: { tas: 80, kereste: 30, tugla: 40 }, dk: 480, r: 5, ac: 'Duvarında hünerlerin sergilenir.' }, { id: 'konak', ad: 'Cumbalı ev', m: 'ev0', ver: { tas: 160, kereste: 90, tugla: 120 }, dk: 1440, r: 5.6, ac: 'İki kat, dört pencere cumba.' },
  { id: 'cit', ad: 'Çit', m: 'cit', ver: { dal: 6 }, dk: 1, r: 1, ac: 'Yerini çevir.' }, { id: 'fener', ad: 'Fener direği', m: 'fener', ver: { odun: 4, ip: 1 }, dk: 5, r: .5, isik: 1, ac: 'Gece yolunu gösterir.' }, { id: 'tezgah', ad: 'Tezgâh', m: 'tezgah', ver: { odun: 18, dal: 8, ip: 2 }, dk: 20, r: 2, ist: 'tezgah', ac: 'Kereste biçer, bez dokur, mal sergilersin.' }, { id: 'firin', ad: 'Taş fırın', m: 'firin', ver: { tas: 24, kil: 20 }, dk: 45, r: 1.7, ist: 'firin', ac: 'Ekmek ve çömlek pişirir.' }, { id: 'demirci', ad: 'Demirci ocağı', m: 'demirci', ver: { tas: 50, kereste: 12, tugla: 20 }, dk: 180, r: 2.8, ist: 'demirci', ac: 'Cevher erir, alet dövülür.' },
  { id: 'tarla', ad: 'Tarla', m: 'tarla', ver: { dal: 10, odun: 6 }, dk: 20, r: 3.7, yurunur: 1, egim: 1.3, ist: 'tarla', ac: 'Kendi toprağın. Tohum ekersin, sekiz saatte olgunlaşır.' }, { id: 'kumes', ad: 'Kümes', m: 'kumes', ver: { odun: 20, saz: 14, dal: 12 }, dk: 30, r: 1.6, ist: 'kumes', ac: 'Üç tavuk gelir yerleşir, yarım saatte bir yumurtlar.' },
  { id: 'kuyu', ad: 'Kuyu', m: 'kuyu', ver: { tas: 40, odun: 12, ip: 4 }, dk: 90, r: 1.7, ac: 'Testini burada doldur.' }, { id: 'odunluk', ad: 'Odunluk', m: 'odunluk', ver: { odun: 20 }, dk: 5, r: 1.5, ac: 'Kışa hazır.' }, { id: 'ambar', ad: 'Serender', m: 'ambar', ver: { kereste: 50, tas: 20, tugla: 20 }, dk: 360, r: 4, ac: 'Ayaklı ambar. Eşyan 200 kg daha sığar.' }, { id: 'saman', ad: 'Saman yığını', m: 'saman', ver: { bugday: 20 }, dk: 5, r: 1.5, ac: 'Kokusu yeter.' }, { id: 'taslar', ad: 'Dikilitaş', m: 'dikilitas', ver: { tas: 60 }, dk: 240, r: 1, ac: 'Üstüne ne kazıyacağını sen bilirsin.' },
];

export const CAG = [
  { ad: 'Kıyı', ac: 'Bir çınar, birkaç dam, gerisi çadır. Herkes elindekini getiriyor.', soru: 'Fazla balık kimin olsun?', sec: ['Tutanın', 'Herkesin', 'Yarı yarıya'] }, { ad: 'Köy', ac: 'Çadırdan eve geçilir, değirmen döner, çocuklar okur.', soru: 'Buranın adı ne olsun?', sec: ['Uyanış', 'Taşlık', 'Koyağzı'] }, { ad: 'Ocak', ac: 'Demir, derin maden, ilk para.', soru: 'Paramız ne olsun?', sec: ['Bakır sikke', 'Deniz kabuğu', 'Söz senedi'] },
  { ad: 'Liman', ac: 'Büyük gemi, ikinci ada, adalar arası ticaret.', soru: 'Kararları kim versin?', sec: ['Herkes', 'Seçilenler', 'Ustalar'] }, { ad: 'Işık', ac: 'Elektrik ve su her eve gider.', soru: 'Işık önce kime gitsin?', sec: ['Hekime', 'Limana', 'Kurayla'] }, { ad: 'Gözlemevi', ac: 'Oyuncular kendi adalarını tasarlar.', soru: 'Bu dünyanın adı ne?', sec: ['Adsız', 'Ülker', 'Zühre'] },
];

// Görevler sırayla açılır. bak(S, o): ilerleme / hedef. yol: rehberin adım adım izleteceği işler (rehber.js)
export const GOREV = [
  { id: 'koy', ad: 'Dumanı izle', ac: 'Sisin ardında biri ateş yakmış. Orada bir köy var.', hedef: 1, bak: S => S.koy ? 1 : 0, yol: [['koy']], odul: { ekmek: 2, su: 1 } },
  { id: 'selam', ad: 'Selam ver', ac: 'Cem yeni uyananları karşılar, ne yapacağını o söyler.', hedef: 1, bak: S => S.ist.selam, yol: [['selam', 9]], odul: { bogurtlen: 6 } },
  { id: 'topla', ad: 'Eğil, topla', ac: 'Baltasız ağaç kesilmez. Balta için taş, dal ve lif gerek, üçü de yerde durur.', hedef: 7, bak: S => S.env.tasbalta || S.env.balta || S.ist.y_tasbalta ? 7 : Math.min(3, S.env.tas || 0) + Math.min(2, S.env.dal || 0) + Math.min(2, S.env.lif || 0), yol: [['topla', { tas: 3, dal: 2, lif: 2 }]], odul: { dal: 2, lif: 3 } },
  { id: 'balta', ad: 'İlk aletin', ac: 'Topladıklarını Yap ekranında taş baltaya çevir.', hedef: 1, bak: S => S.ist.y_tasbalta || S.env.tasbalta || S.env.balta || 0, yol: [['yap', 'tasbalta']], odul: { ekmek: 1, su: 1 } },
  { id: 'odun', ad: 'Baltanın hakkı', ac: 'Bir ağaca dokun, baltanla kesersin. Balta değerken bir daha dokunursan iki kat çıkar.', hedef: 15, bak: S => S.ist.k_odun || 0, yol: [['is', 'odun']], odul: { ip: 2 } },
  { id: 'katki', ad: 'Köyün ortak işi', ac: 'Köyde kuyu bile yok. Ortak işe malzeme ver: iş dolunca yapı kurulur, herkes kullanır.', hedef: 10, bak: S => S.ist.katki, yol: [['imece']], odul: { bal: 1 } },
  { id: 'calis', ad: 'İmeceye katıl', ac: 'Malzeme yetmez, el de gerek. Ortak işin başında çekiç salla.', hedef: 10, bak: S => Math.floor(S.ist.imece || 0), yaz: v => `${v}/10`, yol: [['calis']], odul: { corba: 1 } },
  { id: 'yardim', ad: 'Ekmek kapısı', ac: 'Köyde geçim derdinde olanlar var, söylemeye çekinirler. Köylülere sor, hâllerini dinle, birine iş ver: sen yokken de çalışır.', hedef: 1, bak: S => S.ist.yar || 0, yol: [['yar']], odul: { ekmek: 2, ip: 2 } },
  { id: 'ders', ad: 'Bilene sor', ac: 'Her işi bilen biri var. Musa ile dost ol, taş kazma yapmayı öğren.', hedef: 1, bak: S => S.ist.ogren || (S.ders ? .5 : 0), yol: [['ogren', 'taskazma']], odul: { dal: 4, lif: 3 } },
  { id: 'kazma', ad: 'Taşın dili', ac: 'Kazmasız kaya kırılmaz. Kazmanı yap, taş ocağına git.', hedef: 10, bak: S => S.ist.k_tas || 0, yol: [['yap', 'taskazma'], ['is', 'tas']], odul: { ip: 2, mantar: 4 } },
  { id: 'ocak', ad: 'Kendi ateşin', ac: 'Yap ekranının Yapı bölümünden bir ocak kur. Yemek onun başında pişer.', hedef: 1, bak: S => S.yapi.filter(y => y.t === 'ocak').length, yol: [['kur', 'ocak']], odul: { lif: 6, dal: 4 } },
  { id: 'olta', ad: 'Denizin payı', ac: "Oltasız balık tutulmaz. Elif'ten öğren, yap, beş balık tut.", hedef: 5, bak: S => S.ist.k_balik || 0, yol: [['yap', 'olta'], ['is', 'balik']], odul: { yun: 4 } },
  { id: 'ye', ad: 'İlk azığın', ac: 'Ateş başında balık közle. Aç karnına iş yavaş gider, yanında çalışana da götürürsün.', hedef: 1, bak: S => S.ist.y_kozbalik || 0, yol: [['yap', 'kozbalik']], odul: { su: 2 } },
  { id: 'istek', ad: 'Komşuluk', ac: 'Köylülerin her gün bir derdi olur. Birinin istediğini getir.', hedef: 1, bak: S => S.ist.istek || 0, yol: [['istek']], odul: { hasir: 1 } },
  { id: 'takas', ad: 'Terazi', ac: 'Kendin yapamadığını takasla alırsın. Bir sakinle takas et.', hedef: 1, bak: S => S.ist.takas, yol: [['takas', 6]], odul: { harita: 1 } },
  { id: 'oy', ad: 'Çınaraltı', ac: 'Köyün kararları ortak verilir. Sorusuna cevap ver.', hedef: 1, bak: S => S.oy != null ? 1 : 0, yol: [['oy']], odul: { kabuk: 2, ip: 1 } },
  { id: 'kirkim', ad: 'Kırkım günü', ac: 'Meradaki koyunlardan birini kırk. Yün, bez ve giysi olur.', hedef: 1, bak: S => S.ist.kirk || 0, yol: [['kirk']], odul: { peynir: 1, sut: 1 } },
  { id: 'masal', ad: 'Ateş başında', ac: 'Nene eski günleri anlatır. Her masal, adada kalmış bir izin yerini söyler.', hedef: 1, bak: S => S.ist.masal || 0, yol: [['masal']], odul: { bal: 1 } },
  { id: 'iz', ad: 'Eski izler', ac: 'Bu adada senden önce yaşayanlar olmuş. Bıraktıkları üç izi bul, ne olduğunu oku.', hedef: 3, bak: S => (S.sir || []).length, yol: [['iz']], odul: { harita: 1, kabuk: 2 } },
  { id: 'kesif', ad: 'Sisi geri it', ac: 'Dünyanın %1 kadarını gör. Kömür kuzeyde, bakır doğuda.', hedef: 100, bak: (S, o) => Math.round(o.yuzde() * 100), yaz: v => `%${(v / 100).toFixed(2).replace('.', ',')}`, yol: [['kesif']], odul: { kufe: 1 } },
  { id: 'kulube', ad: 'Bir dam', ac: 'Kendine kulübe kur. Eşyan altmış kilo daha sığar.', hedef: 1, bak: S => S.yapi.filter(y => y.t === 'kulube').length, yol: [['kur', 'kulube']], odul: { kemence: 1 } },
  { id: 'tarla', ad: 'Kendi toprağın', ac: 'Bir tarla kur, tohum ek, sekiz saat sonra biç.', hedef: 1, bak: S => S.ist.hasat || (S.yapi.some(y => y.ek) ? .5 : 0), yol: [['kur', 'tarla'], ['tarla']], odul: { orak: 1 } },
  { id: 'sandal', ad: 'Karşı kıyı', ac: 'Öteki adalara sandalla geçilir. Üret ya da takas et.', hedef: 1, bak: S => S.env.sandal || 0, yol: [['elde', 'sandal']], odul: { corba: 2 } },
  { id: 'ada', ad: 'İkinci ada', ac: 'Kıyıda suya dokun, sandala bin, başka bir adaya ayak bas.', hedef: 1, bak: S => Math.max(0, (S.adalar || []).length - 1), yol: [['ada']], odul: { altin: 1 } },
  { id: 'usta', ad: 'Eli yatkın', ac: 'Bir zanaatta 5. basamağa çık. Çalıştıkça ilerler.', hedef: 5, bak: (S, o) => o.enUst(), yol: [['usta']], odul: { altin: 2 } },
  { id: 'pazar', ad: 'Pazar kuruldu', ac: 'Pazar yerinden bir ilan al ya da astığın ilan alınsın.', hedef: 1, bak: S => S.ist.pazar || 0, yol: [['pazar']], odul: { harita: 2 } },
  { id: 'hoca', ad: 'El verme', ac: 'Bildiğini başka bir oyuncuya öğret.', hedef: 1, bak: S => S.ist.ders || 0, yol: [['hoca']], odul: { kemence: 1 } },
];
/** Eski kayıtlarda görev bir sıra numarasıydı. O günkü diziler, hangi görevlerin bittiğini bulmak için durur. */
export const GOREV_ESKI = ['koy', 'selam', 'topla', 'balta', 'odun', 'ocak', 'ye', 'katki', 'oy', 'takas', 'kesif', 'sandal', 'ada', 'kulube', 'usta'], GOREV_ESKI2 = ['koy', 'selam', 'topla', 'balta', 'odun', 'ders', 'ocak', 'ye', 'katki', 'oy', 'takas', 'kirkim', 'kesif', 'sandal', 'ada', 'kulube', 'tarla', 'usta', 'pazar', 'hoca'];
export const NISAN = [
  { id: 'uyanan', ad: 'Uyanan', ac: 'Bilincini aldı', k: S => 1 }, { id: 'komsu', ad: 'Komşu', ac: '10 kişiye selam ver', k: S => S.ist.selam >= 10 }, { id: 'yolcu', ad: 'Yolcu', ac: '10 km yürü', k: S => S.ist.yol >= 1e4 }, { id: 'oduncu', ad: 'Baltanın sapı', ac: '500 odun kes', k: S => (S.ist.k_odun || 0) >= 500 }, { id: 'madenci', ad: 'Dağın içi', ac: 'Dört madeni de bul', k: S => ['komur', 'bakir', 'demir', 'altin'].every(q => S.ist['k_' + q]) }, { id: 'usta', ad: 'Usta eli', ac: 'Bir zanaatta 5. basamak', k: (S, o) => o.enUst() >= 5 }, { id: 'terazi', ad: 'Terazi', ac: '25 takas yap', k: S => S.ist.takas >= 25 }, { id: 'imece', ad: 'İmece', ac: 'Ortak işlere 25 saat emek ver', k: S => (S.koyB.emek || 0) >= 25 }, { id: 'denizci', ad: 'Denizci', ac: '5 adaya ayak bas', k: S => (S.adalar || []).length >= 5 }, { id: 'kasif', ad: 'Sisi kovan', ac: 'Dünyanın %10 kadarını keşfet', k: (S, o) => o.yuzde() >= 10 }, { id: 'zirve', ad: 'Zirve', ac: '150 metreye tırman', k: S => S.ist.enyuk >= 150 }, { id: 'yapici', ad: 'Yapıcı', ac: '10 yapı kur', k: S => S.yapi.length >= 10 },
  { id: 'coban', ad: 'Kırkımcı', ac: '30 koyun kırk', k: S => (S.ist.kirk || 0) >= 30 }, { id: 'toprak', ad: 'Toprağın dili', ac: 'Kendi tarlandan 200 buğday biç', k: S => (S.ist.hasatB || 0) >= 200 }, { id: 'hoca', ad: 'Hoca', ac: 'Üç oyuncuya ders ver', k: S => (S.ist.ders || 0) >= 3 }, { id: 'iz', ad: 'İz süren', ac: 'On dört eski izin hepsini bul', k: S => (S.sir || []).length >= 14 }, { id: 'masal', ad: 'Masalın sonu', ac: "Nene'nin on dört masalını dinle", k: S => (S.ist.masal || 0) >= 14 }, { id: 'gemi', ad: 'Kaptanın dostu', ac: 'Gezgin gemiyle on kez takas et', k: S => (S.ist.gemi || 0) >= 10 }, { id: 'el', ad: 'Eli düzgün', ac: 'On kez usta işi çıkar', k: S => (S.ist.usta || 0) >= 10 }, { id: 'temel', ad: 'Temelde payı var', ac: 'Bir ortak iş bitmeden önce emek ver', k: S => Object.keys(S.im || {}).some(k => S.bt?.includes(k)) }, { id: 'komsuluk', ad: 'İyi komşu', ac: '25 isteği yerine getir', k: S => (S.ist.istek || 0) >= 25 }, { id: 'pazarci', ad: 'Pazarcı', ac: 'Pazarda 20 alışveriş yap', k: S => (S.ist.pazar || 0) >= 20 },
];

// Köy sakinleri (örnek). is: ne ister, ver: ne verir. dg: neye ne kadar değer biçer (çarpan)
export const SAKIN = [
  { ad: 'Elif', c: 'k', alet: 'olta', poz: 'olta', yer: 'iskele', is: 'Balıkçı', soz: ['Deniz sabah cömert olur.', 'Poyraz esince oltayı topla, eve dön.', 'Ağım yırtıldı, ipin var mı?'], mal: { balik: 14, kabuk: 6, sandal: 1, su: 3 }, dg: { ip: 1.5, ekmek: 1.4, balik: .8, kereste: 1.3 }, g: { sac: 'orgu', sacR: 0, ten: 2, giysi: 1, desen: 1, baslik: 'hasir', kesim: 1 } },
  { ad: 'Kerem', c: 'e', alet: 'balta', poz: 'vur', yer: [-27, 16.55, -.866], dz: [['vur', 17, 'balta'], ['dur', 6, 'balta']], is: 'Oduncu', soz: ['Çamı yazın kesme, reçinesi akar.', 'Bu meşe dedemden yaşlı.'], mal: { odun: 40, dal: 24, mantar: 6 }, dg: { tasbalta: 1.6, balta: 1.4, kozbalik: 1.5, odun: .7 }, g: { sac: 'kisa', sacR: 5, sakal: 'uzun', ten: 0, giysi: 0, desen: 4, baslik: 'yok', kesim: 2 } },
  { ad: 'Zeynep', c: 'k', alet: 'kemence', poz: 'saz', yer: [2.9, 2.2], is: 'Ozan', soz: ['Akşam çınarın altına gel.', 'Bu ezgiyi Karlı adadan bir yolcu getirdi.', 'Her köyün bir türküsü olur. Bizimki daha bitmedi.'], mal: { kemence: 1, kabuk: 8, bal: 2 }, dg: { bal: 1.4, altin: 1.2, bez: 1.4 }, g: { sac: 'topuz', sacR: 3, ten: 0, giysi: 4, desen: 5, baslik: 'yok', kesim: 0 } },
  { ad: 'Baran', c: 'e', alet: 'kova', poz: 'yuru', yer: [[9, -9], [-14, 8]], is: 'Su taşıyıcısı', soz: ['Irmağın suyu tatlıdır, denizinkini içme.', 'Günde kırk sefer. Saydım.'], mal: { su: 12, saz: 20, lif: 18 }, dg: { ekmek: 1.5, corba: 1.4, asa: 1.6 }, g: { sac: 'kivircik', sacR: 0, sakal: 'yok', ten: 4, giysi: 5, desen: 3, baslik: 'yok', kesim: 1 } },
  { ad: 'Hatice', c: 'k', alet: 'orak', poz: 'topla', yer: [40, 9], dz: [['topla', 14, 'orak'], ['dur', 5, 'orak']], is: 'Çiftçi', soz: ['Bu toprak yılda iki kez verir.', 'Kargaya kızma, o da komşu.', 'Un lazımsa sabah gel.'], mal: { bugday: 40, un: 10, ekmek: 5, zeytin: 12 }, dg: { orak: 1.7, sepet: 1.5, odun: 1.2, bugday: .7 }, g: { sac: 'uzun', sacR: 1, ten: 3, giysi: 3, desen: 2, baslik: 'yazma', kesim: 1 } },
  { ad: 'Yusuf', c: 'e', alet: '', poz: 'yogur', yer: [-9.5, -4.4, 2.6], dz: [['yogur', 24], ['dur', 5]], is: 'Çömlekçi', soz: ['Kil getirene çömlek var.', 'Çamurun sabrı vardır, acele etme.', 'Elini çamura sokmadan çömlek olmaz.'], mal: { tas_testi: 5, tugla: 14, kil: 10 }, dg: { kil: 1.5, odun: 1.3, komur: 1.4 }, g: { sac: 'kel', sacR: 0, sakal: 'biyik', ten: 2, giysi: 2, desen: 0, baslik: 'bere', kesim: 2 } },
  { ad: 'Derya', c: 'k', alet: '', poz: 'dur', yer: [8.2, -3.4, .2], dz: [['dur', 9], ['dik', 12, 'kumas']], kars: 'ver', is: 'Tüccar', soz: ['Kuzeyde bakır gören olmuş.', 'Terazi yalan söylemez, ben söylerim bazen.', 'Karşı kıyıda tuz ucuzmuş.'], mal: { bakir: 4, yun: 14, bez: 4, ip: 8, komur: 8, altin: 1 }, dg: { altin: 1.3, bakir: 1.2, tas_testi: 1.3, kabuk: 1.4 }, g: { sac: 'uzun', sacR: 5, ten: 1, giysi: 1, desen: 3, baslik: 'yok', kesim: 2 } },
  { ad: 'Musa', c: 'e', alet: 'kazma', poz: 'yuru', yer: [[-9, -14], [17, 11]], is: 'Madenci', soz: ['Dağın içi boş değil, inan bana.', 'Yeşil taş görürsen kaybetme yerini.', 'Kurak düzlükte toprağın altı kızıl.'], mal: { tas: 40, komur: 12, demir: 6, taskazma: 1 }, dg: { taskazma: 1.5, kozbalik: 1.4, corba: 1.5, mesale: 1.8 }, g: { sac: 'kisa', sacR: 4, sakal: 'uzun', ten: 1, giysi: 9, desen: 0, baslik: 'sarik', kesim: 2 } },
  { ad: 'Asya', c: 'k', alet: 'asa', poz: 'yuru', yer: [[14, -12], [-17, -4]], is: 'Haritacı', soz: ['Sisin arkasını çizip satıyorum.', 'Zirveye çıkarsan yarım ada görünür.', 'Şu bulutun altında bir göl var, bahse girerim.'], mal: { harita: 4, asa: 1 }, dg: { kabuk: 1.5, bal: 1.4, sandal: 1.2 }, g: { sac: 'kuyruk', sacR: 2, ten: 3, giysi: 7, desen: 4, baslik: 'yok', kesim: 2 } },
  { ad: 'Cem', c: 'e', alet: '', poz: 'dur', yer: [6.2, 8.4, -2.79], dz: [['dur', 12], ['topla', 5]], kars: 'el', is: 'Karşılayıcı', soz: ['Hoş geldin! Yeni uyananları ben karşılarım.', 'Baltan yoksa ağaca hiç yanaşma. Önce taş, dal, lif topla.', 'Taşların orada uyanmışsın, hepimiz gibi.'], mal: { ekmek: 3, bogurtlen: 20, dal: 10 }, dg: { balik: 1.3, tas: 1.2, odun: 1.2 }, g: { sac: 'kivircik', sacR: 1, sakal: 'kisa', ten: 1, giysi: 6, desen: 2, baslik: 'yok', kesim: 2 } },
  { ad: 'Nene', c: 'k', alet: '', poz: 'otur', yer: [6.9, 4.2, -1.2], is: 'Masalcı', soz: ['Bu taşları kim dikti, ben de bilmem.', 'Eskiden altı ada varmış derler. Şimdi say bakalım.', 'Otur hele, acelen ne.'], mal: { yun: 10, bere: 1, bal: 1 }, dg: { corba: 1.8, ekmek: 1.4, yun: .8 }, g: { sac: 'topuz', sacR: 7, ten: 1, giysi: 8, desen: 0, baslik: 'yazma', kesim: 0 } },
  { ad: 'Hasan', c: 'e', alet: '', poz: 'supur', yer: 'berber', dz: [['supur', 13, 'supurge'], ['dur', 7, 'supurge']], kars: 'el', is: 'Berber', soz: ['Otur hele, şu saçına bir bakalım.', 'Berber dediğin lafı da keser, saçı da.', 'Sakal uzadıkça akıl artmaz, onu diyeyim.'], mal: { sepet: 2, hasir: 1, kabuk: 4, su: 4 }, dg: { ekmek: 1.4, peynir: 1.5, yumurta: 1.3, kemence: 1.2 }, g: { sac: 'kisa', sacR: 0, sakal: 'pala', ten: 1, giysi: 6, desen: 2, baslik: 'yok', kesim: 2 } },
  { ad: 'Gülizar', c: 'k', alet: '', poz: 'dik', yer: 'terzi', dz: [['dik', 26, 'kumas'], ['dur', 5]], is: 'Terzi', soz: ['Kumaşın tersi yüzünden çok şey anlatır.', 'Koçboynuzu motifi güç getirir derler, ben sabır derim.', 'Boyan varsa getir, rengini birlikte seçelim.'], mal: { bez: 6, yazma: 2, sarik: 1, kokboya: 3, ip: 6 }, dg: { yun: 1.5, bez: 1.2, kokboya: 1.4, bogurtlen: 1.4, peynir: 1.3 }, g: { sac: 'orgu', sacR: 2, ten: 1, giysi: 5, desen: 5, baslik: 'yazma', kesim: 1 } },
  { ad: 'Dursun', c: 'e', alet: 'asa', poz: 'dur', yer: 'coban', is: 'Çoban', soz: ['Karabaş yabancıyı koklar, sonra sever.', 'Koyun önde giderse yağmur gelir.', 'Kırkım vakti, elin boşsa yardım et.'], mal: { yun: 24, sut: 8, peynir: 4, kalpak: 1 }, dg: { ekmek: 1.5, corba: 1.5, mesale: 1.5, bere: 1.4, yun: .7 }, g: { sac: 'kisa', sacR: 4, sakal: 'uzun', ten: 2, giysi: 7, desen: 0, baslik: 'kalpak', kesim: 2 } },
];
/** Berberin kabul ettiği karşılıklar (biri yeter) ve terzinin bir desen ya da renk için istediği */
export const BERBER_UCRET = [{ ekmek: 1 }, { yumurta: 4 }, { kozbalik: 2 }, { peynir: 1 }], TERZI_UCRET = { desen: { bez: 2, kokboya: 1 }, renk: { bez: 1, kokboya: 2 } };
export const HAREKET = [['el', 'El salla'], ['selam', 'Elini kalbine koy'], ['isaret', 'İşaret et'], ['otur', 'Otur'], ['sevin', 'Oyna'], ['gul', 'Gül'], ['ic', 'Su iç'], ['yogur', 'Çalış']];
/** Ortak işin durumuna göre değişen sözler: [iş, bitmeden, bitince] */
export const SOZ_IS = { 3: ['kuyu', 'Kuyu bitince işim kolaylaşacak. Taşın varsa sahaya bırak.', 'Kuyu bitti, belim doğruldu.'], 4: ['firin', 'Un var, fırın yok. Hamur elimde kalıyor.', 'Fırın yandı, ekmek taze.'], 5: ['firin', 'Bir fırınımız olsa bu çamurdan tuğla çıkar.', 'Fırın sıcakken üç parça daha sığar.'], 1: ['demirci', 'Balta yine kırıldı. Bir demircimiz olsa.', 'Demir balta başka kesiyor, sen de dene.'], 7: ['demirci', 'Cevheri buluyoruz da eritecek ocak yok.', 'Ocak yanıyor, cevheri getir eritelim.'], 10: ['oda', 'Bir köy odamız olsa da masalı orada anlatsam.', 'Oda sıcacık, gel otur, ders de orada.'], 2: ['fener', 'Akşam çalarken kimse yüzümü görmüyor.', 'Fenerler yanınca ezgi de başka oluyor.'] };
/** Sakinlerin günlük istekleri: [eşya, adet, söz] */
export const ISTEK = [
  [['ip', 3, 'Ağım yırtıldı, üç ip lazım.'], ['ekmek', 1, 'Sabah denize aç çıktım, bir ekmek getirir misin?'], ['odun', 6, 'Tekneyi karaya çekecek kütük lazım.']],
  [['tasbalta', 1, 'Baltam yine kırıldı. Bana bir taş balta yapar mısın?'], ['kozbalik', 2, 'Ormanda acıkıyorum, iki közde balık yeter.'], ['ip', 2, 'Kütükleri bağlayacak ip kalmadı.']],
  [['mesale', 2, 'Akşam çınarın altı karanlık, iki meşale getir.'], ['yun', 2, 'Kemençemi saracak biraz yün lazım.'], ['bogurtlen', 8, 'Sesim kısıldı, böğürtlen iyi gelir.']],
  [['asa', 1, 'Bu yol dizimi bitirdi, bir yol asası olsa.'], ['ekmek', 1, 'Kırkıncı seferden döndüm, bir ekmek var mı?'], ['ip', 2, 'Testinin kulpunu bağlayacağım.']],
  [['odun', 8, 'Ocağın odunu bitti.'], ['su', 2, 'Fideler susadı, iki testi su getir.'], ['sepet', 1, 'Başakları koyacak sepet yok.']],
  [['kil', 10, 'Çamurum bitti, on parça kil getirsen.'], ['odun', 6, 'Ateşi harlı tutmam lazım.'], ['dal', 8, 'Çamuru kurutacak çalı çırpı lazım.']],
  [['kabuk', 2, 'Karşı kıyıda deniz kabuğu para ediyor.'], ['mantar', 6, 'Bir yolcu mantar sordu, elimde yok.'], ['ip', 3, 'Balyaları bağlayacağım.']],
  [['mesale', 2, 'Dağın içi zifiri, iki meşale lazım.'], ['kozbalik', 2, 'Aç karnına kazma sallanmaz.'], ['su', 1, 'Toz boğazıma oturdu, bir testi su.']],
  [['bogurtlen', 10, 'Mürekkebi böğürtlenden yaparım, bitti.'], ['kabuk', 2, 'Haritaya kıyı süsü yapacağım.'], ['dal', 6, 'Yeni işaret kazıkları keseceğim.']],
  [['tas', 6, 'Yeni gelene ateş çemberi kuracağım.'], ['saz', 10, 'Gelenin altına sergi lazım, biraz saz.'], ['bogurtlen', 8, 'Uyanan aç uyanır, yemiş lazım.']],
  [['mantar', 4, 'Mantarı sen bul, çorbayı ben yaparım.'], ['yun', 3, 'Kış gelmeden bere öreceğim.'], ['odun', 5, 'Ateşim sönmesin evladım.']],
  [['su', 2, 'Usturayı ıslatacak su kalmadı.'], ['kozbalik', 1, 'Müşteriden yemeğe fırsat bulamadım.'], ['kil', 4, 'Sabunun toprağı bitti.']],
  [['yun', 4, 'Tezgâhım boş duruyor, dört tutam yün.'], ['bogurtlen', 12, 'Boya kazanı yemiş bekliyor.'], ['lif', 12, 'İplik için lif lazım.']],
  [['lif', 10, 'Ağılın bağları gevşedi, lif lazım.'], ['mesale', 1, 'Gece mera zifiri, bir meşale ver.'], ['ekmek', 1, 'Sürünün başından ayrılamadım, bir ekmek.']],
];

// ---- işler: hiz: emeğin ölçüsü (bir işçi bir saatte ne çıkarır), sn: oyuncu elle çalışırken bir parçanın saniyesi, z: zanaat
export const IS = {
  odun: { ad: 'Ağaç', cik: 'odun', fiil: 'Odun kesiyor', eylem: 'Odun kes', alet: 'balta', poz: 'vur', hiz: 30, sn: 4, z: 'oduncu' }, tas: { ad: 'Taş ocağı', cik: 'taş', fiil: 'Taş kırıyor', eylem: 'Taş kır', alet: 'kazma', poz: 'vur', hiz: 24, sn: 5, z: 'tasci' }, kil: { ad: 'Kil yatağı', cik: 'kil', fiil: 'Kil kazıyor', eylem: 'Kil kaz', alet: 'kurek', poz: 'kaz', hiz: 28, sn: 4.4, z: 'tasci' },
  bugday: { ad: 'Yabani buğday', cik: 'buğday', fiil: 'Ekin biçiyor', eylem: 'Ekin biç', alet: 'orak', poz: 'topla', hiz: 36, sn: 3.2, z: 'ciftci' }, balik: { ad: 'Balık yatağı', cik: 'balık', fiil: 'Balık tutuyor', eylem: 'Balık tut', alet: 'olta', poz: 'olta', hiz: 20, sn: 7, z: 'balikci' }, komur: { ad: 'Kömür damarı', cik: 'kömür', fiil: 'Maden kazıyor', eylem: 'Kömür kaz', alet: 'kazma', poz: 'vur', hiz: 18, sn: 7, z: 'madenci' },
  bakir: { ad: 'Bakır damarı', cik: 'bakır', fiil: 'Maden kazıyor', eylem: 'Bakır kaz', alet: 'kazma', poz: 'vur', hiz: 12, sn: 10, z: 'madenci' }, demir: { ad: 'Demir damarı', cik: 'demir', fiil: 'Maden kazıyor', eylem: 'Demir kaz', alet: 'kazma', poz: 'vur', hiz: 10, sn: 12, z: 'madenci' }, altin: { ad: 'Altın damarı', cik: 'altın tozu', fiil: 'Maden kazıyor', eylem: 'Altın ara', alet: 'kazma', poz: 'vur', hiz: 2, sn: 60, z: 'madenci' },
  imece: { ad: 'Ortak iş', cik: 'dakika emek', fiil: 'Köy için çalışıyor', eylem: 'İmeceye katıl', alet: 'cekic', poz: 'cekic', hiz: 60, sn: 10, z: 'marangoz' },
};
/** Yerden toplananlar: ne kadar çıkar */
export const YERDE = { dal: ['Dal topla', 2], tas: ['Taş topla', 2], lif: ['Lif topla', 3], saz: ['Saz kes', 4], mantar: ['Mantar topla', 2], bogurtlen: ['Böğürtlen topla', 4], kabuk: ['Kabuk al', 1] };
export const hash = (a, b, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
