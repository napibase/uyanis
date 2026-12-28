// Köy taşıma: gerçek adresler tarayıcıda yerel dosyalardan sunulur, ağa çıkılmaz. Playwright kurulu olmalıdır.
import { test, before, after } from 'node:test'; import assert from 'node:assert/strict'; import { createRequire } from 'node:module';
import { mkdtemp, readFile, access } from 'node:fs/promises'; import { tmpdir } from 'node:os'; import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
import { hazirla, eskiSayfa } from './hazirla.mjs'; import { yonlendir } from './yonlendir.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const KOK = dirname(dirname(fileURLToPath(import.meta.url))), YENI = 'https://uyanis.ornek.workers.dev/', ESKI = 'https://napibase.github.io/uyanis/';
const bekle = ms => new Promise(r => setTimeout(r, ms));
let t, yeniD, eskiD, giris;
before(async () => { [yeniD, eskiD] = await Promise.all([0, 0].map(() => mkdtemp(join(tmpdir(), 'uyanis-')))); await hazirla(KOK, yeniD, YENI); await eskiSayfa(KOK, eskiD, YENI); giris = yonlendir(await readFile(join(KOK, 'index.html'), 'utf8'), YENI); t = await chromium.launch(); });
after(() => t?.close());
/** Bir oyuncunun tarayıcısı. Oyunun kendisi açılmaz: yalnız giriş sayfasının köyü alan kodu sınanır */
const oyuncu = async ({ eski = {}, yeni = {}, oyunlu = false }) => {
  const c = await t.newContext(), html = async (r, y, status = 200) => r.fulfill({ status, contentType: 'text/html; charset=utf-8', body: typeof y === 'string' ? y : await readFile(y[0], 'utf8') });
  await c.route('**/*', r => { const u = r.request().url().split(/[?#]/)[0]; if (u.endsWith('/kur')) return html(r, '<p>kur'); if (oyunlu && u === ESKI) return html(r, giris); if (oyunlu && u === ESKI + 'oyun.js') return r.fulfill({ contentType: 'text/javascript', body: "localStorage.setItem('oyun-calisti', 1)" }); if (u === YENI) return bekle(oyunlu ? 1200 : 0).then(() => html(r, [join(yeniD, 'index.html')])); if (u === ESKI) return html(r, [join(eskiD, 'index.html')]); if (u.startsWith(ESKI)) return html(r, [join(eskiD, '404.html')], 404); return r.abort(); });
  const s = await c.newPage(), yaz = async (adres, k) => { await s.goto(adres + 'kur'); await s.evaluate(k => { for (const a in k) localStorage.setItem(a, k[a]); }, k); }, oku = () => s.evaluate(() => ({ ...localStorage }));
  await yaz(ESKI, eski); await yaz(YENI, yeni);
  return { bekleyen: async () => { await s.goto(ESKI); await s.waitForTimeout(1500); assert.equal(s.url(), ESKI); return s.innerText('body'); }, git: async (adres = ESKI) => { await s.goto(adres, { waitUntil: 'commit' }); await s.waitForURL(YENI, { timeout: 20000, waitUntil: 'domcontentloaded' }); await s.waitForFunction(() => !location.hash); return oku(); }, eskiKayit: async () => { await s.goto(ESKI + 'kur'); return oku(); }, kapat: () => c.close() };
};
const KOY = { 'adsiz-ada-1': JSON.stringify({ v: 2, basladi: true, ad: 'Çağrı "Şimşek" %20 #& \u{1F525}' }), 'adsiz-ada-anahtar': 'a1'.repeat(32), 'adsiz-ada-ayar': '{"ses":0.5}', 'adsiz-ada-miras': '{"d":1.8e12}' };

test('dört kayıt aynen geçer, eski kayıt silinmez', async () => { const o = await oyuncu({ eski: { ...KOY, 'adsiz-ada-hiz4': '{}', 'baska-oyun': 'x' } }); assert.deepEqual(await o.git(), KOY); assert.deepEqual(await o.eskiKayit(), { ...KOY, 'adsiz-ada-hiz4': '{}', 'baska-oyun': 'x' }); await o.kapat(); });
test('yeni adresteki köyün üstüne yazılmaz', async () => { const yeni = { 'adsiz-ada-1': '{"yeni":1}', 'adsiz-ada-ayar': '{"ses":1}' }, o = await oyuncu({ eski: KOY, yeni }); assert.deepEqual(await o.git(), yeni); await o.kapat(); });
test('kaydı olmayan oyuncu yeni adrese gider', async () => { const o = await oyuncu({}); assert.deepEqual(await o.git(), {}); await o.kapat(); });
test('eski adresin alt sayfası da köyü taşır', async () => { const o = await oyuncu({ eski: KOY }); assert.deepEqual(await o.git(ESKI + 'index.html'), KOY); await o.kapat(); });
// Oyundaki en büyük alanlar iki keşif haritası: en kötü durumda 262144 ve 98304 bayt, base64 olarak yazılır (oyun.js, paketle ve gezPaket)
test('keşif haritaları en büyükken köy eksiksiz taşınır', async () => { const b64 = n => Buffer.from(Uint8Array.from({ length: n }, (_, i) => i * 197 + (i >> 8))).toString('base64'), b = { ...KOY, 'adsiz-ada-1': JSON.stringify({ v: 2, E: b64(262144), G: b64(98304), yapi: Array.from({ length: 1500 }, (_, i) => ({ t: 'kulübe', x: i * 1.25, z: -i, ad: 'Çağrı' })) }) }, o = await oyuncu({ eski: b }); assert.ok(b['adsiz-ada-1'].length > 540000); assert.deepEqual(await o.git(), b); await o.kapat(); });
test('adrese sığmayan köyde oyuncu yönlendirilmez, durum söylenir', async () => { const b = { ...KOY, 'adsiz-ada-1': '"'.repeat(700000) }, o = await oyuncu({ eski: b }); assert.match(await o.bekleyen(), /taşınamadı/); assert.deepEqual(await o.eskiKayit(), b); await o.kapat(); });
test('GitHub Pages için .nojekyll vardır', () => access(join(eskiD, '.nojekyll')));
// Ana daldaki giriş sayfasına eklenen yönlendirme: oyunun kendisi de aynı sayfadadır
test('oyunlu giriş: köy geçer, eski kayıt durur, oyun eski adreste başlamaz', async () => { const o = await oyuncu({ eski: KOY, oyunlu: true }); assert.deepEqual(await o.git(), KOY); assert.deepEqual(await o.eskiKayit(), KOY); await o.kapat(); });
test('oyunlu giriş: yeni adresteki köy korunur', async () => { const yeni = { 'adsiz-ada-1': '{"yeni":1}' }, o = await oyuncu({ eski: KOY, yeni, oyunlu: true }); assert.deepEqual(await o.git(), yeni); await o.kapat(); });
test('oyunlu giriş: kaydı olmayan oyuncu yeni adrese gider', async () => { const o = await oyuncu({ oyunlu: true }); assert.deepEqual(await o.git(), {}); await o.kapat(); });
test('oyunlu giriş: adrese sığmayan köyde oyun eski adreste sürer', async () => { const b = { ...KOY, 'adsiz-ada-1': '"'.repeat(700000) }, o = await oyuncu({ eski: b, oyunlu: true }); await o.bekleyen(); assert.deepEqual(await o.eskiKayit(), { ...b, 'oyun-calisti': '1' }); await o.kapat(); });
