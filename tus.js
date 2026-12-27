// Yakın görünüşün kontrolü: yön çubuğu, koşu düğmesi ve iş tuşu. Uzakta görünmezler. Bilgisayarda çubuk yoktur, tuşun yerine E de basılır.
import { s, e, varE, kac } from './simge.js?v=cb87f697';
const kis = (x, a, b) => x < a ? a : x > b ? b : x;
export function tusKur(o, A) {
  const B = document.body, Y = o.yon, T = {}; let K = null, im = '', cub = null, isP = null, kosP = 0, basZ = 0;
  const KIL = 44; // yukarı kaç piksel kaydırınca kilitlenir
  T.kur = () => {
    K?.remove(); im = ''; K = document.createElement('div'); K.id = 'kontrol';
    K.innerHTML = `<div id="cubuk" aria-label="Yürü"><i class="cbD"></i><i class="cbI"></i><b class="cbT"></b></div><button id="kosT" aria-label="Koş" aria-pressed="false">${s('kos')}</button><button id="isT" class="yok" aria-label="İş tuşu"><span class="isS"><b></b><small></small></span><svg class="nf" viewBox="0 0 120 120" aria-hidden="true"><circle class="nfA" cx="60" cy="60" r="56"/><circle class="nfB" cx="60" cy="60" r="56" pathLength="100"/></svg><span class="isR"></span><span class="isK">${s('kilit')}</span><u>E</u></button><button id="yanT" class="yok" aria-label="İkinci iş"><span class="isR"></span><small></small><u>F</u></button>`;
    document.querySelector('#hud').append(K); cub = K.querySelector('#cubuk'); const c = cub, top = c.querySelector('.cbT'), g_ = K.querySelector('#isT'), k_ = K.querySelector('#kosT'); let no = null;
    const cek = q => { const r = c.getBoundingClientRect(), R = r.width * .381, x = q.clientX - r.left - r.width / 2, y = q.clientY - r.top - r.height / 2, u = Math.hypot(x, y) || 1, m = Math.min(u, R); top.style.transform = `translate(${(x / u * m).toFixed(1)}px,${(y / u * m).toFixed(1)}px)`; const g = kis(u / (R * .98), 0, 1); Y.x = x / u; Y.y = -y / u; Y.g = g < .16 ? 0 : g; c.classList.toggle('son', g > .93); };
    const birak = q => { if (q && q.pointerId !== no) return; no = null; Y.g = Y.x = Y.y = 0; top.style.transform = ''; c.classList.remove('tut', 'son'); };
    c.addEventListener('pointerdown', q => { if (no !== null || o.kip !== 'yakin') return; q.preventDefault(); no = q.pointerId; try { c.setPointerCapture(no); } catch { } c.classList.add('tut'); cek(q); A.dokundu?.(); }); c.addEventListener('pointermove', q => { if (q.pointerId === no) cek(q); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) c.addEventListener(n, birak);
    k_.addEventListener('pointerdown', q => { q.preventDefault(); T.kos(); });
    { const y_ = K.querySelector('#yanT'); y_.addEventListener('pointerdown', q => { q.preventDefault(); T.yan(); }); y_.addEventListener('contextmenu', q => q.preventDefault()); }
    g_.addEventListener('pointerdown', q => { if (isP) return; q.preventDefault(); isP = { no: q.pointerId, y: q.clientY, k: 0 }; try { g_.setPointerCapture(q.pointerId); } catch { } g_.classList.add('bas'); o.tusBas(); });
    g_.addEventListener('pointermove', q => { if (!isP || q.pointerId !== isP.no || isP.k) return; const d = isP.y - q.clientY; g_.style.setProperty('--kd', kis(d / KIL, 0, 1).toFixed(2)); if (d > KIL && o.tusKilit(true)) { isP.k = 1; g_.classList.remove('bas'); g_.style.setProperty('--kd', 0); } });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) g_.addEventListener(n, q => { if (!isP || q.pointerId !== isP.no) return; const k = isP.k; isP = null; g_.classList.remove('bas'); g_.style.setProperty('--kd', 0); if (!k) o.tusBirak(); });
    for (const x of [c, k_, g_]) x.addEventListener('contextmenu', q => q.preventDefault());
  };
  T.kos = v => { Y.kos = v ?? !Y.kos; const k = K?.querySelector('#kosT'); if (k) { k.classList.toggle('ac', Y.kos); k.setAttribute('aria-pressed', Y.kos); } A.titre?.(8); };
  /** İkinci düğme: aynı şeye yapılabilecek öteki iş (yar, yere bırak, yapıya bak) */
  T.yan = () => { const q = o.tusNe()?.yan; if (!q) return false; A.titre?.(10); q.yap(); return true; };
  /** Klavye: E basılı tutulur; arka arkaya iki kez basmak kilitler */
  T.tus = (bas, tek) => { if (bas) { if (tek) return; const n = performance.now(); if (n - basZ < 330 && o.tusNe()?.is && o.tusKilit(true)) { basZ = 0; return; } basZ = n; K?.querySelector('#isT').classList.add('bas'); o.tusBas(); } else { K?.querySelector('#isT').classList.remove('bas'); o.tusBirak(); } };
  T.kip = k => { B.classList.toggle('uzakK', k === 'uzak'); if (k === 'uzak') { cub?.classList.remove('tut', 'son'); const t = cub?.querySelector('.cbT'); if (t) t.style.transform = ''; } };
  /** Her karede: tuşun resmi, sözü, nefes halkası */
  T.ciz = () => {
    if (!K) return; const q = o.tusNe(), g = K.querySelector('#isT'), i = q ? `${q.ik}|${q.soz}|${q.ad}|${q.yok ? 1 : 0}|${q.is ? 1 : 0}|${q.bek ? 1 : 0}|${q.acil ? 1 : 0}|${q.kilit ? 1 : 0}|${o.S?.ist.tusN > 5 ? 1 : 0}` : '';
    if (i !== im) { im = i; g.classList.toggle('yok', !q); if (q) { g.querySelector('.isR').innerHTML = varE(q.ik) ? e(q.ik) : s(q.ik); const il = !q.kilit && q.is || ['al', 'su', 'koy', 'yar', 'at'].includes(q.tur); g.querySelector('.isS b').textContent = il && !(o.S.ist.tusN > 5) && !q.yok ? `Basılı tut: ${q.soz.toLocaleLowerCase('tr')}` : q.soz; g.querySelector('.isS small').textContent = q.kilit && !(o.S.ist.kilN > 5) ? 'Bırakmak için dokun' : q.ad === q.soz ? '' : q.ad; g.setAttribute('aria-label', `${q.soz}, ${q.ad}`); for (const [c, v] of [['eks', q.yok], ['bek', q.bek], ['acil', q.acil]]) g.classList.toggle(c, !!v); } }
    { const y = !q?.is && q?.yan || null, im2 = y ? `${y.ik}|${y.soz}` : '', k = K.querySelector('#yanT'); if (im2 !== k.im) { k.im = im2; k.classList.toggle('yok', !y); if (y) { k.querySelector('.isR').innerHTML = varE(y.ik) ? e(y.ik) : s(y.ik); k.querySelector('small').textContent = y.soz; k.setAttribute('aria-label', y.soz); } } }
    if (!q) return; const n = q.nef ?? 1, yz = q.kilit ? 100 : n * 100; if (g.nz !== Math.round(yz)) { g.nz = Math.round(yz); g.querySelector('.nfB').style.strokeDasharray = `${yz.toFixed(1)} 100`; } g.classList.toggle('cal', q.guc > 0); g.classList.toggle('tik', q.guc > 0 && !q.kilit && n <= .001); g.classList.toggle('kil', !!q.kilit); g.classList.toggle('dol', !q.guc && n < .995);
  };
  return T;
}
