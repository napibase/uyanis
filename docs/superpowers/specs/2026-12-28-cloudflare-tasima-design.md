# Uyanış Adası'nı Cloudflare'e taşıma

## Amaç
Oyun bugünkü hâliyle Cloudflare'den yayınlansın. Oyuncular köylerini kaybetmesin, güncelleme yayınlamak bugünkü kadar kolay kalsın.

## Kapsam dışı
- Ortak köy (`sunucu.json`, `ws`, `kapi`). Sonra aynı adrese eklenecek.
- Kendi alan adı. Sonra istenirse köyler yeniden taşınır.
- Oynanış ve görüntü değişikliği.

## Olmaması gerekenler
- Bir oyuncunun köyünün silinmesi ya da üstüne yazılması.
- Yeni adres denenmeden eski adresin kapanması.
- Oyun dosyalarının elle değiştirilmesi: `index.html` depoda olmayan `alan/kur.py` tarafından üretiliyor görünüyor.

## Yaklaşımlar
1. **Cloudflare'in depoya bağlanması (seçildi).** Ana dala giren her güncelleme yayınlanır, saklanacak token yok. Bedeli: panelde bir kerelik bağlantı.
2. GitHub Actions ile yükleme. Aynı sonuç, ama token saklamak gerekir.
3. Elle yükleme. Token gerekir, unutulursa site eski kalır.

Adres: Cloudflare'in ücretsiz adresi (kullanıcı kararı), `uyanis.<hesap>.workers.dev`. Oyun kökte (`/`) durur.

## Parçalar
**Yayın hazırlığı** (`yayin/hazirla.mjs`, bağımlılıksız Node). Oyun dosyalarını `dist/` klasörüne kopyalar, `docs/`, `yayin/` ve ayar dosyalarını almaz. Yalnız kopyada:
- `index.html`, `404.html`, `uygulama.webmanifest` içindeki `/uyanis/` yolları `/` olur.
- `https://napibase.github.io/uyanis/` yerine yeni adres yazılır.
- Köy alma kodunun kabul ettiği eski adres `https://napibaseceos.github.io` yerine `https://napibase.github.io` olur.
- Beklenen metin bulunamazsa ya da eski adres/yol bir yerde kalırsa yayın hatayla durur, canlıdaki sürüm yerinde kalır.

**Cloudflare ayarı** (`wrangler.jsonc`). Ad `uyanis`, yalnız durağan dosyalar, `not_found_handling: "404-page"`. Olmayan `sunucu.json` 404 dönmelidir: oyun tek kişilik kipi böyle seçer.

**Önbellek.** Cloudflare varsayılanı: tarayıcı dosyayı saklar, her açılışta değişti mi diye sorar.

**Eski adres sayfası** (ayrı `eski-adres` dalı). `adsiz-ada-` altındaki `1`, `anahtar`, `ayar`, `miras` kayıtlarını okur, yeni adrese `#tasi=` ile gönderir. Eski kaydı silmez. Yeni adreste köy varsa oyun onun üstüne yazmaz (bugünkü kural).

**Ana daldaki yönlendirme** (`yayin/yonlendir.mjs`, 28 Aralık'ta eklendi, kullanıcı kararı). GitHub Pages ayarına girmeden çevirmek için `index.html` başına, yalnız `napibase.github.io` üzerinde çalışan bir blok eklenir. Cloudflare kopyasına girmez. Oyunun güncellemesi `index.html`'i yeniden yazarsa silinir: `node yayin/yonlendir.mjs ekle` ile yeniden eklenir. Kalıcı yol, Pages kaynağını `eski-adres` dalına çevirmektir. Geri dönüş: `node yayin/yonlendir.mjs cikar`.

## Sıra
1. Hazırlık betiği, ayar ve testler. Yerelde gerçek tarayıcıyla deneme.
2. Kullanıcının onayıyla ana dala alma, panelde depoyu bağlama.
3. Yeni adresi deneme. Eski site aynen çalışır.
4. Kullanıcının onayıyla GitHub Pages kaynağını `eski-adres` dalına çevirme. Geri dönüş: kaynağı yeniden `main` yapmak.

## Başarı ölçütü
- Oyun yeni adreste açılır, konsolda yeni hata ve eksik dosya yoktur.
- Eski adresteki örnek köy yeni adreste aynı kayıtla açılır; yeni adreste var olan köy korunur.
- Büyük bir köy kaydı da taşınır (adres uzunluğu sınanır).
- Ana dala giren güncelleme kendiliğinden yayınlanır.

## Uygulayana kalan
Dosya içi düzen, test aracı, taşıma sayfasının görünüşü (404 sayfasına benzer).
