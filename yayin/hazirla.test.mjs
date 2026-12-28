import { test } from 'node:test'; import { execFileSync } from 'node:child_process'; import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, cp, writeFile, mkdir, truncate } from 'node:fs/promises'; import { tmpdir } from 'node:os'; import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
import { hazirla, adresOku } from './hazirla.mjs'; import { yonlendir, yonlendirmesiz } from './yonlendir.mjs';
const KOK = dirname(dirname(fileURLToPath(import.meta.url))), ADRES = 'https://uyanis.ornek.workers.dev/', gecici = () => mkdtemp(join(tmpdir(), 'uyanis-'));
const CEVRILEN = ['index.html', '404.html', 'uygulama.webmanifest'];
/** Yalnız çevrilen üç dosyadan oluşan küçük bir oyun */
const kucuk = async () => { const k = await gecici(); for (const a of CEVRILEN) await cp(join(KOK, a), join(k, a)); return k; };

test('adresler yalnız kopyada çevrilir, oyun dosyaları aynı kalır', async () => {
  const d = await gecici(), once = await readFile(join(KOK, 'index.html'), 'utf8'), n = await hazirla(KOK, d, ADRES), dosyalar = (await readdir(d, { recursive: true, withFileTypes: true })).filter(q => q.isFile()).map(q => join(q.parentPath, q.name).slice(d.length + 1));
  assert.equal(dosyalar.length, n); assert.ok(n > 130); assert.equal(await readFile(join(KOK, 'index.html'), 'utf8'), once);
  for (const a of dosyalar) if (!CEVRILEN.includes(a)) assert.ok((await readFile(join(d, a))).equals(await readFile(join(KOK, a))), a);
  for (const a of ['docs', 'yayin', 'wrangler.jsonc', '.gitignore', '.git']) assert.ok(!dosyalar.some(q => q === a || q.startsWith(a + '/')), a);
  const i = await readFile(join(d, 'index.html'), 'utf8');
  assert.ok(i.includes(`<link rel="canonical" href="${ADRES}">`)); assert.ok(i.includes(`content="${ADRES}paylas.jpg"`)); assert.ok(i.includes('href="/uygulama.webmanifest"')); assert.ok(i.includes("origin !== 'https://napibase.github.io'"));
  for (const a of CEVRILEN) { const y = (await readFile(join(d, a), 'utf8')).replace("origin !== 'https://napibase.github.io'", ''); assert.ok(!/\/uyanis\/|napibase/.test(y), a); }
  const m = JSON.parse(await readFile(join(d, 'uygulama.webmanifest'), 'utf8')); assert.deepEqual([m.id, m.start_url, m.scope, m.icons[0].src], ['/', '/', '/', '/simge/192.png']);
});
test('beklenen metin yoksa yayın durur', async () => { const k = await kucuk(), y = join(k, 'index.html'); await writeFile(y, (await readFile(y, 'utf8')).replace('napibaseceos', 'baska')); await assert.rejects(hazirla(k, await gecici(), ADRES), /index\.html/); });
test('başka dosyada eski adres kalırsa yayın durur', async () => { const k = await kucuk(); await writeFile(join(k, 'yeni.js'), 'fetch("/uyanis/x.json")'); await assert.rejects(hazirla(k, await gecici(), ADRES), /yeni\.js/); });
test('25 MiB üstü dosyada yayın durur', async () => { const k = await kucuk(), y = join(k, 'dev.wasm'); await writeFile(y, ''); await truncate(y, 25 * 1048576 + 1); await assert.rejects(hazirla(k, await gecici(), ADRES), /dev\.wasm/); });
test('adres yazılmamış ya da bozuksa yayın durur', async () => { for (const a of ['', 'http://a.dev/', 'https://a.dev', 'https://a.dev/uyanis/']) { const k = await gecici(); await mkdir(join(k, 'yayin')); await writeFile(join(k, 'yayin/adres.json'), JSON.stringify({ adres: a })); await assert.rejects(adresOku(k), /adres\.json/, a); } });
test('yönlendirme Cloudflare kopyasına girmez', async () => { const k = await kucuk(), y = join(k, 'index.html'), yalin = yonlendirmesiz(await readFile(y, 'utf8')), a = await gecici(), b = await gecici(); await writeFile(y, yalin); await hazirla(k, a, ADRES); await writeFile(y, yonlendir(yalin, ADRES)); await hazirla(k, b, ADRES); assert.ok((await readFile(join(a, 'index.html'))).equals(await readFile(join(b, 'index.html')))); });
test('yönlendirme iki kez eklenmez, çıkarınca sayfa eski hâline döner', async () => { const yalin = yonlendirmesiz(await readFile(join(KOK, 'index.html'), 'utf8')), bir = yonlendir(yalin, ADRES); assert.notEqual(bir, yalin); assert.equal(yonlendir(bir, ADRES), bir); assert.equal(yonlendirmesiz(bir), yalin); });
test('komut satırı yönlendirmeyi ekler ve çıkarır', async () => { const k = await kucuk(), y = join(k, 'index.html'), yalin = yonlendirmesiz(await readFile(y, 'utf8')); await writeFile(y, yalin); await cp(join(KOK, 'yayin'), join(k, 'yayin'), { recursive: true }); const is = a => execFileSync(process.execPath, [join(k, 'yayin/yonlendir.mjs'), a], { stdio: 'pipe' }); is('ekle'); assert.ok((await readFile(y, 'utf8')).includes('<!--yonlendir-->')); is('cikar'); assert.equal(await readFile(y, 'utf8'), yalin); });
