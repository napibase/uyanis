# Cloudflare'e Taşıma Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Oyunu değiştirmeden Cloudflare'den yayınlamak, eski adresteki köyleri yenisine taşımak.

**Architecture:** `yayin/hazirla.mjs` oyunu `dist/` klasörüne kopyalar ve adresleri yalnız kopyada çevirir. `wrangler.jsonc` bu betiği yayından önce çalıştırır ve `dist/` klasörünü yükler. Aynı betik eski adresin yönlendirme sayfasını `dist-eski/` klasörüne yazar.

**Tech Stack:** Node 22 (bağımlılıksız), `node --test`, Wrangler 4, Playwright (yalnız sınama).

**Spec:** `docs/superpowers/specs/2026-12-28-cloudflare-tasima-design.md`

## Global Constraints
- Kökteki oyun dosyaları değişmez.
- Worker adı `uyanis`; `not_found_handling` `404-page`; dosya başına en çok 25 MiB.
- Eski adres `https://napibase.github.io/uyanis/`, taşınan kayıtlar `adsiz-ada-` + `1`, `anahtar`, `ayar`, `miras`.
- Eski kayıt silinmez, yeni adresteki köyün üstüne yazılmaz.
- Ana dala alma ve GitHub Pages değişikliği kullanıcı onayı ister.

## Review Focus
- Üretici aracın çıktısı değişirse (beklenen metin yok): yayın durur (Görev 1).
- Yeni adres yazılmamış ya da bozuk: yayın açık bir iletiyle durur (Görev 1).
- Çok büyük köy kaydı: eksiksiz taşınır (Görev 2).
- Eski adreste hiç kayıt yok: oyuncu yine yeni adrese gider (Görev 2).
- Yeni adreste köy var: korunur (Görev 2).

### Task 1: Yayın hazırlığı ve ayar
**Files:** Create `yayin/hazirla.mjs`, `yayin/adres.json`, `wrangler.jsonc`, `.gitignore`; Test `yayin/hazirla.test.mjs`
**Interfaces:** Produces `hazirla(kok: string, hedef: string, adres: string): Promise<number>` (kopyalanan dosya sayısı), `adresOku(kok): Promise<string>`
- [ ] Sınama: çıktıda `/uyanis/` ve `napibase` geçmez (alma kodundaki `https://napibase.github.io` hariç), oyun dosyaları bayt bayt aynıdır, `docs`, `yayin`, `wrangler.jsonc` çıktıda yoktur, beklenen metin yoksa / dosya 25 MiB'ı aşarsa / adres boş ya da `https://…/` biçiminde değilse hata verir
- [ ] `node --test yayin/hazirla.test.mjs` → FAIL (modül yok)
- [ ] Uygula, yeniden çalıştır → PASS
- [ ] `npx wrangler deploy --dry-run` → betik çalışır, dosyalar okunur, hata yok
- [ ] Commit

### Task 2: Eski adres sayfası ve köy taşıma
**Files:** Create `yayin/eski-adres.html`; Modify `yayin/hazirla.mjs`; Test `yayin/tasima.test.mjs`
**Interfaces:** Consumes `hazirla`. Produces `eskiSayfa(kok, hedef, adres): Promise<void>` (`index.html`, `404.html`, `.nojekyll`)
- [ ] Sınama (Chromium, gerçek adresler yerel dosyadan sunulur): dört kayıt yeni adrese aynen geçer; eski kayıt yerinde kalır; yeni adresteki köy korunur; kayıtsız oyuncu yeni adrese gider; 700.000 karakterlik kayıt eksiksiz taşınır
- [ ] `node --test yayin/tasima.test.mjs` → FAIL (`eskiSayfa` yok)
- [ ] Uygula → PASS
- [ ] Commit

### Task 3: Oyunun kökten açıldığını doğrulama
- [ ] `wrangler dev` ile `dist/` sunulur, Chromium'da oyun açılır; aynı adımlar değişmemiş oyunla `/uyanis/` altında yinelenir
- [ ] Beklenen: iki yayında eksik dosya ve konsol hataları aynıdır (`sunucu.json` 404 beklenir), oyun başlar
- [ ] Ekran görüntüsüne bak, dalı gönder

## Sonra (kullanıcı onayıyla)
Adresi yazma, ana dala alma, panelde depoyu bağlama, canlı deneme, `eski-adres` dalı ve Pages ayarı.
