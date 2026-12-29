// Açılıştaki iki kapı: herkesin paylaştığı ortak dünya ve oyuncunun kendi köyü. Dünya kurulmadan önce sorulur, çünkü ikisi ayrı dünyadır.
// Ortak dünyanın kaydı ayrı addadır (ORTAK_KAYIT). Köyün kaydından yalnız ad ve görünüş okunur, ona hiç yazılmaz.
const SECIM = 'adsiz-ada-kapi', KOY = 'adsiz-ada-1'; export const ORTAK_KAYIT = 'adsiz-ada-ortak-1';
/** ortak: ortak dünyadayız. var: bu adreste sunucu var. bilgi: sunucunun kendini tanıttığı yanıt */
export const kapi = { ortak: false, var: false, bilgi: null };
const oku = ad => { try { return localStorage.getItem(ad); } catch { return null; } }, yaz = v => { try { localStorage.setItem(SECIM, v); } catch { } };
const ara = async (sure = 4000) => { const k = new AbortController(), z = setTimeout(() => k.abort(), sure); try { const r = await fetch(new URL('./sunucu.json', location.href), { signal: k.signal, cache: 'no-store' }), v = r.ok ? await r.json() : null; return v?.adsiz ? v : null; } catch { return null; } finally { clearTimeout(z); } };
/** Kapıyı değiştirir. Oyun kaydını sayfa kapanırken yazar */
export const kapiGit = v => { yaz(v); location.reload(); };
/** Köyündeki karakterin adı ve görünüşü: ortak dünyaya yalnız bunlar gelir */
export const koyden = () => { try { const y = JSON.parse(oku(KOY)); return y?.gor && typeof y.gor === 'object' ? { ad: y.ad && y.ad !== 'Adsız' ? String(y.ad).slice(0, 16) : '', gor: y.gor } : null; } catch { return null; } };

const ekran = (yazi, ortakYazi) => new Promise(ol => {
  document.getElementById('kapi')?.remove(); const e = document.createElement('div'); e.id = 'kapi'; e.className = 'tam'; e.innerHTML = `<div><h1>Uyanış Adası</h1>${yazi ? `<p role="alert">${yazi}</p>` : ''}<div class="kpL"><button data-k="ortak"><b>${ortakYazi || 'Ortak dünya'}</b><span>${ortakYazi ? 'Bağlantın gelince karakterin yerinde olur.' : 'Herkes aynı adada, sıfırdan. Gördüğün her insan gerçek bir oyuncudur.'}</span></button><button data-k="koy"><b>Kendi köyün</b><span>Köylülerin, evin ve malın yerinde. Kimse karışmaz.</span></button></div>${yazi ? '' : '<p class="soluk">İkisi birbirine karışmaz. Sonra Ayarlar\'dan değiştirebilirsin.</p>'}</div>`;
  e.onclick = q => { const k = q.target.closest('button')?.dataset.k; if (!k) return; e.onclick = null; e.classList.add('cik'); setTimeout(() => e.remove(), 450); ol(k); }; document.body.append(e);
});
/** Oyunun ilk işi. Sunucu yoksa hiçbir şey sormaz, oyun eskisi gibi köyle açılır */
export async function kapiSec() {
  if (!/^https?:$/.test(location.protocol)) return; const son = oku(SECIM);
  if (son === 'koy') { ara().then(v => { kapi.var = !!v; }); return; } // köydeki beklemez
  let v = await ara(), k = son; if (!v && son !== 'ortak') return;
  if (v && son !== 'ortak') yaz(k = await ekran()); while (k === 'ortak' && !v) { k = await ekran('Ortak dünyaya şu an ulaşılamıyor.', 'Yeniden dene'); if (k === 'ortak') v = await ara(8000); else yaz(k); }
  kapi.var = !!v; kapi.ortak = k === 'ortak'; if (kapi.ortak) kapi.bilgi = v; // köydeyken sunucuya hiç bağlanılmaz
}
/** Yükleme sürerken bağlantı gecikti: yazar ve köyün yolunu gösterir. Dönen işlev yazıyı kaldırır */
export function kapiBekle(yazi) {
  const ip = document.querySelector('#yuk .ip'); if (!ip) return () => { }; const e = document.createElement('div'); e.id = 'kapiB'; e.innerHTML = `<p role="status">${yazi}</p><button class="dg">Kendi köyüne geç</button>`; e.lastChild.onclick = () => kapiGit('koy'); ip.after(e); return () => e.remove();
}
