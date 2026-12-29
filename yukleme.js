// Yükleme ekranının sayfadaki ucu: su altından gün doğumuna sahneyi ayrı iş parçacığında başlatır, payı ona iletir.
// Açılmazsa (eski tarayıcı, zayıf kart, az hareket ayarı) aynı sahnenin duran resmi görünür; oyunun yüklenmesi buna hiç bağlı değildir.
const DOSYA = ['ada.webp', 'isik.webp', 'uzak.webp', 'bulut.webp', 'kum512.webp', 'kaya0.webp', 'kaya1.webp', 'kaya2.webp', 'beyaz.json', 'gok.json', 'kaya.bin'];
/** Yükleme sürerken durur. Açılışta hâlâ oradaysa önceki yükleme yarıda kalmıştır: bu sefer telefona yük binmesin diye duran resim gösterilir */
const YARIM = 'ada-yuk-yarim'; let w = null, kap = null, olc = null; const adres = ad => new URL((window.yol || (a => a))('./yukleme/' + ad), document.baseURI).href;
const boy = () => ({ w: innerWidth, h: innerHeight, dpr: devicePixelRatio || 1 }), boyla = () => w?.postMessage({ tur: 'boy', ...boy() });
const birak = () => { removeEventListener('resize', boyla); w?.terminate(); w = null; };
function duran(ne) { if (ne) console.info('Yükleme sahnesi: ' + ne); birak(); if (!kap) return; const i = new Image(); i.alt = ''; i.onload = () => { kap.replaceChildren(i); i.offsetWidth; i.classList.add('ac'); }; i.src = adres('duran.webp'); }
function basla() {
  kap = document.querySelector('#yukS'); if (!kap) return; const c = document.createElement('canvas'); if (matchMedia('(prefers-reduced-motion:reduce)').matches) return duran(); try { if (sessionStorage.getItem(YARIM)) return duran('önceki yükleme yarıda kaldı'); sessionStorage.setItem(YARIM, 1); } catch { }
  if (!c.transferControlToOffscreen || !window.Worker) return duran('bu tarayıcıda yok');
  try { kap.append(c); const t = c.transferControlToOffscreen(); w = new Worker(new URL('./yukisci.js?v=f6205b47', import.meta.url), { type: 'module' }); w.onerror = e => { e.preventDefault?.(); duran(e.message || 'iş parçacığı açılmadı'); };
    w.onmessage = ({ data: m }) => { if (m.tur === 'hazir') { c.classList.add('ac'); olc = { hazir: Math.round(performance.now()) }; } else if (m.tur === 'olcu') olc = { ...olc, ...m }; else if (m.tur === 'hata') duran(m.ne); };
    w.postMessage({ tur: 'kur', tuval: t, ...boy(), dosya: Object.fromEntries(DOSYA.map(a => [a, adres(a)])) }, [t]); addEventListener('resize', boyla); } catch (e) { duran(e.message); }
}
/** Oyunun yüklenme payı (0..1). Güneş .95'te, ışık yakılırken doğar: ondan sonrası oyunun kendi ölçümüdür */
export const yukPay = p => w?.postMessage({ tur: 'pay', p: Math.min(1, p / .95) });
/** Oyun ekran kartını ölçerken sahne durur, ölçü bozulmaz */
export const yukDur = d => w?.postMessage({ tur: 'dur', d });
export const yukBitir = () => { birak(); try { sessionStorage.removeItem(YARIM); } catch { } };
export const yukOlcu = () => olc;
if (typeof document !== 'undefined') basla();
