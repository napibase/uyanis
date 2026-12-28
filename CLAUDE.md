# Uyanış Adası

Tarayıcıda çalışan oyun. Oyuncular **https://uyanis.businessxtro.workers.dev/** adresinde oynar (Cloudflare Workers, Worker adı `uyanis`).
Eski adres `https://napibase.github.io/uyanis/` oyuncuyu köyüyle birlikte yeni adrese gönderir. Köy kayıtları tarayıcıda, adrese bağlı durur.

## Oyunu her güncellemeden sonra
Ana dala göndermek yalnız GitHub sayfasını yeniler, oyunculara ulaşmaz. Güncelleme bitmiş sayılmadan önce, depo kökünde:

1. `node yayin/yonlendir.mjs ekle`: oyunun üreticisi `index.html`'i yeniden yazınca silinen yönlendirmeyi geri koyar. Aynı göndermeye girsin.
2. `node --test yayin/*.test.mjs`: hepsi geçmeli.
3. Ana dala gönderildikten sonra, ana dalla aynı ve temiz bir kopyadan: `npx -y wrangler@4.177.0 deploy`
4. `https://uyanis.businessxtro.workers.dev/` açılıyor ve yeni `index.html` geliyor mu, bak: `curl -s https://uyanis.businessxtro.workers.dev/ | cmp - dist/index.html`

Cloudflare girişi yoksa (`npx -y wrangler@4.177.0 whoami`), şunu arka planda başlat, çıkan kodu kullanıcıya ver ve onayını bekle. Kod 5 dakika geçerlidir:
`npx -y wrangler@4.177.0 login --device --browser=false --scopes account:read user:read workers_scripts:write`
Onay gelmezse yayının yapılmadığını kullanıcıya açıkça söyle.

## Dikkat
- Yönlendirmeyi kaldırma ve GitHub sayfasını kapatma: henüz geçmemiş oyuncuların köyü ancak o sayfa açıkken taşınır.
- `adsiz-ada-` ile başlayan kayıt adlarını ve `index.html` başındaki `#tasi=` kodunu değiştirme.
- Yeni adres değişirse köyler yeniden taşınmalıdır. Adres `yayin/adres.json` içindedir.
- `dist/` ve `dist-eski/` üretilir, elle değiştirilmez.

## Bu düzen ne zaman kısalır
- Cloudflare'de depo Worker'a bağlanırsa (Settings, Builds) 3. adım kendiliğinden olur.
- GitHub Pages kaynağı `eski-adres` dalına çevrilirse 1. adıma gerek kalmaz. Önce o sayfanın yönlendirdiğini denetle, sonra `node yayin/yonlendir.mjs cikar`.

Ayrıntı: `docs/superpowers/specs/2026-12-28-cloudflare-tasima-design.md`
