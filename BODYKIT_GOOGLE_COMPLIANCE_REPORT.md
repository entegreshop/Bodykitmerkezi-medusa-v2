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
