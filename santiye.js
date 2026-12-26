// Şantiye: parça parça kurmanın oyundaki işleyişi. Omuzda kütük, kucakta taş, yerdeki yığın; saydam yapıya parça koyma, geri alma, vazgeçme, yıkma;
// köylülerin yardımı, iki kişilik kiriş, yarım yapının siperi, evin levhası. Kurallar parca.js'te, biçimler parca3d.js'te.
import { THREE } from './temel.js?v=bf5f890b';
import { Kume } from './yapi.js?v=bf5f890b';
import { ESYA } from './veri.js?v=bf5f890b';
import * as PR from './parca.js?v=bf5f890b';
import { Santiye, Levha, TASI3 } from './parca3d.js?v=bf5f890b';
import { e, s, kuc } from './simge.js?v=bf5f890b';
const kis = (x, a, b) => x < a ? a : x > b ? b : x, yum = (a, b, x) => { x = kis((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, kar = (a, b, t) => a + (b - a) * t, fark = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const KOY_SOZ = { kutuk: 'Kütüğü koy', iritas: 'Taşı yerleştir', kiris: 'Kirişi oturt', kapi: 'Kapıyı tak', tas: 'Taşı diz', dal: 'Dalı çat', saz: 'Sazı ört', ip: 'Bağla', kil: 'Kili sıva', kerpic: 'Kerpici ör', kereste: 'Keresteyi çak', tugla: 'Tuğlayı ör', odun: 'Odunu diz', bugday: 'Yığ' };
const SES = { kutuk: 'odun', kiris: 'odun', kapi: 'odun', dal: 'odun', odun: 'odun', kereste: 'odun', iritas: 'tas', tas: 'tas', tugla: 'tas' };
export const YIGIN_EN = 160, SANTIYE_EN = PR.SANTIYE_EN;
/** Yarım kalan eski türden kayıtları, bozuk yığınları temizler. Eski kayıttaki her yapı bitmiş sayılır */
export function santiyeTemiz(S, eski) {
  S.yapi = S.yapi.filter(q => q && Number.isFinite(q.x + q.z)); for (const q of S.yapi) { if (q.p !== undefined) { const p = PR.temizP(q.t, q.p); if (p === null || p === '') { delete q.p; delete q.son; q.bit ??= Date.now(); } else q.p = p; } if (eski) { q.e = 1; q.bit ??= +q.bas || 0; } if (q.son && !Array.isArray(q.son)) delete q.son; if (q.kim && typeof q.kim !== 'object') delete q.kim; }
  S.yg = (Array.isArray(S.yg) ? S.yg : []).filter(q => q && PR.TASINAN[q.m] && Number.isFinite(q.x + q.z)).slice(-YIGIN_EN); if (!PR.TASINAN[S.omuz?.m]) S.omuz = null; if (S.imc && !(S.imc.b > 0 && Array.isArray(S.imc.L))) delete S.imc;
}

export function santiyeKur(o, A, ses, sahne, golgeS) {
  const S = () => o.S, U = o.U, KB = o.kurB, G = { uc: null, sec: null, usta: [], es: null, kirli: true, z: 0, iz: [] }, ad = m => ESYA[m]?.ad || m, benim = q => S().yapi.includes(q), no = q => `${q.x}:${q.z}`;
  const KM = {}; for (const m in TASI3) KM[m] = [new Kume(sahne, golgeS, TASI3[m], YIGIN_EN), new Kume(sahne, golgeS, TASI3[m], 24)];
  G.kalan = () => S().yapi.filter(q => q.p !== undefined); const mesh = q => o.yapiM().find(m => m.q === q)?.sn;
  /** Yerel noktayı dünyaya çevirir */
  const dunya = (q, M, [a, y, c]) => { const co = Math.cos(q.d), si = Math.sin(q.d); return [q.x + co * a + si * c, M.yer.y + y, q.z + co * c - si * a]; };
  /** Yapının oturacağı yükseklik: büyük yapı en yüksek köşeye oturur, alçak yanını temel taşları doldurur */
  G.taban = (b, x, z, d = 0) => { let h = o.yuk(x, z); if (b.r > 3 && PR.elPlanli(b.id)) { const c = h; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; h = Math.max(h, o.yuk(x + Math.cos(a) * b.r * .72, z + Math.sin(a) * b.r * .72)); } h = Math.min(h, c + 1.1); } return h - .02; };
  const egri = (q, y0) => (a, c) => { const co = Math.cos(q.d), si = Math.sin(q.d); return Math.min(0, o.yuk(q.x + co * a + si * c, q.z + co * c - si * a) - y0); };
  G.zeminY = egri;
  /** Yarım yapının görüntüsü */
  G.meshKur = (q, b, ozel) => { const y = G.taban(b, q.x, q.z, q.d), sn = new Santiye(sahne, golgeS, q.t, egri(q, y), ozel); sn.yer.set(q.x, y, q.z); sn.uK.uDon.value.set(0, q.d); sn.kur(q.p); return { q, sn, x: q.x, z: q.z, y, boy: sn.boy, u: sn.uK, goster: (v, g) => sn.goster(v, g), sil: () => sn.sil(), a: sn.k }; };

  // ---------- taşınan malzeme ----------
  G.kolKg = () => { const w = S()?.omuz; return w ? w.m === 'kiris' ? w.tek ? 30 : 26 : PR.TASINAN[w.m].kg : 0; };
  /** Kirişi tek başına sürükleyen üç kat yavaş gider */
  G.hizK = () => S().omuz?.tek ? .36 : 1;
  G.yereKoy = (m, x, z, d = 0) => { const L = S().yg; if (L.length >= YIGIN_EN) { let i = 0, u = -1; L.forEach((q, k) => { const w = Math.hypot(q.x - o.ben.x, q.z - o.ben.z); if (w > u) { u = w; i = k; } }); L.splice(i, 1); } const q = { m, x: +x.toFixed(2), z: +z.toFixed(2), d: +d.toFixed(2) }; L.push(q); G.kirli = true; return q; };
  /** Omzuna yakışır mı: heybesiyle birlikte ağır gelirse söyler */
  const kaldirir = m => { const w = PR.TASINAN[m], kg = o.kg() + (m === 'kiris' ? 30 : w.kg), en = o.yukK.S[3]; if (kg <= en + .05) return true; ses.hata(); A.bildir(`${w.ad} ${m === 'kiris' ? 'uzun ve ağır' : `${w.kg} kilo`}. Heybendeki ${Math.round(o.kg())} kiloyu biraz azalt.`); return false; };
  const omuzla = (m, ek) => { S().omuz = { m, ...ek }; o.ben.tasi = PR.TASINAN[m].yer === 'omuz' && !ek?.tek ? 'omuz' : 'kucak'; o.elAyar(); o.yukTaze(); A.tazele(); };
  const bosalt = () => { S().omuz = null; o.ben.tasi = null; G.es = null; for (const u of G.usta) if (u.hal === 'es') u.hal = 'bos'; o.elAyar(); o.yukTaze(); A.tazele(); };
  /** Yerdeki kütüğü, taşı alır */
  G.al = q => {
    if (S().omuz || !kaldirir(q.m)) return; const b = o.ben, uz = () => Math.hypot(q.x - b.x, q.z - b.z), al = () => { if (!S().yg.includes(q)) return; b.ac = Math.atan2(q.x - b.x, q.z - b.z); const es = q.m === 'kiris' ? esBul() : null, ek = q.m === 'kiris' ? es ? { es: 1 } : { tek: 1 } : undefined; o.elIsi({ poz: 'al', sn: 1.25, an: .62, uz: [.16, kis(uz(), .4, .72)], yuklu: 1, f: () => { const L = S().yg, i = L.indexOf(q); if (i < 0) return; L.splice(i, 1); G.kirli = true; ses.vur(SES[q.m] || 'odun'); omuzla(q.m, ek); if (es) esKur(es); if (ek) A.bildir(ek.es ? `${G.es.ad} öteki ucundan tuttu. Yavaş yürü.` : 'Kirişi tek başına sürüklüyorsun, üç kat yavaş gidersin. Yanında biri olsa ucundan tutardı.', '', 5200); o.kaydet(); } }); };
    if (uz() < 1.25) return al(); const k = .85 / uz(); o.git(q.x + (b.x - q.x) * k, q.z + (b.z - q.z) * k, () => { if (uz() < 2) al(); });
  };
  /** Taşlıkta duran iri taş: kucağa alınır */
  G.yerdenKucak = (m, f) => { if (S().omuz || !kaldirir(m)) return false; f(); omuzla(m); return true; };
  /** Önüne bırakır. sus: başka işe geçerken */
  G.birak = sus => { const w = S().omuz; if (!w) return false; const b = o.ben, a = b.ac, u = w.m === 'kiris' ? .4 : 1.0; let x = b.x + Math.sin(a) * u, z = b.z + Math.cos(a) * u; if (!o.kara(x, z)) { x = b.x; z = b.z; } G.yereKoy(w.m, x, z, w.m === 'kiris' ? G.kirD ?? a : w.m === 'kutuk' ? a + 1.571 : a); bosalt(); if (!sus) { ses.vur(SES[w.m] || 'odun'); o.kaydet(); } return true; };
  /** Baltayla yarılan kütük dört odun verir */
  G.yar = q => {
    const al = o.aletNe('odun'); if (!al) { ses.hata(); return A.bildir('Kütüğü yarmak için balta gerek.'); } const b = o.ben, uz = () => Math.hypot(q.x - b.x, q.z - b.z), yap = () => { if (!S().yg.includes(q)) return; b.ac = Math.atan2(q.x - b.x, q.z - b.z); G.tik = [.45, 1.5, 2.5].map(t => [U.uT.value + t, () => ses.vur('odun')]); o.elIsi({ poz: 'vur', al: ESYA[al].el, sn: 2.9, an: 2.6, tut: 1, iptal: () => { G.tik = null; }, f: () => { const L = S().yg, i = L.indexOf(q); if (i < 0) return; L.splice(i, 1); G.kirli = true; o.hareket('yr', 0, () => o.kazan('odun', 4)); S().ist.k_odun = (S().ist.k_odun || 0) + 4; o.aletEskit(al, .06); A.ucan('odun', 4, o.ekrana(q.x, o.yuk(q.x, q.z) + .4, q.z)); ses.topla(); o.xp('oduncu', 3); o.nisanBak(); o.kaydet(); } }); };
    if (uz() < 1.5) return yap(); const k = 1.05 / uz(); o.git(q.x + (b.x - q.x) * k, q.z + (b.z - q.z) * k, () => { if (uz() < 2.2 && o.TUS.b) yap(); });
  };
  /** Devrilen ağaç kütüklere bölünür: gövde boyunca yere dizilir */
  G.agactan = (x, z, yon, boy, top, cam) => { const n = top <= 7 ? 2 : top <= 10 ? 3 : 4, a = Math.min(2.05, Math.max(1.5, boy * .8 / n)); for (let i = 0; i < n; i++) { const u = 1.5 + i * a; let X = x + Math.sin(yon) * u, Z = z + Math.cos(yon) * u; if (!o.kara(X, Z)) { X = x + Math.sin(yon + 2.6) * (1 + i * .5); Z = z + Math.cos(yon + 2.6) * (1 + i * .5); } G.yereKoy('kutuk', X, Z, yon + ((i * 7 % 3) - 1) * .13); } o.hareket('ag', [n], () => { }); if (cam) { o.hareket('yer', ['recine'], () => o.kazan('recine', 1)); } return n; };

  // ---------- hedefler ----------
  const yarimda = m => G.kalan().find(q => { const w = PR.sayim(q.t, q.p, 1)[m] || PR.sayim(q.t, q.p)[m]; return w && w[0] < w[1] && Math.hypot(q.x - o.ben.x, q.z - o.ben.z) < 260; });
  /** Tezgâhta kütük bekleyen iş var mı */
  const tezgahta = () => o.istasyonlar().some(q => q[0] === 'tezgah' && Math.hypot(q[1] - o.ben.x, q[2] - o.ben.z) < 60);
  const hYigin = q => { const m = q.m, w = PR.TASINAN[m], al = { soz: w.al, ik: m, yap: () => G.al(q) }, yar = { soz: 'Yar', ik: o.aletNe('odun') || 'odun', yap: () => G.yar(q) }, once = m !== 'kutuk' ? [al] : yarimda('kutuk') || tezgahta() || !o.aletNe('odun') ? [al, yar] : [yar, al]; return { tur: m === 'kutuk' && once[0] === yar ? 'yar' : 'tasi', ad: w.ad, ...once[0], yer: [q.x, q.z, .8], r: .9, no: `g${q.x}${q.z}`, yan: once[1] && (once[1] !== yar || o.aletNe('odun')) ? once[1] : null }; };
  /** Bu yapıya şu an konabilecek en yakın parça. m verilmezse heybede olanlardan */
  function parcaBul(q, m) {
    const M = mesh(q); if (!M) return null; const b = o.ben, env = S().env; let en = null, eu = 1e9; for (const w of PR.siradaki(q.t, q.p)) { const k = w.is || w.m; if (m ? k !== m : PR.TASINAN[k] || !((env[k] || 0) + (o.gv?.el[k] || 0) > 0)) continue; if (G.usta.some(y => y.q === q && y.no === w.no)) continue; const d = dunya(q, M, M.orta[w.no]), u = Math.max(0, Math.hypot(d[0] - b.x, d[2] - b.z) - M.yari[w.no]) + (m ? 0 : w.k * .01); if (u < eu) { eu = u; en = { q, w, k, d, u }; } } return en;
  }
  const uzakta = q => Math.hypot(q.x - o.ben.x, q.z - o.ben.z) - KB[q.t].r;
  const hKoy = p => { const b = KB[p.q.t]; return { tur: 'koy', ad: b.ad, soz: KOY_SOZ[p.k] || 'Yerine koy', ik: p.k, yer: [p.d[0], p.d[2], p.d[1] - o.yuk(p.d[0], p.d[2]) + .35], r: .8, no: `p${no(p.q)}${p.k}`, sant: p, yap: () => G.koy(p.q, p.k), yan: { soz: 'Yapıya bak', ik: 'y_' + p.q.t, yap: () => A.santiye(p.q) } }; };
  const eksikSoz = q => { const L = PR.siradaki(q.t, q.p), M = [...new Set(L.map(w => w.is || w.m))]; return M; };
  /** Elinde bir şey yokken çevredeki şantiye ve yığın. bak: yakinNe'nin seçicisi */
  G.hedef = bak => { const b = o.ben; for (const q of S().yg) { const u = Math.hypot(q.x - b.x, q.z - b.z); if (u < 3) bak(u - 1.3, 1.6, () => hYigin(q)); } for (const q of G.kalan()) { const u = uzakta(q); if (u > 2.4) continue; const p = parcaBul(q); if (p) bak(Math.min(u, p.u - .8), 2.4, () => hKoy(p)); else bak(u + .3, 2.2, () => hEksik(q)); } };
  const hEksik = q => { const m = eksikSoz(q)[0], b = KB[q.t]; return { tur: 'ac', ad: b.ad, soz: m ? `${ad(m)} gerek` : 'Bak', ik: m || 'y_' + q.t, yer: [q.x, q.z, 2], r: b.r, no: 'q' + no(q), yap: () => { ses.tik(); A.santiye(q); } }; };
  /** Omzunda ya da kucağında bir şey varken tek iş onu koymaktır */
  G.yukluHedef = () => {
    const w = S().omuz; if (!w) return null; const birak = { soz: w.m === 'iritas' || w.m === 'kapi' ? 'Yere koy' : 'Yere bırak', ik: w.m, yap: () => G.birak() }; let en = null, eu = 3.2, bek = null; for (const q of G.kalan()) { const u = uzakta(q); if (u > 4) continue; const p = parcaBul(q, w.m); if (p) { if (u < eu) { eu = u; en = p; } } else if (PR.sayim(q.t, q.p, 1)[w.m]) bek = q; }
    if (en) return { ...hKoy(en), yan: birak }; if (bek) { const m = eksikSoz(bek)[0], q = PR.sayim(bek.t, bek.p, 1)[w.m]; return { tur: 'birak', ad: q[0] >= q[1] ? `${ad(w.m)} tamam` : `Önce ${kuc(ad(m))} gerek`, ...birak, yer: null, no: 'birak' }; } return { tur: 'birak', ad: PR.TASINAN[w.m].ad, ...birak, yer: null, no: 'birak' };
  };

  // ---------- koyma ----------
  const koyHiz = () => 1 / ((1 + .05 * (o.seviye('marangoz') - 1)) * (S().env.cekic ? 1.25 : 1) * (1 + .2 * S().bed.oz.el));
  /** Boş yerin önüne geçer, parçayı oturtur */
  G.koy = (q, m) => {
    const b = o.ben, p = parcaBul(q, m); if (!p) return; const M = mesh(q), yap = () => { const p = parcaBul(q, m); if (!p || q.p === undefined) return; const y = p.d[1] - b.y, sn = (PR.KOY_SN[m] || PR.KOY_AZ) * koyHiz(), agir = PR.TASINAN[m]; b.ac = Math.atan2(p.d[0] - b.x, p.d[2] - b.z); G.ucur(q, M, p, m, sn, agir ? G.eldeYer() : null);
      o.elIsi({ poz: agir ? y < .45 ? 'topla' : 'ver' : y < .55 ? 'topla' : m === 'saz' || m === 'kil' || m === 'kerpic' || y > 1.5 ? 'ver' : 'cekic', al: agir ? null : undefined, sn, an: sn * .86, tut: 1, yuklu: 1, iptal: () => { G.uc = null; }, f: () => { G.uc = null; if (q.p === undefined || PR.konmus(q.p, p.w.no)) return; if (agir) { if (S().omuz?.m !== m) return; o.hareket('koy', [no(q), m], () => { }); bosalt(); } else { let ok = false; o.hareket('koy', [no(q), m], () => { ok = o.harca({ [m]: 1 }); }); if (!ok) return; } G.oturdu(q, p.w, S().ad, 1); BDoz(sn); } }); };
    if (p.u < 1.9) return yap(); const c = Math.atan2(p.d[0] - q.x, p.d[2] - q.z), R = 1.0 + M.yari[p.w.no] * .25, y = o.KT.yakinBos(p.d[0] + Math.sin(c) * R, p.d[2] + Math.cos(c) * R, .3, o.kara, 8) || [p.d[0], p.d[2]]; o.git(y[0], y[1], () => { if (o.TUS.b || o.TUS.kilit) yap(); });
  };
  const BDoz = sn => { const oz = S().bed.oz; oz.el = kis((oz.el || 0) + .003 * sn / 60 * (1 - (oz.el || 0)) ** 1.6, 0, 1); };
  /** Parça yerine oturdu: sayılır, kimin koyduğu yazılır, bitince yapı açılır */
  G.oturdu = (q, w, kim, ben_) => {
    q.p = PR.koyP(q.p, w.no); (q.kim ??= {})[kim] = (q.kim[kim] || 0) + 1; if (!ben_) o.hareket('koyb', [no(q), { [w.is || w.m]: 1 }], () => { }); if (ben_) { (q.son ??= []).push(w.no); if (q.son.length > 24) q.son.shift(); S().ist.parca = (S().ist.parca || 0) + 1; o.xp('marangoz', PR.parcaEmek(w.is || w.m) / 45); } const M = mesh(q), d = M ? dunya(q, M, M.orta[w.no]) : [q.x, o.yuk(q.x, q.z), q.z]; if (Math.hypot(d[0] - o.ben.x, d[2] - o.ben.z) < 40) { ses.vur(SES[w.is || w.m] || 'odun'); o.toz(d[0], d[1], d[2], w.m); if (ben_) A.titre?.(PR.TASINAN[w.is || w.m] ? 22 : 8); }
    G.sec = null; if (!PR.siradaki(q.t, q.p).length) return bitir(q); M?.kur(q.p); if (w.a !== (PR.siradaki(q.t, q.p)[0]?.a ?? w.a)) asamaBit(q, w.a); if (!o.yapiM().find(m => m.q === q)?.kt && PR.oranP(q.t, q.p) > .3) o.yapiKatla(q); o.kaydet(); A.tazele();
  };
  const asamaBit = (q, a) => { const y = PR.siperNe(q.t, q.p), b = KB[q.t]; A.bildir(`${b.ad}: ${kuc(PR.ASAMA[a])} bitti.${a === 2 && y.duvar && PR.EVLER[q.t] ? ' Artık rüzgârı keser.' : a === 3 && y.dam && PR.EVLER[q.t] ? ' Artık yağmuru tutar.' : ''}`); ses.bitti(); };
  function bitir(q) { const b = KB[q.t]; delete q.p; delete q.son; q.bit = Date.now(); o.yapiYenile(q); ses.seviye(); A.bildir(`${b.ad} bitti.`, 'nisan', 5200); o.gunluk(`${b.ad} bitti.${Object.keys(q.kim || {}).length > 1 ? ` Emeği geçenler: ${Object.keys(q.kim).join(', ')}.` : ''}`); if (b.ist) A.bildir(b.ac); if (S().imc?.k === no(q)) imeceBit('Eline sağlık. Hayırlı olsun.'); o.nisanBak(); o.kaydet(true); A.tazele(); }
  /** Son koyduğu parçayı geri alır: tam döner */
  G.geri = q => { const n = q.son?.at(-1); if (n === undefined || !PR.konmus(q.p, n)) return A.bildir('Geri alınacak parçan yok.'); const w = PR.parcalar(q.t)[n], m = w.is || w.m; if (PR.parcalar(q.t).some(v => v.a === w.a && v.k > w.k && PR.konmus(q.p, v.no)) || PR.parcalar(q.t).some(v => v.a > w.a && PR.konmus(q.p, v.no))) return A.bildir('Üstüne parça kondu, önce onu almalısın.'); if (PR.TASINAN[m]) { if (S().omuz) return A.bildir('Önce elindekini bırak.'); if (!kaldirir(m)) return; o.hareket('gal', [no(q), m], () => { }); omuzla(m, m === 'kiris' ? { tek: 1 } : undefined); } else o.hareket('gal', [no(q), m], () => o.kazan(m, 1)); q.son.pop(); q.p = PR.koyP(q.p, n, 0); if (q.kim?.[S().ad]) q.kim[S().ad]--; mesh(q)?.kur(q.p); ses.topla(); o.kaydet(); A.tazele(); };
  /** Yıkılan ya da vazgeçilen yapıdan dönen: heybeye sığan heybeye, gerisi bohçaya; kütük ile taş yere dizilir */
  function don(q, D) { const b = KB[q.t], E = {}; let k = 0; for (const m in D) if (PR.TASINAN[m]) for (let i = 0; i < D[m]; i++) { const s = m === 'kutuk' ? 0 : 1, a = q.d + (s ? 2.2 : 0), sat = Math.floor(i / 9), u = b.r + 1.0 + sat * 2.3, y = (i % 9 - 4) * (s ? .55 : .30), x = q.x + Math.sin(a) * u + Math.cos(a) * y, z = q.z + Math.cos(a) * u - Math.sin(a) * y; if (++k <= 120) G.yereKoy(m, o.kara(x, z) ? x : q.x, o.kara(x, z) ? z : q.z, a); } else E[m] = D[m]; return E; }
  const kaldir = q => { const M = o.yapiM().find(m => m.q === q); o.yapiSil(q, M); G.sec = null; G.uc = null; if (S().imc?.k === no(q)) imeceBit(); G.usta = G.usta.filter(u => u.q !== q || (birakUsta(u), false)); };
  const verGeri = (q, E, tur) => { const al = {}, boh = {}; o.hareket('sok', [no(q), q.t], () => { for (const m in E) { const n = Math.min(E[m], o.sigan(m)); o.kazan(m, E[m], true); al[m] = n; if (E[m] > n) boh[m] = E[m] - n; } }); if (Object.keys(boh).length) o.bohcala(boh, 1); return Object.keys(boh).length; };
  /** Yarım yapıdan vazgeçer: konmuş olanın yüzde yetmişi döner */
  G.vazgec = q => { if (q.p === undefined || !benim(q)) return; const D = PR.geriDoner(q.t, q.p), E = don(q, D), t = verGeri(q, E); kaldir(q); ses.yik?.() ?? ses.vur('odun'); A.bildir(`${KB[q.t].ad} kurmaktan vazgeçtin.${Object.keys(D).length ? ` Konmuş malzemenin %70'i döndü${t ? ', bir kısmı bohçada' : ''}.` : ''}`, '', 5200); o.kaydet(true); A.tazele(); };
  /** Bitmiş yapıyı yıkar: %70 malzeme döner, sandıktaki eşya bohçaya çıkar */
  G.yik = q => { if (q.p !== undefined) return G.vazgec(q); if (!benim(q)) return; const D = q.e ? eskiGeri(q) : PR.geriDoner(q.t, null), san = q.san && Object.keys(q.san).length ? { ...q.san } : null; if (san) { o.hareket('snl', [no(q)], () => { for (const k in san) o.kazan(k, san[k], true); }); delete q.san; o.bohcala(san, 1); } const E = don(q, D), t = verGeri(q, E); kaldir(q); ses.vur('odun'); ses.dus?.(); A.titre?.(60); A.bildir(`${KB[q.t].ad} yıkıldı. Malzemenin %70'i döndü${t ? ', taşıyamadığın bohçada' : ''}.${san ? ' Sandıktaki eşya da bohçada.' : ''}`, '', 6200); o.gunluk(`${KB[q.t].ad} yıkıldı.`); o.kaydet(true); A.tazele(); };
  /** Eskiden kurulan yapının malzemesi başkaydı; yıkınca o günkü malzemesine göre döner */
  const eskiGeri = q => { const v = PR.ESKI_VER[q.t] || KB[q.t].ver, r = {}; for (const k in v) r[k] = Math.max(1, Math.floor(v[k] * PR.GERI + 1e-6)); return r; };

  // ---------- parça yerine uçar ----------
  G.eldeYer = () => { const b = o.ben, w = S().omuz; if (!w) return null; if (w.m === 'kiris') return [G.kirX ?? b.x, G.kirY ?? b.y, G.kirZ ?? b.z, G.kirD ?? b.ac]; const om = b.tasi === 'omuz', p = om ? b.dunya(b.P[30] * 1.02, b.P[31] + .215, b.P[32] + .10) : b.dunya(0, b.P[7] + .14, b.P[8] + .36); return [p[0], p[1], p[2], (b.acC ?? b.ac) + (w.m === 'kapi' ? 1.571 : 0)]; };
  G.ucur = (q, M, p, m, sn, bas) => { const b = o.ben; G.uc = { q, m, sn, t0: U.uT.value, a: bas || [b.x + Math.sin(b.ac) * .35, b.y + 1.0, b.z + Math.cos(b.ac) * .35, b.ac], b: [p.d[0], p.d[1], p.d[2], q.d + (p.w.b === 'c' ? Math.atan2(p.w.v[3] - p.w.v[0], p.w.v[5] - p.w.v[2]) : 0)], no: p.w.no, M, kup: !!KM[m] }; };

  // ---------- köylüler ----------
  const birakUsta = u => { const p = u.p; if (!p) return; p.usta = null; p.tasi = null; p.yol = null; p.al0 = undefined; if (!p.gid && p.ac0 !== undefined && !p.rota) { p.poz = p.poz0; o.gonder(p, p.x0 ?? p.x, p.z0 ?? p.z, () => { p.ac = p.ac0; }); } else p.poz = 'dur'; };
  /** Şantiyenin yanında parça taşıyan biri */
  const ustaEkle = (p, q, tur) => { if (G.usta.some(u => u.p === p)) return; const u = { p, q, tur, hal: 'bos', kr: 0, a: Math.random() * 6.28, ad: o.adi(p) }; p.usta = u; p.yol = null; if (p.x0 === undefined) { p.x0 = p.x; p.z0 = p.z; } p.sur = 1.75; G.usta.push(u); return u; };
  const yolY = (q, a, u) => { const r = KB[q.t].r; for (let i = 0; i < 9; i++) { const b = a + (i % 2 ? 1 : -1) * i * .35, y = o.KT.yakinBos(q.x + Math.sin(b) * (r + u), q.z + Math.cos(b) * (r + u), .35, o.kara, 5); if (y) return y; } return [q.x, q.z]; };
  /** Bir ustanın adımı: yığında varsa oradan, yoksa ormandan getirir, yerine koyar */
  function ustaAdim(u, dt, t) {
    const p = u.p, q = u.q; if (u.hal === 'es') return; if (!q || q.p === undefined || !S().yapi.includes(q)) { if (u.tur === 'yar') { u.q = o.yarSantiye?.() || null; if (u.q) return; } birakUsta(u); G.usta = G.usta.filter(w => w !== u); return; } u.kr = Math.min(400, u.kr + dt); if (p.yol) return;
    if (u.hal === 'bos') { const w = PR.siradaki(q.t, q.p).find(w => !G.usta.some(y => y !== u && y.q === q && y.no === w.no)); if (!w) { p.poz = 'dur'; return; } u.no = w.no; u.m = w.is || w.m; u.w = w; const y = S().yg.find(g => (g.m === u.m) && Math.hypot(g.x - q.x, g.z - q.z) < 45); u.yg = y || null; u.eme = PR.parcaEmek(u.m) * (y ? .3 : 1); const h = y ? [y.x + .6, y.z + .6] : yolY(q, u.a, 9 + (p.no || 3) % 4); u.a += .5; u.hal = 'git'; o.gonder(p, h[0], h[1], () => { if (u.hal !== 'git') return; u.hal = 'calis'; p.poz = y ? 'topla' : u.m === 'kutuk' || u.m === 'kiris' || u.m === 'kapi' ? 'vur' : u.m === 'tas' || u.m === 'iritas' ? 'topla' : 'topla'; p.al0 = p.poz === 'vur' ? 'tbalta' : null; if (y) p.ac = Math.atan2(y.x - p.x, y.z - p.z); }); return; }
    if (u.hal === 'git') { u.hal = 'calis'; return; }
    if (u.hal === 'calis') { if (u.kr < u.eme * .8) return; if (u.yg) { const L = S().yg, i = L.indexOf(u.yg); if (i < 0) { u.hal = 'bos'; return; } L.splice(i, 1); G.kirli = true; } u.kr -= u.eme * .8; u.hal = 'tasi'; p.poz = 'dur'; p.al0 = null; p.tasi = PR.TASINAN[u.m] ? PR.TASINAN[u.m].yer : 'kucak'; u.tas = PR.TASINAN[u.m] ? u.m : null; const M = mesh(q), d = M ? dunya(q, M, M.orta[u.no]) : [q.x, 0, q.z], a = Math.atan2(d[0] - q.x, d[2] - q.z), y = yolY(q, a, .7); o.gonder(p, y[0], y[1], () => { u.hal = 'koy'; u.kt = t + 1e9; p.ac = Math.atan2(d[0] - p.x, d[2] - p.z); p.poz = 'ver'; u.kz = U.uT.value + 1.6; }); return; }
    if (u.hal === 'koy' && U.uT.value > u.kz) { p.tasi = null; u.tas = null; p.poz = 'dur'; u.hal = 'bos'; if (!PR.konmus(q.p, u.no)) G.oturdu(q, u.w, u.ad); u.no = -1; }
  }
  /** Uzaktaki şantiyede yalnız hesap yürür */
  function ustaUzak(u, dt) { const q = u.q; if (!q || q.p === undefined) return; u.kr += dt; for (let i = 0; i < 40 && q.p !== undefined; i++) { const w = PR.siradaki(q.t, q.p)[0]; if (!w) break; const e_ = PR.parcaEmek(w.is || w.m); if (u.kr < e_) break; u.kr -= e_; G.oturdu(q, w, u.ad); } }
  /** İmeceye çağırabileceklerin: seninle ahbap olmuş, işini bırakabilecek köylüler */
  G.imeceKim = q => { const uz = Math.hypot(q.x - o.W.koy[0], q.z - o.W.koy[1]); if (uz > 300) return { L: [], n: 'Burası köye uzak, köylüler gelmez.' }; if (o.saat() < 6 || o.saat() > 19.5) return { L: [], n: 'Gün ağarınca çağır, şimdi herkes evinde.' }; const L = o.sakin().filter(p => !p.usta && p.no !== 10 && o.tanisMi(p) && o.dostB(p.no) >= 1).sort((a, b) => o.dostB(b.no) - o.dostB(a.no)).slice(0, 3); return { L, n: L.length ? '' : 'İmeceye ahbabın gelir. Köylülerle tanış, dostluğunu artır.' }; };
  G.lokma = () => ['ekmek', 'kozbalik', 'omlet', 'peynir', 'kurubalik', 'corba'].reduce((t, k) => t + (S().env[k] || 0), 0);
  G.imece = q => { const { L, n } = G.imeceKim(q); if (S().imc) return A.bildir('Köylüler zaten bir yapında çalışıyor.'); if (!L.length) return A.bildir(n); if (G.lokma() < L.length) return A.bildir(`${L.length} kişiye birer lokma gerek: ekmek, közde balık, omlet ya da peynir.`); let k = L.length; for (const m of ['kurubalik', 'kozbalik', 'omlet', 'ekmek', 'peynir', 'corba']) while (k && S().env[m]) { o.harca({ [m]: 1 }); k--; } S().imc = { k: no(q), b: Date.now() + 144e4, L: L.map(p => p.no) }; imeceKur(); A.bildir(`${L.map(p => o.adi(p)).join(', ')} geliyor. Bir gün seninle çalışacaklar.`, '', 5200); o.gunluk(`${KB[q.t].ad} için imece kurdun.`); ses.nisan(); o.kaydet(); A.tazele(); };
  const imeceKur = () => { const I = S().imc; if (!I) return; const q = S().yapi.find(q => no(q) === I.k && q.p !== undefined); if (!q || Date.now() > I.b) return imeceBit(); for (const n of I.L) { const p = o.sakin().find(p => p.no === n); if (p && !p.usta) ustaEkle(p, q, 'koy'); } };
  const imeceBit = soz => { const I = S().imc; if (!I) return; delete S().imc; for (const u of G.usta.filter(u => u.tur === 'koy')) { if (soz) A.konus(u.p, soz); birakUsta(u); } G.usta = G.usta.filter(u => u.tur !== 'koy'); if (soz === undefined && S()) A.bildir('İmece dağıldı, köylüler işlerine döndü.'); };
  /** Yanında çalışan kişi yapıya verildi */
  G.yarYolla = (p, q) => { const u = G.usta.find(u => u.p === p); if (!q) { if (u && u.tur === 'yar') { birakUsta(u); G.usta = G.usta.filter(w => w !== u); } return; } if (u) { if (u.q !== q && u.hal === 'bos') u.q = q; return; } ustaEkle(p, q, 'yar'); };

  // ---------- iki kişilik kiriş ----------
  const esBul = () => { const b = o.ben, L = [...G.usta.map(u => u.p), ...o.garipL.filter(p => S().yar[p.gid]?.tan === 3), ...o.sakin().filter(p => o.tanisMi(p) && o.dostB(p.no) >= 1 && p.no !== 10)]; let en = null, eu = 34; for (const p of L) { if (p.usta?.tas || !p.a.visible) continue; const u = Math.hypot(p.x - b.x, p.z - b.z); if (u < eu) { eu = u; en = p; } } return en; };
  const esKur = p => { let u = G.usta.find(u => u.p === p); if (!u) { u = ustaEkle(p, null, 'es'); } u.hal = 'es'; u.no = -1; p.yol = null; G.es = { p, ad: o.adi(p), u }; G.iz = []; };
  /** Kirişin ucundaki oyuncunun izinden yürür */
  function esAdim(dt) {
    const w = S().omuz, b = o.ben; if (w?.m !== 'kiris') { if (G.es) { const u = G.es.u; G.es = null; if (u.tur === 'es') { birakUsta(u); G.usta = G.usta.filter(v => v !== u); } else u.hal = 'bos'; } return; }
    const I = G.iz, s0 = I[0]; if (!s0 || Math.hypot(s0[0] - b.x, s0[1] - b.z) > .12) { I.unshift([b.x, b.z]); if (I.length > 90) I.pop(); } const L = 4.0; let u = 0, h = null; for (let i = 1; i < I.length; i++) { const d = Math.hypot(I[i][0] - I[i - 1][0], I[i][1] - I[i - 1][1]); if (u + d >= L) { const f = (L - u) / d; h = [kar(I[i - 1][0], I[i][0], f), kar(I[i - 1][1], I[i][1], f)]; break; } u += d; } if (!h) { const s1 = I.at(-1), a = I.length > 1 ? Math.atan2(I.at(-2)[0] - s1[0], I.at(-2)[1] - s1[1]) : G.kirD ?? b.ac; h = [s1[0] - Math.sin(a) * (L - u), s1[1] - Math.cos(a) * (L - u)]; }
    const a = Math.atan2(b.x - h[0], b.z - h[1]); G.kirD = a; if (G.es) { const p = G.es.p, k = Math.min(1, dt * 9), x = kar(p.x, h[0], k), z = kar(p.z, h[1], k); p.hiz = kar(p.hiz || 0, Math.hypot(x - p.x, z - p.z) / Math.max(dt, .001), Math.min(1, dt * 6)); p.faz += p.hiz * dt * 2.9; p.x = x; p.z = z; p.ac = a; p.y = o.yuk(p.x, p.z); p.poz = 'dur'; p.tasi = 'omuz'; G.kirX = (b.x + p.x) / 2 - Math.cos(a) * .17; G.kirZ = (b.z + p.z) / 2 + Math.sin(a) * .17; G.kirY = (b.y + p.y) / 2 + 1.50; G.kirE = (b.y - p.y) / 4; } else { G.kirX = b.x - Math.sin(a) * 2.45; G.kirZ = b.z - Math.cos(a) * 2.45; const y1 = o.yuk(b.x - Math.sin(a) * 4.6, b.z - Math.cos(a) * 4.6) + .12, y0 = b.y + .78; G.kirY = (y0 + y1) / 2; G.kirE = (y0 - y1) / 4.4; }
  }

  // ---------- yarım yapının işi ----------
  /** Bu noktada rüzgârdan ve yağmurdan korunur mu: rüzgârlığın altı, duvarı ya da çatısı biten yapı */
  G.siper = (x, z) => { let d = false, t = false; for (const m of o.yapiM()) { const q = m.q, b = KB[q.t]; if (q.t !== 'ruzgarlik' && !PR.EVLER[q.t]) continue; if (Math.hypot(q.x - x, q.z - z) > b.r + (q.t === 'ruzgarlik' ? .6 : .4)) continue; const y = PR.siperNe(q.t, q.p); if (q.t === 'ruzgarlik' ? y.dam : y.duvar) d = true; if (y.dam) t = true; } return { duvar: d, dam: t }; };

  // ---------- mülk levhası ----------
  const LV = new Map();
  /** Yakındaki evlerin levhası asılır, uzaklaşınca kalkar. Levha evin kurulduğu çağın malzemesindendir */
  function levhalar(z) { const b = o.ben, g = new Set(); if (z < 60) for (const m of o.yapiM()) { const q = m.q, w = PR.EVLER[q.t]; if (!w || q.p !== undefined || Math.hypot(q.x - b.x, q.z - b.z) > 46) continue; const ad_ = m.komsu ? o.komsuAd(m.komsu) : S().ad, k = `${no(q)}|${q.t}|${ad_}|${q.e || 0}`; g.add(k); if (!LV.has(k)) LV.set(k, new Levha(sahne, golgeS, q, m.y, o.yapB(q).m, PR.mulkSoz(ad_), PR.levhaNe(q.t === 'cadir' ? 0 : KB[q.t].cag), o.yuk)); } for (const [k, L] of LV) if (!g.has(k)) { L.sil(); LV.delete(k); } }
  G.levha = () => [...LV.values()];

  // ---------- yapı yanındaki yazılar ----------
  const E = document.createElement('div'); E.id = 'santE'; document.body.append(E); let etK = ''; const TMZ = {};
  /** Yanına gelince kalan parçalar sayılır; evin çatısında sahibinin adı yazar */
  function etiket() {
    const b = o.ben, L = []; if (o.asama === 'oyun' && o.C.z < 40 && !o.kurma && !o.haritaMi() && !o.gv.kilitli()) {
      let en = null, eu = 9; for (const q of G.kalan()) { const u = uzakta(q); if (u < eu) { eu = u; en = q; } } if (en) { const M = mesh(en), w = PR.sayim(en.t, en.p), sr = new Set(PR.siradaki(en.t, en.p).map(v => v.m)); if (M) for (const m in w) { const bos = M.L.filter(v => v.m === m && !PR.konmus(en.p, v.no)), dolu = !bos.length, tk = no(en) + m; if (!dolu) delete TMZ[tk]; else if ((TMZ[tk] ??= en.kim && w[m][1] ? U.uT.value : -99) + 9 < U.uT.value) continue; const R = dolu ? M.L.filter(v => v.m === m) : bos; let x = 0, y = -1e9, z = 0; for (const v of R) { const c = M.orta[v.no]; x += c[0]; z += c[2]; y = Math.max(y, c[1]); } const d = dunya(en, M, [x / R.length, y + .25, z / R.length]), is = bos.length && bos.every(v => v.is) ? bos[0].is : null, si = is ? M.L.filter(v => v.is === is) : null; L.push([`m${m}`, d, is || m, is ? `${ad(is)} ${si.filter(v => PR.konmus(en.p, v.no)).length}/${si.length}` : `${ad(m)} ${w[m][0]}/${w[m][1]}`, dolu ? 'tm' : sr.has(m) ? 'sr' : '']); } }
      for (const m of o.yapiM()) { const q = m.q; if (!PR.EVLER[q.t] || q.p !== undefined) continue; const u = Math.hypot(q.x - b.x, q.z - b.z) - KB[q.t].r; if (u > 7) continue; L.push([`e${no(q)}`, [q.x, m.y + m.boy + .35, q.z], 'ev', PR.mulkSoz(m.komsu ? o.komsuAd(m.komsu) : S().ad), 'mulk']); }
    }
    const im = L.map(q => `${q[0]}|${q[3]}|${q[4]}`).join(); if (im !== etK) { etK = im; E.innerHTML = L.map(q => `<div class="snE ${q[4]}">${q[4] === 'mulk' ? s('ev') : e(q[2])}<b>${q[3]}</b></div>`).join(''); } G.etL = L;
  }
  function etiketYer() { const L = G.etL || [], K = E.children; const kon = L.length ? A.engelR().slice() : [], b = o.ben, bs = o.ekrana(b.x, b.y + 1.85, b.z), ay = o.ekrana(b.x, b.y + .2, b.z), bw = Math.max(26, (ay[1] - bs[1]) * .22); for (let i = 0; i < L.length && i < K.length; i++) { const d = L[i][1], [x, y, v] = o.ekrana(d[0], d[1], d[2]), k = K[i]; if (!v) { k.style.visibility = 'hidden'; continue; } const w = k.offsetWidth || 90, h = k.offsetHeight || 30; let X = kis(x - w / 2, 6, innerWidth - w - 6), Y = kis(y - h, G.ustP || 70, innerHeight * (X + w > innerWidth - 200 || X < 170 ? .56 : .66) - h); if (bs[2] && X < bs[0] + bw && X + w > bs[0] - bw && Y < ay[1] && Y + h > bs[1] - 8) { const sol = bs[0] - bw - w - 6, sag = bs[0] + bw + 6; X = sol > 6 && (x < bs[0] || sag + w > innerWidth - 6) ? sol : Math.min(sag, innerWidth - w - 6); } const Y0 = Y; let c = null; for (let t = 0; t < 9; t++) { c = kon.find(q => X < q[0] + q[2] + 4 && X + w + 4 > q[0] && Y < q[1] + q[3] + 3 && Y + h + 3 > q[1]); if (!c) break; Y = c[1] + c[3] + 4; } if (c || Y - Y0 > 190 || Y + h > innerHeight - 90) { k.style.visibility = 'hidden'; continue; } kon.push([X, Y, w, h]); k.style.visibility = ''; k.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`; } }

  // ---------- her karede ----------
  const kume = (m, k, x, y, z, d, ex = 0, ez = 0) => KM[m][k].koy(x, y, z, 1, d, .5, ex, ez);
  G.adim = (dt, t, fx, fz, z) => {
    if (!S()) return; if (G.tik) { const L = G.tik; while (L.length && L[0][0] < t) L.shift()[1](); if (!L.length) G.tik = null; } esAdim(dt); for (const u of [...G.usta]) { if (u.hal === 'es') continue; const d = u.q ? Math.hypot(u.q.x - o.ben.x, u.q.z - o.ben.z) : 0; if (d > 150) ustaUzak(u, dt); else ustaAdim(u, dt, t); }
    // sıradaki parça parlar
    const h = o.yakinE?.sant, sec = h && h.q.p !== undefined && !G.uc ? h : G.uc ? { q: G.uc.q, w: { no: G.uc.no } } : null, im = sec ? no(sec.q) + sec.w.no : ''; if (im !== G.secI) { if (G.secQ && G.secQ.p !== undefined) mesh(G.secQ)?.kur(G.secQ.p); G.secI = im; G.secQ = sec?.q || null; if (sec) mesh(sec.q)?.kur(sec.q.p, sec.w.no); }
    const nb = .5 + .5 * Math.sin(t * 3.4); for (const m of o.yapiM()) if (m.sn) { m.sn.uS.uHay.value.set(.34 + .22 * nb, .45, 1.2 + .3 * nb, 0); m.sn.uH.uHay.value.x = z > 30 ? .20 : .10; }
    // yığın: yer değişince yeniden dizilir
    if (G.kirli || (G.z -= dt) < 0) { G.kirli = false; G.z = .5; for (const m in KM) KM[m][0].bas(); if (z < 110) for (const q of S().yg) if (Math.hypot(q.x - fx, q.z - fz) < 100) { const dy = q.m === 'kutuk' ? .10 : q.m === 'kiris' ? .11 : q.m === 'kapi' ? .06 : .12, E_ = .9, ex = (o.yuk(q.x + E_, q.z) - o.yuk(q.x - E_, q.z)) / (2 * E_), ez = (o.yuk(q.x, q.z + E_) - o.yuk(q.x, q.z - E_)) / (2 * E_); kume(q.m, 0, q.x, o.yuk(q.x, q.z) + dy + ust(q), q.z, q.d, ex, ez); } for (const m in KM) KM[m][0].bit(z < 60); }
    // elde ve omuzda olanlar
    for (const m in KM) KM[m][1].bas(); if (z < 90) { const w = S().omuz, b = o.ben; if (w && !G.uc) { if (w.m === 'kiris') { if (G.kirX !== undefined) kume('kiris', 1, G.kirX, G.kirY, G.kirZ, G.kirD, Math.sin(G.kirD) * G.kirE, Math.cos(G.kirD) * G.kirE); } else { const p = G.eldeYer(), k = w.m === 'kutuk' ? .07 : 0; if (p && b.P) kume(w.m, 1, p[0], p[1], p[2], p[3], Math.sin(p[3]) * k, Math.cos(p[3]) * k); } } for (const u of G.usta) { const p = u.p; if (!u.tas || !p.a.visible || !p.P) continue; const om = p.tasi === 'omuz', y = om ? p.dunya(p.P[30] * 1.02, p.P[31] + .215, p.P[32] + .10) : p.dunya(0, p.P[7] + .14, p.P[8] + .36); kume(u.tas === 'kiris' ? 'kutuk' : u.tas, 1, y[0], y[1], y[2], (p.acC ?? p.ac) + (u.tas === 'kapi' ? 1.571 : 0), 0, 0); }
      const c = G.uc; if (c && c.kup) { const f = yum(.10, .86, (t - c.t0) / c.sn), yk = Math.sin(f * Math.PI) * .35, A_ = c.a, B_ = c.b, d = A_[3] + (() => { let q = fark(B_[3], A_[3]); if (c.m !== 'kapi' && Math.abs(q) > 1.571) q -= Math.sign(q) * Math.PI; return q; })() * f; kume(c.m, 1, kar(A_[0], B_[0], f), kar(A_[1], B_[1], f) + yk, kar(A_[2], B_[2], f), d); } } for (const m in KM) KM[m][1].bit(z < 40);
    if ((G.ez = (G.ez || 0) - dt) < 0) { G.ez = .2; etiket(); levhalar(z); } if (G.etL?.length) etiketYer(); if ((G.iz_ = (G.iz_ || 0) - dt) < 0) { G.iz_ = 2; if (S().imc) { if (Date.now() > S().imc.b) imeceBit('Gün bitti, elimize sağlık. Kalanı sen tamamlarsın.'); else imeceKur(); } }
  };
  /** Üst üste konan kütükler: altta başkası varsa üstüne biner */
  const ust = q => { let n = 0; for (const w of S().yg) { if (w === q) break; if (w.m === q.m && Math.abs(w.x - q.x) < .16 && Math.abs(w.z - q.z) < .16) n++; } return n * .2; };
  /** Sen yokken geçen emek parçaya döner */
  G.kredi = (ad, sn) => { let n = 0; for (let i = 0; i < 400; i++) { const q = o.yarSantiye(); if (!q) break; const w = PR.siradaki(q.t, q.p)[0]; if (!w) break; const e_ = PR.parcaEmek(w.is || w.m); if (sn < e_) break; sn -= e_; n++; q.p = PR.koyP(q.p, w.no); o.hareket('koyb', [no(q), { [w.is || w.m]: 1 }], () => { }); (q.kim ??= {})[ad] = (q.kim[ad] || 0) + 1; if (!PR.siradaki(q.t, q.p).length) bitir(q); } if (n) { G.kirli = true; for (const q of G.kalan()) mesh(q)?.kur(q.p); o.kaydet(true); } return n; };
  G.imeceKur = imeceKur; G.no = no; G.eksik = eksikSoz; G.mesh = mesh; G.dunya = dunya; G.parcaBul = parcaBul; G.ustaBirak = p => { const u = G.usta.find(u => u.p === p); if (u) { birakUsta(u); G.usta = G.usta.filter(w => w !== u); } };
  G.gir = () => { const w = S().omuz; if (w) { if (w.m === 'kiris') w.tek = 1; o.ben.tasi = PR.TASINAN[w.m].yer === 'omuz' && !w.tek ? 'omuz' : 'kucak'; } G.kirli = true; G.usta = []; imeceKur(); };
  return G;
}
