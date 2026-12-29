// Yükleme sahnesini kendi iş parçacığında döndürür: oyun yüklenirken ana iş parçacığı dolu olsa da görüntü akar.
// Gelen: {tur:'kur', tuval, w, h, dpr, dosya}, {tur:'boy', w, h, dpr}, {tur:'pay', p}, {tur:'dur', d}. Giden: hazir, olcu, hata.
import { sahneKur } from './yuksahne.js?v=f6205b47';
let S, w = 1, h = 1, p = 0, hedef = 0, z = 0, son = 0, dur = false, kes = 1, tavan = 2, say = 0, ort = 0, bekle = 0, iyi = 0, bild = 0, gun = 0;
const yolla = m => self.postMessage(m), boy = () => S.boyut(w, h, kes);
function don(t) {
  requestAnimationFrame(don); if (dur) { son = t; return; } const f = t - son; if (f < (p >= 1 ? 60 : 29)) return; if (p < 1) gun = t; else if (t - gun > 2500) return; // gün doğunca seyrekleşir, sonra durur: ekran kartı oyuna kalır
  son = t; const dt = Math.min(.25, f / 1000); z += dt;
  // Sahne yüklemenin payını yumuşak izler: geri gitmez, sıçramaz. Pay beklerken bile ağır ağır ilerler
  const son1 = hedef >= 1, u = son1 ? 1.02 : Math.min(.97, hedef + .035); p += Math.max(0, Math.min((u - p) * Math.min(1, dt * (son1 ? 2.2 : 1.1)), dt * (son1 ? .42 : .26))); if (p > 1) p = 1; S.ciz(z, p);
  if (t - bild > 250) { bild = t; yolla({ tur: 'olcu', p }); } if (f < 400 && p < 1) { ort += f; say++; } if (say < 20) return; const o = ort / say; say = ort = 0; yolla({ tur: 'olcu', kare: Math.round(1000 / o), kes: Math.round(kes * 100) / 100 });
  if (bekle > 0) bekle--; else if (o > 43 && kes > .62) { tavan = Math.max(.62, kes * .97); kes = Math.max(.62, kes * (o > 70 ? .7 : .86)); boy(); bekle = 1; iyi = 0; } else if (o < 35.5 && ++iyi > 3 && kes * 1.1 < tavan) { kes *= 1.1; boy(); bekle = 1; iyi = 0; }
}
self.onmessage = async ({ data: m }) => {
  if (m.tur === 'boy') { w = m.w; h = m.h; if (S) boy(); } else if (m.tur === 'pay') hedef = Math.max(hedef, m.p); else if (m.tur === 'dur') dur = m.d;
  else if (m.tur === 'kur') { w = m.w; h = m.h; kes = Math.min(m.dpr, 1.35); tavan = Math.min(m.dpr, 2); m.tuval.addEventListener('webglcontextlost', e => { e.preventDefault(); dur = true; yolla({ tur: 'hata', ne: 'ekran kartı bağlantısı koptu' }); });
    try { const s = await sahneKur({ tuval: m.tuval, dosya: ad => m.dosya[ad] }); s.boyut(w, h, kes); try { await s.hazirla(); } catch { } S = s; boy(); S.ciz(0, 0); yolla({ tur: 'hazir' }); requestAnimationFrame(t => { son = t; don(t); }); } catch (e) { yolla({ tur: 'hata', ne: String(e?.message || e) }); } }
};
