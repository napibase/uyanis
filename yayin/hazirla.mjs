// Oyunu Cloudflare'e hazırlar: dosyaları dist/ klasörüne kopyalar, adresleri yalnız kopyada çevirir. Kökteki oyun dosyalarına dokunmaz.
// Wrangler yayından önce çalıştırır (wrangler.jsonc, build.command). Beklenmedik bir şey görürse durur, canlıdaki sürüm yerinde kalır.
import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ESKI_KOK = 'https://napibase.github.io', ESKI = ESKI_KOK + '/uyanis/', DAHA_ESKI = 'https://napibaseceos.github.io';
const DISARIDA = new Set(['docs', 'yayin', 'dist', 'dist-eski', 'node_modules', 'wrangler.jsonc', 'package.json', 'package-lock.json', 'README.md', 'CLAUDE.md']);
const YAZI = new Set(['.html', '.js', '.css', '.json', '.webmanifest', '.svg']), EN_BUYUK = 25 * 1048576;

/** Dosya başına çevrilecek metinler. Her biri en az bir kez bulunmalıdır. */
const cevriler = adres => ({
  'index.html': [[ESKI, adres], [`'${DAHA_ESKI}'`, `'${ESKI_KOK}'`], ['"/uyanis/', '"/']],
  '404.html': [['(/uyanis/', '(/'], ['"/uyanis/', '"/']],
  'uygulama.webmanifest': [['"/uyanis/', '"/']],
});

export async function adresOku(kok) {
  const { adres } = JSON.parse(await readFile(join(kok, 'yayin/adres.json'), 'utf8'));
  if (!/^https:\/\/[a-z0-9.-]+\/$/.test(adres)) throw Error(`yayin/adres.json: adres "https://…/" biçiminde olmalı, şimdi "${adres}"`);
  return adres;
}

export async function hazirla(kok, hedef, adres) {
  await rm(hedef, { recursive: true, force: true }); await mkdir(hedef, { recursive: true });
  for (const ad of await readdir(kok)) if (!ad.startsWith('.') && !DISARIDA.has(ad)) await cp(join(kok, ad), join(hedef, ad), { recursive: true });
  for (const [ad, liste] of Object.entries(cevriler(adres))) {
    let y = await readFile(join(hedef, ad), 'utf8');
    for (const [eski, yeni] of liste) { if (!y.includes(eski)) throw Error(`${ad}: beklenen metin yok: ${eski}`); y = y.replaceAll(eski, () => yeni); }
    await writeFile(join(hedef, ad), y);
  }
  let n = 0;
  for (const q of await readdir(hedef, { recursive: true, withFileTypes: true })) {
    if (!q.isFile()) continue; n++;
    const yol = join(q.parentPath, q.name), ad = yol.slice(hedef.length + 1), { size } = await stat(yol);
    if (size > EN_BUYUK) throw Error(`${ad}: ${(size / 1048576).toFixed(1)} MiB, Cloudflare'in sınırı 25 MiB`);
    if (!YAZI.has(extname(ad))) continue;
    const kalan = (await readFile(yol, 'utf8')).replaceAll(adres, '').replaceAll(`'${ESKI_KOK}'`, '').match(/.{0,30}(?:\/uyanis\/|napibase(?:ceos)?\.github\.io).{0,30}/);
    if (kalan) throw Error(`${ad}: eski adres kaldı: ${kalan[0]}`);
  }
  return n;
}

/** Eski adresin yerine konacak sayfa: GitHub Pages'in eski-adres dalına gider. Alt sayfalar da aynı yere yönlenir. */
export async function eskiSayfa(kok, hedef, adres) {
  const y = (await readFile(join(kok, 'yayin/eski-adres.html'), 'utf8')).replaceAll('__YENI_ADRES__', () => adres);
  await rm(hedef, { recursive: true, force: true }); await mkdir(hedef, { recursive: true });
  for (const ad of ['index.html', '404.html']) await writeFile(join(hedef, ad), y);
  await writeFile(join(hedef, '.nojekyll'), '');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const kok = dirname(dirname(fileURLToPath(import.meta.url))), adres = await adresOku(kok);
  console.log(`${await hazirla(kok, join(kok, 'dist'), adres)} dosya hazır: ${adres}`);
  await eskiSayfa(kok, join(kok, 'dist-eski'), adres);
}
