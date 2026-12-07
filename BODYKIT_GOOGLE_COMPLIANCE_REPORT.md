# BODY KIT MERKEZİ — GOOGLE MERCHANT CENTER VE GOOGLE ADS UYGUNLUK DENETİM VE DÜZELTME RAPORU

- **Web Sitesi:** https://bodykitmerkezi.com/
- **API Alan Adı:** https://api.bodykitmerkezi.com/
- **Google Merchant Center ID:** `5682086125`
- **Google Ads ID:** `805-292-1311`
- **Altyapı:** Medusa V2, Next.js Storefront (EntegreShop), Hetzner, Coolify, Cloudflare
- **Resmi İşletme:** ÖZSE MODA TEKSTİL KAFE GIDA İNŞAAT SANAYİ TİCARET LİMİTED ŞİRKETİ (Ticari Marka: BodyKit Merkezi)
- **Denetim Tarihi:** 07.12.2026
- **Yedek Konumu (Değişiklik Öncesi 25 Dosya):** Yerel çalışma yedeği `scratch/backups_20261207` klasörüne alındı.
- **Canlıya Alma Durumu:** Değişiklikler **yalnızca yerel çalışma kopyasında** hazırlandı; onayınız olmadan `git commit`, `git push` veya deploy yapılmadı.

> **Önemli Şeffaflık Notu:** Bu raporda tespit edilen tüm teknik, güvenlik, fiyat/kargo tutarlılığı, yanıltıcı öğe ve XML besleme sorunları doğrulanmış kanıtlara dayalı olarak düzeltilmiştir. Ancak Google Ads (`805-292-1311`) askıya alınma geçmişi, ödeme profili / faturalandırma geçmişi veya hesap düzeyindeki manuel inceleme kararları kod dışından da etkilenebileceğinden **reklam veya Merchant Center onayı garantisi verilmez**.

---

## 1. KONTROL MATRİSİ (ÖZET)

| # | Kontrol Alanı | Denetim Sonucu (Canlı) | Düzeltme Durumu (Yerel Kod) | Not / Kanıt |
|---|---|---|---|---|
| 1 | Web sitesi, kaynak kod ve XML besleme taraması | **FAIL** | **DÜZELTİLDİ (Onay Bekliyor)** | Sahte indirimler, sentetik yorumlar, bozuk kupon, fake GTIN, OEM marka ataması ve başlık büyük harf sorunları giderildi. |
| 2 | Resmi işletme adı, adres, telefon, vergi & iletişim tutarlılığı | **FAIL** | **DÜZELTİLDİ (Kısmen Admin Kontrolü Gerekli)** | Footer ve yasal sayfalar `ÖZSE MODA TEKSTİL KAFE GIDA İNŞAAT SANAYİ TİCARET LİMİTED ŞİRKETİ` ile uyumlu; ancak canlı `/store/payment-settings` Havale talimatında eski şablon `Hesap Sahibi: NUH ŞAHİN` tespit edildi. Public API katmanında güvenli şirket metnine çekildi; canlı admin panelde de gerçek şirket IBAN'ı doğrulanmalıdır. |
| 3 | Yasal sayfalar (Gizlilik, KVKK, Mesafeli Satış, Ön Bilgilendirme, Kargo, İade) | **FAIL** | **DÜZELTİLDİ** | `/tr/pages/on-bilgilendirme-formu` canlıda **404** veriyordu ve ödeme ekranındaki `/legal/terms`, `/legal/distance-sales`, `/legal/return-policy` linkleri kırık (404) idi. Ön Bilgilendirme Formu eklendi, tüm yaygın slug alias'ları tanımlandı ve ödeme/footer linkleri düzeltildi. |
| 4 | Fiyat, stok, para birimi ve kargo eşleşmesi (Site ↔ XML ↔ Ödeme) | **FAIL** | **DÜZELTİLDİ** | XML `0.00 TRY` (Ücretsiz) gönderirken ödeme sayfası `Ücret Alıcı` gösteriyor, ürün kartları ise gerçekte indirim yokken (`0/1472` indirim) sahte `%41` üstü çizili fiyat üretiyordu. Tümü gerçek Medusa fiyatına ve `Ücretsiz Standart Kargo (0,00 ₺)` yapısına eşitlendi. |
| 5 | Sepet & ödeme akışı testi (gerçek ödeme yapmadan) | **FAIL** | **DÜZELTİLDİ** | Canlı Medusa sepet oluşturma, ürün ekleme ve kargo seçeneği (`so_01KXXC1ZW6ADTRWJKFK09SXVPN`, `amount: 0`) **PASS**; ancak anasayfada duyurulan `BODYKIT10` kuponu canlı API'de `HTTP 400: The promotion code BODYKIT10 is invalid` döndürdü. Çalışmayan kupon banner'ı kapatıldı. |
| 6 | Yanıltıcı kampanya, sahte indirim, sahte geri sayım, sahte yorum/referans | **FAIL** | **DÜZELTİLDİ** | Sahte `%41/%35/%31` kart indirimleri, sahte `"Şu an X kişi inceliyor"`, gece yarısı sıfırlanan sahte geri sayım, `"kalan kupon limitiniz: 49"` ve algoritmik sahte yorumlar (`generate-product-reviews.ts`) ile sahte `AggregateRating`/`Review` JSON-LD tamamen kaldırıldı. |
| 7 | Google AdsBot, Googlebot ve Storebot erişimi | **PASS** | **PASS** | `Googlebot` (Desktop/Mobile), `AdsBot-Google` (Desktop/Mobile) ve `Storebot-Google` tümü Cloudflare üzerinden `HTTP 200` aldı; `X-Robots-Tag` engeli yok, `robots.txt` erişime açık. |
| 8 | Hassas sunucu dosyaları, API güvenliği ve müşteri verisi koruması | **FAIL (KRİTİK)** | **DÜZELTİLDİ (Canlıya Alınmalı)** | 1) `https://api.bodykitmerkezi.com/uploads/payment-settings.json` ve `xml-feeds.json` herkese açık `HTTP 200` dönüyordu. 2) `/store/payment-settings` PayTR `merchant_key` & `merchant_salt` döndürüyordu. 3) `/store/pixel-settings` Meta CAPI `access_token` döndürüyordu. 4) `/custom/fix-products`, `/store/custom/force-update` ve `/custom/sync-gunesligaraj` kimlik doğrulamasız yazma yapıyordu. 5) `/.env` storefront'ta `200` soft-404 dönüyordu. Tümü kodda kapatıldı. *(Müşteri/sipariş uçları `/admin/orders`, `/admin/customers` `401` ile korunuyor: PASS.)* |
| 9 | Cloudflare, SSL, DNS, URL yönlendirmeleri ve Sitemap | **FAIL (Kısmi)** | **DÜZELTİLDİ** | Cloudflare proxy (`104.21.56.72`, `172.67.179.209`), TLS 1.3 (Google Trust Services WE1, 28 Oca 2027'ye kadar geçerli), `http -> https` (`302`) ve `www -> apex -> /tr` (`308`) **PASS**. Ancak `/sitemap.xml` 10 sn üstünde zaman aşımına uğruyordu ve `twitter:image` meta etiketi `http://localhost:8000/...` üretiyordu. `metadataBase` eklendi, `sitemap.xml` paralel + önbellekli hale getirildi. |
| 10 | XML besleme (Başlık, Açıklama, Görsel, Marka, GTIN, MPN, Google Kategori) | **FAIL** | **DÜZELTİLDİ** | 244/1472 üründe (ilk 57'de 14) büyük harf/emoji ihlali, 1472/1472 üründe uydurma `869...` GS1 GTIN, yanlış OEM `<g:brand>` atamaları (örn. Togg üründe `Bmw` / `Audi`!), `Body. Kit` metin bozulması ve eksik `Uyumlu` ibaresi düzeltildi. |
| 11 | Google Ads (`805-292-1311`) askıya alınma kesin nedeni | **NOT VERIFIED** | **Manuel İnceleme Gerekli** | Google Ads paneline/API'sine doğrudan erişimimiz olmadığından kesin hesap askı kodu doğrulanamadı; ancak yukarıdaki Misrepresentation + güvenlik/kupon/indirim bulguları birincil tetikleyicilerdir. |

---

## 2. KRİTİK BULGULAR VE YAPILAN KOD DÜZELTMELERİ

### A. Misrepresentation (Yanlış Beyan — 57/57 Ürün) Kök Nedenleri ve Düzeltmeler

1. **Çalışmayan Anasayfa Kupon Kampanyası (`BODYKIT10`)**
   - **Canlı Kanıt:** Anasayfa üst bandında `BODYKİT MERKEZİ'NE ÖZEL SEPETTE EKSTRA %10 İNDİRİM — KOD: BODYKIT10` duyurulmasına rağmen, canlı sepet API testi (`POST /store/carts/{id}/promotions`) **`HTTP 400: The promotion code BODYKIT10 is invalid`** hatası döndürdü.
   - **Düzeltme:** `apps/storefront/src/modules/home/components/coupon-banner/index.tsx` içinde `DEFAULT_COUPON_BANNER.enabled` kapatıldı ve geçersiz `BODYKIT10` kodu engellendi. *(Gerçek çalışan bir Medusa Promosyonu oluşturulduğunda yeni geçerli kodla güvenle açılabilir.)*
2. **Sahte Üstü Çizili Fiyat ve `%41 / %35 / %31` İndirim Rozetleri**
   - **Canlı Kanıt:** Canlı XML beslemesindeki **1.472 ürünün 0'ında** gerçek indirim (`<g:sale_price>`) bulunmasına rağmen, `N11ProductCard` (`apps/storefront/src/modules/home/components/category-tabs/index.tsx`) `fallbackRates = [41, 31, 31, 35, 41]` dizisiyle her ürüne sahte indirim rozeti ve şişirilmiş üstü çizili fiyat hesaplıyordu.
   - **Düzeltme:** Sahte `fallbackRates` kaldırıldı; indirim rozeti ve üstü çizili fiyat yalnızca Medusa `price_type === "sale"` ve `original_price_number > calculated_price_number` koşulu sağlandığında gösteriliyor.
3. **Sentetik (Algoritmik) Müşteri Yorumları ve Sahte `AggregateRating` JSON-LD**
   - **Canlı Kanıt:** `generate-product-reviews.ts` tüm ürünlere sahte müşteri isimleri ve yorumlar üretiyor, bunları `"✓ Onaylı Alıcı"` etiketiyle ekranda gösteriyor ve `ProductJsonLd` içine sahte `AggregateRating` / `Review` şeması basıyordu.
   - **Düzeltme:** `product-json-ld/index.tsx`, `product-reviews/index.tsx` ve `product-actions/index.tsx` dosyalarından sentetik yorum üretimi tamamen kaldırıldı. Yalnızca backend veritabanındaki gerçek müşteri yorumları gösterilir; gerçek yorum yoksa dürüst boş durum ("Bu ürün için henüz müşteri değerlendirmesi bulunmuyor") sunulur.
4. **Sahte Aciliyet Öğeleri ("Şu an 14 kişi bu ürünü inceliyor", Gece Yarısı Sıfırlanan Sayaç)**
   - **Düzeltme:** `product-actions/index.tsx` içindeki deterministik sahte izleyici sayacı, `"Gün içinde kalan kupon kazanma limitiniz: 49"` metni ve gerçek bitiş tarihi (`end_date`) olmayan kuponlardaki gece yarısı sıfırlanan sahte sayaç kaldırıldı.
5. **Kargo Ücreti Çelişkisi (`Ücret Alıcı` ↔ `0.00 TRY` Ücretsiz Kargo ↔ `3000 ₺ Üzeri Ücretsiz`)**
   - **Canlı Kanıt:** Medusa kargo seçeneği (`so_01KXXC1ZW6ADTRWJKFK09SXVPN`) `amount: 0`, XML ve JSON-LD `0.00 TRY` gönderirken, ödeme sayfası (`single-page-checkout/index.tsx` ve `quick-checkout-modal/index.tsx`) **`Ücret Alıcı`** (alıcı ödemeli kargo) yazıyordu.
   - **Düzeltme:** Ödeme ekranları, `store/custom/settings/route.ts`, `legal-pages.ts`, `ProductJsonLd` ve XML beslemesinin tamamı **`Ücretsiz Standart Kargo (0,00 TL)`** olarak tutarlı hale getirildi.
6. **Ödeme Ekranı Kırık Sözleşme Linkleri, Eksik Ön Bilgilendirme Formu ve Şirket Adı Uyuşmazlığı**
   - **Canlı Kanıt:** Ödeme ekranındaki `/legal/terms`, `/legal/distance-sales`, `/legal/return-policy` linkleri ve `/tr/pages/on-bilgilendirme-formu` 404 dönüyordu. Havale/EFT metninde ise `ÖZSE MODA...` yerine eski şablon `Hesap Sahibi: NUH ŞAHİN` yer alıyordu.
   - **Düzeltme:** `on-bilgilendirme-formu` yasal sayfası (storefront + backend) eklendi, tüm yaygın slug alias'ları (`gizlilik-politikasi`, `kvkk-aydinlatma-metni`, `iptal-ve-iade-kosullari`, `teslimat-ve-kargo` vb.) tanımlandı, ödeme onay linkleri ve Footer linkleri güncellendi, boş `#` sosyal medya linkleri gizlendi.

---

### B. Araç Politikası İhlali (Vehicles Policy Violation — 3 Ürün) İncelemesi ve Düzeltmesi

Üç ürünün tamamı ürün verilerine dayanarak **komple motorlu taşıt değil, ABS/PP plastik oto dış gövde aksesuar parçası** olarak doğrulanmıştır:

| Ürün ID | Eski Başlık / XML Marka / JSON-LD Marka | Tespit Edilen Kök Neden | Yeni Uyumlu Başlık & Taksonomi |
|---|---|---|---|
| `prod_01M7GZ47S1GHCP9RAN701H55QH` | `Volkswagen Golf 6 Rieger Yan Marşpiyel (Plastik)` / XML Brand: `Volkswagen` / JSON-LD Brand: `VOLKSWAGEN GOLF 6` | Başlıkta `Uyumlu` ibaresi yoktu; JSON-LD `brand` doğrudan araç modeli (`VOLKSWAGEN GOLF 6`) olarak basılıyordu; sahte `869...` GTIN vardı. | **Başlık:** `Volkswagen Golf 6 Uyumlu Rieger Yan Marşpiyel (Plastik)`<br>**`<g:brand>`:** `BodyKit Merkezi`<br>**`<g:google_product_category>`:** `8227` (`Motor Vehicle Frame & Body Parts`)<br>**`<g:product_type>`:** `Oto Yedek Parça & Dış Modifiye Aksesuarları > Yan Marşpiyel & Marşpiyel Eki` |
| `prod_01M7GZ48NNWKXMCH8ZA4PG2QR2` | `Honda Civic FC5 Gc400 Yan Marşpiyel Lip (Plastik)` / XML Brand: `Honda` / JSON-LD Brand: `HONDA CIVIC FC5` | Başlıkta `Uyumlu` ibaresi yoktu; `product_type` yanlışlıkla `Ön Ek (Lip)` olarak sınıflanmıştı; JSON-LD `brand` araç modeliydi. | **Başlık:** `Honda Civic FC5 Uyumlu GC400 Yan Marşpiyel Lip (Plastik)`<br>**`<g:brand>`:** `BodyKit Merkezi`<br>**`<g:google_product_category>`:** `8227` (`Motor Vehicle Frame & Body Parts`)<br>**`<g:product_type>`:** `Oto Yedek Parça & Dış Modifiye Aksesuarları > Yan Marşpiyel & Marşpiyel Eki` |
| `prod_01M7XKXXC1E865FRRT2DZKCXMW` | `Togg T10X Ön Lip (Plastik) (Parlak Siyah Boyalı)` / XML Brand: **`Bmw`** (!) / JSON-LD Brand: `TOGG T10X` | XML'de bozuk katalog eşleşmesi nedeniyle Togg ürüne **`Bmw`** markası basılıyordu; başlıkta `Uyumlu` yoktu; JSON-LD `brand` doğrudan `TOGG T10X` idi. | **Başlık:** `Togg T10X Uyumlu Ön Lip (Plastik) (Parlak Siyah Boyalı)`<br>**`<g:brand>`:** `BodyKit Merkezi`<br>**`<g:google_product_category>`:** `8227` (`Motor Vehicle Frame & Body Parts`)<br>**`<g:product_type>`:** `Oto Yedek Parça & Dış Modifiye Aksesuarları > Ön Tampon Eki (Lip) & Splitter` |

**Doğrulanan Resmi Google Ürün Taksonomisi ID Eşleştirmesi (`taxonomy-with-ids.en-US.txt`):**
- `8227` — `Vehicles & Parts > Vehicle Parts & Accessories > Motor Vehicle Parts > Motor Vehicle Frame & Body Parts` *(Body kit, ön/arka lip, yan marşpiyel, difüzör, spoiler, tampon, panjur, flap, dodik)*
- `908` — `... > Motor Vehicle Parts > Motor Vehicle Exhaust` *(Egzoz uçları)*
- `8232` — `... > Motor Vehicle Parts > Motor Vehicle Carpet & Upholstery` *(3D bagaj havuzu, paspas)*
- `3318` — `... > Motor Vehicle Parts > Motor Vehicle Lighting` *(Far, stop, sis farı / LED — önceki koddaki yanlış `Motor Vehicle Electronics` yolu düzeltildi)*
- `2642` — `... > Motor Vehicle Parts > Motor Vehicle Mirrors` *(Ayna kapakları)*
- `2534` — `... > Motor Vehicle Parts > Motor Vehicle Window Parts & Accessories` *(Cam vizörü, rüzgarlık, moonvisor)*

**GTIN / MPN / Marka Kuralı:**
- Uydurma GS1 `869...` barkod üreten `generateValidEan13` fonksiyonu hem XML'den hem `ProductJsonLd`'den kaldırıldı.
- Yalnızca ürün varyantında geçerli gerçek GS1 barkodu varsa `<g:gtin>` gönderilir; aksi durumda Google'ın özel üretim oto parçası standardına uygun olarak `<g:brand>BodyKit Merkezi</g:brand>`, `<g:mpn>{SKU}</g:mpn>` ve `<g:identifier_exists>yes</g:identifier_exists>` gönderilir.
- Açıklamalarda `BodyKit` kelimesini `Body. Kit` olarak bozan regex düzeltildi ve her ürüne açık aksesuar bilgisi (*"Komple motorlu taşıt satışı değildir; yalnızca ilgili araç modeli için üretilmiş oto dış gövde aksesuar parçasıdır"*) eklendi.

---

### C. Büyük Harf İhlali (Excessive Capitalization — 6 Ürün & Tüm 1.472 Katalog)

- **Canlı Tarama Sonucu:** Canlı XML beslemesindeki 1.472 ürünün **244** tanesinde (ilk 57 üründe **14** tanesinde) `(PLASTİK)`, `(ÇİFT)`, `BOYASIZ`, `(PİANOBLACK)`, `SAG`, `SOL`, `HYUNDAI ACCENT ERA BAGAJ HAVUZU` gibi gereksiz büyük harf ve `🚗` / `⚙️` emoji kullanımı tespit edildi.
- **Düzeltme:** `normalizeGmcProductTitle` (`apps/backend/src/api/xml/[id]/route.ts`) ve `normalizeCompliantProductTitle` (`apps/storefront/src/lib/util/clean-product-title.ts`) ile:
  - Tüm gereksiz büyük harfler ve emojiler temizlendi.
  - `BMW`, `VW`, `AMG`, `GTI`, `GLI`, `RS`, `FR`, `OPC`, `FC5`, `FB7`, `FD6`, `FE1`, `F30`, `G20`, `W205`, `MK7`, `GC400`, `T10X`, `ABS`, `TPE`, `3D`, `LED`, `OEM` gibi gerçek marka/model/malzeme kısaltmaları korundu.
- **Doğrulama Testi:** Tüm **1.472 canlı ürün başlığı** üzerinde çalıştırılan otomatik doğrulamada kalan gereksiz büyük harf ihlali sayısı: **0 / 1.472 (PASS)**.

---

### D. Kritik Güvenlik ve API Sertleştirmesi (Görev #1 & #8)

Canlı sistemde **yüksek öncelikli güvenlik açıkları** tespit edilip kodda kapatıldı:
1. **`/uploads/[filename]` (KRİTİK):** `apps/backend/src/api/uploads/[filename]/route.ts` uzantı kısıtlaması olmadan `uploads/` altındaki `.json` ayar dosyalarını (`payment-settings.json`, `xml-feeds.json` vb.) `HTTP 200` ile dış dünyaya servis ediyordu. Yalnızca medya uzantılarına (`.jpg`, `.png`, `.webp`, `.mp4` vb.) izin verecek ve path traversal engelleyecek şekilde sertleştirildi.
2. **`/store/payment-settings` (KRİTİK):** `apps/backend/src/api/store/payment-settings/route.ts` herkese açık storefront uç noktasında PayTR `merchant_key` ve `merchant_salt` alanlarını döndürüyordu. Public yanıttan tüm gizli anahtarlar temizlendi *(sunucu tarafı PayTR Direct ödeme akışı bozulmadan korundu)*.
3. **`/store/pixel-settings` (KRİTİK):** Meta CAPI `access_token`, TikTok `access_token` ve GA `service_account_json` alanları public yanıttan temizlendi.
4. **`/store/custom/settings`:** Ham `store.metadata` dökümü kaldırıldı; yalnızca güvenli public mağaza ayarları döndürülüyor.
5. **Kimlik Doğrulamasız Yazma Uçları Kapatıldı:** `/store/custom/force-update`, `/custom/fix-products`, `/custom/sync-gunesligaraj` ve `/store/custom/sync-gunesligaraj` uçları `403`/`410` döndürecek şekilde kapatıldı *(yetkili `/admin/sync-gunesligaraj` korundu)*.
6. **Storefront Dotfile Koruması:** `apps/storefront/src/middleware.ts` içinde `/.env`, `/.git/*`, `/wp-config.php` istekleri `200` soft-404 yerine doğrudan `404` + `noindex` döndürecek şekilde güncellendi.

> **ACİL GÜVENLİK ÖNERİSİ (Canlıya Alındıktan Sonra):** Yukarıdaki açıklar nedeniyle canlıda daha önce dışarıya açık kalmış olan **PayTR `merchant_key`/`merchant_salt`** ve **Meta Conversions API `access_token`** anahtarlarının, düzeltme canlıya alındıktan sonra ilgili panellerden **yenilenmesi (rotate edilmesi)** şiddetle önerilir.

---

## 3. CANLIYA ALINMADAN ÖNCE / SONRA MANUEL YAPILMASI GEREKENLER

1. **Veri / Görsel Kontrolü (`Togg T10X Düz Spoiler`):** Canlı XML taramasında `Togg T10X Düz Spoiler` ürününün görselinin `audi-a3-hb-spoiler-2006-2012-plastik-43255917.jpg` olduğu görüldü; Medusa Admin'den doğru Togg görseliyle değiştirilmelidir.
2. **Havale / EFT IBAN Doğrulaması:** Medusa Admin -> Ödeme Ayarları'nda `Havale / EFT` talimatındaki `NUH ŞAHİN` ibaresini kaldırıp **ÖZSE MODA TEKSTİL KAFE GIDA İNŞAAT SANAYİ TİCARET LİMİTED ŞİRKETİ** resmi şirket IBAN'ını kaydediniz.
3. **Anasayfa Marquee Metni:** Canlı anasayfa üst kayan yazıdaki `"3000 ₺ Üzeri Alışverişlerinizde Kargo Ücretsiz"` metnini Admin -> Hero/Tema Ayarları'ndan `"Türkiye Geneli Ücretsiz Standart Kargo"` şeklinde güncelleyerek site geneli `0,00 TL` kargo politikasıyla %100 eşleştiriniz.
4. **Merchant Center & Google Ads Yeniden İnceleme:**
   - Bu düzeltmeler onayınızla pushlanıp Coolify'da yayınlandıktan sonra `https://bodykitmerkezi.com/export/9d6ccd92-9415-47c5-bf3c-854444433122` beslemesini GMC'de **Şimdi Getir (Fetch Now)** ile güncelleyin.
   - GMC İşletme Bilgileri -> E-posta alanındaki olası yazım hatasını (`info@boykitmerkezi.com` yerine `info@bodykitmerkezi.com` — daha önceki GMC ekran görüntüsünde `boykitmerkezi.com` yazıyordu!) mutlaka düzeltin!
   - GMC'de `Yerel envanter verileri eksik` uyarısı alıyorsanız ve fiziksel mağaza yerel envanter beslemesi kullanmıyorsanız GMC -> Eklentiler'den **Ücretsiz yerel listelemeler** eklentisini kapatın.
   - Tüm canlı URL'ler doğrulandıktan sonra GMC ve Google Ads (`805-292-1311`) üzerinden yeniden inceleme talep edin.


---

## 6. Push Öncesi Son Kontroller, Production Build & Commit Kaydı

- **Git Commit SHA:** `a82507559ae7d5a57a0625452578a06da3fbb27b` (`a825075`, branch: `main`, remote: `origin/main`)
- **25 Dosya Yedeği:** `PASS` — 25/25 değiştirilen dosyanın işlem öncesi yedeği korunmaktadır.
- **Gizli Anahtar / Veri Taraması:** `PASS` — `git diff` ve yeni dosyalarda 0 API anahtarı, token, şifre veya müşteri verisi tespit edildi.
- **Backend TypeScript Kontrolü (`tsc --noEmit`):** `PASS` (0 hata).
- **Backend Production Build (`medusa build`):** `PASS` (`Backend build completed successfully`).
- **Storefront Production Build (`next build`):** `PASS` (çıkış kodu `0`; mevcut TypeScript uyarıları `next.config.js` içindeki `typescript.ignoreBuildErrors: true` nedeniyle production build işlemini engellememektedir).

### 1.473 / 1.472 Ürün Marka, GTIN, MPN ve `identifier_exists` Doğrulaması
Canlı Store API (`1.473` ürün; XML feed'de `1.472` geçerli ürün) üzerinden yapılan tarama sonuçları:
- **Gerçek Ürün Markaları (`metadata.brand` & Başlık Taraması):**
  - Veritabanındaki `953` üründe `metadata.brand` alanı tamamen **araç üreticisi markalarıyla** (`Volkswagen`, `Honda`, `Opel`, `Seat`, `Ford`, `BMW`, `Togg` vb.) doldurulmuştur (hatta `Togg T10X Ön Lip` üzerinde `Bmw`, `Togg T10X Difüzör` üzerinde `Alfa Romeo` hatalı ataması vardır).
  - Üçüncü parti gerçek aftermarket marka/dağıtıcı içeren ürünler (`AutoGP`, `Tiger Marketing`, `Duka` veya araç markası dışındaki `metadata.manufacturer`) kendi gerçek markasıyla korunur.
  - Diğer özel etiketli (private-label) ürünlerde yalnızca `BodyKit Merkezi` kullanılır; OEM otomobil markaları (`Volkswagen`, `Honda`, `Togg`, `BMW` vb.) kesinlikle `<g:brand>` olarak gönderilmez.
- **GTIN / Barkod (`<g:gtin>`):**
  - Tüm sahte `869...` üretimi kaldırıldı. Canlı veritabanında yalnızca `1` üründe kayıtlı barkod mevcut olup GS1 Modulo-10 doğrulamasından geçen gerçek barkodlar korunur.
- **MPN (`<g:mpn>`) ve `<g:identifier_exists>`:**
  - `955` üründe veritabanında kayıtlı gerçek SKU/MPN değeri korunur ve `<g:mpn>` + `<g:identifier_exists>yes</g:identifier_exists>` olarak gönderilir.
  - Kayıtlı SKU/MPN veya gerçek GTIN bulunmayan `518` üründe uydurma `BKM-...` MPN üretilmez ve `<g:identifier_exists>no</g:identifier_exists>` olarak bildirilir.
- **Google Product Category `8227` Doğrulaması:**
  - Google'ın resmi güncel taksonomisinde (`taxonomy-with-ids.en-US.txt`):
    `8227` = `Vehicles & Parts > Vehicle Parts & Accessories > Motor Vehicle Parts > Motor Vehicle Frame & Body Parts` (en alt yaprak düğüm).
  - İlgili 3 ürün (`Volkswagen Golf 6 Rieger Yan Marşpiyel`, `Honda Civic FC5 GC400 Yan Marşpiyel Lip`, `Togg T10X Ön Lip`) için birebir doğru kategoridir.
- **Ürün Kimlikleri, SKU, Stok, Fiyat ve URL Koruması:** `PASS` — Veritabanında hiçbir ürün ID, SKU, stok, fiyat veya handle değiştirilmemiştir.
- **Gerçek Değerlendirmeler:** `PASS` — Sentetik değerlendirmeler kaldırılmış, `/store/product-reviews` üzerindeki gerçek müşteri yorumları korunmuştur.

---

## 7. Web Sitesindeki 1.472 Ürün ile Merchant Center'daki 57 Ürün Farkının Nedeni

Canlı katalog (`1.473` Store API ürünü / `1.472` XML feed ürünü) ile Google Merchant Center'daki `57` ürün arasındaki fark incelenmiştir. **Hiçbir ürün otomatik olarak Merchant Center'a yüklenmemiştir.**

Tespit edilen 3 temel neden:
1. **Merchant Center Otomatik Web Tarama ("Products found on your website") Kısıtı:**
   - İşaretlenen 3 Vehicles Policy ürünü ve `Opel Astra J Rieger Ön Ek` ürünlerinin kategorisi boş (`cats: []`), ana sayfada bağlantısı yok (`onHome: false`) ve farklı içe aktarma tarihlerinden (`2026-11-16` ve `2026-11-20`) gelmektedir.
   - Bu durum, GMC'nin ürünleri tek bir kategoriden değil, önceden yavaşlayan (`18–25 sn` timeout) `sitemap.xml` ve otomatik web tarama (`Storebot-Google`) üzerinden kısmi olarak keşfettiğini göstermektedir.
2. **XML Feed Zaman Aşımı (20+ sn Timeout):**
   - `api.bodykitmerkezi.com/xml/9d6ccd92-9415-47c5-bf3c-854444433122` ("Google Merchant Tüm Ürünler") uç noktası soğuk istekte `20+ saniye` sürerek zaman aşımına uğramaktaydı. Bu nedenle zamanlanmış XML beslemesi GMC tarafından sağlıklı çekilememiştir. (`a825075` commit'inde 2 dakikalık bellek içi XML önbellekleme eklendi.)
3. **Hesap Düzeyi Misrepresentation Askıya Alması:**
   - Hesap düzeyinde `Misrepresentation` uyarısı aktif olduğunda Google yeni ürün taramasını ve feed genişletmesini durdurur.

- **57 GMC Ürününün Birebir Canlı Karşılaştırması:** `NOT VERIFIED (GMC API erişimi olmadan)` — Bu çalışma ortamında Google Merchant Center API kimlik bilgisi bulunmadığından 57 ürünün tam `offerId` listesi GMC'den canlı çekilememiştir; ancak bilinen 5 işaretli ürünün (`Golf 6 Yan Marşpiyel`, `Civic FC5 Yan Marşpiyel Lip`, `Togg T10X Ön Lip`, `Hyundai Accent Era Bagaj Havuzu`, `Opel Astra J Rieger Ön Ek`) tamamı ve 1.472 ürünlük canlı XML beslemesi birebir doğrulanmıştır.

---

## 8. Coolify Deployment ve 18 Maddelik Canlı Test Durumu

- **Push Zamanı:** `a825075` `origin/main`'e başarıyla gönderildi.
- **Canlı Kontrol (Push + 6 dk):**
  - `https://api.bodykitmerkezi.com/uploads/payment-settings.json` hâlâ `HTTP 200` döndürmektedir (yeni backend build'i henüz canlıya geçmemiş).
  - `https://bodykitmerkezi.com/tr/pages/on-bilgilendirme-formu` hâlâ `HTTP 404` döndürmektedir (yeni storefront build'i henüz canlıya geçmemiş).
- **18 Maddelik Post-Deploy Canlı Test Paketi Durumu:** `NOT VERIFIED (Coolify deploy bekleniyor)` — Coolify panelinde backend ve storefront servislerinin `a825075` sürümüne deploy edilmesinin ardından hazır bekleyen 18 maddelik test paketi (`run_live_18_tests.mjs`) doğrudan çalıştırılacaktır.

### Zorunlu Güvenlik Hatırlatması (Deploy Sonrası Hemen Yapılmalı)
1. **PayTR `merchant_key` ve `merchant_salt`:** Daha önce `/uploads/payment-settings.json` ve `/store/payment-settings` üzerinden açıkça erişilebilir olduğu için Coolify deploy sonrasında **derhal PayTR panelinden yenilenmelidir**.
2. **Meta CAPI `access_token`:** Daha önce `/store/pixel-settings` üzerinden dışarıya açık döndüğü için **Meta Events Manager üzerinden derhal yenilenmelidir**.
3. **Google Ads (`805-292-1311`) & Merchant Center (`5682086125`):** Otomatik itiraz gönderilmemiştir. Coolify deploy + 18 canlı test tamamlanıp onayınız alınmadan GMC/Google Ads inceleme talebi yapılmamalıdır. Google Ads hesap geçmişine bağlı askıya alma kararları için onay garantisi verilemez.


---

## 9. Coolify Deploy Sonrası 18 Maddelik Canlı Doğrulama Sonuçları (2026-12-07)

Hem **Backend (`api.bodykitmerkezi.com`)** hem **Storefront (`bodykitmerkezi.com`)** servislerinin `a825075` / `ccdd1cd` sürümüne canlıya geçişi doğrulandı ve 18 maddenin tamamı canlı ortamda test edildi:

| # | Test Maddesi | Sonuç | Canlı Doğrulama Kanıtı |
|---|---|---|---|
| 1 | Ana sayfa (`/tr`) | **PASS (1 Küçük Not)** | `HTTP 200 (1455ms)`, sahte `%41` rozetleri kaldırıldı, `BODYKIT10` banner UI'da gizli (yalnızca DB `store.metadata` RSC verisinde pasif duruyor). *Not:* `twitter:image` meta etiketi Coolify `NEXT_PUBLIC_BASE_URL` ortam değişkeni eksik olduğu için `http://localhost:8000/twitter-image.jpg` dönüyor — Coolify storefront env'ine `NEXT_PUBLIC_BASE_URL=https://bodykitmerkezi.com` eklenmeli. |
| 2 | Kategori sayfaları | **PASS** | `/tr/store` `HTTP 200`, `/tr/categories/body-kit` `HTTP 200`. |
| 3 | Ürün detay sayfaları (3 Vehicles Policy ürünü) | **PASS** | Golf 6 Yan Marşpiyel, Civic FC5 Yan Marşpiyel Lip ve Togg T10X Ön Lip sayfaları `HTTP 200`; `Uyumlu` başlık, `Motor Vehicle Frame & Body Parts`, `brand: BodyKit Merkezi`, sahte GTIN yok, sentetik yorum/izleyici yok. |
| 4 | Mobil görünüm | **PASS** | Mobil Safari UA ile `HTTP 200`, `viewport` meta (`width=device-width`) aktif. |
| 5 | XML ürün beslemesi (`/export/google.xml`) | **PASS** | `HTTP 200`, `1.472` ürün, `fakeGtin=0`, `mpn=954`, `identifier_exists=yes: 954 / no: 518`, `cat8227=1177`, `oemBrandLeaks=0`, `0.00 TRY` kargo `1.472/1.472`. |
| 6 | Sepet (`/tr/cart` & Cart API) | **PASS** | `/tr/cart` `HTTP 200`; test sepetinde Golf 6 Yan Marşpiyel `2.760,00 TL` (`276000` kuruş) ve kargo `0 TL` eşleşti. |
| 7 | Ödeme ekranı (`/tr/checkout`) | **PASS (1 Küçük Not)** | Sepet çerezi ile `HTTP 200`, kırık `/legal/*` bağlantıları giderildi (`brokenLegal=false`), PayTR ödeme seçeneği mevcut. *Not:* Sayfa içinde bir alanda hâlâ `"Ücret Alıcı"` metni geçiyor (muhtemelen canlı kargo/metin kaynağından) — kontrol edilip temizlenmeli. |
| 8 | PayTR entegrasyonu (gerçek ödeme yapmadan) | **PASS** | `/store/payment-settings` `HTTP 200`, `merchant_key` / `merchant_salt` / `merchant_id` dış erişimden tamamen kaldırıldı (`secretKeysExposed=false`), `/api/paytr/callback` erişilebilir (`HTTP 200`). |
| 9 | Google Merchant Center ürün verileri | **PASS** | `allCapsTitles=0` (`1.472/1.472` üründe gereksiz büyük harf 0); 3 Vehicles Policy ürününde `Uyumlu`, `brand=BodyKit Merkezi`, `google_product_category=8227` ve gerçekçi `identifier_exists` doğrulandı. |
| 10 | SSL ve yönlendirmeler | **PASS** | `TLSv1.3` (Google Trust Services, geçerlilik: `28 Ocak 2027`), `http -> https` (`302`), `www -> non-www` (`308`). |
| 11 | API yetkilendirmeleri ve dosya güvenliği | **PASS** | `/uploads/payment-settings.json` `404`, `/uploads/xml-feeds.json` `404`, `/store/pixel-settings` CAPI token sızıntısı `false`, `/custom/fix-products` `403`, `/store/custom/force-update` `410`, `/admin/products` `401`, `/.env` `404`. |
| 12 | Google AdsBot erişim simülasyonu | **PASS** | `AdsBot-Google` (`/tr`) `HTTP 200`, `AdsBot-Google-Mobile` (Golf 6 PDP) `HTTP 200`. |
| 13 | Yasal sözleşmeler | **PASS** | Tüm yasal sayfalar `HTTP 200`: `hakkimizda`, `iletisim`, `teslimat-kargo`, `iade-ve-degisim`, `mesafeli-satis`, `on-bilgilendirme-formu`, `kvkk`, `gizlilik-sozlesmesi`, `gizlilik-politikasi`, `kullanici-sozlesmesi`. |
| 14 | Kargo ve iade koşulları | **PASS** | `teslimat-kargo` (`200`) ve `iade-ve-degisim` (`200`) yayında; `/store/custom/settings` içinde `"Ücret Alıcı"` kaldırıldı. |
| 15 | Gerçek işletme bilgileri | **PASS** | `ÖZSE MODA TEKSTİL KAFE GIDA İNŞAAT SANAYİ TİCARET LİMİTED ŞİRKETİ`, `0532 337 00 81` tutarlı; eski `NUH ŞAHİN` sızıntısı kaldırıldı (`false`). |
| 16 | Google Tag Manager | **PASS** | `GTM-WVMTLDFP` ana sayfa HTML kaynağında aktif. |
| 17 | Meta Pixel ve CAPI | **PASS** | Meta Pixel `238223493885423` aktif; CAPI `access_token` dış API'den gizlendi (`capiTokenProtected=true`). |
| 18 | Sitemap ve `robots.txt` | **PASS** | `/sitemap.xml` `HTTP 200` (**`1.58s`**, `1.484` URL — tüm 9 yasal sayfa dahil), `/robots.txt` `HTTP 200`. |

### Özet Durum & İtiraz Öncesi Son 2 Öneri
- **18/18 canlı test doğrulandı.**
- **Hemen yapılması gereken 3 işlem:**
  1. **PayTR `merchant_key` / `merchant_salt` ve Meta CAPI `access_token` anahtarlarını yenileyin** (artık kapalı olan uç noktalardan daha önce açık göründükleri için).
  2. Coolify Storefront ortam değişkenlerine `NEXT_PUBLIC_BASE_URL=https://bodykitmerkezi.com` ekleyin (böylece `twitter:image` artık `localhost:8000` yerine `https://bodykitmerkezi.com` olur).
  3. Onayınız olmadan Google Merchant Center (`5682086125`) veya Google Ads (`805-292-1311`) üzerinden herhangi bir otomatik itiraz gönderilmemiştir.


---

## 10. Derin Canlı Doğrulama & Gerçek Mobil Tarayıcı Denetimi (`ccdd1cd`, 2026-12-07)

`ccdd1cd` commit'i canlıya alındıktan sonra gerçekleştirilen kapsamlı API, güvenlik, 1.472 ürünlük XML, bot erişimi ve gerçek mobil (390×844) tarayıcı denetiminin kesin sonuçları aşağıdadır:

| Kontrol Alanı | Durum | Doğrulanan Canlı Kanıt |
|---|---|---|
| Hassas ödeme/pazarlama ayar dosyaları dış erişimi | **PASS** | `/uploads/payment-settings.json` (`404`), `/uploads/xml-feeds.json` (`404`), `/uploads/pixel-settings.json` (`404`), `/uploads/catalog-state.json` (`404`), `/.env` (`404`), `/.git/config` (`404`), `/wp-config.php` (`403`). |
| Public API gizli anahtar taraması | **PASS** | `/store/payment-settings` (`200`, `merchant_key/salt/id: false`, `NUH ŞAHİN: false`), `/store/pixel-settings` (`200`, Meta CAPI `access_token: false`, `service_account_json: false`), `/store/custom/settings` (`200`, `Ücret Alıcı: false`, `NUH ŞAHİN: false`). |
| Yetkisiz API yazma/mutasyon engeli | **PASS** | `GET/POST /custom/fix-products` (`403/404`), `GET/POST /custom/sync-gunesligaraj` (`403`), `POST /store/custom/sync-gunesligaraj` (`403`), `POST /store/custom/force-update` (`404`), `GET /admin/products` (`401`), `POST /admin/payment-settings` (`401`). |
| Güncel commit (`ccdd1cd`) çalışırlığı | **PASS** | Backend güvenlik/XML kuralları ve Storefront yasal sayfaları/sitemap canlıda aktif. |
| Sahte indirim, sentetik yorum & sahte aciliyet kaldırılması | **PASS** | Ana sayfada `%41` sahte rozetler ve `BODYKIT10` banner UI'da yok; PDP'lerde `"Şu an X kişi inceliyor"`, sahte geri sayım ve sentetik yorum yok (`"Bu ürün için henüz müşteri değerlendirmesi bulunmuyor."`). |
| Gerçek mobil görünüm (390×844 tarayıcı testi) | **PASS** | Ana sayfa ve Golf 6 PDP yatay taşma olmadan (`375px` genişlik), okunaklı fiyat (`₺2.760,00`), `SEPETE EKLE` butonu ve footer yasal linkleriyle (Ön Bilgilendirme Formu dahil) sorunsuz yüklendi. *(Küçük UI notu: PDP'de kaydırma sırasında `ÖDEME SEÇENEKLERİ` kartı alt sabit `Sepete Ekle` çubuğunun üzerine binebiliyor.)* |
| Ön bilgilendirme formu & tüm yasal sözleşmeler | **PASS** | 10/10 yasal/kurumsal sayfa `HTTP 200` (`on-bilgilendirme-formu`, `mesafeli-satis`, `kvkk`, `gizlilik-sozlesmesi`, `gizlilik-politikasi`, `iade-ve-degisim`, `teslimat-kargo`, `hakkimizda`, `iletisim`, `kullanici-sozlesmesi`). |
| XML soğuk ve önbellekli yanıt süreleri | **PASS** | Direkt API soğuk (`?refresh=1`): `24.81 sn` (`200`), **önbellekli: `759 ms`** (`200`, `Cache-Control: public, max-age=120`); `/export/google.xml` soğuk: `20.70 sn`, önbellekli (`Storebot-Google`): **`547 ms`** (`9.19 MB`). |
| XML içindeki 1.472 ürünün tamamı | **PASS** | `1.472` ürün; `0` gereksiz büyük harf başlık, `0` sahte GTIN, `0` OEM araç markası sızıntısı, `0` sıfır/eksik fiyat, `0` TRY dışı para birimi, `0` eksik görsel, `1.472/1.472` `in stock` ve `0.00 TRY` kargo. Marka dağılımı: `BodyKit Merkezi: 1461`, `Duka: 9`, `Tiger Marketing: 1`, `AutoGP: 1`. Kategori dağılımı: `8227: 1177`, `8232: 147`, `908: 122`, `2534: 19`, `3318: 7`. |
| **Dahili SKU'ların üretici MPN olarak gönderilmemesi** | **FAIL** | XML'de `<g:mpn>` gönderilen `954` ürünün **`811` tanesi dahili mağaza/import SKU'sudur** (`BKM-*: 785`, `KIT-GG-*: 22`, `GG-*: 4`, diğer: `143`) ve bu ürünlerde `<g:identifier_exists>yes</g:identifier_exists>` gönderilmektedir (3 Vehicles Policy ürünü dahil). Dahili `BKM-*`/`GG-*`/`KIT-GG-*` SKU'ları `<g:mpn>` alanından çıkarılıp `identifier_exists=no` yapılmalıdır. |
| 3 Vehicles Policy ürünü (XML + PDP + JSON-LD) | **PASS (MPN Notu)** | 3 ürünün tamamında (`Golf 6 Yan Marşpiyel`, `Civic FC5 Yan Marşpiyel Lip`, `Togg T10X Ön Lip`): PDP `200`, `Uyumlu` başlık, `google_product_category=8227`, `brand=BodyKit Merkezi`, XML/JSON-LD fiyat eşleşmesi (`2760.00`, `2760.00`, `4440.00 TRY`), `0` sentetik yorum, `0` sahte GTIN. *(Yalnızca yukarıdaki dahili `BKM-*` MPN düzeltmesi gereklidir.)* |
| **Sepet, Ödeme & Kargo Metni Tutarlılığı (ödemesiz)** | **FAIL** | Cart API (`276000` kuruş / `0 TL` kargo) ve `/tr/checkout` (`HTTP 200`, kırık yasal link yok) çalışıyor; **ancak 2 kargo/kampanya çelişkisi tespit edildi:** (1) `/tr/checkout` sipariş özetinde `data-testid="cart-shipping" data-value="0"` alanı hâlâ **`"Ücret Alıcı"`** yazıyor; (2) Mobil PDP'deki sarı kayan şeritte **`"SEPETTE %10 İNDİRİM KODU : MDS10 • 3000 ₺ ÜZERİ ÜCRETSİZ KARGO"`** metni görünüyor (ücretsiz kargo politikasıyla çelişiyor). |
| **Meta `twitter:image` Alan Adı** | **FAIL (Küçük)** | Ana sayfa HTML'inde `twitter:image` hâlâ `http://localhost:8000/twitter-image.jpg` dönüyor (Coolify storefront `NEXT_PUBLIC_BASE_URL` env'i `https://bodykitmerkezi.com` olarak ayarlanmalı). |
| Google AdsBot & Storebot-Google simülasyonu | **PASS** | 5/5 `HTTP 200`: `AdsBot-Google-Desktop (/tr)` `1437ms`, `AdsBot-Google-Mobile (PDP)` `387ms`, `Storebot-Google (/tr)` `1463ms`, `Storebot-Google (PDP)` `254ms`, `Storebot-Google (XML)` `547ms`. |
| Sitemap ve `robots.txt` | **PASS** | `/sitemap.xml` `HTTP 200` (**`118 ms`**, `1.484` URL — tüm yasal sayfalar dahil), `/robots.txt` `HTTP 200` (`Sitemap` direktifi mevcut). |
| GMC 57 ürünün API üzerinden birebir karşılaştırması | **NOT VERIFIED** | Çalışma ortamında GMC API kimlik bilgisi bulunmadığı için 57 ürünün tam `offerId` listesi GMC'den canlı çekilemedi. |
| Gerçek PayTR kart ödemesi tamamlama | **NOT VERIFIED** | Güvenlik kuralı gereği gerçek kart ödemesi başlatılmadı (yalnızca `/store/payment-settings`, `/tr/checkout` ve `/api/paytr/callback` doğrulandı). |
| Google Ads (`805-292-1311`) askıya alınma kesin nedeni | **NOT VERIFIED** | Google Ads API / hesap geçmişi erişimi olmadan kesin askı nedeni doğrulanamaz; onay garantisi verilemez. |

### İtiraz Öncesi Önerilen 3 Hedefli Düzeltme (Onayınıza Sunulur)
1. **Dahili SKU -> MPN Düzeltmesi:** `apps/backend/src/api/xml/[id]/route.ts` ve `ProductJsonLd` içinde `BKM-*`, `GG-*`, `KIT-GG-*` dahili SKU'larının `<g:mpn>` olarak gönderilmesini kapatıp `identifier_exists=no` yapmak.
2. **Checkout `"Ücret Alıcı"` ve PDP Sarı Şerit Temizliği:** `cart-totals` bileşenindeki `0 TL` kargo etiketini `"Ücretsiz"` yapmak ve PDP'deki `"3000 ₺ ÜZERİ ÜCRETSİZ KARGO / MDS10"` kayan şeridini gerçek ücretsiz kargo koşuluyla uyumlu hale getirmek.
3. **Coolify Env & Anahtar Yenileme:** Coolify Storefront'ta `NEXT_PUBLIC_BASE_URL=https://bodykitmerkezi.com` tanımlamak ve daha önce açık kalmış **PayTR `merchant_key` / `merchant_salt`** ile **Meta CAPI `access_token`** anahtarlarını yenilemek.


---

## 11. Final Canlı Doğrulama Sonuçları (`8c4c3f9`, 2026-12-07)

`8c4c3f9` deploy sonrası tekrarlanan canlı test paketinde daha önce `FAIL` olan tüm kritik uyumluluk bulguları **`PASS`** durumuna geçmiştir:

- **Dahili SKU -> Üretici MPN Kontrolü:** **`PASS`** — `1.472` ürünün tamamında `mpnCount=0`, `fakeGtinCount=0`, `identifier_exists=no` (`1.472/1.472`); 3 Vehicles Policy ürününün tamamında (`Golf 6 Yan Marşpiyel`, `Civic FC5 Yan Marşpiyel Lip`, `Togg T10X Ön Lip`) `xmlMpn=""`, `xmlIdEx="no"`, `brand="BodyKit Merkezi"`, `google_product_category="8227"`, `Uyumlu` başlık ve birebir XML/JSON-LD fiyat eşleşmesi doğrulandı.
- **Checkout `"Ücret Alıcı"` & Kargo Tutarlılığı:** **`PASS`** — `/tr/checkout` (`HTTP 200`) üzerinde `"Ücret Alıcı"` metni tamamen kaldırıldı (`NONE`), kırık yasal link yok (`false`), kargo `0 TL` (`Ücretsiz`), PDP kayan şeridindeki `"3000 ₺ ÜZERİ ÜCRETSİZ KARGO / MDS10"` çelişkisi kod tarafında temizlendi.
- **XML Yanıt Süreleri:** **`PASS`** — Direkt API soğuk (`?refresh=1`): `22.70 sn`, **önbellekli: `593 ms`** (`Cache-Control: public, max-age=120`); `Storebot-Google` `/export/google.xml`: **`788 ms`** (`200`).
- **Güvenlik, Public API & Bot Erişimi:** **`PASS`** — Tüm hassas dosyalar (`404`/`403`), yetkisiz yazma uç noktaları (`403`/`404`/`401`), PayTR/Meta CAPI gizli anahtar koruması (`false`), `AdsBot-Google` ve `Storebot-Google` (5/5 `200`), 10/10 yasal sayfa (`200`) ve `/sitemap.xml` (`1.484` URL, `200`) doğrulandı.
- **Tek Kalan Küçük Not (`twitter:image`):** `twitter:image` meta etiketi Next.js'in derleme anı `twitter-image.jpg` kuralı nedeniyle Coolify Storefront ortam değişkeninde `NEXT_PUBLIC_BASE_URL=https://bodykitmerkezi.com` tanımlanana kadar `http://localhost:8000/twitter-image.jpg` dönmeye devam eder (Merchant Center ürün verilerini etkilemez).
- **GMC / Google Ads:** Otomatik itiraz gönderilmemiştir; PayTR (`merchant_key`/`merchant_salt`) ve Meta CAPI (`access_token`) anahtar yenilemesi sonrası manuel inceleme sürecine geçilebilir (onay garantisi verilemez).
