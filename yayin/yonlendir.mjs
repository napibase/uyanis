// Ana daldaki giriş sayfasına, yalnız eski adreste çalışan yönlendirmeyi ekler. Oyuncu köyüyle birlikte yeni adrese gider.
// Kullanımı: node yayin/yonlendir.mjs ekle | cikar. Oyunun güncellemesi index.html'i yeniden yazarsa yeniden eklenir. Cloudflare kopyasına girmez.
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { adresOku } from './adres.mjs';

const BLOK = /<!--yonlendir-->[\s\S]*?<!--\/yonlendir-->\n/g, YER = '<meta charset="utf-8">\n';
/** Sayfanın kalanı <plaintext> ile yazıya döner: oyun eski adreste başlamaz, kaydı değiştirmez. Köy adrese sığmazsa hiçbir şey yapılmaz, oyun burada sürer. */
const blok = adres => `<!--yonlendir--><script>
(() => { if (location.hostname !== 'napibase.github.io') return; const v = {}; try { for (const k of ['1', 'anahtar', 'ayar', 'miras']) { const d = localStorage.getItem('adsiz-ada-' + k); if (d !== null) v[k] = d; } } catch { }
const y = '${adres}' + (Object.keys(v).length ? '#tasi=' + encodeURIComponent(JSON.stringify(v)) : ''); if (y.length > 1900000) return; location.replace(y);
document.write('<body style="margin:0;min-height:100vh;display:grid;place-content:center;text-align:center;background:#0d1822;color:#c9d2d2;font:500 17px/1.5 system-ui,sans-serif"><p>Uyanış Adası taşındı.<br>Köyünle birlikte yeni adrese gidiyorsun.</p><plaintext hidden>'); })();
</script><!--/yonlendir-->
`;
export const yonlendirmesiz = html => html.replace(BLOK, '');
export function yonlendir(html, adres) {
  const y = yonlendirmesiz(html); if (!y.includes(YER)) throw Error('index.html: beklenen metin yok: ' + YER.trim());
  return y.replace(YER, () => YER + blok(adres));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const kok = dirname(dirname(fileURLToPath(import.meta.url))), yol = join(kok, 'index.html'), html = await readFile(yol, 'utf8'), is = process.argv[2];
  if (is !== 'ekle' && is !== 'cikar') throw Error('Kullanımı: node yayin/yonlendir.mjs ekle | cikar');
  await writeFile(yol, is === 'ekle' ? yonlendir(html, await adresOku(kok)) : yonlendirmesiz(html)); console.log('index.html: yönlendirme ' + (is === 'ekle' ? 'eklendi' : 'çıkarıldı'));
}
