<!-- Projenin değişmez başlangıç gereksinimleri. Ürün sahibinin açık onayı olmadan değiştirilmez. -->

# CEZERI AI v.01 — Interactive Education Platform Demo

Cezeri Bilim ve Teknoloji Okulları için modern, profesyonel, yapay zekâ destekli bir eğitim platformu demosu geliştirmek istiyorum.

Senior Software Architect, Mobile Developer, UI/UX Designer ve QA Engineer yaklaşımıyla hareket et.

Amacımız production uygulaması geliştirmek değil, okul yönetimine sunulabilecek, gerçek bir ticari ürün görünümünde, bütün temel fonksiyonları çalışan, etkileyici bir Interactive Product Demo hazırlamaktır.

## 1. Ürün bilgileri ve referanslar

- Product Name: Cezeri AI
- Display Version: v.01
- Technical Version: 0.1.0
- Platforms: Android, iOS, Web
- Languages: Turkish / English
- Architecture: Mobile First
- GitHub: https://github.com/resatkvc/cezeri_ai_demo

Kodlamaya başlamadan önce aşağıdaki siteleri analiz et:

**Ana kurumsal referans:**

- https://www.cezeri.k12.tr/tr/

Cezeri'nin resmi logosunu, kurumsal renklerini, renk kodlarını, tipografisini ve marka kimliğini analiz et. Uygulamanın tasarımını bu kurumsal kimlik üzerine oluştur. Marka kullanımını izinli özel demo kapsamında tut; izin yoksa geçici demo logosu kullan.

**Fonksiyonel ürün referansları:**

- https://aikolej.com/
- https://aikolej.com/platform
- https://portal.aikolej.com/
- https://mebi.eba.gov.tr/
- https://www.khanmigo.ai/
- https://www.century.tech/
- https://www.magicschool.ai/

AİKolej'i ana fonksiyonel ürün referansı olarak kullan. MEBİ'den video ve eğitim içerikleri, Khanmigo'dan AI öğretmen deneyimi, CENTURY Tech'ten öğrenci analizleri, MagicSchool'dan öğretmen araçları konusunda ilham al.

Referans ürünleri birebir kopyalama. Özgün bir Cezeri AI deneyimi oluştur. Erişemediğin kaynaklar hakkında varsayımsal bilgi üretme.

## 2. Teknoloji ve geliştirme yaklaşımı

TypeScript, React Native, Expo ve Expo Router kullanarak tek kod tabanından Android, iOS ve Web üzerinde çalışabilen bir uygulama geliştir.

İhtiyaca göre aşağıdaki teknolojileri kullan:

- Zustand
- AsyncStorage
- JSON Mock Data
- Expo Video
- Expo Speech
- i18next / react-i18next
- Mock API Services
- Mock AI Services

Uyumlu ve kararlı kütüphane sürümlerini seç.

Gerçek backend, harici veritabanı, LLM API, RAG, Embedding, Vector Database, MCP Server, cloud altyapısı veya gerçek ödeme sistemi geliştirme.

Yerel veri saklama, örnek JSON verileri ve mock servisler yeterlidir. Ancak ileride gerçek servislerin entegre edilebileceği basit ve modüler bir mimari oluştur.

Gereksiz overengineering yapma. Hedefimiz mümkün olan en kısa sürede çalışan, profesyonel bir demo hazırlamaktır.

## 3. Kurumsal tasarım ve kullanıcı deneyimi

Cezeri'nin kurumsal kimliğini temel alan premium bir EdTech uygulaması tasarla.

Aşağıdaki özellikler mutlaka bulunmalıdır:

- Animasyonlu Cezeri AI Splash Screen
- Profesyonel onboarding ekranları
- Modern login ekranı
- Cezeri logosu ve kurumsal renkleri
- Modern ikonlar, kartlar ve grafikler
- Akıcı ekran geçişleri
- Mobil bottom navigation
- Web responsive sidebar
- Loading, error ve success ekranları
- Profil ve ayarlar
- Cezeri AI v.01 versiyon bilgisi

Tasarım sıradan bir chatbot veya jenerik admin paneli gibi görünmemelidir.

Öğrenci ekranları ilgi çekici, öğretmen ve veli ekranları profesyonel, yönetim ekranları kurumsal olmalıdır.

Uygulamanın giriş ekranında, üst bölümünde ve ayarlarda TR / EN dil değiştirme butonu bulunmalıdır.

Bütün ekranlar, menüler, eğitim içerikleri, AI cevapları, sınavlar ve bildirimler Türkçe ve İngilizce çalışmalıdır.

Dil değişikliği anında gerçekleşmeli, kullanıcı verileri kaybolmamalı ve dil tercihi saklanmalıdır.

## 4. Giriş ve kullanıcı rolleri

Aşağıdaki giriş seçeneklerini oluştur:

- Öğrenci numarası ve şifre
- E-posta ve şifre
- Google ile giriş simülasyonu
- Telefon numarası ve OTP simülasyonu
- Şifremi unuttum
- Demo hesabıyla hızlı giriş

Dört farklı kullanıcı rolü oluştur:

**Öğrenci:**

- Kişiselleştirilmiş dashboard
- Dersler ve eğitim videoları
- AI öğretmen
- Günlük çalışma planı
- Ödevler
- Testler ve sınavlar
- Başarı ve gelişim grafikleri
- Bildirimler ve rozetler

**Öğretmen:**

- Sınıflar ve öğrenciler
- Öğrenci başarı analizleri
- Ödev oluşturma ve atama
- AI destekli soru ve sınav oluşturma
- AI destekli ders planı oluşturma
- Eğitim dokümanları
- Veliye mesaj gönderme

**Veli:**

- Çocuğunun gelişim takibi
- Ders başarı grafikleri
- Ödev ve sınav sonuçları
- Eksik konular
- Öğretmen mesajları
- AI veli asistanı
- Eğitim paketi satın alma

**Okul yöneticisi:**

- Öğrenci ve öğretmen istatistikleri
- Sınıf ve ders başarı oranları
- Kullanıcı yönetimi
- Eğitim içerik yönetimi
- AI kullanım istatistikleri
- Abonelik ve örnek gelir raporları

Her rol için ayrı dashboard ve navigasyon oluştur. Sunum sırasında kolayca geçiş yapılabilmesi için Demo Role Switcher ekle.

## 5. Videolu, sesli ve interaktif AI öğretmen

Bu bölüm ürünün en önemli özelliğidir. Görsel kaliteye ve kullanıcı deneyimine özellikle önem ver.

Matematik, Fen Bilimleri, Türkçe ve İngilizce için özgün sanal AI öğretmen karakterleri oluştur.

AI öğretmen ekranında aşağıdaki özellikler bulunmalıdır:

- Sanal öğretmen avatarı
- Animasyonlu öğretmen karakteri
- Gerçekten oynatılabilen eğitim videoları
- Sesli konu anlatımı
- Modern AI chat alanı
- Yazılı soru sorma
- Desteklenen cihazlarda mikrofonla sesli soru sorma
- AI cevaplarının sesli okunması
- Adım adım soru çözümü
- Matematiksel formüller
- Görsel ve animasyonlu açıklamalar
- Hazır soru önerileri
- Konuyu tekrar anlatma
- Benzer soru oluşturma
- Sohbet geçmişi
- AI cevap verirken animasyonlu bekleme göstergesi

AI öğretmen, öğrenciye doğal ve eğitici cevaplar vermelidir.

Gerçek LLM kullanmadan konuya, anahtar kelimelere, seçilen dile ve örnek konuşma senaryolarına göre çalışan Mock AI Service geliştir.

Örnek sorular:

- Kesirler nedir?
- Paydaları neden eşitliyoruz?
- Bu soruyu adım adım çözer misin?
- Daha basit anlatır mısın?
- Bana benzer bir soru sor.
- Bu konuyu tekrar anlat.

AI öğretmen cevapları Türkçe ve İngilizce olmalı ve seçilen dilde sesli okunabilmelidir.

Video ve ses gerçekten çalışmalıdır. Özgün veya kullanım izni olan eğitim videoları kullan. Mümkünse kısa animasyonlu eğitim videoları oluştur.

Gerçek zamanlı AI video üretimi ve lip-sync zorunlu değildir. Hazır videolar, avatar animasyonları ve Text-to-Speech kullanarak etkileyici bir deneyim oluştur.

Mikrofon özelliği desteklenmeyen platformlarda çalışan metin girişi alternatifi sun.

Simüle edilen AI özelliklerini dürüstçe belirt.

## 6. Eğitim içerikleri ve ticari ürün modeli

Örnek dersler:

- Matematik
- Türkçe
- Fen Bilimleri
- İngilizce
- Sosyal Bilgiler
- Bilişim Teknolojileri

Sınıf, ders, ünite ve konu bazlı içerik oluştur.

Özellikle 6. sınıf Matematik dersini en kapsamlı ve uçtan uca çalışan demo modülü olarak hazırla. Diğer derslerde de temel çalışan örnek içerikler bulunmalıdır.

Eğitim içerikleri:

- Video dersler
- Animasyonlu konu anlatımları
- PDF dokümanları
- Konu özetleri
- Testler ve quizler
- Adım adım soru çözümleri

Platform gelecekte Türkiye genelinde ve global olarak satılabilecek modüler bir eğitim ürünü olacaktır.

Bu nedenle bir Marketplace oluştur:

- Matematik Paketi
- Türkçe Paketi
- Fen Bilimleri Paketi
- İngilizce Paketi
- Cezeri AI Premium

Paket detayları, örnek fiyatlar, aylık ve yıllık abonelik seçenekleri bulunmalıdır.

Gerçek ödeme entegrasyonu yapma. Satın alma işlemini simüle et ve işlem tamamlandığında ilgili dersin kilidini gerçekten aç.

## 7. Çalışan demo ve veri yönetimi

Bu proje statik ekran tasarımı değildir. Bütün temel kullanıcı akışları gerçekten çalışmalıdır.

Özellikle:

- Öğrenci test çözdüğünde puanı hesaplanmalı ve başarı grafiği güncellenmeli.
- Öğretmen ödev oluşturduğunda öğrenci panelinde görünmeli.
- Öğrenci ödevi tamamladığında öğretmen sonucu görebilmeli.
- Veli panelinde öğrencinin güncel başarı bilgileri görünmeli.
- Öğretmenin veliye gönderdiği mesaj görüntülenebilmeli.
- Paket satın alındığında ders erişimi açılmalı.
- AI öğretmen örnek sorulara anlamlı cevap verebilmeli.
- Eğitim videoları oynatılabilmeli.
- Sesli anlatım çalışmalı.
- Dil değiştirme çalışmalı.
- Veriler uygulama kapatılıp açıldığında korunmalı.
- Reset Demo Data özelliği bulunmalı.

Bütün roller aynı cihaz veya tarayıcı içerisindeki ortak demo verilerini kullanmalıdır.

Gerçek öğrenci bilgisi veya kişisel veri kullanma. Cihazlar arası gerçek zamanlı senkronizasyon gerekli değildir.

Çalışmayan butonlar, boş ekranlar veya anlamsız placeholder içerikler bırakma.

## 8. GitHub, task yönetimi ve kalite

Mevcut repository:

https://github.com/resatkvc/cezeri_ai_demo

Yeni repository oluşturma.

GitHub CLI oturumunu, repository erişimini ve mevcut görünürlüğünü kontrol et.

GitHub Actions limitim 12 Ocak 2027 tarihine kadar dolmuştur. GitHub Actions workflow oluşturma veya çalıştırma. Test ve build işlemlerini local ortamda gerçekleştir.

Repository private ise private olarak devam et. Public ise marka ve kaynak kodu paylaşım risklerini bildir. Benim açık onayım olmadan repository görünürlüğünü değiştirme.

GitHub erişiminde problem varsa geliştirmeyi durdurma. Local Git üzerinden devam et ve daha sonra senkronize edilebilecek şekilde hazırla.

Geliştirmeye başlamadan önce yapılacak işleri yaklaşık 10–15 anlamlı GitHub Issue altında planla.

Cezeri AI v.01 milestone oluştur.

Aşağıdaki temel label'ları kullan:

- feature
- task
- bug
- defect
- regression
- enhancement
- documentation
- testing
- ui-ux
- ai
- mobile
- web
- localization
- priority:high
- priority:medium
- priority:low

Geliştirme sırasında tespit edilen önemli bug ve defect'ler için Issue oluştur. Expected Result, Actual Result, Steps to Reproduce ve ilgili platform bilgilerini ekle.

Task'ları tamamlandıkça güncelle ve doğrulandıktan sonra kapat.

Commit mesajlarını profesyonel İngilizce olarak oluştur ve ilgili Issue numaralarıyla ilişkilendir.

Gereksiz GitHub yönetimi ve dokümantasyon yükü oluşturma.

Temel iş kuralları için otomatik testler yaz. TypeScript, lint, local build ve kritik kullanıcı akışlarını kontrol et.

Gerçekten çalıştırmadığın testleri başarılı olarak gösterme.

Geliştirme tamamlandığında mevcut repository'ye güvenli şekilde push et ve v.01 Git tag'ini oluştur. Mevcut workflow'ların tetiklenme durumunu push öncesinde kontrol et.

## 9. Teslimat ve kalıcı proje hafızası

Aşağıdaki temel dosyaları oluştur:

- README.md
- CLAUDE.md
- docs/MASTER_PROMPT.md
- docs/PROJECT_MEMORY.md
- docs/DEMO_GUIDE.md

README içerisinde kurulum, Android, iOS ve Web çalıştırma komutları, demo hesapları ve bilinen kısıtlamalar bulunmalıdır.

Okul yönetimine sunabileceğim 5–10 dakikalık canlı demo senaryosu hazırla.

Öncelik sırası:

1. Cezeri kurumsal kimliği ve premium tasarım.
2. Çalışan mobil uygulama.
3. Türkçe ve İngilizce dil desteği.
4. Videolu, sesli ve interaktif AI öğretmen.
5. Öğrenci, öğretmen, veli ve yönetici panelleri.
6. Çalışan eğitim ve sınav akışları.
7. Marketplace ve paket satın alma.
8. Web uyumluluğu.
9. Temel testler ve GitHub yönetimi.

Öncelikle kısa bir analiz ve geliştirme planı oluştur, ardından doğrudan kodlamaya başla. Sadece plan hazırlayıp durma.

Hedefimiz 1–3 günlük aktif geliştirme içerisinde mümkün olan en iyi, profesyonel ve çalışan demoyu hazırlamaktır. Gereksiz production altyapısı ve karmaşık geliştirme süreçleri oluşturma.

**Son ve zorunlu talimat:**

Bu promptun tamamını docs/MASTER_PROMPT.md dosyasına kaydet. CLAUDE.md ve docs/PROJECT_MEMORY.md dosyalarını projenin kalıcı hafızası ve geliştirme kuralları olarak oluştur. Bütün ana gereksinimleri, alınan kararları, tamamlanan işleri, GitHub Issue numaralarını ve sonraki adımları burada sakla. Her yeni oturumda önce bu dosyaları oku ve geliştirme ilerledikçe güncelle. Ana başlangıç gereksinimlerimizi unutma veya benim onayım olmadan değiştirme.

Şimdi referansları analiz et, GitHub task'larını oluştur ve çalışan Cezeri AI v.01 demosunu geliştirmeye başla.
