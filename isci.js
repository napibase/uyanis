// İşçi iplik: dünyayı arka planda kurar, yükleme ekranı akıcı kalır. Kurulan dünya bu tarayıcıda saklanır, sonraki açılışta hazır gelir.
import { bantKur, dunyaKur, koysuz, dunyaIz } from './dunya.js?v=f6205b47';
const DIZI = ['H', 'T', 'D', 'Q1', 'Q2', 'Y1', 'Y2'], tampon = w => [...DIZI.map(a => w[a].buffer), ...w.AG.map(a => a.buffer)];
/** Bozuk ya da yarım kayıt oyuna girmesin: dizilerden seyrek bir toplam */
const topla = w => { let t = 0; for (const a of DIZI) { const q = w[a]; for (let i = 7; i < q.length; i += 4099) t = (t * 31 + Math.round(q[i] * 64)) % 1e9; t = (t * 31 + q.length) % 1e9; } for (const q of w.AG) t = (t * 31 + q.length + Math.round((q[q.length >> 1] || 0) * 64)) % 1e9; return t; };
let D = null; // tarayıcının deposu; kapalıysa oyun yine kurulur, yalnız saklanmaz
const depo = () => new Promise((c, h) => { const q = indexedDB.open('adsiz-ada', 1); q.onupgradeneeded = () => q.result.createObjectStore('dunya'); q.onsuccess = () => c(D = q.result); q.onerror = q.onblocked = () => h(q.error); });
const oku = async iz => { await depo(); return new Promise((c, h) => { const q = D.transaction('dunya').objectStore('dunya').get('son'); q.onsuccess = () => { const r = q.result; c(r?.iz === iz && r.top === topla(r.w) ? r.w : null); }; q.onerror = () => h(q.error); }); };
onmessage = async e => {
  const { tohum, bant, parca } = e.data; if (e.data.koysuz) koysuz();
  if (bant) { const b = bantKur(tohum, ...bant); return postMessage({ b }, [b.H.buffer, b.T.buffer, b.Q1.buffer, b.Q2.buffer]); }
  const iz = dunyaIz(tohum);
  if (!parca) {
    let w = null; try { w = await Promise.race([oku(iz), new Promise((_, h) => setTimeout(h, 1500))]); } catch { }
    if (!w) return postMessage({ yok: 1 }); postMessage({ w, iz, hazir: 1 }, tampon(w)); D?.close(); return close();
  }
  const g = dunyaKur(tohum, parca); let r, t = 0; while (!(r = g.next()).done) if (performance.now() - t > 40) { t = performance.now(); postMessage({ p: r.value }); }
  const w = r.value; let yaz = null; if (D) try { const q = D.transaction('dunya', 'readwrite'); q.objectStore('dunya').put({ iz, top: topla(w), w }, 'son'); yaz = new Promise(c => { q.oncomplete = q.onerror = q.onabort = c; }); } catch { } // depo kopyasını alır, dizileri ondan sonra veririz
  postMessage({ w, iz }, tampon(w)); await yaz; D?.close(); close();
};
