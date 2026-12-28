// Gövde: beden kurallarının (beden.js) oyundaki işleyişi. Yorulma ve yorgun düşme, soluk, üşüme, yara, mide, su içme ve doldurma, uyku, uyanma, ev sandığı.
import * as BD from './beden.js?v=55cd969a';
import { ESYA } from './veri.js?v=55cd969a';
import { DUS, dusEgri } from './insan.js?v=55cd969a';
import { kuc, sureY } from './simge.js?v=55cd969a';
const kis = (x, a, b) => x < a ? a : x > b ? b : x, yum = (a, b, x) => { x = kis((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

export function govdeKur(o, A, ses) {
  const S = () => o.S, C = o.C, U = o.U, G = { sen: null, dus: null, uyk: null, ist: 0, zem: 1, soguk: 0, sicak: 0, ates: 1e9, calis: '', cz: 0, sol: 0, solZ: 0, dokZ: 0, kayZ: 0, ogur: 0, ogZ: 0, ick: null, hasta: 0, oz: 0, uyr: {} };
  const kg = k => ESYA[k]?.kg || 0, bed = () => S().bed, can = () => S().can;
  /** Aynı söz peş peşe söylenmez */
  const uyar = (k, y, sn = 90, tur = '') => { const t = U.uT.value; if (t < (G.uyr[k] ?? -1e9)) return; G.uyr[k] = t + sn; A.bildir(y, tur); };

  // ---------- çevre: zeminin hızı, soğuk, ateş ----------
  /** Saniyede dört kez bakılır, araya yumuşak geçilir */
  function cevre(dt) {
    if ((G.cz -= dt) > 0) return; G.cz = .25; const b = o.ben, k = o.dugum(b.x, b.z), W = o.W, yol = W.Q2[k * 4 + 2] > 100, kar = W.Q1[k * 4 + 2] > 128, gec = U.uN.value, yag = o.hava.r;
    G.zemH = o.guverte(b.x, b.z) ? 1 : kar ? .75 : yol ? 1.15 : W.H[k] < 1.6 ? .88 : yag > .5 ? .9 : 1; G.ates = 1e9; for (const q of o.istasyonlar()) if (q[0] === 'ates' || q[0] === 'demirci') G.ates = Math.min(G.ates, Math.hypot(q[1] - b.x, q[2] - b.z));
    G.sicak = G.ates < 7 ? 1 : 0; const T = o.iklim?.t ?? 16; let s = T < 5 ? Math.max(kar ? 2.4 + 1.6 * gec : 0, 5.6 * yum(5, -20, T)) : kar ? 3 + 2 * gec : yag > .5 && gec > .5 ? 2.4 : W.H[k] > 70 && gec > .5 ? 2 : 0; if (s) { const K = S().kus; s -= K.bas === 'kalpak' ? 1.6 : K.bas && K.bas !== 'hasir' ? .6 : 0; if (K.el === 'mesale' && o.mesYan > .4) s -= .8; if (evYakin(4)) s = 0; else if (s) { const sp = o.gs.siper(b.x, b.z); if (sp.dam && !kar && yag > .5) s *= .4; if (sp.duvar) s *= .45; } } G.soguk = G.sicak ? 0 : Math.max(0, s);
  }
  /** Yürüyüşe zeminin, hastalığın ve yorgunluğun etkisi */
  G.hizK = () => { const c = can(), b = bed(); return G.zem * (b.mide > 0 ? .65 : 1) * (b.us > BD.USUR ? .92 : 1) * (c.din < BD.TITRE ? .9 : 1) * (G.sen ? .5 : 1) * (G.ogur > 0 ? .15 : 1) * (o.gs?.hizK() ?? 1); };
  G.isK = () => (bed().mide > 0 ? .6 : 1) * (can().tok < 25 ? .8 : 1);
  /** Koşamaz: mide bozukken, 42 kilonun üstünde, sendelerken */
  G.kosmaz = () => !!o.ekSor('olmaz', 'kos') || bed().mide > 0 || !!S().omuz || o.yukK.i >= 3 || !!G.sen;
  G.kilitli = () => !!(G.dus || G.uyk || G.soru || G.otL > 0 || o.ekler.length && o.ekSor('kilitli')); G.mesgul = () => G.kilitli();

  // ---------- her adımda ----------
  G.adim = (dt, t) => {
    const s = S(), c = s.can, b = s.bed, ben = o.ben; cevre(dt); G.zem += (G.zemH - G.zem) * Math.min(1, dt * 3); if (G.otL > 0) G.otL -= dt; if (G.uyk) return uykuAdim(dt); if (G.soru) return;
    const gid = ben.hiz > .3 && !G.dus, y = o.yukK; let m, gd = false; if (G.dus) m = BD.MET.otur; else if (ben.binek) m = ben.hiz > .5 ? BD.MET.kurek : BD.MET.otur; else if (gid) { m = BD.metHiz(Math.max(G.ist, 1)); gd = true; } else if (G.calis) m = BD.MET[G.calis] || 3; else if (o.elIs) m = BD.MET.topla; else m = ben.poz === 'otur' || o.uretCalisir ? BD.MET.otur : BD.MET.dur;
    const din0 = c.din; BD.bedenAdim(c, b, { m: BD.efor(m, y.t, gd), ks: y.su * ((o.iklim?.t ?? 16) > 33 ? 2 : (o.iklim?.t ?? 16) > 27 ? 1.45 : 1), soguk: G.soguk, sicak: G.sicak, yorul: (G.calis && b.nef <= 0 ? 1.35 : 1) * (o.dst?.yorul() || 1) }, dt); if (G.ates < .95 && !G.dus && !ben.binek) { c.din = Math.max(0, c.din - BD.ATES_SN * dt); uyar('yan', 'Ateş yakıyor, geri çekil.', 6); }
    if ((G.oz += dt) > 1) { const dk = G.oz / 60; G.oz = 0; if (gid) { BD.ozGelis(b, 'day', dk * (m > 5 ? 2 : 1)); BD.ozGelis(b, 'dik', dk * .7); if (y.t > 20) BD.ozGelis(b, 'guc', dk * .6); } if (G.calis && G.calis !== 'el') { BD.ozGelis(b, 'guc', dk * (m > 5 ? 1 : .3)); BD.ozGelis(b, 'day', dk * .5); } if (G.calis === 'el' || G.calis === 'imece') BD.ozGelis(b, 'el', dk); }
    belirti(c, b, ben, dt, t, gid, y); mideAdim(c, b, ben, dt, t); if (G.dus) return dusAdim(dt, t); dokul(dt, ben, gid);
    if (G.sen) { G.sen.t += dt; G.sap = Math.sin(t * 3.1) * .55; if (ben.poz === 'otur' && c.din > 0) G.sen = null; else if (G.sen.t >= G.sen.sn) { G.sen = null; dusBasla(); } } else { G.sap = 0; if (c.din <= 0 && din0 >= 0 && !ben.at && !ben.binek && ben.poz !== 'otur') { if (b.ek?.otur) { o.elIptal(); if (s.is) o.isiBirak(true); o.tusBirak(true); o.durt(ben); ben.hiz = 0; c.din = .5; G.otL = 3.4; o.pozVer('otur'); A.bildir('Dizlerin tutmadı, oturdun. Soluklan, biraz sonra kalkarsın.', '', 5200); return; } const sn = BD.dusmeSn(); if (sn) { G.sen = { t: 0, sn }; o.elIptal(); if (s.is) o.isiBirak(true); A.titre?.([30, 60, 30]); } else dusBasla(); } }
  };
  /** Çizgiden önce beden söyler: soluk sesi, inip kalkan omuz, kararan kenar */
  function belirti(c, b, ben, dt, t, gid, y) {
    const az = kis((50 - c.din) / 38, 0, 1), kos = gid && G.ist > 3 ? kis((G.ist - 3) / 5, .25, .8) : 0, nef = G.calis ? kis(1 - b.nef, 0, 1) * .8 : 0; G.sol += (Math.max(az, kos, nef, y.i > 1 && gid ? .35 : 0) - G.sol) * Math.min(1, dt * .7);
    ben.zemin = Math.abs(ben.y - o.yuk(ben.x, ben.z)) < .06 ? o.yuk : null;
    if (!G.dus) ben.yor = G.sol; ben.yukE = G.ogur > 0 ? 1.5 : ben.binek ? 0 : [0, .25, .7, 1, 1.15][y.i]; ben.hal = G.sen ? 'sendele' : b.mide > 0 ? 'karin' : ''; if (G.sol > .34 && !G.uyk && (G.solZ -= dt) < 0) { ses.nefes?.(G.sol, ben.g.c); G.solZ = 6.283 / (1.5 + 3.4 * G.sol); }
  }

  // ---------- yorgun düşme ----------
  /** Dökülen yük: malzemeler yere saçılır, bohçada bekler. Hepsi: kuşak ve giydikleri dışında ne varsa. Döner: bohçanın kaydı */
  function dok(hepsi) {
    const s = S(), ust = ustunde(), L = Object.keys(s.env).filter(k => ESYA[k] && (hepsi ? !ust.has(k) : ESYA[k].t === 'malzeme' && kg(k) * s.env[k] >= 1.5)); if (!L.length) return null; const m = {}; for (const k of L) m[k] = s.env[k]; return o.bohcala(m, hepsi);
  }
  const ustunde = () => { const s = S(), L = [...Object.values(s.kus), ...s.kusak, 'sandal', 'kayik'].filter(Boolean); return new Set(L.includes('su') || L.includes('hamsu') ? [...L, ...Object.keys(BD.KAP)] : L); };
  G.dusur = () => { if (!G.dus) { G.sen = null; dusBasla(); } };
  function dusBasla() {
    const s = S(), c = s.can, b = s.bed, ben = o.ben; o.elIptal(); o.gs.birak(1); if (s.is) o.isiBirak(); o.durt(ben); o.tusBirak(true); ben.hiz = 0; o.pozVer('dur'); A.kapat(true, 1); const kalkmaz = b.ust <= BD.TAV_EN + .6, dost = !kalkmaz && o.dostYakin?.(16), su = (s.env.su || 0) > 0 || !!dost, k = dost ? .42 : 1;
    const B = [[2.2, 4.2], [su ? 3.9 * k : 4.4, DUS.yat2], [2.4, DUS.otur], [(su ? 4.6 : 5.6) * k, DUS.otur + .01], [2 * k, DUS.otur + .02], [su ? 3.8 : 1.6, DUS.otur + .03], [3, DUS.son]], bas = []; let a = 0; for (const q of B) { bas.push(a); a += q[0]; }
    G.dus = { t: 0, B, bas, son: a, kalkmaz, dost, su, dok: 0, ic: 0, zh: C.zh }; ben.dusF = 0; ben.alet && ben.tut(null);
    C.sabit = { y: 1.15, asagi: 0 }; C.zh = kis(C.zh, 4.4, 6.2); c.din = 0; s.ist.dus = (s.ist.dus || 0) + 1; A.dusEkran?.(1, 'Yorgun düştün', kalkmaz ? 'Gözün kararıyor.' : 'Soluklan. Kalkınca yarı dinçsin.'); A.titre?.(90); ses.dus?.(); if (dost) dostGel(dost); o.gunluk('Yorgun düştün.');
  }
  /** Yakındaki dost su verip kaldırır, sahne yarıya iner */
  function dostGel(p) { const b = o.ben, d = Math.hypot(p.x - b.x, p.z - b.z) || 1; p.sur0 = p.sur; p.sur = 4.4; const v = () => { p.ac = Math.atan2(b.x - p.x, b.z - p.z); p.poz = 'ver'; p.pozZ = U.uT.value + 5; A.konus(p, 'Dur, yavaş. Bir yudum su iç.'); p.sur = p.sur0; }; if (d < 1.9 || !o.gonder(p, b.x + (p.x - b.x) / d * 1.5, b.z + (p.z - b.z) / d * 1.5, v)) v(); }
  function dusAdim(dt, t) {
    const q = G.dus, s = S(), c = s.can, ben = o.ben; q.t += dt; const u = q.t, [, , B2, B3, B4, B5, B6] = q.bas; ben.dusF = dusEgri(u, q.B); const yt = kis((ben.dusF - 2) / 1.8, 0, 1) * (1 - kis((ben.dusF - DUS.yat2) / 1.1, 0, 1)); c.din = 0;
    if (!q.dok && u > 1.15) { q.dok = 1; const m = dok(q.kalkmaz); if (m) { q.boh = m; ses.dokul?.(); } } const kol = (a, b, h = 2.4) => kis(Math.min((u - a) * h, (b - u) * h), 0, 1); ben.dusEl = { diz: kis(Math.min((u - B2 - 1) * 1.3, (B6 + .3 - u) * 2.4), 0, 1), sil: kol(B4, B5), ic: q.su ? kol(B5 + .2, B6 - .1) : 0 }; ben.yor = u > B2 && u < B6 ? 1 : .55;
    if (q.su) { const el = u > B5 + .1 && u < B6 - .1 ? kapEl() || 'testi' : null; if (ben.alet !== el) ben.tut(el); if (!q.ic && u > B5 + 1.6) { q.ic = 1; if (!q.dost) o.hareket('-', 0, () => o.harca({ su: 1 })); c.su = Math.min(100, c.su + BD.OLCEK_SU); ses.su(); } }
    C.sabit.y = 1.15 - .45 * yt; C.yawh += dt * .035; C.sus = 1; if (q.kalkmaz && u > 4.2) { G.dus = null; ben.dusF = undefined; ben.dusEl = null; C.sabit = null; C.zh = q.zh; A.dusEkran?.(0); return kalkamadi(q); }
    if (u >= q.son) { G.dus = null; ben.dusBit(); ben.tut(null); o.elAyar(); C.sabit = null; C.zh = q.zh; c.din = Math.max(1, s.bed.ust * .5); if (G.sol > .5) G.sol = .5; A.dusEkran?.(0); o.pozVer('dur'); o.kaydet(); if (q.boh) A.bildir('Yükün saçıldı. Bohça yanında duruyor.'); }
  }
  /** Düşmek üzereyken oturdu: yükü dökülmez */
  G.otur = () => { if (!G.sen || o.ben.binek) return false; o.durt(o.ben); o.ben.hiz = 0; o.pozVer('otur'); can().din = Math.max(can().din, .5); G.sen = null; A.bildir('Zamanında oturdun, yükün dökülmedi.'); return true; };
  /** Bir anda gelen zarar: düşme, ısırık */
  G.vur = (n, neden) => { const c = can(); if (G.dus || G.uyk) return; const bitti = BD.vurgun(c, n); A.kanat?.(); A.titre?.(60); C.sars = .6; if (neden) A.bildir(neden, 'kotu'); if (bitti && !o.ben.binek) { G.sen = null; dusBasla(); } };
  G.dustu = h => { const z = BD.dusmeZarar(h); ses.dus?.(); if (z > 0) G.vur(z, z > 45 ? 'Çok yüksekten düştün.' : 'Yüksekten düştün.'); };
  G.isir = () => { bed().yara = 1; G.vur(BD.KURT_ISIRIK, 'Kurt ısırdı. Yaranı sar.'); };
  /** Yorgun elde alet kayar */
  G.vurus = () => { const c = can(); if (c.din > BD.TITRE || U.uT.value < G.kayZ || Math.random() > .06) return; G.kayZ = U.uT.value + 25; c.tav = Math.max(BD.TAV_EN, c.tav - BD.KAYMA); A.bildir('Alet elinden kaydı. Biraz dinlen.'); A.titre?.(40); };

  // ---------- mide ----------
  G.hastalan = () => { const b = bed(); if (b.mide > 0) BD.mideBoz(b); else G.hasta = U.uT.value + 7; };
  function mideAdim(c, b, ben, dt, t) { if (G.hasta && t > G.hasta) { G.hasta = 0; BD.mideBoz(b); G.ogZ = 2; A.bildir('Miden bulandı. İçtiğin su dokundu.', 'kotu', 5200); S().ist.mide = (S().ist.mide || 0) + 1; } if (G.ogur > 0) G.ogur -= dt; if (!(b.mide > 0) || G.dus) return; if ((G.ogZ -= dt) < 0) { G.ogZ = 16 + Math.random() * 12; G.ogur = 1.7; if (S().is) o.isiBirak(true); ses.ogur?.(ben.g.c); } }

  // ---------- su ----------
  const kapEl = () => { const e = S().env; return e.tulum ? 'tulum' : e.tas_testi ? 'testi' : e.ahsaptas ? 'tas' : e.kabuktas ? 'ktas' : null; }; G.kapEl = kapEl; G.kap = () => BD.kapNe(S().env);
  /** Açık tas koşarken dökülür */
  function dokul(dt, ben, gid) { if (!gid || G.ist < 4 || ben.binek) { G.dokZ = 0; return; } const k = G.kap(); if (!(k.acikta > 0)) return; if ((G.dokZ += dt) > 5) { G.dokZ = 0; const id = S().env.hamsu ? 'hamsu' : 'su'; o.hareket('-', 0, () => o.harca({ [id]: 1 })); ses.su(); uyar('dokul', 'Koşarken tasındaki su döküldü.', 120); } }
  /** İçtiği suyun bedene etkisi: her su başında bir kez kura çekilir */
  G.ictim = (tur, n) => { const c = can(), p = Math.min(.95, (BD.SU_YER[tur]?.[0] ?? 0) * (o.iklim.k === 7 ? 1.8 : 1)), t = U.uT.value, b = o.ben; if (tur === 'deniz') { c.su = Math.max(0, c.su - 15); G.hastalan(); return; } c.su = Math.min(100, c.su + n); if (!p) return; if (G.ick && G.ick[0] === tur && t - G.ick[1] < 60 && Math.hypot(b.x - G.ick[2], b.z - G.ick[3]) < 12) { G.ick[1] = t; return; } G.ick = [tur, t, b.x, b.z]; if (BD.hastaMi(p)) G.hastalan(); };
  /** Su başında iş: önce kanana dek içer, sonra kaplarını doldurur. Tuş basılı kaldıkça sürer. q: { tur, x, z, y: suyun elden aşağısı } */
  G.suSoz = q => can().su < 94 ? 'İç' : G.kap().bos > 0 ? 'Doldur' : 'Kana kana iç';
  G.suBasi = q => {
    const c = can(), k = G.kap(), ben = o.ben, el = kapEl(), temiz = BD.SU_YER[q.tur][0] === 0, uz = [q.y ?? .06, .62]; ben.ac = Math.atan2(q.x - ben.x, q.z - ben.z); if (c.su < 94 || q.tur === 'deniz') { let ok = 0; o.elIsi({ poz: 'al', sn: .9, an: .5, uz, al: el, f: () => { ok = 1; ses.su(); }, son: () => { if (ok) o.elIsi({ poz: 'ic', sn: 1.25, an: .8, al: el, f: () => { ses.yut?.(); G.ictim(q.tur, el ? BD.OLCEK_SU : BD.AVUC_SU * 1.5); A.tazele(); } }); } }); return; }
    if (k.bos > 0) { o.elIsi({ poz: 'al', sn: 1.1, an: .62, uz, al: el, f: () => { ses.su(); const n = Math.min(k.bos, el === 'tulum' || el === 'testi' ? 2 : 1); o.hareket('su', 0, () => o.kazan(temiz ? 'su' : 'hamsu', n)); if (!temiz) { bed().ham = Math.max(bed().ham || 0, BD.SU_YER[q.tur][0]); uyar('ham', 'Bu su temiz değil. Ateş başında kaynatıp öyle iç.', 600); } } }); return; }
    uyar('dolu', k.n ? 'Suya kandın, kapların da dolu.' : 'Suya kandın. Su taşımak için kap gerek: kabuk tas, ahşap tas ya da tulum.', 8);
  };
  /** Su küpü: ham suyu dinlendirir. Döner: { ad, soz, yok, yap } */
  G.kupNe = y => {
    const w = y.su ??= { n: 0, t: 0 }, k = G.kap(), ham = S().env.hamsu || 0, bek = w.t + BD.KUP_DIN - Date.now(), ben = o.ben, bak = () => { ben.ac = Math.atan2(y.x - ben.x, y.z - ben.z); }, ad = `Su küpü ${w.n}/${BD.KUP_EN}`;
    if (ham && w.n < BD.KUP_EN) return { ad, soz: 'Suyu dök', ik: 'hamsu', yap: () => { bak(); o.elIsi({ poz: 'ver', sn: 1.5, an: 1.1, al: kapEl(), f: () => { const n = Math.min(S().env.hamsu || 0, BD.KUP_EN - w.n); if (n < 1) return; let ok = false; o.hareket('-', 0, () => { ok = o.harca({ hamsu: n }); }); if (!ok) return; w.n += n; w.t = Date.now(); if (!S().env.hamsu) bed().ham = 0; ses.su(); A.bildir(`Küpe ${n} ölçek döktün. Bir gün dinlensin, tortusu dibe çöksün.`); o.kaydet(); } }); } };
    if (!w.n) return { ad, soz: 'Küp boş', ik: 'su', yok: 1, yap: () => A.bildir('Irmaktan ya da gölden su getir, küpe dök. Bir gün dinlenince içilir.') };
    if (bek > 0) return { ad, soz: 'Su dinleniyor', ik: 'su', yok: 1, yap: () => A.bildir(`Su duruluyor. ${sureY(bek)} sonra içilir.`) };
    if (can().su < 94) return { ad, soz: 'İç', ik: 'su', yap: () => { bak(); w.n--; G.suBasi({ tur: 'dinlen', x: y.x, z: y.z, y: .78 }); } };
    if (k.bos > 0) return { ad, soz: 'Doldur', ik: 'su', yap: () => { bak(); o.elIsi({ poz: 'al', sn: 1.1, an: .62, uz: [.78, .5], al: kapEl(), f: () => { const n = Math.min(2, k.bos, w.n); if (n < 1) return; w.n -= n; ses.su(); o.hareket('su', 0, () => o.kazan('su', n)); o.kaydet(); } }); } };
    return { ad, soz: 'Kabın dolu', ik: 'su', yok: 1, yap: () => A.bildir(k.n ? 'Suya kandın, kapların da dolu.' : 'Su taşımak için kap gerek.') };
  };
  /** Yağmurda kabını göğe tutar */
  G.yagmurBasi = () => { const k = G.kap(); if (!(k.bos > 0)) return A.bildir('Kapların dolu.'); o.elIsi({ poz: 'ver', sn: 3.4, an: 3.2, al: kapEl(), f: () => { ses.su(); o.hareket('su', 0, () => o.kazan('su', 1)); } }); };
  /** Heybedeki sudan içer */
  G.kaptanIc = id => { const p = id === 'hamsu' ? (bed().ham >= .6 ? 'gol' : 'irmak') : 'kuyu'; G.ictim(p, BD.OLCEK_SU); if (!S().env.hamsu) bed().ham = 0; };
  G.sar = () => { const b = bed(); if (!b.yara) return A.bildir('Sarılacak yaran yok.'); o.elIsi({ poz: 'dik', sn: 3.4, an: 3.1, al: 'kumas', f: () => { if (!o.harca({ sargi: 1 })) return; b.yara = 0; A.bildir('Yaranı sardın.'); A.tazele(); o.kaydet(); } }); };

  // ---------- ev, sandık, uyku ----------
  const evler = G.evler = () => S().yapi.filter(q => BD.EV[q.t] && !q.aile && o.yapiBitti(q)), evYakin = G.evYakin = m => evler().find(q => Math.hypot(q.x - o.ben.x, q.z - o.ben.z) < o.yapB(q).r + m) || null;
  const sandiklar = () => S().yapi.filter(q => BD.SANDIK[q.t] && !q.aile && o.yapiBitti(q)), evNo = q => `${q.x}:${q.z}`; G.sandikYakin = m => sandiklar().find(q => Math.hypot(q.x - o.ben.x, q.z - o.ben.z) < o.yapB(q).r + m) || null;
  G.sanKg = q => BD.kilo(q.san || {}, kg); G.sanEn = q => BD.SANDIK[q.t];
  /** Sandığa koyar, sandıktan alır. zorla: sığmasa da koyar (uyanırken heybe hiç kaybolmaz) */
  G.sanKoy = (q, id, n, zorla) => { const s = S(); n = Math.min(n, s.env[id] || 0); if (!zorla) { const yer = G.sanEn(q) - G.sanKg(q), en = kg(id) ? Math.floor(yer / kg(id) + 1e-6) : n; if (en < 1) { A.bildir('Sandık doldu.'); return 0; } n = Math.min(n, en); } if (n < 1 || !o.hareket('snk', [evNo(q)], () => o.harca({ [id]: n }))) return 0; const e = q.san ??= {}; e[id] = (e[id] || 0) + n; return n; };
  G.sanAl = (q, id, n) => { const e = q.san || {}; n = Math.min(n, e[id] || 0); if (n < 1) return 0; if (!(e[id] -= n)) delete e[id]; o.hareket('snl', [evNo(q)], () => o.kazan(id, n, true)); return n; };
  /** Elinin altındaki eşya: yakındaki sandıkların ve bohçaların içi. Yapı ve el işi bunları da kullanır */
  G.el = {}; G.elL = []; G.elBak = () => { const b = o.ben, L = []; for (const q of sandiklar()) if (q.san && Math.hypot(q.x - b.x, q.z - b.z) < 30) L.push({ q, e: q.san }); for (const h of S().boh) if (Math.hypot(h.x - b.x, h.z - b.z) < 14) L.push({ h, e: h.e }); const T = {}; for (const w of L) for (const k in w.e) T[k] = (T[k] || 0) + w.e[k]; G.el = T; G.elL = L; };
  /** Eksiği yakındaki sandıktan, bohçadan heybeye çeker */
  G.cek = ver => { const s = S(); for (const k in ver) { let ek = ver[k] - (s.env[k] || 0); for (const w of G.elL) { if (ek <= 0) break; const n = Math.min(ek, w.e[k] || 0); if (n < 1) continue; if (w.q) G.sanAl(w.q, k, n); else o.bohcaCek(w.h, k, n); ek -= n; } } G.elBak(); };
  G.uyu = q => { if (G.uyk || !q) return; const ben = o.ben; o.elIptal(); if (S().is) o.isiBirak(true); o.durt(ben); o.tusBirak(true); A.kapat(true, 1); G.sen = null; G.uyk = { q, t: 0, sn: BD.EV[q.t].sn }; ses.uyu?.(); A.uykuEkran?.(1, G.uyk); };
  function uykuAdim(dt) { const u = G.uyk, c = can(); u.t += dt; c.su = Math.max(0, c.su - BD.suHiz(BD.MET.uyu) * dt / 60); A.uykuEkran?.(2, u); if (u.t >= u.sn) { const q = u.q; BD.uyan(c, bed(), q.t); G.uyk = null; S().ist.uyku = (S().ist.uyku || 0) + 1; o.gunluk('Uykunu aldın.'); A.uykuEkran?.(0); uyanSor({ ev: q }); } }
  /** Uykudan erken kalkmak: geçen süre kadar dinlenmiş sayılır */
  G.uykudanKalk = () => { const u = G.uyk; if (!u) return; const c = can(), b = bed(), f = kis(u.t / u.sn, 0, 1); c.uyku = Math.min(100, c.uyku + (100 - c.uyku) * f); c.tav = Math.min(100, c.tav + BD.EV[u.q.t].tav * f); b.ust = BD.tavanNe(c, b); c.din += (b.ust - c.din) * f; G.uyk = null; A.uykuEkran?.(0); o.kaydet(); };
  /** Hangi evinde uyanmak istersin? w: { ev: uyuduğu ev, yer: [x, z] kaldığı yer (girişte), kalk: kalkamadı mı } */
  function uyanSor(w) {
    const L = evler(), n = Date.now(), kal = (S().uyZ || 0) + BD.EV_ARA - n, D = L.map(q => ({ q, bura: q === w.ev, kapali: !w.kalk && q !== w.ev && kal > 0 ? kal : 0 })); if (w.yer) D.unshift({ yer: w.yer }); if (D.length < 2) { if (w.ev || w.yer) return bit(w, D[0]); if (!D.length) return kiyida(w); return bit(w, D[0]); }
    G.soru = w; D.sort((a, b) => !!b.yer - !!a.yer || !!b.bura - !!a.bura || Math.hypot(a.q?.x - o.ben.x, a.q?.z - o.ben.z) - Math.hypot(b.q?.x - o.ben.x, b.q?.z - o.ben.z)); A.uyanEkran(D, w, d => { G.soru = null; bit(w, d); });
  }
  G.uyanSor = uyanSor;
  /** Seçilen yerde uyanır. Üstündekiler ve kuşağı yanında gelir, heybe uyunan evin sandığında kalır */
  function bit(w, d) {
    const s = S(), q = d?.q, c = s.can; if (w.yer) { if (!q) { A.uyandi?.(w, null); return; } } if (q && q !== w.ev) { const ust = ustunde(); if (!w.kalk) { const san = w.ev || sandiklar().find(y => Math.hypot(y.x - o.ben.x, y.z - o.ben.z) < o.yapB(y).r + 9); if (san) { for (const k of Object.keys(s.env)) if (ESYA[k] && !ust.has(k)) G.sanKoy(san, k, s.env[k], 1); } else dok(1); s.uyZ = Date.now(); } o.eveIsinla(q); }
    if (w.kalk) { BD.uyan(c, s.bed, q ? q.t : 'cadir'); c.su = Math.max(c.su, 35); c.tok = Math.max(c.tok, 35); c.tav = Math.max(c.tav, 55); s.bed.ust = BD.tavanNe(c, s.bed); c.din = s.bed.ust; } o.elAyar(); o.kaydet(true); A.tazele(); A.uyandi?.(w, q);
  }
  /** Kalkamadı: gözü kararır, evlerinden birinde uyanır. Yükü düştüğü yerde bohçada kalır, bir gerçek gün yalnız onundur */
  function kalkamadi(q) { const s = S(); if (q.boh) { q.boh.oz = Date.now() + BD.BOHCA_OZEL; } o.gunluk('Gözün karardı. Yükün düştüğün yerde kaldı.'); A.karart?.(1); setTimeout(() => { uyanSor({ kalk: 1 }); A.karart?.(0); }, 1400); }
  /** Evi olmayan en yakın kıyıda uyanır */
  function kiyida(w) { const y = o.yakinKiyi(); if (y) o.isinla(y[0], y[1]); w.kiyi = 1; const c = can(), b = bed(); BD.uyan(c, b, 'cadir'); c.su = Math.max(c.su, 35); c.tok = Math.max(c.tok, 35); c.tav = Math.max(c.tav, 50); b.ust = BD.tavanNe(c, b); c.din = b.ust; o.kaydet(true); A.tazele(); A.uyandi?.(w, null); }

  // ---------- giriş ----------
  /** Oyuna dönüş: yokken uyku dolar, fazla yük sandığa ya da bohçaya geçer, uzun aradan sonra uyanma sorusu gelir */
  G.gir = fark => {
    const s = S(); if (fark > 0) BD.ayri(s.can, s.bed, fark); G.elBak(); const en = o.kgMax(); if (o.kg() > en + .5) { // eskiden ev payı heybeye yazılırdı
      const L = sandiklar(), ust = ustunde(), M = Object.keys(s.env).filter(k => ESYA[k] && !ust.has(k) && kg(k) > 0).sort((a, b) => (ESYA[b].t === 'malzeme') - (ESYA[a].t === 'malzeme') || kg(b) * s.env[b] - kg(a) * s.env[a]); let f = o.kg() - 30, sn = 0, bh = 0; const at = {}; for (const k of M) { if (f <= 0) break; let n = Math.min(s.env[k], Math.ceil(f / kg(k))); f -= n * kg(k); for (const q of L) { if (!n) break; const yer = Math.floor((G.sanEn(q) - G.sanKg(q)) / kg(k)), m = Math.min(n, yer); if (m > 0) { n -= G.sanKoy(q, k, m); sn = 1; } } if (n > 0) { if (L[0]) { G.sanKoy(L[0], k, n, 1); sn = 1; } else { at[k] = n; bh = 1; } } } if (bh) o.bohcala(at, 1);
      setTimeout(() => A.bildir(sn ? 'Artık ağır yük sırtında durmuyor. Fazlası evinin sandığına kondu.' : 'Artık ağır yük sırtında durmuyor. Fazlası yanındaki bohçada.', '', 7000), 2600); }
    if (fark > BD.GUN_MS && evler().length) uyanSor({ yer: [o.ben.x, o.ben.z] });
  };
  G.BD = BD; return G;
}
