import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import fs from "fs"
import path from "path"

const configFilePath = path.join(process.cwd(), "uploads", "pages-config.json")

export const defaultPages: Record<string, { title: string; subtitle?: string; updatedAt?: string; content: string }> = {
  "hakkimizda": {
    title: "Hakkımızda",
    subtitle: "Kalite, Birebir Uyum ve Güvenle: BodyKit Merkezi",
    updatedAt: "29.11.2026",
    content: `BodyKit Merkezi, otomotiv tutkunlarına yüksek kaliteli oto dış modifiye ve gövde aksesuar çözümleri sunmak amacıyla ÖZSE MODA TEKSTİL KAFE GIDA İNŞAAT SANAYİ TİCARET LİMİTED ŞİRKETİ çatısı altında hizmet vermektedir.

Türkiye'nin dört bir yanındaki araç sahiplerine ve oto servislerine OEM standartlarında body kit, tampon, difüzör, ön ek (lip), yan marşpiyel, bagaj çıtası, spoiler, panjur ve egzoz aksesuarları tedarik etmekteyiz.

DEĞERLERİMİZ:
- %100 Birebir Kalıp ve Kalite: Ürün yelpazemiz birinci sınıf esnek ve dayanıklı ABS/PP plastik ile fiber/kompozit malzemelerden üretilmiş olup araç modeline birebir uyum sağlayacak şekilde tasarlanmıştır.
- Şeffaflık ve Güven: Fiyatlarımız, kargo süreçlerimiz ve iade politikalarımız tamamen açık ve şeffaftır.
- Hızlı ve Sigortalı Sevkiyat: Siparişlerinizi koruyucu ambalajlarla paketleyerek anlaşmalı kargo ağıyla adresinize ulaştırıyoruz.
- Uzman Destek: Satış öncesinde araç uyumluluğu teyidi, satış sonrasında ise her adımda teknik destek sunuyoruz.

RESMİ ŞİRKET BİLGİLERİ:
Ticari Unvan: ÖZSE MODA TEKSTİL KAFE GIDA İNŞAAT SANAYİ TİCARET LİMİTED ŞİRKETİ
Ticari Marka: BodyKit Merkezi
Adres: Merkez Mah. Muallim Naci Sk. Merve No: 9 Güngören / İstanbul 34160
Mersis No: 0705060035500001
Vergi Dairesi & No: Güngören V.D. - 7050600355
Telefon: 0532 337 00 81
E-posta: info@bodykitmerkezi.com`,
  },
  "on-bilgilendirme-formu": {
    title: "Ön Bilgilendirme Formu",
    subtitle: "6502 Sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği Gereğince",
    updatedAt: "07.12.2026",
    content: `1. SATICI BİLGİLERİ
Ticari Unvan: ÖZSE MODA TEKSTİL KAFE GIDA İNŞAAT SANAYİ TİCARET LİMİTED ŞİRKETİ
Ticari Marka: BodyKit Merkezi
Adres: Merkez Mah. Muallim Naci Sk. Merve No: 9 Güngören / İstanbul 34160 / Türkiye
Telefon: 0532 337 00 81
E-posta: info@bodykitmerkezi.com
Mersis No: 0705060035500001
Vergi Dairesi & Vergi No: Güngören V.D. - 7050600355
Web Sitesi: https://bodykitmerkezi.com

2. ÜRÜN / HİZMETİN TEMEL NİTELİKLERİ VE FİYATLANDIRMA
Sipariş konusu oto dış gövde aksesuarlarının türü, adedi, uyumlu araç modeli, KDV dahil Türk Lirası (TRY) satış fiyatı ve ödeme yöntemi ürün sayfasında ve sipariş onay ekranında açıkça belirtilir.

3. KARGO VE TESLİMAT BİLGİLERİ
• Standart Kargo Ücreti: Türkiye geneli Ücretsiz Standart Kargo (0,00 TL).
• Hazırlık Süresi: Stoktaki ürünler 0-1 iş günü içerisinde kargoya teslim edilir.
• Tahmini Teslimat Süresi: 1-3 iş günü (yasal azami 30 gün).

4. CAYMA HAKKI VE İADE PROSEDÜRÜ
ALICI, ürünün teslim tarihinden itibaren 14 (on dört) gün içinde herhangi bir gerekçe göstermeksizin cayma hakkını kullanabilir. İade edilen ürün depomuza ulaştıktan sonra en geç 3 (üç) iş günü içinde kesintisiz tam geri ödeme yapılır.`,
  },
  "mesafeli-satis": {
    title: "Mesafeli Satış Sözleşmesi",
    subtitle: "6502 Sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği Uyarınca Hazırlanmıştır",
    updatedAt: "29.11.2026",
    content: `MADDE 1 - TARAFLAR

1.1. SATICI:
Ticari Unvan: ÖZSE MODA TEKSTİL KAFE GIDA İNŞAAT SANAYİ TİCARET LİMİTED ŞİRKETİ (BodyKit Merkezi)
Adres: Merkez Mah. Muallim Naci Sk. Merve No: 9 Güngören / İstanbul 34160
Telefon: 0532 337 00 81
E-posta: info@bodykitmerkezi.com
Mersis No: 0705060035500001
Vergi Dairesi & No: Güngören V.D. - 7050600355
Web Sitesi: https://bodykitmerkezi.com

1.2. ALICI (TÜKETİCİ):
https://bodykitmerkezi.com web sitesi üzerinden elektronik ortamda sipariş veren, fatura ve teslimat bilgileri sipariş formunda belirtilen gerçek veya tüzel kişidir.

MADDE 2 - SÖZLEŞMENİN KONUSU
İşbu sözleşmenin konusu, ALICI'nın SATICI'ya ait https://bodykitmerkezi.com web sitesinden elektronik ortamda siparişini yaptığı, sitede nitelikleri ve satış fiyatı belirtilen ürünlerin satışı, ödemesi ve teslimi ile ilgili olarak 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği hükümleri gereğince tarafların hak ve yükümlülüklerinin belirlenmesidir.

MADDE 3 - SÖZLEŞME KONUSU ÜRÜN VE FİYAT BİLGİLERİ
3.1. Ürünlerin türü, miktarı, marka/modeli, rengi, vergiler dahil satış bedeli ve teslimat bilgileri, web sitesinde ürün sayfasında ve sipariş onay ekranında açıkça belirtilmiştir.
3.2. Sitemizde listelenen tüm fiyatlar Türk Lirası (TRY) cinsindendir ve KDV dahildir. Gizli veya sonradan talep edilen sürpriz bir ek ücret bulunmamaktadır.

MADDE 4 - GENEL HÜKÜMLER VE TESLİMAT
4.1. ALICI, sözleşme konusu ürünün temel nitelikleri, satış fiyatı ve ödeme şekli ile teslimata ilişkin ön bilgileri okuyup bilgi sahibi olduğunu ve elektronik ortamda gerekli teyidi verdiğini beyan eder.
4.2. Sözleşme konusu ürün, yasal 30 günlük süreyi aşmamak koşulu ile ALICI'nın yerleşim yerinin uzaklığına bağlı olarak ALICI veya gösterdiği adresteki kişi/kuruluşa anlaşmalı kargo firması aracılığıyla teslim edilir. Ortalama kargo teslim süresi 1-3 iş günüdür.
4.3. Kargo teslimatı sırasında ürün ambalajında ezilme, kırılma veya hasar tespit edilmesi durumunda kargo görevlisine derhal "Hasar Tespit Tutanağı" tutturulmalı ve ürün teslim alınmamalıdır.

MADDE 5 - CAYMA HAKKI VE İADE KOŞULLARI
5.1. ALICI, sözleşme konusu ürünün kendisine veya gösterdiği adresteki kişi/kuruluşa tesliminden itibaren 14 (on dört) gün içinde herhangi bir gerekçe göstermeksizin ve cezai şart ödemeksizin sözleşmeden cayma hakkına sahiptir.
5.2. Cayma hakkının kullanılması için bu süre içinde SATICI'ya info@bodykitmerkezi.com e-posta adresine veya 0532 337 00 81 numaralı müşteri hizmetleri / WhatsApp hattına yazılı bildirimde bulunulması ve ürünün kullanılmamış, montajı denenmemiş, delinmemiş, yapıştırıcı/silikon sürülmemiş ve boyanmamış olması şarttır.
5.3. İade edilen ürünün SATICI'ya ulaşmasını takip eden 3 (üç) iş günü içerisinde ürün bedeli ALICI'nın ödeme yaptığı yöntemle kesintisiz olarak iade edilir.

MADDE 6 - CAYMA HAKKI KULLANILAMAYACAK HALLER
Tüketicinin istekleri veya kişisel ihtiyaçları doğrultusunda özel olarak hazırlanan, araca özel renk kodunda boyanan, üzerinde delme, kesme veya modifikasyon işlemi yapılmış ürünlerde mevzuat gereği cayma hakkı kullanılamaz.

MADDE 7 - YETKİLİ MAHKEME
İşbu sözleşmenin uygulanmasında, Ticaret Bakanlığınca ilan edilen değere kadar Tüketici Hakem Heyetleri ile ALICI'nın veya SATICI'nın yerleşim yerindeki Tüketici Mahkemeleri yetkilidir.`,
  },
  "iade-ve-degisim": {
    title: "İptal, İade ve Değişim Koşulları",
    subtitle: "Google Merchant Center ve 6502 Sayılı Tüketici Kanunu Uyumlu Şeffaf İade Politikası",
    updatedAt: "29.11.2026",
    content: `BodyKit Merkezi olarak müşteri memnuniyetini en üst düzeyde tutmayı ilke ediniyoruz. Google Merchant Center politikaları ve 6502 sayılı Tüketicinin Korunması Hakkında Kanun uyarınca hazırlanan resmi iptal, iade ve değişim politikamız aşağıda tüm detaylarıyla yer almaktadır:

İADE VE DEĞİŞİM POLİTİKASI ÖZET TABLOSU:
• İade Politikası URL: https://bodykitmerkezi.com/tr/pages/iade-ve-degisim
• Geçerli Ülke: Türkiye
• İade Kabul Edilen Durumlar: Hem kusurlu hem de kusurlu olmayan (cayma hakkı) tüm standart ürünler için iade kabul edilir.
• Değişim: Evet, kullanılmamış ürünlerde 14 gün içinde değişim kabul edilir.
• Ürünün Durumu: Yalnızca yeni ürünler (montajı yapılmamış, delinmemiş, silikon/yapıştırıcı sürülmemiş, boyanmamış, orijinal ambalajı zarar görmemiş).
• İade Aralığı / Süresi: Teslimat tarihinden itibaren 14 gün.
• İade Yöntemi: Postayla / Anlaşmalı kargo firmaları aracılığıyla depomuza iade.
• İade Kargo Ücreti / Etiketi: Müşterinin sorumluluğundadır (kusurlu, hasarlı veya yanlış gönderilen ürünlerde iade kargo ücreti tamamen firmamıza aittir).
• Yeniden Stoka Ekleme Ücreti (Restocking Fee): Maliyet yok (0,00 TL / Ücretsizdir, herhangi bir stoklama kesintisi uygulanmaz).
• Geri Ödeme İşlem Süresi: İade edilen ürün depomuza ulaştıktan sonra 3 gün içinde tamamlanır.

1. İADE VE CAYMA HAKKI SÜRESİ
Siparişinizi teslim aldığınız tarihten itibaren 14 (on dört) gün içerisinde herhangi bir gerekçe göstermeksizin ve cezai şart ödemeksizin iade veya değişim talebinde bulunabilirsiniz.

2. İADE EDİLEBİLECEK ÜRÜNLERİN DURUMU
- İade edilecek ürünler yalnızca "Yeni" durumda olmalı ve tekrar satılabilirliği bozulmamış olmalıdır.
- Ürün üzerinde montaj denemesi yapılmamış, vida deliği açılmamış, çift taraflı bant/silikon uygulanmamış ve boyama işlemi yapılmamış olmalıdır.
- Ürün orijinal koruyucu ambalajı, varsa montaj aparatları ve faturası ile birlikte eksiksiz gönderilmelidir.

3. KUSURLU VE HASARLI KARGO PROSEDÜRÜ
Üründe üretim kusuru bulunması, kargoda hasar görmesi (kurye eşliğinde Hasar Tespit Tutanağı tutulması kaydıyla) veya siparişinizden farklı ürün ulaşması halinde iade kargo ücreti tamamen firmamız tarafından karşılanır ve ücretsiz birebir değişim veya %100 para iadesi sağlanır.

4. İADE VE DEĞİŞİM SÜRECİ (ADIM ADIM)
Adım 1: info@bodykitmerkezi.com e-posta adresimize sipariş numaranızla yazabilir veya 0532 337 00 81 numaralı WhatsApp destek hattımıza iletebilirsiniz.
Adım 2: Ürünü kargoda zarar görmeyecek şekilde koruyucu ambalajıyla paketleyiniz.
Adım 3: Paketi anlaşmalı kargo şubesine teslim ederek iade adresimize gönderiniz.

5. İADE VE DEPO TESLİMAT ADRESİ
Firma: ÖZSE MODA TEKSTİL KAFE GIDA İNŞAAT SANAYİ TİCARET LİMİTED ŞİRKETİ (BodyKit Merkezi)
Adres: Merkez Mah. Muallim Naci Sk. Merve No: 9 Güngören / İstanbul 34160 / Türkiye
Telefon: 0532 337 00 81
E-posta: info@bodykitmerkezi.com

6. GERİ ÖDEME İŞLEM SÜRESİ (3 GÜN)
İade edilen ürün depomuza ulaşıp teknik kontrol uzmanlarımızca onaylandıktan sonra en geç 3 (üç) gün içinde geri ödemeniz ödeme yaptığınız kredi kartına veya banka hesabınıza kesintisiz olarak iletilir.`,
  },
  "teslimat-kargo": {
    title: "Teslimat ve Kargo Şartları",
    subtitle: "Google Merchant Center Uyumlu Kargo Bilgileri ve Teslimat Süreleri",
    updatedAt: "29.11.2026",
    content: `BodyKit Merkezi üzerinden verilen tüm siparişler, otomotiv gövde aksesuarlarına özel mukavemetli koruyucu ambalajlarla paketlenerek Türkiye'nin 81 iline sigortalı şekilde sevk edilir:

KARGO VE TESLİMAT BİLGİLERİ ÖZETİ:
• Geçerli Ülke: Türkiye (Tüm 81 il ve ilçeler)
• Son Sipariş Saati: Saat 15:00 (GMT+03:00 Türkiye Standart Saati - İstanbul)
• Sevkiyata Hazırlık Süresi (Handling Time): 0 - 1 iş günü (Pazartesi - Cumartesi)
• Nakliye Süresi (Transit Time): 1 - 3 iş günü (Pazartesi - Cumartesi)
• Toplam Teslimat Süresi: 1 - 4 iş günü

KARGO MALİYETLERİ VE FİYATLANDIRMA:
• Online Ödeme Adımında Ekstra Kargo Ücreti: 0,00 TL (Sipariş esnasında ek kargo ücreti tahsil edilmez).
• 3.000,00 TL ve Üzeri Siparişler: Türkiye geneli ÜCRETSİZ KARGO avantajı kapsamındadır.
• Para Birimi: TRY (Türk Lirası).
• Şeffaf Fiyatlandırma: Sepet ve ödeme adımında ödeyeceğiniz net tutar açıkça gösterilir, gizli bir ücret yansıtılmaz.

1. SİPARİŞ HAZIRLIK VE GÖNDERİM SÜRESİ
Hafta içi ve Cumartesi günleri saat 15:00'e kadar verilen stoktaki standart siparişler aynı gün (0 gün) veya en geç takip eden ilk iş günü (maksimum 1 gün) içerisinde kargo firmasına teslim edilir. Özel fırın boya hizmeti seçilen ürünlerde boya hazırlık süresi müşteriye ayrıca bildirilir.

2. ANLAŞMALI KARGO VE LOJİSTİK FİRMALARI
- Standart Paketler (Ön ek, spoiler, difüzör, panjur, ayna kapağı vb.): Yurtiçi Kargo, MNG Kargo ve Aras Kargo güvencesiyle sevk edilir.
- Hacimli Paketler (Tampon, marşpiyel, komple body kit setleri): Kırılmayı önleyen korumalı ambalaj ile anlaşmalı lojistik firmalarıyla sigortalı olarak taşınır.

3. KARGO TAKİBİ VE TESLİMAT KONTROLÜ
Siparişiniz sevk edildiğinde cep telefonunuza SMS ve e-posta adresinize kargo takip numarası iletilir. Teslimat esnasında paketi kurye eşliğinde kontrol ediniz; ezilme veya kırık tespit ederseniz Hasar Tespit Tutanağı tutturarak paketi teslim almayınız ve 0532 337 00 81 numaralı hattımıza bilgi veriniz.`,
  },
  "kvkk": {
    title: "KVKK Aydınlatma Metni",
    subtitle: "6698 Sayılı Kişisel Verilerin Korunması Kanunu Kapsamında Bilgilendirme",
    updatedAt: "29.11.2026",
    content: `ÖZSE MODA TEKSTİL KAFE GIDA İNŞAAT SANAYİ TİCARET LİMİTED ŞİRKETİ ("BodyKit Merkezi") olarak, 6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") uyarınca, veri sorumlusu sıfatıyla kişisel verilerinizin güvenliğine ve gizliliğine azami hassasiyet göstermekteyiz.

1. VERİ SORUMLUSU
Şirket: ÖZSE MODA TEKSTİL KAFE GIDA İNŞAAT SANAYİ TİCARET LİMİTED ŞİRKETİ (BodyKit Merkezi)
Adres: Merkez Mah. Muallim Naci Sk. Merve No: 9 Güngören / İstanbul 34160
Mersis No: 0705060035500001
Vergi Dairesi & No: Güngören V.D. - 7050600355
E-posta: info@bodykitmerkezi.com

2. KİŞİSEL VERİLERİN İŞLENME AMAÇLARI
Toplanan kişisel verileriniz (ad, soyad, telefon numarası, e-posta adresi, teslimat ve fatura adresi, vergi/kimlik numarası, sipariş ve işlem kayıtları);
- https://bodykitmerkezi.com üzerinden satın alınan ürün ve hizmetlerin sunulması,
- Siparişlerin hazırlanması, faturalandırılması ve anlaşmalı kargo firmaları ile adresinize teslim edilmesi,
- Satış sonrası destek, garanti, iptal, iade ve değişim süreçlerinin yürütülmesi,
- Mevzuattan kaynaklanan yasal yükümlülüklerin yerine getirilmesi amaçlarıyla KVKK'nın 5. ve 6. maddelerine uygun olarak işlenmektedir.

3. KİŞİSEL VERİLERİN AKTARILMASI
Kişisel verileriniz yalnızca sözleşmesel hizmetin ifası ve yasal zorunluluklar kapsamında; anlaşmalı kargo şirketlerine, BDDK lisanslı ödeme kuruluşlarına (PayTR) ve yetkili kamu kurumlarına aktarılır. Verileriniz hiçbir surette üçüncü şahıslara ticari amaçla satılmaz veya devredilmez.

4. VERİ SAHİBİNİN HAKLARI (KVKK MADDE 11)
Kanunun 11. maddesi uyarınca kişisel verilerinizin işlenip işlenmediğini öğrenme, bilgi talep etme, düzeltilmesini veya silinmesini isteme haklarına sahipsiniz. Başvurularınızı info@bodykitmerkezi.com adresimize yazılı olarak iletebilirsiniz.`,
  },
  "gizlilik-sozlesmesi": {
    title: "Gizlilik ve Güvenlik Sözleşmesi",
    subtitle: "256-Bit SSL Sertifikalı Güvenli Alışveriş Standartları",
    updatedAt: "29.11.2026",
    content: `BodyKit Merkezi (ÖZSE MODA TEKSTİL KAFE GIDA İNŞAAT SANAYİ TİCARET LİMİTED ŞİRKETİ) olarak müşterilerimizin güvenliğine ve gizliliğine en yüksek önemi veriyoruz.

1. KREDİ KARTI VE ÖDEME GÜVENLİĞİ (256-BİT SSL & 3D SECURE)
- Sitemiz üzerinden yapılan tüm kredi kartı ve banka kartı ödemeleri 256-Bit SSL (Secure Sockets Layer) şifreleme sertifikası ile korunmaktadır.
- Kredi kartı numaranız, son kullanma tarihiniz ve CVV güvenlik kodunuz kesinlikle BodyKit Merkezi sunucularında saklanmaz ve kaydedilmez.
- Tüm kartlı işlemler BDDK lisanslı PayTR altyapısı ve 3D Secure SMS doğrulama koruması altında doğrudan bankanız üzerinden gerçekleştirilir.

2. KİŞİSEL BİLGİ GÜVENLİĞİ
Sipariş sırasında paylaştığınız ad-soyad, telefon, e-posta ve teslimat adresi bilgileriniz yalnızca siparişinizin eksiksiz teslim edilmesi ve müşteri desteği sağlanması amacıyla kullanılır; ticari amaçla üçüncü kişilerle paylaşılmaz.

3. ÇEREZ (COOKIE) KULLANIMI
Web sitemizde alışveriş sepetinizi hatırlamak, oturum güvenliğini sağlamak ve kullanıcı deneyimini iyileştirmek amacıyla teknik ve analitik çerezler kullanılmaktadır. Tarayıcı ayarlarınızdan çerez tercihlerinizi dilediğiniz zaman yönetebilirsiniz.

Veri Sorumlusu İletişim:
ÖZSE MODA TEKSTİL KAFE GIDA İNŞAAT SANAYİ TİCARET LİMİTED ŞİRKETİ (BodyKit Merkezi)
Adres: Merkez Mah. Muallim Naci Sk. Merve No: 9 Güngören / İstanbul 34160
E-posta: info@bodykitmerkezi.com | Tel: 0532 337 00 81`,
  },
  "kullanici-sozlesmesi": {
    title: "Kullanıcı Sözleşmesi",
    subtitle: "BodyKit Merkezi Web Sitesi Kullanım Şart ve Kuralları",
    updatedAt: "29.11.2026",
    content: `1. TARAFLAR VE KABUL
Bu internet sitesini (https://bodykitmerkezi.com) ziyaret eden veya alışveriş yapan tüm kullanıcılar işbu Kullanıcı Sözleşmesi'nde yer alan şartları okumuş ve kabul etmiş sayılır.

2. HİZMETİN KAPSAMI
BodyKit Merkezi, otomotiv gövde aksesuarları, body kit parçaları, tampon, spoiler, difüzör ve ilgili modifiye ürünlerinin online perakende satış ve tedarik hizmetini sunar.

3. KULLANICI YÜKÜMLÜLÜKLERİ
- Kullanıcı, sipariş verirken beyan ettiği ad, soyad, telefon, teslimat adresi ve fatura bilgilerinin doğru ve güncel olduğunu taahhüt eder.
- Satın alınan oto dış gövde parçalarının montajının uzman oto kaporta/montaj servislerinde yapılması önerilir. Hatalı montajdan kaynaklanan hasarlar kullanıcının sorumluluğundadır.

4. FİKRİ MÜLKİYET HAKLARI
https://bodykitmerkezi.com sitesinde yer alan tüm tasarım, metin, görsel, logo ve yazılımlar ÖZSE MODA TEKSTİL KAFE GIDA İNŞAAT SANAYİ TİCARET LİMİTED ŞİRKETİ'ne aittir; izinsiz kopyalanamaz ve ticari amaçla kullanılamaz.`,
  },
  "iletisim": {
    title: "İletişim Bilgileri",
    subtitle: "Bize Her Zaman Ulaşabilirsiniz",
    updatedAt: "29.11.2026",
    content: `BodyKit Merkezi Müşteri Destek Ekibi olarak araç uyumluluğu, montaj detayları, sipariş takibi ve tüm sorularınız için hizmetinizdeyiz.

RESMİ ŞİRKET BİLGİLERİ:
Ticari Unvan: ÖZSE MODA TEKSTİL KAFE GIDA İNŞAAT SANAYİ TİCARET LİMİTED ŞİRKETİ
Marka Adı: BodyKit Merkezi
Adres: Merkez Mah. Muallim Naci Sk. Merve No: 9 Güngören / İstanbul 34160 / Türkiye
Telefon: 0532 337 00 81
WhatsApp Destek Hattı: +90 532 337 00 81
E-posta: info@bodykitmerkezi.com
Mersis No: 0705060035500001
Vergi Dairesi: Güngören Vergi Dairesi
Vergi Numarası: 7050600355
Web Sitesi: https://bodykitmerkezi.com

ÇALIŞMA SAATLERİ:
Pazartesi - Cuma: 09:00 - 19:00
Cumartesi: 09:00 - 18:00
Pazar: Kapalı (Web sitemiz üzerinden 7/24 online sipariş verebilirsiniz)

MÜŞTERİ HİZMETLERİ VE DESTEK:
Mesai saatleri içerisinde iletilen telefon, WhatsApp ve e-posta taleplerinize en geç 2 saat içinde, mesai dışı e-postalara ise en geç 24 saat içinde dönüş yapılmaktadır.`,
  },
  "siparis-takip": {
    title: "Sipariş Takibi",
    subtitle: "Siparişinizin Durumunu ve Kargo Hareketlerini Kolayca İzleyin",
    updatedAt: "29.11.2026",
    content: `Siparişinizin hangi aşamada olduğunu aşağıdaki yöntemlerle kolayca öğrenebilirsiniz:

1. KARGO TAKİP NUMARASI İLE:
Siparişiniz kargoya teslim edildiğinde cep telefonunuza gönderilen SMS ve e-posta bildirimindeki kargo takip bağlantısına tıklayarak ilgili kargo firmasının sorgulama ekranından anlık takip yapabilirsiniz.

2. ÜYE GİRİŞİ İLE:
Web sitemize üye girişi yaparak "Hesabım" > "Siparişlerim" bölümünden aktif ve geçmiş tüm siparişlerinizin durumunu görüntüleyebilirsiniz.

3. DOĞRUDAN MÜŞTERİ DESTEK HATTI İLE:
Sipariş numaranız veya telefon numaranızla birlikte 0532 337 00 81 numaralı WhatsApp destek hattımıza yazabilir veya info@bodykitmerkezi.com adresine e-posta gönderebilirsiniz.`,
  },
  "havale-bildirimleri": {
    title: "Havale / EFT Bildirimleri",
    subtitle: "Banka Havalesi ile Siparişlerinizde Hızlı Onay",
    updatedAt: "29.11.2026",
    content: `Havale veya EFT yöntemiyle verdiğiniz siparişlerin hızla onaylanıp kargoya hazırlanabilmesi için lütfen aşağıdaki adımları izleyiniz:

1. ÖDEME AÇIKLAMASI:
Banka transferinizi gerçekleştirirken açıklama kısmına mutlaka SİPARİŞ NUMARANIZI ve AD-SOYADINIZI yazınız.

2. DEKONT BİLDİRİMİ:
Ödeme dekontunuzu 0532 337 00 81 numaralı WhatsApp hattımıza veya info@bodykitmerkezi.com e-posta adresimize iletebilirsiniz.

3. SİPARİŞ ONAYI:
Ödemeniz muhasebe birimimizce kontrol edildikten sonra (mesai saatleri içinde genellikle 15-30 dakika içerisinde) siparişiniz onaylanır ve paketleme aşamasına geçirilir.`,
  },
}

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
}

export async function OPTIONS() {
  return new Response("", { headers: corsHeaders })
}

function readConfig() {
  try {
    if (fs.existsSync(configFilePath)) {
      const content = fs.readFileSync(configFilePath, "utf-8")
      const parsed = JSON.parse(content)
      return { ...defaultPages, ...parsed }
    }
  } catch (err) {
    console.error("Error reading pages config:", err)
  }
  return defaultPages
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const pages = readConfig()
  res.status(200).json({ pages })
}
