// Pazar yeri: muhtarın tezgâhı, yere serilen sergiler, serginin başına gelen müşteriler, sikke basma ve taş döşeme.
// Sayılar ve kurallar para.js'tedir; burada yürüyen, görünen ve kaydedilen taraf durur.
import { ESYA, SAKIN, hash } from './veri.js?v=1a83c4df';
import * as PA from './para.js?v=1a83c4df';
import { BOYA, YUN } from './dokuma.js?v=1a83c4df';
import { iyelik, TASINAN } from './parca.js?v=1a83c4df';
import { sergiCiz, Yerli, tasYerleri, tasCiz } from './pazar3d.js?v=1a83c4df';
import { Kalip, M as M4, sabitMesh } from './yapi.js?v=1a83c4df';
import { Levha, levhaCiz, LEVHA_Y } from './parca3d.js?v=1a83c4df';
import { THREE } from './temel.js?v=1a83c4df';
import { tarih } from './takvim.js?v=1a83c4df';
import { kuc, iye } from './simge.js?v=1a83c4df';
const kis = (x, a, b) => x < a ? a : x > b ? b : x, hx = r => '#' + r.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
/** Köy meydanına göre yerler: [sağ, ileri, dönüş]. dev: muhtarın tezgâhı, ben: senin sergin, koy: günün üç köylüsü */
export const PAZAR_YER = { dev: [-1.5, -7.7, 0], darp: [1.02, -7.35, -.35], ben: [3.05, -6.55, -.20], koy: [[-4.95, -6.65, .34], [-6.75, -4.55, .82], [5.3, -7.95, -.30]] };
export const MUHTAR = 9, TUCCAR = 6;
/** Tezgâhın başında sayılmak için uzaklık */
const YAKIN = 5.2, ALAN = 16;

export function pazarKur(o, A, ses, sahne, golgeS, h_) {
  const [KX, KZ] = o.W.koy, S = () => o.S, E = () => o.S.eko, yer = ([a, b, d]) => ({ x: KX + a, z: KZ + b, d }), DEVY = yer(PAZAR_YER.dev), BENY = yer(PAZAR_YER.ben), KOYY = PAZAR_YER.koy.map(yer), DARY = yer(PAZAR_YER.darp);
  const G = { PA, DEVY, BENY, KOYY, mus: null, sira: [], gunL: [], tas: null, say: 0 }, z_ = t => tarih(t, h_.sifir()), saatT = t => z_(t).saat, gunT = t => z_(t).no, uz = q => Math.hypot(q.x - o.ben.x, q.z - o.ben.z), mal = i => o.sakinMal(i);
  const on = q => [q.x + Math.sin(q.d) * 1.35, q.z + Math.cos(q.d) * 1.35], sikD = (n, m) => `${n} ${kuc(ESYA[m].ad)}`;
  const M = { s: [null, null], im: ['', ''], lv: [null, null, null, null], tas: null, tasN: -1, tasA: null };
  const son = () => { o.kaydet(true); G.kirli = true; A.tazele(); };
  G.pazarda = () => Math.hypot(o.ben.x - (KX + 1), o.ben.z - (KZ - 5)) < ALAN; G.devde = () => uz(DEVY) < YAKIN; G.bende = () => uz(BENY) < YAKIN;
  /** Köylüye ödenen para onun kesesine girer */
  G.ode = (i, m) => { if (m > 0) { E().k[i] += m; ses.para(m); PA.yaz(E(), Date.now(), 'al', '', 1, -m, SAKIN[i].ad); } }; G.kese = () => S().kese || 0; G.acik = () => o.tanisMi(MUHTAR); G.muhtar = MUHTAR; /** Buranın ödeme birimi: muhtarın olduğu köyde sikke. Kendi obanın pazarı açılınca obanın çağı döner */ G.cag = () => 5; G.PAZ_T = TUCCAR;
  /** Bugün pazara mal indirenler: Derya hep oradadır, üç köylü sırayla gelir */
  G.bugun = () => { const g = gunT(Date.now()); if (G.bg !== g) { G.bg = g; const L = []; for (let j = 0; L.length < 3 && j < 60; j++) { const i = Math.floor(hash(g, j, 77) * SAKIN.length); if (i !== TUCCAR && i !== MUHTAR && i !== 0 && !L.includes(i)) L.push(i); } G.gunL = L; } return G.gunL; };
  /** Köylünün satılık malları ve bugünkü fiyatları: [{ k, n, f, b }] */
  G.malL = i => { const m = mal(i), g = gunT(Date.now()); return Object.keys(m).filter(k => m[k] > 0 && PA.satilir(k)).map(k => ({ k, n: m[k], f: PA.koyluFiyat(E(), i, k, g), b: PA.adet(k) })); };
  G.kimde = k => { let en = null; for (let i = 0; i < SAKIN.length; i++) { if (!(mal(i)[k] > 0) || !PA.satilir(k)) continue; const f = PA.koyluFiyat(E(), i, k, gunT(Date.now())), t = o.tanisMi(i); if (!en || t > en.t || t === en.t && f < en.f) en = { i, f, b: PA.adet(k), t, n: mal(i)[k] }; } return en; };
  /** Köylü şimdi nerede satıyor: pazarda mı, kendi yerinde mi; yanında mısın */
  G.satYer = i => { const j = G.bugun().indexOf(i), p = o.sakin()[i]; if (i === TUCCAR || j >= 0) return { pazar: 1, yakin: G.pazarda(), x: j >= 0 ? KOYY[j].x : p.x, z: j >= 0 ? KOYY[j].z : p.z }; return { pazar: 0, yakin: Math.hypot(p.x - o.ben.x, p.z - o.ben.z) < 9, x: p.x, z: p.z }; };

  // ---------- alışveriş ----------
  const elde = k => TASINAN[k] ? (S().omuz?.m === k ? 1 : 0) : S().env[k] || 0; G.elde = elde;
  const elden = (k, n) => TASINAN[k] ? (o.gs.elBosalt(), true) : o.harca({ [k]: n });
  const eline = (k, n, x, z) => { if (TASINAN[k]) for (let i = 0; i < n; i++) o.gs.yereKoy(k, x + .3 * i, z + .4 + .3 * i, .4); else o.kazan(k, n, true); };
  /** Devlete satış. Döner: eline geçen mangır */
  G.devSat = (k, n) => { n = Math.min(n, elde(k)); if (!G.acik() || !G.devde()) return 0; if (E().kasa < 1) { A.bildir('Kasada para bitti, muhtar şimdi alamıyor.'); return 0; } const r = PA.devAl(E(), k, n); if (!r) { A.bildir(`En az ${sikD(PA.enAz(E(), k), k)} getir, azına para düşmüyor.`); return 0; } o.hareket('pds', [k, r.n], () => { elden(k, r.n); o.kazan('mangir', r.top, true); }); PA.yaz(E(), Date.now(), 'dsat', k, r.n, r.top, 'Devlet'); S().ist.satis = (S().ist.satis || 0) + 1; o.xpVer('tuccar', 4); ses.para(r.top); el('ver'); if (r.n < n) A.bildir(`Kasada ancak ${sikD(r.n, k)} için para vardı.`); G.soz(MUHTAR, r.fazla > 0 ? 'Rafa sığmayanı yola sayarız, boşa gitmez.' : null); son(); return r.top; };
  G.devAl = (k, n) => { if (!G.acik() || !G.devde()) return 0; const e = E(), h = PA.hakNe(e, k, 'ben'); if (h < 1) { A.bildir(e.stok[k] ? 'Bu maldan üç ayda en çok üç tane alabilirsin.' : 'Rafta kalmadı.'); return 0; } const r = PA.devSat(e, k, n, 'ben', G.kese()); if (!r) { A.bildir('Paran yetmiyor.'); return 0; } o.hareket('pda', [k, r.n], () => { o.harca({ mangir: r.top }); eline(k, r.n, ...on(DEVY)); }); PA.yaz(e, Date.now(), 'dal', k, r.n, -r.top, 'Devlet'); ses.para(r.top); el('al'); son(); return r.n; };
  /** Köylüden alış. Döner: alınan adet */
  G.al = (i, k, lot) => { const y = G.satYer(i); if (!y.yakin) return 0; const e = E(), r = PA.koyluSat(e, i, k, lot, mal(i), G.kese(), gunT(Date.now()), Date.now()); if (!r) { A.bildir(mal(i)[k] > 0 ? 'Paran yetmiyor.' : 'Bitmiş, başkası almış.'); return 0; } o.hareket('pka', [i, k, r.n], () => { o.harca({ mangir: r.top }); eline(k, r.n, y.x, y.z); }); PA.yaz(e, Date.now(), 'al', k, r.n, -r.top, SAKIN[i].ad); o.tanis(i); o.dostArt(i, 1, 't'); S().ist.takas++; S().ist.pazar = (S().ist.pazar || 0) + 1; o.xpVer('tuccar', 8); ses.para(r.top); el('al'); o.nisanBak(); son(); return r.n; };
  G.bas = n => { n = Math.min(n, S().env.gumus || 0); if (n < 1 || !G.acik() || !G.devde()) return; const x = DARY.x - o.ben.x, z = DARY.z - o.ben.z; o.ben.ac = Math.atan2(x, z); o.elIsi({ poz: 'cekic', sn: 1.9, an: 1.2, on: 1, f: () => { const v = PA.bas(E(), n); o.hareket('pbs', [n], () => { o.harca({ gumus: n }); o.kazan('mangir', v, true); }); PA.yaz(E(), Date.now(), 'bas', 'gumus', n, v, 'Darphane'); ses.cekic(); ses.para(v); A.bildir(`${n} gümüşten ${PA.paraY(v)} çıktı. ${PA.paraY(n * PA.BASIM_PAY)} devletin payı.`, 'seviye', 4600); o.gunluk(`${n} gümüşü sikkeye bastırdın.`); son(); } }); };
  const el = poz => { if (!S().is && !o.ben.yol && o.ben.poz === 'dur') o.pozVer(uz(DEVY) < 3 ? 'al' : 'topla', 1.2); };
  let sozZ = 0; G.soz = (i, y) => { const p = o.sakin()[i], t = o.U.uT.value; if (!p || !y || t < sozZ || !p.a.visible || Math.hypot(p.x - o.ben.x, p.z - o.ben.z) > 14) return; sozZ = t + 9; A.konus(p, y); };

  // ---------- senin sergin ----------
  G.sergi = () => E().srg; G.sergiN = () => E().srg.filter(e => e.n > 0).length;
  /** Mal sergiye konur. f: bir partinin fiyatı; is: [mal, adet] istenirse takastır */
  G.koy = (k, n, f, is) => { const e = E(); n = Math.min(Math.floor(n), elde(k)); if (!PA.satilir(k) || n < 1) return false; if (!G.bende()) { A.bildir('Mal koymak için serginin başında olmalısın.'); return false; } const b = is ? Math.min(n, PA.adet(k)) : PA.adet(k), ay = e.srg.find(q => q.k === k && !!q.is === !!is && (is ? q.is[0] === is[0] && q.is[1] === is[1] && q.b === b : q.b === b)); if (!ay && G.sergiN() >= PA.SERGI_EN) { A.bildir(`Serginde ${PA.SERGI_EN} çeşit var, yer kalmadı.`); return false; } const no = ay?.no ?? e.no; o.hareket('psk', [no, k, n, is ? 0 : f, b], () => elden(k, n)); if (ay) { ay.n += n; if (!is) ay.f = Math.max(1, Math.round(f)); } else e.srg.push({ no: e.no++, k, n, f: is ? 0 : Math.max(1, Math.round(f)), b, t: Date.now(), ...(is ? { is: [is[0], Math.max(1, Math.round(is[1]))], gel: 0 } : {}) }); ses.bez(); if (!S().ist.sergi) { S().ist.sergi = 1; o.gunluk('Pazar yerine ilk sergini serdin.'); } el('ver'); son(); return true; };
  G.fiyat = (no, f) => { const q = E().srg.find(q => q.no === no); if (!q || q.is) return; q.f = Math.max(1, Math.round(f)); o.hareket('psf', [no, q.f], () => { }); son(); };
  /** Kalan malı ve takasla gelen karşılığı heybene alır */
  G.geri = no => { const e = E(), q = e.srg.find(q => q.no === no); if (!q || !G.bende()) return false; if (q.n > 0) { o.hareket('psg', [no, q.n], () => eline(q.k, q.n, ...on(BENY))); q.n = 0; } G.gelAl(q); PA.sergiTopla(e); ses.topla(); son(); return true; };
  G.gelAl = q => { if (!(q.gel > 0)) return; const n = q.gel; o.hareket('pst', [q.no, n], () => o.kazan(q.is[0], n, true)); q.gel = 0; };
  /** Tasta biriken para keseye geçer */
  G.kasaAl = () => { const e = E(), n = e.tk; let g = 0; for (const q of e.srg) if (q.gel > 0) { g += q.gel; G.gelAl(q); } if (n > 0) { e.tk = 0; o.hareket('pks', [n], () => o.kazan('mangir', n, true)); ses.para(n); } PA.sergiTopla(e); if (n || g) { el('al'); A.bildir(`${n ? PA.paraY(n) : ''}${n && g ? ' ve ' : ''}${g ? `${g} parça mal` : ''} aldın.`); son(); } return n; };

  // ---------- müşteriler ----------
  const bosta = p => !p.usta && !p.oba && !p.yol && p.poz0 !== 'olta' && Math.hypot(p.x - BENY.x, p.z - BENY.z) < 95, gorunur = () => o.C.z < 60 && uz(BENY) < 42;
  const satildi = (i, r, k) => { S().ist.satis = (S().ist.satis || 0) + 1; o.xpVer('tuccar', 6); const p = o.sakin()[i]; if (gorunur()) { ses.para(r.top || 6); o.isaretUcan?.(k, r.n); } if (o.tanisMi(i)) o.dostArt(i, 1, 't'); if (G.bende() || uz(BENY) < 60) A.bildir(r.top ? `${o.adi(p)}, ${sikD(r.n, k)} aldı. Tasa ${PA.paraY(r.gec)} girdi.` : `${o.adi(p)}, ${sikD(r.n, k)} alıp ${sikD(r.m, r.id)} bıraktı.`); G.kirli = true; o.kaydet(); A.tazele(); };
  const anSat = (i, t) => { const e = E(), m = PA.musteriSec(e, i, t); if (m) { const r = PA.sergiSat(e, m.e, m.lot, i, t); if (r) satildi(i, r, m.e.k); return !!r; } const q = PA.takasSec(e, i, mal(i), t); if (q) { mal(i)[q.is[0]] -= q.is[1]; q.n -= q.b; q.gel = (q.gel || 0) + q.is[1]; e.doy[i + q.k] = t; satildi(i, { n: q.b, id: q.is[0], m: q.is[1] }, q.k); return true; } return false; };
  const donus = p => { p.usta = null; p.yol = null; if (p.rota) { p.bek = 1; return; } p.poz = p.poz0; o.gonder(p, p.x0 ?? p.x, p.z0 ?? p.z, () => { p.ac = p.ac0; }); };
  const yolla = i => { const p = o.sakin()[i]; if (p.x0 === undefined && !p.rota) { p.x0 = p.x; p.z0 = p.z; } const [x, z] = on(BENY); p.usta = { hal: 'musteri', tur: 'mus' }; p.sur = 1.5; p.poz = 'dur'; G.mus = { p, i, hal: 'git', t: o.U.uT.value }; if (!o.gonder(p, x + (hash(i, 3) - .5) * .9, z, () => { if (G.mus?.p !== p) return; G.mus.hal = 'bak'; G.mus.t = o.U.uT.value; p.ac = BENY.d + Math.PI; p.poz = 'dur'; })) { G.mus = null; donus(p); } };
  function musteriAdim() {
    const m = G.mus, t = o.U.uT.value; if (!m) return; const p = m.p; if (p.usta?.tur !== 'mus') { G.mus = null; return; } if (m.hal === 'git') { if (t - m.t > 70) { G.mus = null; donus(p); } return; }
    if (m.hal === 'bak' && t - m.t > 2.2) { m.hal = 'al'; m.t = t; const e = E(), n = Date.now(), s = PA.musteriSec(e, m.i, n), q = s ? null : PA.takasSec(e, m.i, mal(m.i), n); m.s = s; m.q = q; if (s || q) { p.poz = 'topla'; const k = (s?.e || q).k; A.konus(p, s ? [`Şu ${kuc(ESYA[k].ad)} işime yarar.`, `${ESYA[k].ad} lazımdı, iyi denk geldi.`, 'Parasını tasa bıraktım, bereketli olsun.'][Math.floor(t) % 3] : `Karşılığını bıraktım, ${kuc(ESYA[k].ad)} benim.`); } else { const L = e.srg.filter(q => !q.is && q.n > 0).map(q => [q, PA.oran(e, q, m.i)]).sort((a, b) => a[1] - b[1])[0]; A.konus(p, L && L[1] > 1.25 ? `${ESYA[L[0].k].ad} biraz pahalı geldi.` : ['Güzelmiş, başka sefere.', 'Bakıp geçiyorum, hayırlı işler.', 'Bugün bana göre bir şey yok.'][Math.floor(t) % 3]); m.hal = 'don'; } }
    else if (m.hal === 'al' && t - m.t > 1.7) { const e = E(), n = Date.now(); if (m.s) { const r = m.s.e.n > 0 && PA.sergiSat(e, m.s.e, m.s.lot, m.i, n); if (r) satildi(m.i, r, m.s.e.k); } else if (m.q && m.q.n >= m.q.b) { const q = m.q; mal(m.i)[q.is[0]] -= q.is[1]; q.n -= q.b; q.gel = (q.gel || 0) + q.is[1]; e.doy[m.i + q.k] = n; satildi(m.i, { n: q.b, id: q.is[0], m: q.is[1] }, q.k); } m.hal = 'don'; m.t = t; }
    else if (m.hal === 'don' && t - m.t > 1.2) { G.mus = null; donus(p); }
  }
  G.musteriYolla = yolla; G.anSat = anSat;

  // ---------- taş döşeme ----------
  G.tasYer = () => { const L = tasL(), n = E().on.n; return n < L.length && E().on.m >= PA.TAS_DEG ? L[n] : null; };
  const tasL = () => G.tas ??= tasYerleri(PA.TAS_EN, (a, b) => { const X = KX + a, Z = KZ + b; if (Math.hypot(a, b) < 3.95 || (a - .6) ** 2 / 78 + (b + 3.4) ** 2 / 20 > 1 && !(a > 3.4 && a < 7.6 && b > -4 && b < 4.2) || o.yuk(X, Z) < 1.6 || h_.mesafe(X, Z) < .42) return false; for (const q of [DEVY, BENY, ...KOYY]) { const x = X - q.x, z = Z - q.z, c = Math.cos(q.d), s = Math.sin(q.d), u = c * x - s * z, v = s * x + c * z; if (Math.abs(u) < (q === DEVY ? 1.95 : 1.32) && v > (q === DEVY ? -1.7 : -.95) && v < (q === DEVY ? 1.18 : .92)) return false; } return Math.hypot(X - DARY.x, Z - DARY.z) > .75; }, -.2, -5.6);
  const dose = () => { const q = G.tasYer(); if (!q) return; const x = KX + q.x, z = KZ + q.z, u = Math.hypot(x - o.ben.x, z - o.ben.z), is = () => { o.ben.ac = Math.atan2(x - o.ben.x, z - o.ben.z); o.elIsi({ poz: 'cekic', sn: PA.TAS_SN, an: PA.TAS_SN - .4, on: 1, tut: 1, f: () => { const v = PA.doseBen(E()); if (!v) return; o.hareket('pdo', [v], () => o.kazan('mangir', v, true)); G.yev = (G.yev || 0) + v; PA.yaz(E(), Date.now(), 'yev', '', 1, v, 'Döşeme'); S().ist.dose = (S().ist.dose || 0) + 1; ses.tas?.(); ses.para(v); A.ucan?.('mangir', v, o.ekrana(x, o.yuk(x, z) + .5, z)); if (E().on.n >= PA.TAS_EN) { A.bildir('Pazar yerinin taşı bitti.', 'seviye', 5200); o.gunluk('Pazar yerinin son taşını koydun.'); } G.kirli = true; o.kaydet(); A.tazele(); } }); }; if (u > 1.25) o.git(x + (o.ben.x - x) / u * .8, z + (o.ben.z - z) / u * .8, is); else is(); };
  /** Omzunda yükle tezgâhın önündeysen iş tuşu satar */
  G.yuklu = () => { const w = S().omuz?.m; if (!w || !G.acik()) return null; const [x, z] = on(DEVY); return Math.hypot(x - o.ben.x, z - o.ben.z) > 1.9 ? null : { tur: 'el', ad: 'Devlet tezgâhı', soz: 'Sat', ik: w, yer: [DEVY.x, DEVY.z, 1.9], r: 1.8, no: 'pzyuk' + w, yan: { soz: 'Yere bırak', ik: w, yap: () => o.gs.birak() }, yap: () => { ses.tik(); A.pazarAc('muhtar'); A.EY.pzSec('dsat', w); } }; };
  /** İş tuşunun hedefleri */
  G.hedef = bak => {
    const b = o.ben; if (Math.hypot(b.x - KX, b.z - KZ) > 26) return; const d = uz(DEVY), w = S().omuz?.m;
    if (d < 4.4) { const [x, z] = on(DEVY), u = Math.hypot(x - b.x, z - b.z); bak(u - .6, 2.2, () => ({ tur: 'el', ad: 'Devlet tezgâhı', soz: G.acik() ? 'Alışveriş' : 'Bak', ik: 'mangir', yer: [DEVY.x, DEVY.z, 1.9], r: 1.8, no: 'pzdev', yap: () => { ses.tik(); A.pazarAc('muhtar'); } })); }
    { const [x, z] = on(BENY), u = Math.hypot(x - b.x, z - b.z), e = E(), p = e.tk > 0 || e.srg.some(q => q.gel > 0); if (u < 2.6) bak(u - .7, 1.7, () => ({ tur: 'el', ad: 'Sergin', soz: p ? 'Parayı al' : 'Mal koy', ik: p ? 'mangir' : 'takas', yer: [BENY.x, BENY.z, .9], r: 1.3, no: 'pzben' + (p ? 1 : 0), yan: p ? { soz: 'Mal koy', ik: 'takas', yap: () => { ses.tik(); A.pazarAc('sergi'); } } : null, yap: () => { if (p) G.kasaAl(); else { ses.tik(); A.pazarAc('sergi'); } } })); }
    G.bugun().forEach((i, j) => { const q = KOYY[j], [x, z] = on(q), u = Math.hypot(x - b.x, z - b.z); if (u < 2.6) bak(u - .5, 1.7, () => ({ tur: 'el', ad: o.tanisMi(i) ? `${iyelik(SAKIN[i].ad)} sergisi` : `${iyelik(SAKIN[i].is)} sergisi`, soz: 'Bak', ik: 'takas', yer: [q.x, q.z, .9], r: 1.3, no: 'pzk' + i, yap: () => { ses.tik(); A.pazarAc('pazar', i); } })); });
    if (d > 2.9 && !w && G.acik()) { const q = G.tasYer(); if (q) { const x = KX + q.x, z = KZ + q.z, u = Math.hypot(x - b.x, z - b.z); if (u < 3.4) bak(u + .2, 2.4, () => ({ tur: 'koy', ad: `Pazar yeri döşeniyor, ${E().on.n}/${PA.TAS_EN}`, soz: 'Taş döşe', ik: 'tas', yer: [x, z, .5], r: .8, no: 'pzt' + E().on.n, yap: dose })); } }
  };

  // ---------- görünüş ----------
  const renk = ad => { let h = 7; for (const c of ad) h = (h * 31 + c.charCodeAt(0)) % 9973; const a = h % 7, b = (a + 1 + Math.floor(h / 7) % 6) % 7; return [hx(BOYA[a]), hx(BOYA[b])]; }, imza = (L, tk) => L.map(q => q.k + (q.n > 0 ? 1 : 0)).join() + '|' + Math.min(18, Math.ceil(tk / 6));
  const LVY = [-1.16, .42], levhaYer = q => { const c = Math.cos(q.d), s = Math.sin(q.d), [a, b] = LVY; return { x: q.x + c * a + s * b, z: q.z + c * b - s * a, d: q.d, yalin: 1 }; };
  /** Bir sergiyi levhasıyla ortak kalıba çizer; O: kalıbın yeri */
  const sergiKoy = (K, O, { q, L, ad, tk }) => { const y0 = o.yuk(q.x, q.z), c = Math.cos(q.d), s = Math.sin(q.d), n = Math.min(18, Math.ceil(tk / 6)), w = levhaYer(q), [, ly, , , en] = LEVHA_Y.sergi; K.it(M4(q.x - O.x, y0 - O.y, q.z - O.z, q.d)); sergiCiz(K, L.filter(e => e.n > 0), renk(ad), (a, b) => o.yuk(q.x + c * a + s * b, q.z + c * b - s * a) - y0, n); K.cek(); K.it(M4(w.x - O.x, o.yuk(w.x, w.z) - .02 - O.y, w.z - O.z, w.d)); levhaCiz(K, en, ly, 1, 'ahsap'); K.cek(); };
  /** g 0: senin sergin, g 1: günün üç köylüsü tek parça. Yalnız malı değişen yeniden çizilir */
  function kurS(g, S_) { const im = S_.map(q => imza(q.L, q.tk) + q.ad + q.tanis).join('/'); if (M.im[g] === im) return; M.im[g] = im; M.s[g]?.sil(); const q0 = S_[0].q, O = { x: q0.x, y: o.yuk(q0.x, q0.z), z: q0.z }; M.s[g] = new Yerli(sahne, golgeS, K => S_.forEach(q => sergiKoy(K, O, q)), O.x, O.y, O.z, 0); S_.forEach((q, i) => { const j = g ? i + 1 : 0, yz = `${iyelik(q.tanis ? q.ad : SAKIN.find(p => p.ad === q.ad)?.is || q.ad)} sergisi`; if (M.lv[j]?.yz === yz) return; M.lv[j]?.sil(); const l = new Levha(sahne, golgeS, { ...levhaYer(q.q), }, O.y, 'sergi', yz, 'ahsap', o.yuk); l.yz = yz; M.lv[j] = l; }); G.yeni = 1; }
  function gorunus() {
    const e = E(), g = G.bugun(); kurS(0, [{ q: BENY, L: e.srg, ad: S().ad || 'Adsız', tk: e.tk, tanis: 1 }]); kurS(1, g.map((i, j) => ({ q: KOYY[j], L: G.malL(i), ad: SAKIN[i].ad, tk: 30 + (E().k[i] % 60), tanis: o.tanisMi(i) })));
    if (!M.tas) { const L = tasL(), K = new Kalip(); G.tasV = tasCiz(K, L, (a, b) => o.yuk(KX + a, KZ + b)); M.tas = sabitMesh(sahne, null, K, new THREE.Vector3(KX, 0, KZ), 1, true); M.tasN = -1; } const n = Math.min(e.on.n, tasL().length); if (n !== M.tasN) { M.tasN = n; for (const p of M.tas.L) p.g.setDrawRange(0, n * G.tasV); }
  }
  G.yerler = koy => { for (const q of [BENY, ...KOYY]) koy(q.x, q.z, .62); };
  let taz = 0, tik = 0;
  G.adim = (dt, t) => {
    musteriAdim(); if ((tik += dt) > 1) { tik = 0; const n = Date.now(), L = PA.ekoAdim(E(), n, { saat: saatT, gun: gunT, mal, canli: 1 }); for (const q of L.slice(-2)) { const p = o.sakin()[q.i]; if (G.mus || !E().srg.some(e => e.n > 0)) { if (!G.mus) anSat(q.i, n); continue; } if (gorunur() && bosta(p)) yolla(q.i); else anSat(q.i, n); } if (G.bg !== gunT(n)) G.kirli = true; if (E().on.n !== M.tasN) G.kirli = true; }
    const d = Math.hypot(o.ben.x - KX, o.ben.z - KZ), v = o.C.z < 190 && d < 130; if (v !== G.gor) { G.gor = v; G.kirli = true; } if (v && G.kirli && t > taz) { G.kirli = false; taz = t + .25; gorunus(); } const g = v && o.C.z < 60, y = v && o.C.z < 26; if (g !== M.g || y !== M.y || G.gv !== v || G.yeni) { M.g = g; M.y = y; G.gv = v; G.yeni = 0; for (const q of M.s) q?.goster(v, g); for (const l of M.lv) l?.goster(v && o.C.z < 26); M.tas?.goster(v, false); }
  };
  /** Kayıt açılınca: sen yokken geçen sürenin pazarı yürür, olanlar deftere geçer */
  G.gir = () => { const n = Date.now(), y = !!S().eko; S().kese = Math.max(0, Math.floor(S().kese || 0)); S().eko = PA.ekoTemiz(S().eko, n, S().kese); const e = E(), t0 = e.t, L = PA.ekoAdim(e, n, { saat: saatT, gun: gunT, mal }); G.mus = null; G.kirli = true; if (y && L.length) { const p = L.reduce((a, q) => a + (q.gec || 0), 0), s = `Sen yokken sergine ${L.length} müşteri geldi${p ? `, tasında ${PA.paraY(e.tk)} birikti` : ''}.`; o.gunluk(s); if (n - t0 > 3e5) setTimeout(() => A.bildir(s, 'seviye', 6200), 2600); } };
  G.durum = () => ({ M, tasL });
  return G;
}
