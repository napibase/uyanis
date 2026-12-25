// Çağ yolu: bir sonraki çağa ne kaldığı. Dört başlık vardır: nüfus, bilgi, eser, sınav. Görev listesinin yerini tutar; ödülü eşya değil, çağın kendisidir.
import { TARIF, KURULUM } from './veri.js?v=bf549b69';
import { MASAL } from './gun.js?v=bf549b69';
/** On bir çağ ve istedikleri nüfus. Ayrıntısı hazır olmayan çağ açılmaz */
export const CAGLAR = ['Göçebe', 'Dikilitaş', 'Çömlek', 'Bakır', 'Tunç', 'Demir', 'Antik', 'Kervan', 'Liman', 'Işık', 'Gözlemevi'], CAG_NUFUS = [1, 5, 15, 30, 60, 100, 200, 300, 500, 750, 1000];
const tarif = al => TARIF.find(t => t.al === al).ver, yapi = id => KURULUM.find(k => k.id === id).ver;
/** Göçebe'den Dikilitaş'a: obada bir kişinin bilmesi yeter. v: [var, gerek], nasil: satıra dokununca açılan, izle: adım adım gösterilecek iş */
const BILGI = [
  { id: 'ates', ik: 'ates', ad: 'Ateşi sürterek yakmak', ac: 'Kendi ateş yerini kur', nasil: 'Taşları çember diz, ortasına odunu koy. Kuru dalı kuru dala, köz düşene kadar sürt.', ver: yapi('ocak'), izle: 'kur:ocak:1', v: S => [S.yapi.some(q => q.t === 'ocak') ? 1 : 0, 1] },
  { id: 'yont', ik: 'uret', ad: 'Taş yontmak', ac: 'İlk taş baltanı yap', nasil: 'Sert taşı ötekine vura vura keskinleştir, sonra dala lifle bağla.', ver: tarif('tasbalta'), izle: 'yap:tasbalta:1', v: S => [S.ist.y_tasbalta || S.ist.y_taskazma || S.env.tasbalta || S.env.balta || S.env.taskazma || S.env.kazma ? 1 : 0, 1] },
  { id: 'kayna', ik: 'kup', ad: 'Kızgın taşla su kaynatmak', ac: 'Ateşin başında çorba pişir', nasil: 'Taşı ateşte kızdır, suyun içine at: su fokurdar, içindeki hastalık ölür. Çorba da böyle pişer.', ver: tarif('corba'), izle: 'yap:corba:1', v: S => [S.ist.y_corba ? 1 : 0, 1] },
  { id: 'tahil', ik: 'tok', ad: 'Yabani tahılı tanımak', ac: 'Sarı öbeklerden on başak biç', nasil: 'Köyün çevresindeki sarı öbekler yabani buğdaydır. Tanesini avucunda ufala, rüzgâra tut: kabuğu uçar, buğday kalır.', ver: { bugday: 10 }, izle: 'elde:bugday:10', v: S => [Math.min(10, S.ist.k_bugday || 0), 10] },
];
/** Döner: { ad: [çağ, sonraki], oran, L: [{ bas, alt, R: [satır] }] }. Satır: { id, ik, ad, ac, y: 0-1, sg: sağdaki yazı, nasil, ver, izle } */
export function cagYolu(o) {
  const S = o.S, ist = CAG_NUFUS[1], oba = [S.ad, ...o.komsular().map(([, k]) => k.ad)], n = Math.min(ist, oba.length), ek = ist - n, B = BILGI.map(q => { const v = q.v(S); return { ...q, y: v[0] / v[1], sg: v[0] >= v[1] ? 'Tamam' : `${v[0]}/${v[1]}`, ac: v[0] >= v[1] ? 'Sen biliyorsun' : q.ac }; }), bil = B.reduce((t, q) => t + q.y, 0) / B.length, tek = !o.ortak || o.ortak.tur === 'tek';
  return { ad: [CAGLAR[0], CAGLAR[1]], oran: (n / ist + bil) / 4, L: [
    { bas: 'Nüfus', alt: 'bu çağda yalnız oyuncular sayılır', R: [{ id: 'nufus', ik: 'kisiler', ad: 'Beş kişi bir arada yaşasın', ac: ek ? `${n > 1 ? oba.slice(1, 4).join(', ') + ' ve sen' : 'Şimdilik yalnız sen'}. ${['', 'Bir', 'İki', 'Üç', 'Dört'][ek]} oyuncu daha gerekli` : 'Oban kalabalıklaştı', y: n / ist, sg: ek ? `${n}/${ist}` : 'Tamam', nasil: tek ? 'Bu adada şimdilik teksin. Oyuncular aynı dünyada buluşunca oban buradan büyür.' : 'Yanındaki oyuncularla tanış, aynı yerde yaşayın. Köylüler nüfustan sayılmaz.' }] },
    { bas: 'Bilgi', alt: 'obada bir kişinin bilmesi yeter', R: B },
    { bas: 'Eser', alt: '', R: [{ id: 'eser', ik: 'koy', ad: 'Kuruluş ateşi', ac: 'Beşiniz de taşını kendi eliyle koyar', y: 0, sg: ek ? 'Kapalı' : `0/${ist}`, nasil: `Oba beş kişi olunca başlar. Herkes bir taş getirir, çembere kendi koyar.` }] },
    { bas: 'Sınav', alt: '', R: [{ id: 'sinav', ik: 'yagmur', ad: 'Büyük fırtına', ac: 'Üçü tamamlanınca haberi gelir', y: 0, sg: 'Kapalı', nasil: 'Haberi bir ay önceden duyulur. O gece beşiniz birlikte ateşi söndürmezseniz Dikilitaş çağı açılır.' }] },
  ] };
}

/** Takvimin altındaki "Yaklaşanlar": vakti gelecek her şey, en yakını önce. Döner: [[ad, açıklama, kalan ms]] */
export function yaklasanlar(o) {
  const S = o.S, n = Date.now(), L = [], ek = (ad, ac, kal) => { if (kal > 0) L.push([ad, ac, kal]); }, SA = 36e5;
  for (const q of S.yapi) { if (!o.yapiBitti(q)) ek(o.kurB[q.t].ad, 'Yapımı bitecek', q.bas + q.dk * 6e4 - n); else if (q.t === 'tarla') { const h = o.tarlaHal(q); if (h.d === 'buyur') ek('Tarlan', q.su ? 'Ekin olgunlaşacak, suyunu içti' : 'Ekin olgunlaşacak, sularsan beş gün erken', h.kal); } }
  const g = o.gemi(); ek(g.ad, o.kaptanVar() ? 'Gezgin gemi iskelede, sonra demir alır' : 'Gezgin gemi iskeleye yanaşacak', o.kaptanVar() ? g.kal : g.gelecek);
  if (o.tanisMi(10) && S.masal[0] < MASAL.length) ek("Nene'nin masalı", 'Yeni bir masal anlatacak', o.masalKal());
  const z = Object.entries(S.alinan).filter(([k]) => k[0] === 'z').map(([, a]) => (a + 6) * SA - n).filter(k => k > 0).sort((a, b) => a - b); if (z.length) ek(z.length > 1 ? `Meyvesini topladığın ${z.length} zeytin` : 'Meyvesini topladığın zeytin', z.length > 1 ? 'İlki yine meyve verecek' : 'Yine meyve verecek', z[0]);
  for (const [t, ms, ad, ac] of [['koyun', 12 * SA, 'Meradaki koyunlar', 'Kırktığının yünü uzayacak'], ['keci', 6 * SA, 'Yamaçtaki keçiler', 'Yine süt verecek']]) { const k = Object.entries(S.kirk).filter(([id]) => id.startsWith(t)).map(([, z]) => z + ms - n).filter(k => k > 0).sort((a, b) => a - b)[0]; if (k) ek(ad, ac, k); }
  const kes = Object.values(S.kes || {}).map(h => (h + 8) * SA - n).filter(k => k > 0).sort((a, b) => a - b); if (kes.length) ek(kes.length > 1 ? `Kestiğin ${kes.length} ağaç` : 'Kestiğin ağaç', 'Fidanı eski boyuna varacak', kes[0]);
  if (S.ders) ek(`${S.ders.kim} ders veriyor`, 'Anlattığını öğrenmiş olacaksın', S.ders.bas + S.ders.sure - n);
  return L.sort((a, b) => a[2] - b[2]);
}
