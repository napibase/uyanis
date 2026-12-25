// İç ses: ilk saatte (oyunda iki buçuk gün) beden bir şey isteyince konuşur, sonra susar. Görev vermez, ne hissettiğini ve çarenin ne yanda olduğunu söyler.
const SURE = 3600, ARA = 38; // saniye, oynanan süre
export function icSesKur(o, A) {
  let z = -99, son = '';
  /** Hedefin kameraya göre yanı */
  const yan = (x, z) => { const b = o.ben, dx = x - b.x, dz = z - b.z, y = o.C.yaw, on = -dx * Math.sin(y) - dz * Math.cos(y), sag = dx * Math.cos(y) - dz * Math.sin(y), a = Math.atan2(sag, on); return Math.abs(a) < .62 ? 'İleride' : Math.abs(a) > 2.5 ? 'Arkanda' : a > 0 ? 'Sağda' : 'Solda'; };
  const uz = (x, z) => Math.hypot(x - o.ben.x, z - o.ben.z), yerde = (L, u) => { let r = null, en = u; for (const q of o.yerListe) if (L.includes(q[0])) { const d = uz(q[1], q[2]); if (d < en) { en = d; r = q; } } return r; };
  const su = () => { const L = o.istasyonlar().filter(q => q[0] === 'kuyu').map(q => [q[1], q[2]]), k = o.suYakin(o.ben.x, o.ben.z, 2, 18); if (k && o.tatliSu(k[0], k[1])) L.push(k); return L.sort((a, b) => uz(...a) - uz(...b))[0]; };
  const kisi = () => [...o.sakin()].filter(p => o.gor_(p.x, p.z) > .5).sort((a, b) => uz(a.x, a.z) - uz(b.x, b.z))[0], yok = L => !L.some(k => o.S.env[k]);
  /** [ad, en erken kaçıncı saniyede, söz]: söz boş dönerse beden o an bir şey istemiyordur. Her biri bir kez söylenir */
  const SOZ = [
    ['duman', 2, S => !S.koy && `Üşüyorsun. ${yan(...o.W.koy)} duman var. Duman varsa ateş de vardır.`],
    ['el', 45, S => { const q = yok(['tasbalta', 'balta']) && !S.ist.y_tasbalta && yerde(['tas'], 30); return q && `Avucun boş. ${yan(q[1], q[2])} sert bir taş var, yontulursa balta olur.`; }],
    ['agac', 60, S => !yok(['tasbalta', 'balta']) && !(S.ist.k_odun > 0) && 'Kolların ısındı, baltanın sapı avucuna oturdu. Bir ağacın dibine varsan yeter.'],
    ['su', 150, S => { const k = S.can.su < 72 && su(); return k && `Boğazın kurudu. ${yan(...k)} su sesi var.`; }],
    ['ham', 200, S => S.env.hamsu > 0 && 'Kabındaki su bulanık. Kızgın taş atılıp kaynatılsa için rahat ederdi.'],
    ['ac', 260, S => { const q = S.can.tok < 81.7 && yok(['ekmek', 'kozbalik', 'corba']) && yerde(['bogurtlen', 'mantar'], 34); return q && `Karnın guruldadı. ${yan(q[1], q[2])} ${q[0] === 'mantar' ? 'gölgede mantar' : 'dallarda böğürtlen'} var.`; }],
    ['konus', 100, S => { const p = S.koy && !Object.keys(S.tan).length && kisi(); return p && uz(p.x, p.z) < 30 && `Kendi sesini unutmuşsun. ${yan(p.x, p.z)} biri var, bir selam versen açılır.`; }],
    ['gece', 60, () => { const h = o.saat(); return (h > 20 || h < 4) && yok(['mesale']) && 'Gözün artık seçmiyor. İki kuru dal, biraz lif: meşale olur, yolunu açar.'; }],
    ['yagmur', 60, () => o.hava.r > .6 && 'Yağmur sırtına işledi. Bir dam altı ya da ateş başı arıyorsun.'],
    ['yuk', 60, () => o.kg() > 20 && 'Omuzların sızladı. Heybende bırakabileceğin bir şey vardır.'],
    ['yorgun', 120, S => S.can.din < 45 && 'Bacakların ağırlaştı. Biraz durup soluklansan geçer.'],
    ['uyku', 600, S => S.can.uyku < 40 && (S.yapi.some(q => o.BD.EV[q.t]) ? 'Göz kapakların düşüyor. Yatağın seni bekliyor.' : 'Göz kapakların düşüyor. Başını sokacak bir çadırın olsa.')],
    ['usu', 60, S => S.bed.us > .5 && 'Dişlerin birbirine vuruyor. Bir ateş, bir kürk arıyorsun.'],
  ];
  /** Çeyrek saniyede bir. sus: ekranda başka söz ya da pencere var */
  return sus => {
    const S = o.S, sn = S.ist.sn || 0; if (sn > SURE || sus || S.is || S.elde || o.elIs || o.kurma || o.ben.binek || sn - z < ARA) return; const D = S.icS ??= [];
    for (const [ad, en, f] of SOZ) { if (sn < en || D.includes(ad)) continue; const y = f(S); if (!y) continue; D.push(ad); z = sn; son = y; A.icSes(y); return; }
  };
}
