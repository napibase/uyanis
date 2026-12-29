// Toprağın sınanması, kaynakların azalıp dolması ve maden lekeleri: kuralları kaynak.js'ten alır, oyuna bağlar.
import { DAMAR, damarKal, damarAl, yoreYuk, yoreEkle, donusSa, TOPRAK, SINAMA, toprakNe, sinamaNe, yorgunluk, tarlaVerim } from './kaynak.js?v=f6205b47';
import { gozNo, karis } from './pencere.js?v=f6205b47';
import { ESYA } from './veri.js?v=f6205b47';
const yum = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export function toprakKur(o, A, ses) {
  const S = () => o.S, simdi = () => Date.now(), G = { kisiL: [], yer: null };
  /** Kürenin gözü: evde de dışarıda da aynı kural, aynı ad */
  const goz = (x, z, n) => { const p = o.gezgin.yon(x, z); return gozNo(n, p[0], p[1], p[2]); };
  // ---- azalma
  G.damarNo = q => q[6] && q[0] !== 'odun' ? q[6] : `e${Math.round(q[1])}:${Math.round(q[2])}`;
  G.kal = q => Math.floor(damarKal(q[0], S()?.dam?.[G.damarNo(q)], simdi()) + 1e-6);
  G.al = (q, n) => { if (!DAMAR[q[0]]) return; const d = S().dam ||= {}, k = G.damarNo(q); d[k] = damarAl(q[0], d[k], n, simdi()); const L = Object.keys(d); if (L.length > 160) for (const i of L) if (simdi() - d[i][1] > 28 * 864e5) delete d[i]; };
  G.yore = (x, z) => goz(x, z, 64);
  G.don = (x, z) => donusSa(yoreYuk(S()?.yore?.[G.yore(x, z)], simdi()));
  G.yoreAl = (x, z, n = 1) => { const y = S().yore ||= {}, k = G.yore(x, z); y[k] = yoreEkle(y[k], simdi(), n); const L = Object.keys(y); if (L.length > 220) for (const i of L) if (yoreYuk(y[i], simdi()) < .4) delete y[i]; return y[k][0]; };
  G.yoreYuk = (x, z) => yoreYuk(S()?.yore?.[G.yore(x, z)], simdi());
  // ---- toprak
  G.ne = (x, z) => { const W = o.W, k = o.dugum(x, z), n = o.nemNe(x, z), K = W.K[k], kar = W.Q1[k * 4 + 2] / 255, tz = K === 6 && kar > .35; let tatli = W.TS[k]; return toprakNe({ ber: (W.ber0?.get(k) ?? W.Q2[k * 4]) / 255, nem: n, k: K, dag: W.Q2[k * 4 + 1] / 255, kar: tz ? 0 : kar, tuz: tz || !tatli && W.D[k] > -13 && !o.tatliMi(x, z) }); };
  const no = (x, z) => goz(x, z, 192), kayit = (x, z) => S().toprak?.[no(x, z)];
  /** Bilinen: { tur, kesin, d } ya da null. İki ayrı sınama kesin söyler; tuzu tadınca tek sınama yeter */
  G.bilinen = (x, z) => { const r = kayit(x, z); if (!r) return null; const L = Object.keys(r.d); if (!L.length) return null; const t = G.ne(x, z); if (L.length > 1 || r.d.tat === 'tuzlu') return { tur: t, kesin: true, d: r.d }; return { tur: r.d[L[0]], kesin: false, d: r.d }; };
  G.sina = ad => {
    const q = SINAMA[ad], b = o.ben, x = G.yer?.[0] ?? b.x, z = G.yer?.[1] ?? b.z; if (Math.hypot(x - b.x, z - b.z) > 14) return A.bildir('Sınayacağın yerden uzaklaştın.'); if (kayit(x, z)?.d[ad]) return A.bildir('Bu denemeyi burada yaptın.'); const tur = G.ne(x, z); if (tur === 'donuk') return A.bildir('Toprak donmuş, kazma bile işlemiyor. Burada ekin olmaz.');
    if (q.alet && !S().env[q.alet]) return A.bildir('Çukur açmak için kürek gerek.'); const su = q.su ? S().env.su > 0 ? 'su' : S().env.hamsu > 0 ? 'hamsu' : null : null; if (q.su && !su) return A.bildir('Bir ölçek su gerek.'); A.kapat(true, 1);
    o.elIsi({ poz: q.poz, sn: q.sn, an: q.sn - .3, al: q.alet || null, on: ad === 'yogur' ? 3 : 0, f: () => {
      if (su) { let ok = false; o.hareket('-', 0, () => { ok = o.harca({ [su]: 1 }); }); if (!ok) return; } const T = S().toprak ||= {}, k = no(x, z), r = T[k] ||= { d: {}, g: o.gezgin.kalici(x, z).slice(0, 2).map(v => +v.toFixed(1)), t: 0 }; r.d[ad] = sinamaNe(ad, tur, Object.keys(r.d).length && ad !== 'tat' ? 1 : karis(k, 60 + Object.keys(SINAMA).indexOf(ad))); r.t = simdi(); const L = Object.keys(T); if (L.length > 80) delete T[L.sort((a, c) => T[a].t - T[c].t)[0]];
      ses.adim('toprak', 1); const y = G.bilinen(x, z), soz = q.soz[r.d[ad]] || q.soz.orta; A.bildir(`${soz} ${y.kesin ? `Bu toprak ${TOPRAK[y.tur][0].toLocaleLowerCase('tr')}.` : ad === 'tat' ? 'Tuz yok; verimini başka bir deneme söyler.' : `Galiba ${TOPRAK[r.d[ad]][0].toLocaleLowerCase('tr')}. Bir deneme daha kesin söyler.`}`, y.kesin ? 'seviye' : '', 6500); if (y.kesin) o.gunluk?.(`${A.H?.neresi?.(x, z)?.ad || 'Bir yer'}: toprağı sınadın, ${TOPRAK[y.tur][0].toLocaleLowerCase('tr')} çıktı.`); S().ist.sina = (S().ist.sina || 0) + 1; o.kaydet(true); A.ac('toprak'); } });
  };
  // ---- tarla
  G.tarla = q => ({ tur: q.tp ?? G.ne(q.x, q.z), yo: yorgunluk(q, simdi()) });
  G.verim = q => { const t = G.tarla(q); return tarlaVerim(t.tur, t.yo); };
  G.bicildi = q => { q.yo = +Math.min(1, yorgunluk(q, simdi()) + .28).toFixed(3); q.yz = simdi(); };
  G.gubrele = q => { if (yorgunluk(q, simdi()) < .05) return A.bildir('Toprak zaten dinç.'); if (!(S().env.gubre >= 2)) return A.bildir('İki ölçek gübre gerek. Ağılında ve otlakta birikir.'); o.ben.ac = Math.atan2(q.x - o.ben.x, q.z - o.ben.z); A.kapat(true, 1); o.elIsi({ poz: 'topla', sn: 3, an: 2.7, f: () => { let ok = false; o.hareket('-', 0, () => { ok = o.harca({ gubre: 2 }); }); if (!ok) return; q.yo = 0; q.yz = simdi(); A.bildir('Gübre toprağa karıştı, tarla dinçleşti.'); o.kaydet(true); } }); };
  /** İş tuşu: elinde kürek varken açık toprakta sınama önerilir */
  G.hedef = bak => { const b = o.ben, s = S(); if (s.kus.el !== 'kurek' || b.binek || b.hiz > .4) return; const k = o.dugum(b.x, b.z), W = o.W; if (W.H[k] < 1.6 || W.Q2[k * 4 + 2] > 110) return; const y = G.bilinen(b.x, b.z); bak(2.3, 2.6, () => ({ tur: 'el', ad: y ? `${y.kesin ? '' : 'Galiba '}${y.kesin ? TOPRAK[y.tur][0] : TOPRAK[y.tur][0].toLocaleLowerCase('tr')} toprak` : 'Sınanmamış toprak', soz: 'Toprağı sına', ik: 'kurek', yer: [b.x + Math.sin(b.ac) * 1.1, b.z + Math.cos(b.ac) * 1.1, .4], r: .8, no: 'tp' + no(b.x, b.z), yap: () => { G.yer = [b.x, b.z]; ses.tik(); A.ac('toprak'); } })); };
  G.ac = (x, z) => { G.yer = [x ?? o.ben.x, z ?? o.ben.z]; A.ac('toprak'); };
  { const P = A.P, { dg, e } = A.parca; A.EY.sinaT = ad => G.sina(ad); A.EY.toprakAc = () => { ses.tik(); G.ac(); }; A.EY.tarlaTp = () => { const q = A.D.tarla.q; G.ac(q.x, q.z); }; A.EY.tarlaGb = () => G.gubrele(A.D.tarla.q);
    P.toprak = { ad: 'Toprağı sına', ik: 'kurek', en: 460, bas: () => G.bilinen(...(G.yer || [o.ben.x, o.ben.z]))?.kesin ? 'sınandı' : '', ciz() {
      const [x, z] = G.yer || [o.ben.x, o.ben.z], y = G.bilinen(x, z), r = kayit(x, z)?.d || {}, V = { semiz: 'Ekin burada bir buçuk kattan çok verir.', orta: 'Olağan bir tarla olur.', zayif: 'Emeğin yarısı boşa gider.', tuzlu: 'Ekin çıkmaz, başka yer ara.', donuk: 'Burada ekin olmaz.' };
      return `<p class="${y?.kesin ? '' : 'soluk'}" style="margin-bottom:8px">${y ? y.kesin ? `<b>Bu toprak ${TOPRAK[y.tur][0].toLocaleLowerCase('tr')}.</b> ${V[y.tur]}` : `Galiba ${TOPRAK[y.tur][0].toLocaleLowerCase('tr')}. İkinci bir deneme kesin söyler.` : 'Verimi ekranda yazmaz, sen sınarsın. Tek deneme yanılabilir, iki deneme kesin söyler.'}</p>${Object.entries(SINAMA).map(([k, q]) => { const ge = q.alet ? !S().env[q.alet] && `${ESYA[q.alet].ad} gerek` : q.su && !((S().env.su || 0) + (S().env.hamsu || 0)) && 'Bir ölçek su gerek'; return `<div class="sat1">${e({ bak: 'lif', yogur: 'kil', cukur: 'kurek', tat: 'su' }[k])}<div><b>${q.ad}</b><small>${r[k] ? q.soz[r[k]] || q.soz.orta : ge || q.ac}</small></div>${r[k] ? '' : dg('Dene', `sinaT:${k}`, 'k ana', '', !!ge)}</div>`; }).join('')}`; } }; }
  void yum; return G;
}
