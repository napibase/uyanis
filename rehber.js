// Rehber: oyuncunun "Adım adım göster" dediği işi (tarif, yapı, ortak iş) alır, eldekine bakar ve sıradaki tek adımı söyler. Kendiliğinden görev vermez.
// Adım: { y: ne yapılacak, ned: neyin için, e: simge, v: [var, gerek], h: [x, z, ad] yer, ey: dokununca olacak, dg: düğme yazısı, bekle: beklenecekse }
import { ESYA, TARIF, SAKIN, ALET, SART, YERDE_NE, YER_AD } from './veri.js?v=bf549b69';
import { IMECE, IMB } from './imece.js?v=bf549b69';
import { kuc, den, ye, iye, sureY } from './simge.js?v=bf549b69';
const IS_AD = { odun: ['Bir ağaç kes', 'Her ağaca dokunabilirsin, köyün içindekiler dışında.'], tas: ['Taş ocağında taş kır', 'Kıyıya inen yolun üstünde.'], kil: ['Kil yatağından kaz', 'Köyün batısındaki kızıl toprakta.'], bugday: ['Yabani buğdayı biç', 'Köyün çevresindeki sarı öbekler.'], balik: ['Kıyıda balık tut', 'İskelenin açığında oynaşırlar.'], komur: ['Kömür damarını kaz', 'Kuzeyde, uçurumların orada kara damarlar var.'], bakir: ['Bakır damarını kaz', 'Doğuda, göle yakın yeşil damarlar var.'], demir: ['Demir damarını kaz', 'Kuzeyde, uçurumların dibinde pas rengi damarlar var.'], altin: ['Altın damarını kaz', 'Doğuda, kurak düzlükte.'] };
const YERINDE = { ates: 'Ateş başına git', firin: 'Fırının yanına git', tezgah: 'Tezgâhın yanına git', demirci: 'Demirci ocağına git', degirmen: 'Değirmene git' };

export function rehberKur(o, A) {
  let sonM = '', ybT = 0, ybA = '', ybQ = null; const S = () => o.S, ad = id => kuc(ESYA[id].ad), var_ = id => S().env[id] || 0, uz = (x, z) => Math.hypot(x - o.ben.x, z - o.ben.z), R = {};
  const enY = (L, f) => { let r = null, u = 1e9; for (const q of L) { const [x, z] = f(q), d = uz(x, z); if (d < u) { u = d; r = q; } } return r; };
  R.yerde = id => enY(o.yerListe.filter(q => q[0] === id && !S().alinan[q[3]]), q => [q[1], q[2]]);
  /** En yakın kaynak; görülmüş olan yeğlenir */
  R.kaynak = t => { const L = o.W.KAY.filter(q => q[0] === t); return enY(L.filter(q => o.gor_(q[1], q[2]) > .4), q => [q[1], q[2]]) || enY(L, q => [q[1], q[2]]); };
  /** Tanışılmayanın adı bilinmez: "Bir madenci", "bir madenciden" */
  const kim = R.kim = i => o.tanisMi(i) ? SAKIN[i].ad : `Bir ${SAKIN[i].kim || kuc(SAKIN[i].is)}`, kimE = R.kimE = (f, i, ic) => o.tanisMi(i) ? f(SAKIN[i].ad) : f(ic ? kuc(kim(i)) : kim(i)).replace("'", ''); // ic: cümlenin içinde, küçük harfle
  const kisi = i => { const p = o.sakin()[i]; return [p.x, p.z, o.adi(i)]; }, saha = id => [...o.sahaYer(IMB[id]), IMB[id].ad];
  /** Yerden toplanacaklar: en yakındaki eksik */
  R.topla = (ver, ned) => { const L = Object.keys(ver).filter(k => var_(k) < ver[k]); if (!L.length) return null; const q = enY(o.yerListe.filter(q => L.includes(q[0]) && !S().alinan[q[3]]), q => [q[1], q[2]]); if (q) { const k = q[0]; return { y: `Yerden ${ver[k] - var_(k)} ${ad(k)} topla`, e: k, v: [var_(k), ver[k]], h: [q[1], q[2], ESYA[k].ad], ey: 'yerdenTopla', dg: 'Topla', ned }; } const an = L.join() + Math.round(o.ben.x / 24) + ':' + Math.round(o.ben.z / 24); if (an !== ybA || Date.now() - ybT > 4e3) { ybA = an; ybT = Date.now(); ybQ = o.topBul(L, o.ben.x, o.ben.z); } const w = ybQ, k = w ? w[0] : L[0]; return { y: `${ver[k] - var_(k)} ${ad(k)} ara`, alt: YERDE_NE[k], e: k, v: [var_(k), ver[k]], h: w && [w[1], w[2], ESYA[k].ad], ey: w && `gitYer:${w[1].toFixed(1)}:${w[2].toFixed(1)}`, dg: 'Git', ned }; };
  /** Kaynağın başına gidilir; alet gerekiyorsa önce o yapılır */
  R.is = (t, n, ned, d = 0) => { const i = S().is; if (i?.t === t) return { y: `Karakterin ${o.IS[t].fiil.toLocaleLowerCase('tr')}`, alt: `${A.dok ? 'İş tuşuna' : 'E tuşuna'} basılı tut, arada bırakıp soluklan.`, e: t, v: n ? [Math.min(n, var_(t)), n] : null, bekle: 1, ned }; if (SART[t] && !o.elimde(t).length) return R.yap(ALET[t][0], 1, SART[t], d + 1); const q = t === 'odun' ? o.agacBul(o.ben.x, o.ben.z, 240) : R.kaynak(t), [y, alt] = IS_AD[t]; return { y: n ? `${y}: ${n} ${ad(t)}` : y, alt, e: t, v: n ? [Math.min(n, var_(t)), n] : null, h: q && [q[1], q[2], ESYA[t].ad], ey: `isAc:${t}`, dg: 'Git', ned }; };
  /** Bir eşyadan n tane edinmenin sıradaki adımı */
  R.elde = (id, n = 1, ned, d = 0) => {
    if (var_(id) >= n || d > 9) return null; const t = TARIF.find(t => t.al === id), ek = n - var_(id); if (id === 'tas' && (ek > 14 || o.elimde('tas').length)) return R.is('tas', n, ned, d); if (id in YERDE_NE) return R.topla({ [id]: n }, ned); if (o.IS[id]) return R.is(id, n, ned, d);
    if (id === 'su') { const q = A.enYakinIst('kuyu'); if (!o.gv.kap().n) return R.yap('kabuktas', 1, 'Su taşımak için kap gerek.', d + 1); if (!q && var_('hamsu')) return R.yap('su', n, ned, d + 1); return q ? { y: 'Kabını kuyudan doldur', e: 'su', v: [var_('su'), n], h: [q.q[1], q.q[2], 'Kuyu'], ey: `gitYer:${q.q[1]}:${q.q[2]}`, ned } : { y: `${kimE(den, 3)} su iste`, alt: 'Kuyu bitene kadar suyu ırmaktan o taşıyor.', e: 'su', v: [var_('su'), n], h: kisi(3), ey: 'kisiAc:s:3', ned }; }
    if (id === 'yun' || id === 'sut') { const tur = id === 'yun' ? 'koyun' : 'keci', h = o.yunlu(tur); return { y: id === 'yun' ? 'Meradaki bir koyunu kırk' : 'Yamaçtaki bir keçiyi sağ', alt: id === 'yun' ? 'Yünü bir buçuk ayda yeniden uzar.' : 'On beş günde bir süt verir.', e: id, v: [var_(id), n], h: h && [h.x, h.z, id === 'yun' ? 'Koyun' : 'Keçi'], ey: h && `kirkGit:${tur}`, dg: id === 'yun' ? 'Kırk' : 'Sağ', bekle: h ? 0 : 1, ned }; }
    if (id === 'yumurta') { const q = enY(o.IST.filter(q => q[0] === 'kumes'), q => [q[1], q[2]]); return { y: 'Kümesten yumurta topla', e: id, v: [var_(id), n], h: q && [q[1], q[2], 'Kümes'], ey: q && 'istGit:kumes', ned }; }
    if (t) return R.yap(id, Math.ceil(ek / t.n), ned, d + 1); const M = SAKIN.map((p, i) => i).filter(i => (o.sakinMal(i)[id] || 0) > 0), i = M.find(o.tanisMi) ?? M[0] ?? -1; return i >= 0 ? { y: `${kimE(den, i)} ${ad(id)} al`, alt: 'Kendin yapamadığını takasla alırsın.', e: id, v: [var_(id), n], h: kisi(i), ey: `takasAc:${i}`, dg: 'Takas', ned } : { y: `${ESYA[id].ad} pazardan gelir`, e: id, v: [var_(id), n], ey: 'pazarAc', ned };
  };
  /** Bir tarifi yapmanın sıradaki adımı */
  R.yap = (id, n = 1, ned, d = 0) => {
    const t = o.tarifT(TARIF.find(t => t.al === id)), E = ESYA[id], bu = `${E.ad} için`; if (!o.biliyor(id)) return R.ogren(id, ned); if (S().uret.some(q => q.al === id)) return { y: `${E.ad} yapılıyor`, alt: `${sureY(S().uret.find(q => q.al === id).bit - Date.now())} sonra heybende.`, e: id, ...(S().uret.find(q => q.al === id).el && !o.uretCalisir ? { ey: 'uretSur', dg: 'Sürdür' } : { bekle: 1 }), kal: S().uret.find(q => q.al === id).bit - Date.now(), ned };
    const yer = Object.keys(t.ver).filter(k => k in YERDE_NE && k !== 'tas' && var_(k) < t.ver[k] * n), hep = Object.keys(t.ver).every(k => k in YERDE_NE); if (hep || yer.length === Object.keys(t.ver).filter(k => var_(k) < t.ver[k] * n).length && yer.length) { const r = R.topla(Object.fromEntries(Object.entries(t.ver).filter(([k]) => k in YERDE_NE).map(([k, v]) => [k, v * n])), ned || bu); if (r) { r.ned = ned && d ? `${E.ad} için` : r.ned; return r; } }
    for (const k in t.ver) { const r = R.elde(k, t.ver[k] * n, bu, d + 1); if (r) return r; } if (t.yer && !o.istVar(t.yer)) return R.yere(t.yer, `${E.ad} için`, `:${id}:${n}`);
    return { y: n > 1 ? `${n * t.n} ${ad(id)} yap` : `${E.ad} yap`, alt: 'Malzemen tamam.', e: id, ey: `yapAc:${id}:${n}`, dg: 'Yap', parla: 'uret', ned };
  };
  R.yere = (yer, ned, son = '') => { const q = A.enYakinIst(yer); if (q) return { y: YERINDE[yer], h: [q.q[1], q.q[2], YER_AD[yer]], ey: `istGit:${yer}${son}`, ned }; const p = IMECE.find(p => p.ist === yer), k = o.koyH(); if (p && k.is[p.id].acik) { const r = R.imece(p.id); return r && { ...r, ned: `${p.ad} daha kurulmadı` }; } return { y: p && p.c > k.cag ? `${YER_AD[yer]} için köy çağ atlamalı` : `Köyde ${kuc(YER_AD[yer])} yok`, alt: 'Ortak işler ilerledikçe kurulur, istersen kendin de kurarsın.', ey: 'koyAc:is', dg: 'Köye bak', ned }; };
  R.ogren = (id, ned) => {
    const t = TARIF.find(t => t.al === id), [i, ds, dk] = t.kim, D = S().ders; if (D) return D.al === id ? { y: `${D.kim} anlatıyor: ${ad(id)}`, alt: `${sureY(D.bas + D.sure - Date.now())} kaldı. İşine bakabilirsin, oyunu kapatsan da sürer.`, e: id, bekle: 1, kal: D.bas + D.sure - Date.now(), ned } : { y: `Önce ${ad(D.al)} dersin bitsin`, alt: `${sureY(D.bas + D.sure - Date.now())} kaldı.`, e: D.al, bekle: 1, kal: D.bas + D.sure - Date.now(), ned };
    if (!o.tanisMi(i)) return { y: `${kim(i)} öğretir`, alt: "Yanına git, Konuş'a bas, tanış.", e: id, h: kisi(i), ey: `konusGit:${i}`, dg: 'Git', ned: ned || `${ESYA[id].ad} yapmayı o bilir` };
    if (o.dostB(i) < ds) return R.dostluk(i, ds, id, ned || `${ESYA[id].ad} yapmayı o öğretir`); return { y: `${den(SAKIN[i].ad)} ${ad(id)} yapmayı öğren`, alt: `Ders ${sureY(o.dersDk(dk) * 6e4)} sürer.`, e: id, h: kisi(i), ey: `dersAl:${id}`, dg: 'Ders al', ned };
  };
  /** Dostluğu ilerletecek sıradaki iş: duyduğun isteği, selam, hediye; hepsi yeni yapıldıysa beklenir. ds: istenen basamak */
  R.dostluk = (i, ds, id, ned) => {
    const p = SAKIN[i], g = [0, 10, 40, 120][ds], son = `${['', 'Ahbap', 'Dost', 'Can dostu'][ds]} olunca öğretir.`, t = { e: id, v: [Math.min(g, o.dost(i)), g], h: kisi(i), ned }, q = o.istekler().find(q => q.i === i && !q.bitti && q.duyuldu); if (q && var_(q.id) >= q.n) return { ...t, y: `${ye(p.ad)} ${q.n} ${ad(q.id)} götür`, alt: `İstediğini getiren dost olur. ${son}`, e: q.id, ey: `istekVer:${i}`, dg: 'Götür' };
    if (!o.dostKal(i, 's')) return { ...t, y: `${ye(p.ad)} selam ver`, alt: son, ey: `selam:${i}`, dg: 'Selam' };
    const L = Object.keys(S().env).filter(k => S().env[k] > 0 && !ESYA[k].day && !ESYA[k].yer && k !== 'altin' && k !== 'sandal'), sv = k => p.dg[k] ?? 1, h = L.sort((a, b) => sv(b) - sv(a))[0]; if (h && !o.dostKal(i, 'h')) return { ...t, y: `${ye(p.ad)} ${ad(h)} hediye et`, alt: sv(h) > 1.15 ? `Bunu çok sever. ${son}` : son, e: h, ey: `hediyeGit:${i}:${h}`, dg: 'Ver' };
    if (q) return { ...R.elde(q.id, q.n, `${p.ad} istiyor`, 1) }; const kal = Math.min(o.dostKal(i, 's'), h ? o.dostKal(i, 'h') : 1e12); return { ...t, y: `${p.ad} ile dost ol`, alt: `${sureY(kal)} sonra yeniden selam ver, takas et ya da hediye götür.`, bekle: 1, kal };
  };
  /** Birinin işe başlamak için istediği şey */
  R.sart = G => { const t = G.sart, n = `${G.ad} için`; return !t ? null : t.tur === 'alet' ? R.yap(t.L[0], 1, n, 1) : t.tur === 'mal' ? R.elde(Object.keys(t.ver)[0], Object.values(t.ver)[0], n, 1) : t.tur === 'azik' ? R.elde('bogurtlen', 6, n, 1) : t.L.map(k => R.elde(k, 1, n, 1)).find(a => a && !a.bekle) || R.elde(t.L[0], 1, n, 1); };
  R.kur = id => { const b = o.kurB[id]; for (const k in b.ver) { const r = R.elde(k, b.ver[k], `${b.ad} için`, 1); if (r) return r; } return { y: `${b.ad} kur, yerini seç`, alt: 'Malzemen tamam.', e: 'y_' + id, ey: `kurBasla:${id}`, dg: 'Kur', parla: 'uret' }; };
  /** Ortak iş için bir gidişte ne kadar toplanır: hedef dolmadan geri dönülmez */
  const kac_ = m => m in YERDE_NE && !o.IS[m] ? 8 : 20;
  /** Ortak işe malzeme: heybedeki yarayanlar, yoksa en kolay bulunan */
  R.imece = hangi => {
    const k = o.koyH(), L = (hangi ? [hangi] : k.acik).filter(id => IMB[id].m && !k.is[id].bitti && !k.is[id].dolu); for (const id of L) { const h = k.is[id], G = Object.keys(h.q.ver).filter(m => h.ver[m] < h.q.ver[m]), m = G.filter(m => var_(m) >= Math.min(sonM === id + m ? kac_(m) : S().is?.t === m ? 20 : 5, h.q.ver[m] - h.ver[m])).sort((a, b) => var_(b) - var_(a))[0]; if (m) return { y: `${h.q.ad}: ${Math.min(var_(m), h.q.ver[m] - h.ver[m])} ${ad(m)} götür`, e: m, h: saha(id), ey: `sahaAc:${id}`, dg: 'Götür', ned: 'Köyün ortak işi' }; }
    // kolaydan zora: aleti elinde olan iş, yerden toplanan, üretilen. Aynı kolaylıkta en eksik olan
    const EL = m => SART[m] ? o.elimde(m).length ? 1 : 9 : ({ kil: 2, saz: 2, lif: 2, dal: 2, ip: 3, bal: 7 })[m] ?? (TARIF.some(t => t.al === m) && o.biliyor(m) ? 5 : 8), B = []; for (const id of L) { const h = k.is[id]; for (const m in h.q.ver) { const n = h.q.ver[m] - h.ver[m]; if (n > 0) B.push([EL(m) - Math.min(.9, n / 200), id, m, n, h]); } }
    B.sort((a, b) => a[0] - b[0]); if (sonM) { const i = B.findIndex(b => b[1] + b[2] === sonM); if (i > 0 && B[i][0] < B[0][0] + 1.5) B.unshift(B.splice(i, 1)[0]); }
    for (const [zr, id, m, n, h] of B) { if (zr > 6 && k.is[id].saat < IMB[id].saat) break; const r = R.elde(m, Math.min(kac_(m), n), `${h.q.ad} için`, 1); if (r && !(r.bekle && !r.ey)) { sonM = id + m; return r; } } return R.calis(hangi);
  };
  R.calis = hangi => { if (S().is?.t === 'imece') return { y: 'Karakterin köy için çalışıyor', alt: `${A.dok ? 'İş tuşuna' : 'E tuşuna'} basılı tut, arada bırakıp soluklan.`, e: 'cekic', bekle: 1 }; const k = o.koyH(), id = (hangi ? [hangi] : k.acik).find(id => IMB[id].m && k.is[id].saat < IMB[id].saat); return id ? { y: `${IMB[id].ad}: başında çalış`, alt: 'Malzeme el emeğiyle yapıya döner. İmecede yemek köyden.', e: 'cekic', h: saha(id), ey: `sahaAc:${id}`, dg: 'Çalış', ned: 'Köyün ortak işi' } : { y: 'Köyün işlerine bak', ey: 'koyAc:is', dg: 'Aç' }; };
  /** Takip edilen hedef: { t: 'yap' | 'kur' | 'imece' | 'ogren' | 'elde', id, n, b } */
  R.takipAd = t => ({ yap: () => ESYA[t.id].ad, elde: () => ESYA[t.id].ad, ogren: () => `${ESYA[t.id].ad} öğren`, kur: () => o.kurB[t.id].ad, imece: () => IMB[t.id].ad })[t.t]?.() || '';
  R.takipTamam = t => t.t === 'yap' ? (S().ist['y_' + t.id] || 0) > t.b : t.t === 'elde' ? var_(t.id) >= t.n : t.t === 'ogren' ? o.biliyor(t.id) : t.t === 'kur' ? S().yapi.filter(y => y.t === t.id).length > t.b : o.isTamam(t.id);
  R.takipEt = (t, id, n = 1) => { const S_ = S(); S_.takip = { t, id, n: t === 'elde' ? var_(id) + n : n, b: t === 'yap' ? S_.ist['y_' + id] || 0 : t === 'kur' ? S_.yapi.filter(y => y.t === id).length : 0 }; o.kaydet(); };
  /** Takip edilen işin sıradaki adımı; takip yoksa hedef satırı boştur */
  R.simdi = () => { const T = S().takip; if (!T) return null; const a = T.t === 'yap' ? R.yap(T.id, T.n) : T.t === 'elde' ? R.elde(T.id, T.n) : T.t === 'ogren' ? R.ogren(T.id) : T.t === 'kur' ? R.kur(T.id) : R.imece(T.id); return { ad: R.takipAd(T), a, takip: 1 }; };
  return R;
}
