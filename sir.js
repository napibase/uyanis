// Eski izler: adada senden önce yaşayanlardan kalanlar. Bulan okur, küçük bir şey alır; hepsi tek bir hikâyenin parçasıdır.
// yer: aranan nokta, kural: kiyi ya da kara; r: aranacak genişlik (düğüm); su: sandalsız varılmaz; m: yapi.js modeli; nerede: bulunmadan önce görünen tarif
export const SIR = [
  { id: 'el', ad: 'Elli taş', m: 'dikilitas', yer: [-372, 470], nerede: 'Köyün batısındaki sırtta', y: 'Taşın yüzüne beş el bastırılmış. Altıncının yeri ayrılmış ama boş. Elini koyuyorsun, tam oturuyor.', odul: { harita: 1 } },
  { id: 'sandal', ad: 'Kumdaki sandal', m: 'sandal', kural: 'kiyi', yer: [-120, 610], nerede: 'Uyanış Koyu kıyısında', y: 'Yarısı kuma gömülü bir sandal. Küreklerinin sapı aşınmış, biri bu denizi çok gidip gelmiş.', odul: { ip: 4, odun: 10 } },
  { id: 'kovuk', ad: 'Arı kovuğu', m: 'kovuk_', yer: [-610, 270], nerede: 'Kara ormanın içinde', y: 'Devrik bir çamın kovuğundan bal damlıyor. Kovuğun ağzını biri yıllar önce balçıkla daraltmış, arılar üşümesin diye.', odul: { bal: 3 } },
  { id: 'kor', su: 1, ad: 'Kör kuyu', m: 'kuyu', yer: [310, 300], nerede: 'Kurak düzlükte', y: 'Bir taş atıyorsun, su sesi gelmiyor. Kuyunun bileziğinde yedi çentik var, sonuncusu yarım bırakılmış.', odul: { tas_testi: 1, kabuk: 2 } },
  { id: 'kazik', su: 1, ad: 'Göldeki yol', m: 'iskele', kural: 'kiyi', yer: [40, 30], nerede: 'Ayna gölün kıyısında', y: 'Suyun üstünde bir yere varmayan bir yol. Gölün tam ortasında bitiyor ve son tahtası öbürlerinden yeni.', odul: { kabuk: 4 } },
  { id: 'kagni', su: 1, ad: 'Yolda kalan kağnı', m: 'kagni', yer: [-60, 170], nerede: 'Büyük ırmağın doğusunda', y: 'Tekeri kırık bir kağnı. Yükü boşaltılmamış, üstü örtülmüş. Dönüp alacaklarmış.', odul: { tugla: 10 } },
  { id: 'gozcu', ad: 'Gözcü yeri', m: 'taslar_', r: 1, yer: [-268, -432], nerede: 'Leylak dağlarının tepesinde', y: 'Taş yığınının ortasında kömürleşmiş bir halka var. Buradan altı ada görünüyor ve altısının da tepesinde aynı yığın.', odul: { harita: 2 }, gor: 620 },
  { id: 'ocak', su: 1, ad: 'Soğuk fırın', m: 'firin', yer: [-90, -590], nerede: 'Kuzey uçurumlarında', y: 'Kapağı örülmüş bir fırın. İçinden taş kesmiş bir ekmek çıkıyor, üstünde bir çocuğun parmak izi duruyor.', odul: { kulce: 1 } },
  { id: 'kup', su: 1, ad: 'Gömülü küpler', m: 'kupler_', yer: [470, 1230], nerede: 'Bereketli adada', y: 'Ağzı balmumuyla kapatılmış üç küp. İkisinde buğday var, üçüncüsünde yalnız bir çift küçük çarık.', odul: { bugday: 30 } },
  { id: 'dilek', su: 1, ad: 'Bez bağlı ağaç', m: 'dilek_', yer: [-790, 1270], nerede: 'Orman adasında', y: 'Kuru bir meşe, her dalında bez. Giden herkes bir tane bağlamış. Hiçbiri çözülmemiş.', odul: { bez: 3 } },
  { id: 'galeri', su: 1, ad: 'Yarım galeri', m: 'galeri_', r: 1, yer: [1244, -652], nerede: 'Maden adasında', y: 'Kazma izleri altın damarının tam önünde bitiyor. Son vuruşun yanına küçük bir ay kazınmış.', odul: { altin: 1 } },
  { id: 'can', su: 1, ad: 'Buzdaki çan', m: 'can_', r: 1, yer: [-108, -1132], nerede: 'Karlı adada', y: 'Karın altında bronz bir çan yatıyor. Kulağını dayayınca hâlâ uğuldadığını duyuyorsun.', odul: { bakir: 6 } },
  { id: 'kul', su: 1, ad: 'Külün altındaki döşeme', m: 'doseme_', yer: [-1220, -820], nerede: 'Yanık adada', y: 'Rüzgâr külü süpürünce taş bir döşeme çıkıyor. Ortasına, senin uyandığın halkanın küçüğü kazınmış.', odul: { komur: 12 } },
  { id: 'son', su: 1, ad: 'Yatan taş', m: 'yatan_', yer: [-1470, 340], nerede: 'Uçurum adasında', y: 'Yedinci taş burada, yan yatmış. Altına tek satır yazılmış: “Biz yorulduk, uyananlar sürdürsün.”', odul: { altin: 2, harita: 2 } },
];
