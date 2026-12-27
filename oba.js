// Oba: topluluğun oyundaki işleyişi. Köylüyü çağırma, kiler ve odun yığını, nüfusun hesabı, çağın dört şartı, eserde emek, akşam ateş başı,
// şölen, iki sınav (Büyük fırtına, Yanardağ) ve çağın açılışı. Kurallar cag.js'te; burada yalnız dünya, ekran ve ses vardır.
import { ESYA, SAKIN } from './veri.js?v=06bd192c';
import * as CG from './cag.js?v=06bd192c';
import * as PR from './parca.js?v=06bd192c';
import { bilgiNe } from './cagyolu.js?v=06bd192c';
import { s, kuc } from './simge.js?v=06bd192c';
const kis = (x, a, b) => x < a ? a : x > b ? b : x, fark = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), GUN = 24 * 6e4, SAYI = ['', 'Bir', 'İki', 'Üç', 'Dört', 'Beş', 'Altı', 'Yedi', 'Sekiz', 'Dokuz', 'On'];
/** Köylünün obadaki işi: azık getirir, odun yığar, su taşır, ötekiler eserde çalışır */
export const KOYLU_IS = { 0: 'azik', 4: 'azik', 10: 'azik', 13: 'azik', 1: 'odun', 3: 'su' }, IS_SOZ = { azik: 'azık getirir', odun: 'ateşe odun yığar', su: 'temiz su taşır', el: 'eserde çalışır' };
/** Köylünün bildiği, obaya taşıdığı hüner */
export const KOYLU_BIL = { 1: ['ates'], 7: ['yont', 'yesil'], 3: ['kuyu'], 4: ['tahil', 'tohum', 'ark'], 10: ['tahil', 'kayna'], 5: ['kerpic', 'comlek'], 13: ['keci'], 12: ['bez'], 0: ['kayna'], 11: ['ates'] };
/** Çağırınca ne der */
const GELIR = ['Ağlarımı toplar gelirim. Azığınız benden.', 'Baltamı omzuma vurur gelirim. Ateşiniz odunsuz kalmaz.', 'Ateşin varsa türkün de olsun. Geliyorum.', 'Kovalarım dolu gelir. Susuz kalmazsınız.', 'Tohumum da var, elim de. Geleyim.', 'Çamurdan ev yapılır, ev olunca oba olur. Geldim say.', 'Alışverişin iyisi komşulukla olur. Obana yazıl beni.', 'Taşın dilinden anlayan biri lazım size. Geliyorum.', 'Haritamda senin ateşine bir yer ayırmıştım zaten.', 'Seni ilk ben karşıladım, şimdi sen beni karşıla. Geliyorum.', 'Yaşlı kemiklerim sıcak ateş ister, masalım da çoktur. Gelirim oğul.', 'Ustura da makas da yanımda. Oban derli toplu olur.', 'İğnem ipliğim hazır. Üstünüz başınız benden sorulur.', 'Sürüyü yakına çekerim, sütümüz eksik olmaz. Gelirim.'];

export function obaKur(o, A, ses) {
  const S = () => o.S, O = () => S()?.oba, U = o.U, KB = o.kurB, G = { k: CG.KOY_K, f: null, hava: null, kul: 0, dag: 0, CG, tz: 0, sz: 0 }, no = q => `${q.x}:${q.z}`;
  const bul = id => S()?.yapi.find(q => q.t === id), bitti = id => !!S()?.yapi.some(q => q.t === id && q.p === undefined);
  G.cag = () => O()?.cag || 0; G.ad = () => O().ad; G.uyeMi = i => !!O()?.uye.some(q => q.no === i); G.yer = () => O()?.x == null ? null : [O().x, O().z];
  /** Kuruluş ateşi yanıyor mu: çemberi ve odunu dizilince yanar, beş dikili taş sonra gelir */
  G.ates = () => { const q = bul('kurulus'); return q && (q.p === undefined || PR.asamaTam(q.t, q.p, 0) && PR.asamaTam(q.t, q.p, 1)) ? q : null; };
  G.ambar = () => bitti('kambar'); G.kilerEn = () => G.ambar() ? 400 : 24;

  // ---------- nüfus, bilgi, eser ----------
  /** Obadaki herkes: sen, komşu oyuncular, çağrılan köylüler */
  G.kisi = () => { const q = O(), L = [{ ad: S().ad, tur: 'sen', yatak: S().yapi.some(y => PR.EVLER[y.t] && y.p === undefined), ac: S().can.tok <= 0 }]; for (const [id, k] of o.komsular()) if (k.oba === q.ad) L.push({ ad: k.ad, id, tur: 'oyuncu', yatak: k.yapi.some(y => PR.EVLER[y.t]), ac: false }); for (const u of q.uye) L.push({ ad: SAKIN[u.no].ad, is: KOYLU_IS[u.no] || 'el', no: u.no, tur: 'koylu', yatak: true, ac: !!u.ac }); for (const e of o.ekler) e.hane?.(L); return L; };
  G.nufus = () => CG.nufusSay(G.kisi());
  /** Obada bilinen hünerler: { hüner: bilenlerin adları } */
  G.bilen = () => { const r = {}, ek = (k, ad) => (r[k] ??= []).push(ad); for (const L of CG.BILGI_ID) for (const k of L) if (bilgiNe(k, S())) ek(k, 'Sen'); for (const u of O()?.uye || []) for (const k of KOYLU_BIL[u.no] || []) ek(k, SAKIN[u.no].ad); for (const e of o.ekler) e.bilen?.(ek); return r; };
  G.bilinen = () => new Set(Object.keys(G.bilen()));
  /** Çağın eseri: { es, q: yapının kaydı, oran, kal: kalan saniye } */
  G.eser = () => { const es = CG.ESER[G.cag()], q = bul(es.id) || null; return { es, q, oran: !q ? 0 : q.p === undefined ? 1 : PR.oranP(q.t, q.p, q.em), kal: q ? PR.kalanSn(q.t, q.p, q.em) : PR.toplamSn(es.id) }; };
  G.sart = () => { const n = performance.now(); if (G.sartK && n - G.sartZ < 700) return G.sartK; G.sartZ = n; return G.sartK = CG.sartlar(O(), { nufus: G.nufus().n, bilinen: G.bilinen(), eser: G.eser().oran }); };
  G.taze = () => { G.sartK = null; };

  // ---------- kilitler ----------
  /** Bu yapı neden kurulamaz. x, z verilirse yeri de bakılır */
  G.olmaz = (b, x, z) => { const q = O(), var_ = q.x !== null; if (b.id === 'kurulus') return bul('kurulus') ? 'Obanın ateşi zaten var' : ''; if (b.eser && bul(b.id)) return bitti(b.id) ? 'Bu eser bitti' : 'Eser zaten başladı'; if (b.ortak && b.id !== 'kuyu' && bul(b.id)) return 'Obada bir tane yeter'; return CG.kilit(b, q.cag, G.bilinen(), x === undefined ? { oba: var_, toprak: true } : { oba: var_, toprak: CG.toprakta(q, x, z) }); };
  G.toprakR = () => CG.toprakR(G.cag());

  // ---------- köylüyü obaya çağırma ----------
  /** İlk dördü tanış olunca gelir, sonrakiler ahbap olunca */
  G.cagirOlmaz = i => { if (G.uyeMi(i)) return 'Obanda yaşıyor'; if (!G.ates()) return 'Önce kuruluş ateşini yak'; if (!o.tanisMi(i)) return 'Önce tanış'; if (O().uye.length >= 4 && o.dostB(i) < 1) return 'Ahbap olunca gelir'; return ''; };
  G.cagir = i => {
    const n = G.cagirOlmaz(i); if (n) { ses.hata(); return A.bildir(n + '.'); } const q = O(), p = o.sakin().find(p => p.no === i); q.uye.push({ no: i, t: Date.now() }); G.taze(); ses.nisan(); if (p) A.konus(p, GELIR[i]); const c = q.uye.length + 1; o.gunluk(`${SAKIN[i].ad} obana katıldı. ${SAYI[c] || c} kişisiniz.`);
    A.bildir(`${SAKIN[i].ad} obana katıldı: ${IS_SOZ[KOYLU_IS[i] || 'el']}.${(KOYLU_BIL[i] || []).length ? ` Bildiği: ${KOYLU_BIL[i].map(k => kuc(bilgiNe.AD[k])).join(', ')}.` : ''}`, 'nisan', 6200); o.kaydet(true); A.tazele();
  };
  G.cikar = i => { const q = O(); if (!G.uyeMi(i)) return; q.uye = q.uye.filter(u => u.no !== i); const p = o.sakin().find(p => p.no === i); if (p?.oba) birak(p); G.taze(); A.bildir(`${SAKIN[i].ad} evine döndü.`); o.gunluk(`${SAKIN[i].ad} obadan ayrıldı.`); o.kaydet(true); A.tazele(); };

  // ---------- kiler ve odun yığını ----------
  /** Kilere konabilecek yemekler: [eşya, kaç tane, biri kaç öğün] */
  G.kilerL = () => Object.keys(S().env).filter(k => ESYA[k]?.t === 'yiyecek' && CG.ogunNe(ESYA[k].kul?.tok || 0)).map(k => [k, S().env[k], CG.ogunNe(ESYA[k].kul.tok)]);
  G.kilerYakin = () => { const b = o.ben; return S().yapi.some(q => q.p === undefined && (q.t === 'kambar' && Math.hypot(q.x - b.x, q.z - b.z) < 6.5) || q.t === 'kurulus' && Math.hypot(q.x - b.x, q.z - b.z) < 9); };
  G.kilerKoy = (k, n) => { const q = O(), d = CG.ogunNe(ESYA[k]?.kul?.tok || 0), yer = Math.floor((G.kilerEn() - q.az + .001) / d); n = Math.min(n, S().env[k] || 0, yer); if (n < 1) return A.bildir(yer < 1 ? G.ambar() ? 'Ambar doldu.' : 'Ateş başındaki kiler doldu. Daha çoğu için ambar kurun.' : 'Elinde yok.'); if (!G.kilerYakin()) return A.bildir('Kiler kuruluş ateşinin başında, yanına git.'); let ok = false; o.hareket('kil', [k, n], () => { ok = o.harca({ [k]: n }); }); if (!ok) return; q.az += n * d; ses.birak?.() ?? ses.topla(); doy(); G.taze(); A.bildir(`Kilere ${n * d} öğün koydun.`); o.kaydet(); A.tazele(); };
  G.odunKoy = n => { const q = O(), yer = 60 - q.odun, m = Math.min(n, yer, S().env.odun || 0); if (m < 1) return A.bildir(yer < 1 ? 'Odun yığını tamam, altmış odun var.' : 'Heybende odun yok.'); let ok = false; o.hareket('yig', [m], () => { ok = o.harca({ odun: m }); }); if (!ok) return; q.odun += m; ses.vur('odun'); G.taze(); A.bildir(`Ateşin yanına ${m} odun yığdın. Yığında ${q.odun} odun var.`); o.kaydet(); A.tazele(); };
  /** Aç kalanlar kilerde öğün bulunca doyar */
  const doy = () => { const q = O(); for (const u of q.uye) if (u.ac && q.az >= 1) { q.az--; delete u.ac; } };
  /** Zaman yalnız sen oyundayken işler: kişi başı üç günde bir öğün, azık getirenler günde birer öğün */
  function kilerAdim(ms) {
    const q = O(); if (!q.uye.length) return; const kul = q.sn?.hal === 'surer' && q.sn.id === 'yanardag'; if (kul) { const n = Math.min(Date.now(), q.sn.son); q.az = Math.max(0, q.az - G.nufus().L.length * CG.KUL_OGUN * Math.max(0, n - (q.sn.yz ?? q.sn.bas)) / (q.sn.son - q.sn.bas)); q.sn.yz = n; return; } /* sen yokken de yenir */
    q.ac += ms; q.ur = (q.ur || 0) + ms; if (q.ur >= GUN) { q.ur -= GUN; let a = 0; for (const u of q.uye) { const w = KOYLU_IS[u.no]; if (w === 'azik') a++; else if (w === 'odun') q.odun = Math.min(60, q.odun + 2); } q.az = Math.min(G.kilerEn(), q.az + a); doy(); G.taze(); }
    if (q.ac >= CG.OGUN_ARA) { q.ac -= CG.OGUN_ARA; let ac = 0; for (const u of q.uye) if (q.az >= 1) { q.az--; delete u.ac; } else { u.ac = 1; ac++; } G.taze(); if (ac) A.bildir(`Kiler boş: obada ${ac} kişi aç kaldı. Aç kalan nüfustan sayılmaz.`, 'kotu', 6200); }
  }
  /** Şölen: on öğünlük sofra. Bir gün boyunca konuklar da gelir, eserde yardım bir buçuk kat olur */
  G.solenOlmaz = () => { const q = O(); return !G.ates() ? 'Önce kuruluş ateşini yak' : q.sol > Date.now() ? 'Şölen sürüyor' : q.sn?.hal === 'surer' ? 'Sınav sürerken şölen olmaz' : q.az < 10 ? 'Kilerde on öğün gerek' : ''; };
  G.solen = () => { const n = G.solenOlmaz(); if (n) { ses.hata(); return A.bildir(n + '.'); } const q = O(); q.az -= 10; q.sol = Date.now() + GUN; ses.kemence?.(); G.taze(); A.bildir('Şölen başladı. Bir gün boyunca konuklar da eserde çalışır.', 'nisan', 6200); o.gunluk('Ateşin başında şölen kurdunuz.'); for (const p of o.sakin()) if (o.tanisMi(p)) o.dostEk?.(p.no, 1); o.kaydet(true); A.tazele(); };
  G.solenMi = () => (O()?.sol || 0) > Date.now();

  // ---------- eserde emek ----------
  /** Eserin başında seninle çalışan köylüler */
  G.yardimL = q => (o.gs?.usta || []).filter(u => u.q === q && u.tur === 'eser' && Math.hypot(u.p.x - q.x, u.p.z - q.z) < KB[q.t].r + 6);
  G.yardimK = q => Math.min(CG.YARDIM_EN + (G.solenMi() ? 2 : 0), G.yardimL(q).length) * CG.YARDIM * (G.solenMi() ? 1.5 : 1);
  /** Emek parçasına çalışılan saniyeyi işler. Döner: parçaya yazılan saniye. Eserde günün sınırı vardır */
  G.emekHiz = (q, w) => { const b = KB[q.t], e = q.em?.[w.no] || 0, eser = b.eser && b.id !== 'kurulus', L = eser ? G.yardimL(q) : (o.gs?.usta || []).filter(u => u.q === q), el = PR.elNe(w, e, 1 + L.length), g = eser ? CG.emekNe(O().em, S().ad, CG.gercekGun(Date.now())) : 1; return { ...el, eller: 1 + L.length, gun: g, toplam: g * el.hiz * (1 + (eser ? G.yardimK(q) : L.length * .5)) }; };
  G.emekYaz = (q, w, sn) => { const h = G.emekHiz(q, w); if (KB[q.t].eser && q.t !== 'kurulus') { const es = CG.ESER.find(e => e.id === q.t), say = CG.emekYaz(O().em, S().ad, sn, CG.gercekGun(Date.now()), CG.santiyeGun(es)); return say * h.hiz * (1 + G.yardimK(q)); } return sn * h.toplam; };
  /** Eserin başına en çok dört köylü gelir; dikerken beş el olur */
  function eserCagir() { const { q } = G.eser(), gs = o.gs; if (!gs) return; const L = gs.usta.filter(u => u.tur === 'eser'), b = o.ben, u = q && q.p !== undefined && q.t !== 'kurulus' ? Math.hypot(q.x - b.x, q.z - b.z) - KB[q.t].r : 1e9; if (u > 30 || G.f || o.saat() < 5.5 || o.saat() > 21) { if (L.length && (u > 60 || G.f || o.saat() > 21)) for (const w of L) gs.ustaBirak(w); return; } const en = CG.YARDIM_EN + (G.solenMi() ? 2 : 0); if (L.length >= en) return; for (const p of o.sakin()) { if (L.length + gs.usta.filter(u => u.tur === 'eser' && !L.includes(u)).length >= en) break; if (p.usta || !(G.uyeMi(p.no) || G.solenMi() && o.tanisMi(p)) || p.no === 10 || G.uyeMi(p.no) && KOYLU_IS[p.no] === 'azik' && O().uye.length > 6) continue; if (p.oba) birak(p); yakinla(p, q); gs.ustaEkle(p, q, 'eser'); } for (const p of o.ekSor('eserde') || []) { if (gs.usta.filter(u => u.tur === 'eser').length >= en) break; if (!p.usta) { yakinla(p, q); gs.ustaEkle(p, q, 'eser'); } } }

  // ---------- köylünün taşı ve akşam ateş başı ----------
  /** Gözden uzaktaki köylünün yolu kısalır: obanın kırk beş metre dışında belirir, oradan yürüyerek gelir */
  const YAKIN = 45, gorur = (x, z) => { const b = o.ben, d = Math.hypot(x - b.x, z - b.z); return d < 24 || d < 110 && Math.cos(Math.atan2(x - b.x, z - b.z) - o.C.yaw - Math.PI) > .3; };
  const yakinla = (p, q) => { if (Math.hypot(p.x - q.x, p.z - q.z) < YAKIN + 20 || gorur(p.x, p.z)) return false; const a0 = Math.atan2(p.x - q.x, p.z - q.z); for (const d of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.1]) { const y = o.KT.yakinBos(q.x + Math.sin(a0 + d) * YAKIN, q.z + Math.cos(a0 + d) * YAKIN, .35, o.kara, 6); if (y && !gorur(y[0], y[1])) { p.x = y[0]; p.z = y[1]; p.yol = null; return true; } } return false; };
  /** Yoldaki yardımcılar gözden çıkınca yaklaşır, işine baştan yönelir */
  function yolKisalt() { for (const u of o.gs?.usta || []) if ((u.tur === 'tas' || u.tur === 'eser') && u.q && !u.tas && yakinla(u.p, u.q)) { u.hal = 'bos'; u.yn = undefined; u.no = -1; } }
  const birak = p => { p.oba = null; p.yol = null; p.tasi = null; p.poz = p.poz0; if (!p.rota) o.gonder(p, p.x0 ?? p.x, p.z0 ?? p.z, () => { p.ac = p.ac0; }); };
  /** Obaya katılan, kendi taşını kucağında getirip ateşin çevresine diker */
  function tasGetir() { const q = bul('kurulus'), gs = o.gs; if (!q || q.p === undefined || !gs || !G.ates()) return; const kon = new Set(Object.values(q.kend || {})), yol = gs.usta.filter(u => u.tur === 'tas'), bos = PR.siradaki(q.t, q.p).filter(w => w.kisi); if (bos.length - yol.length <= (kon.has(S().ad) ? 0 : 1)) return; const u = O().uye.find(u => !kon.has(SAKIN[u.no].ad) && !yol.some(y => y.p.no === u.no)); if (!u) return; const p = o.sakin().find(p => p.no === u.no); if (!p || p.usta) return; if (p.oba) birak(p); yakinla(p, q); gs.ustaEkle(p, q, 'tas'); }
  /** Ateşin çevresindeki oturma yeri: dikili taşların arası. Beşten çoksa ikişer, ondan çoksa arkada ikinci sıra */
  G.oturYer = (q, i, n, r_) => { const ark = i >= 10, k = ark ? i - 10 : i, u = Math.PI / 2 + (k % 5) / 5 * 6.2832 + (ark ? (k % 10 < 5 ? -.26 : .26) : n > 5 ? (k < 5 ? -.21 : .21) : 0), r = r_ || (ark ? 3.6 : 2.2), a = Math.cos(u) * r, c = Math.sin(u) * r, co = Math.cos(q.d || 0), si = Math.sin(q.d || 0); return [q.x + co * a + si * c, q.z + co * c - si * a]; };
  /** Akşam olunca oba ateşin çevresinde oturur; şölende herkes gelir */
  function aksam() {
    const q = G.ates(), sa = o.saat(), v = q && !G.f && (sa >= 18.6 && sa < 22.8 || G.solenMi()) && Math.hypot(q.x - o.ben.x, q.z - o.ben.z) < 240; const L = o.sakin().filter(p => !p.usta && (G.uyeMi(p.no) || G.solenMi() && o.tanisMi(p)));
    if (!v) { for (const p of o.sakin()) if (p.oba?.tur === 'aksam') birak(p); return; } let i = 0; for (const p of L) { const [x, z] = G.oturYer(q, i++, L.length); if (p.oba) continue; if (p.x0 === undefined && !p.rota) { p.x0 = p.x; p.z0 = p.z; } p.sur = 1.5; yakinla(p, q); p.oba = { tur: 'aksam', hal: 'git' }; o.gonder(p, x, z, () => { if (!p.oba) return; p.oba.hal = 'otur'; p.ac = Math.atan2(q.x - p.x, q.z - p.z); p.poz = p.no === 2 ? 'saz' : 'otur'; }); }
  }

  // ---------- sınav ----------
  const HABER = { firtina: ['Büyük fırtına geliyor', 'Gökte halka var, kuşlar içeri uçuyor. Ateşin yanına odun yığın, rüzgârlık kurun.'], yanardag: ['Dağ uğulduyor', 'Toprak titriyor, dağın ucundan duman çıkıyor. Kilere azık yığın, kuyudan su çekin.'] };
  G.kalan = () => { const n = O()?.sn; return !n ? 0 : Math.max(0, (n.hal === 'surer' ? n.son : n.bas) - Date.now()); };
  function sinavBak() {
    const q = O(), sa = o.saat(), st = G.sart(); if (!st.uc) G.tamZ = 0; else G.tamZ ||= Date.now() + 4e4; const ol = { uc: st.uc && (Date.now() > G.tamZ || !!q.sn), k: G.k, burada: true, gece: sa >= 21 && sa < 22.4, sabah: sa >= 5 && sa < 14, tuttu: q.sn?.id === 'yanardag' ? q.az > 0 : !G.f || G.f.kor > 0 }, r = CG.sinavAdim(q, Date.now(), ol); if (!r) return; const id = q.sn.id, ad = CG.SINAV.find(s => s.id === id).ad; G.taze();
    if (r === 'haber') { const h = HABER[id]; ses.gurle?.(.35); A.bildir(`${h[0]}. ${h[1]}`, 'nisan', 9000); o.gunluk(`${h[0]}: üç şart tamam, sınavın haberi geldi.`); }
    else if (r === 'surer') { if (id === 'firtina') firtinaBasla(); else { ses.gurle?.(1); o.C.sars = 2.4; A.bildir('Yanardağ patladı. Altı gün kül yağacak, stokla yaşayacaksınız.', 'kotu', 9000); o.gunluk('Yanardağ patladı, gökten kül yağıyor.'); } }
    else if (r === 'kaldi') { firtinaBit(); ses.hata(); A.bildir(id === 'firtina' ? 'Ateş söndü. Külünü toplayın, odununuzu yığın; on sekiz gün sonra yeniden deneyeceksiniz.' : 'Kiler boşaldı. Oba külün altında aç kaldı; on sekiz gün sonra yeniden deneyeceksiniz.', 'kotu', 9000); o.gunluk(`${ad} sınavını geçemediniz. Çağınız yerinde duruyor.`); }
    else if (r === 'gecti') { firtinaBit(); if (id === 'yanardag') kulGecti(q); if (CG.cagAc(q, Date.now())) cagAcildi(); }
    o.kaydet(true); A.tazele();
  }
  /** Kül altında ekin büyümez: yanardağın süresi kadar gecikir */
  const kulGecti = q => { for (const y of S().yapi) if (y.t === 'tarla' && y.ek) y.ek += Math.min(Date.now() - y.ek, Math.max(0, (q.sn?.son || 0) - (q.sn?.bas || 0))); };
  function cagAcildi() { const c = G.cag(), ad = CG.CAGLAR[c]; G.taze(); ses.can?.(); o.gunluk(`${ad} çağı başladı.`); A.cagPerde?.(c); }
  G.cagAcildi = cagAcildi;

  // ---- fırtına gecesi
  function firtinaBasla() { const q = G.ates(); if (!q) return; G.f = { kor: 100, sn: 0, toh: (O().gec.at(-1)[1] % 97) + (O().sn.kez || 0), kz: 0, q, sim: 6, govde: 0 }; G.hava = 3; A.bildir('Fırtına başladı. Kuruluş ateşine koş, sabaha kadar söndürmeyin!', 'kotu', 8000); o.gunluk('Büyük fırtına koptu.'); ses.gurle?.(1); for (const p of o.sakin()) if (p.oba) birak(p); A.sinavSerit?.(true); }
  function firtinaBit() { if (!G.f) return; G.f = null; G.hava = null; for (const p of o.sakin()) if (p.oba?.tur === 'firtina') birak(p); A.sinavSerit?.(false); }
  /** Oyun yeniden açıldığında yarım kalan gece baştan başlar */
  G.devam = () => { const n = O()?.sn; if (n?.id === 'firtina' && n.hal === 'surer') { n.hal = 'haber'; n.bas = Math.min(n.bas, Date.now()); } };
  const siperVar = q => S().yapi.some(y => y.t === 'ruzgarlik' && y.p === undefined && Math.hypot(y.x - q.x, y.z - q.z) < 6.5);
  /** Esintinin geldiği yanda, ateşe yakın mı duruyor */
  G.yelde = () => { const f = G.f, b = o.ben; if (!f) return false; const u = Math.hypot(b.x - f.q.x, b.z - f.q.z); return u < 3.6 && Math.abs(fark(Math.atan2(b.x - f.q.x, b.z - f.q.z), f.e?.yon || 0)) < 1.0; };
  G.siperOl = v => { if (G.f) G.f.govde = v ? U.uT.value : 0; };
  G.odunAt = () => { const f = G.f, q = O(), k = (S().env.odun || 0) > 0 ? 'odun' : q.odun > 0 ? 'yigin' : (S().env.dal || 0) > 0 ? 'dal' : null; if (!f || !k) return A.bildir('Atacak odun kalmadı!', 'kotu'); if (k === 'yigin') q.odun--; else { let ok = false; o.hareket('yig', [1], () => { ok = o.harca({ [k]: 1 }); }); if (!ok) return; } f.kor = Math.min(100, f.kor + CG.KOR_VER[k === 'yigin' ? 'odun' : k]); f.at = U.uT.value; ses.vur('odun'); };
  function firtinaAdim(dt, t) {
    const f = G.f; if (!f) return; const q = f.q; f.sn += dt; f.e = CG.esintiNe(f.sn, f.toh); f.siper = siperVar(q); const g = f.govde && t - f.govde < .9 && G.yelde(); f.kor = Math.max(0, f.kor - CG.korIn(f.e, 1, f.siper, g) * dt);
    if (f.e.uyari && f.uy !== Math.floor(f.sn / 44)) { f.uy = Math.floor(f.sn / 44); A.titre?.(16); ses.gurle?.(.4); } const L = o.sakin().filter(p => p.oba?.tur === 'firtina' && p.oba.hal === 'basta'); f.el = L.length; f.kz += dt * Math.min(CG.KOR_EL, L.length); if (f.kz >= CG.KOR_ARA && O().odun > 0 && f.kor < 96) { f.kz = 0; O().odun--; f.kor = Math.min(100, f.kor + CG.KOR_VER.odun); f.at = t; const p = L[Math.floor(Math.random() * L.length)]; if (p) { p.poz = 'ver'; p.oba.z = t + 1.6; } }
    for (const p of L) if (p.oba.z && t > p.oba.z) { p.oba.z = 0; p.poz = 'dur'; } if (t > f.sim) { f.sim = t + 7 + Math.random() * 13; G.simsek = 1; ses.gurle?.(.5 + Math.random() * .5, .3 + Math.random() * 1.6); } if (f.govde && t - f.govde > .9) f.govde = 0;
  }
  /** Fırtınada oba ateşin başına koşar */
  function firtinaTopla() { const f = G.f; if (!f) return; const q = f.q; let i = 0; for (const u of O().uye) { const p = o.sakin().find(p => p.no === u.no); if (!p || i >= 6) continue; const [X, Z] = G.oturYer(q, i++, 5, i > 5 ? 2.9 : 1.92), a = Math.atan2(Z - q.z, X - q.x); if (p.oba) continue; if (p.usta) o.gs.ustaBirak(p.usta); if (p.x0 === undefined && !p.rota) { p.x0 = p.x; p.z0 = p.z; } p.sur = 4.2; p.oba = { tur: 'firtina', hal: 'git' }; if (Math.hypot(p.x - q.x, p.z - q.z) > 90) { p.x = q.x + Math.cos(a) * 26; p.z = q.z + Math.sin(a) * 26; } o.gonder(p, X, Z, () => { if (!p.oba) return; p.oba.hal = 'basta'; p.poz = 'dur'; p.ac = Math.atan2(q.x - p.x, q.z - p.z); }); } }

  // ---------- iş tuşu: kuruluş ateşinin başı ----------
  /** Ateşin başındayken yapılacak iş. bak: yakinNe'nin seçicisi */
  G.hedef = bak => {
    const q = G.ates(); if (!q) return; const b = o.ben, u = Math.hypot(q.x - b.x, q.z - b.z); if (G.f) { if (u > 4.6) return; const yel = G.yelde() && (G.f.e?.bora > 0 || G.f.e?.uyari), at = { soz: 'Odun at', ik: 'odun', yap: () => o.elIsi({ poz: 'ver', sn: 1.1, an: .6, f: G.odunAt }) }, si = { soz: 'Siper ol', ik: 'y_ruzgarlik', yap: () => { b.ac = Math.atan2(q.x - b.x, q.z - b.z); o.elIsi({ poz: 'siper', sn: .5, an: .1, tut: 1, f: () => G.siperOl(1), iptal: () => G.siperOl(0) }); } }; return bak(-2, 6, () => ({ tur: 'ates5', ad: `Kor ${Math.ceil(G.f.kor)}`, ...(yel ? si : at), yer: [q.x, q.z, .9], r: 1.6, no: 'kurulusF' + (yel ? 1 : 0), yan: yel ? at : si })); }
  };
  G.sinavYaz = () => { const f = G.f; if (!f) return null; const sa = o.saat(), k = sa >= 21 ? 29 - sa : 5 - sa; return { kor: f.kor, kal: k, el: f.el || 0, odun: O().odun, bora: f.e?.bora > 0, uyari: !!f.e?.uyari, yon: f.e?.yon || 0, siper: f.siper }; };

  // ---------- her karede ----------
  G.kur = () => { const q = O(); if (!q) return; const k = bul('kurulus'); if (k) { q.x = k.x; q.z = k.z; } G.devam(); G.taze(); };
  /** Yeni kuruluş ateşi yerini belirler */
  G.yerKoy = q => { const w = O(); w.x = q.x; w.z = q.z; w.t0 = Date.now(); w.ad = `${PR.iyelik(S().ad)} obası`; G.taze(); };
  G.adim = (dt, t) => {
    if (!S() || o.asama !== 'oyun') return; firtinaAdim(dt, t); const kulH = O().sn?.hal === 'surer' && O().sn.id === 'yanardag' ? 1 : 0; G.kul += (kulH - G.kul) * Math.min(1, dt / 14); if (G.kul < .002 && !kulH) G.kul = 0; { const sn = O().sn, h = sn?.id === 'yanardag' ? sn.hal === 'surer' ? 1 : sn.hal === 'haber' ? .34 : 0 : 0; G.dag += (h - G.dag) * Math.min(1, dt / (h > G.dag ? 5 : 40)); if (h && t > (G.ugul || 0)) { G.ugul = t + 45 + Math.random() * 70; if (G.ugulV) { ses.gurle?.(.22 + .3 * h, .6); o.C.sars = Math.max(o.C.sars || 0, .22 + .5 * h); } G.ugulV = 1; } } if (G.simsek > 0) G.simsek = Math.max(0, G.simsek - dt * 3.2);
    if ((G.tz += dt) < 1) return; const g = G.tz; G.tz = 0; kilerAdim(g * 1000); if (++G.sz % 2 === 0) { sinavBak(); eserCagir(); tasGetir(); yolKisalt(); } if (G.sz % 3 === 0) { if (G.f) firtinaTopla(); else aksam(); }
  };
  void s; return G;
}
