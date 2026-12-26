# Cezeri AI v.01

Cezeri Bilim ve Teknoloji Okulları için hazırlanan interaktif eğitim platformu demosu. Tek Expo kod tabanı Android, iOS ve Web'de çalışır; bütün arayüz ve içerik Türkçe ve İngilizcedir.

*Interactive education platform demo. One Expo code base for Android, iOS and Web, fully in Turkish and English.*

> **Bu bir ürün demosudur.** AI cevapları, ödeme, Google girişi ve SMS kodu simüle edilir ve ekranda böyle belirtilir. Kişiler, sonuçlar ve gelir rakamları kurgudur. Logo geçici demo logosudur, okulun resmi logosu değildir.

## Kurulum

Gerekenler: Node.js 22 veya üzeri. Simülatör için Xcode ya da Android Studio.

```bash
npm install
npm run web        # tarayıcı
npm run ios        # iPhone simülatörü (Expo Go)
npm run android    # Android emülatörü (Expo Go)
```

Telefonda denemek için Expo Go'yu kurun, `npm start` çalıştırın ve QR kodu okutun.

### Diğer komutlar

| Komut | Ne yapar |
|---|---|
| `npm run check` | TypeScript, ESLint ve Jest |
| `npm run build:web` | Web çıktısını `dist/` klasörüne üretir |
| `npx expo prebuild -p android`, ardından `cd android && ./gradlew assembleRelease` | Android APK üretir (mikrofon dâhil). Yolunda boşluk olmayan bir klasör kullanın |
| `npm run brand:official -- logo.png` | İzin varsa resmi logoyu yalnızca bu bilgisayarda gösterir |

## Demo hesapları

En hızlı yol giriş ekranındaki rol kartlarıdır. Bütün şifreler `1234`, SMS kodu `246810`.

| Rol | Kişi | E-posta | Telefon |
|---|---|---|---|
| Öğrenci (6-A) | Elif Demir, no `6101` | ogrenci@cezeri.demo | 5550000001 |
| Öğretmen | Murat Kaya | ogretmen@cezeri.demo | 5550000002 |
| Veli | Selin Demir | veli@cezeri.demo | 5550000003 |
| Okul yöneticisi | Kemal Arslan | yonetici@cezeri.demo | 5550000004 |

Uygulama içinde üst çubuktaki **Rol değiştir** düğmesi rolleri değiştirir. Aynı pencerede **Demo verisini sıfırla** bulunur.

## Neler var?

- **AI öğretmenler:** Mizan, Damla, Divit ve Echo. Gerçekçi 3D öğretmenler, akıllı sınıf ve canlı tahta, duraklayıp soruya cevap veren sesli ders, fotoğraftan soru sorma, video, yazılı ve sesli soru, adım adım çözüm, benzer soru üretimi, sohbet geçmişi.
- **Öğrenci:** su saatiyle günlük plan, dersler, testler ve süreli sınavlar, ödevler, gelişim grafikleri, rozetler.
- **Öğretmen:** konu haritası, öğrenci ayrıntıları, AI Stüdyo (soru, sınav, ders planı, veli mesajı), ödev sonuçları, dokümanlar.
- **Veli:** canlı günlük plan, sonuçlar, AI asistan, öğretmenle mesajlaşma, paketler.
- **Yönetici:** okul geneli, kullanıcı ve içerik yönetimi, AI kullanımı, örnek gelir raporu.
- **İçerik:** 6 ders, 25 konu, 106 soru, 50 özgün video, 50 PDF. En derin alan 6. sınıf Matematik.

Sunum akışı: [docs/DEMO_GUIDE.md](docs/DEMO_GUIDE.md)

## Bilinen kısıtlar

- Fotoğraftan soru: basılı, tek satırlık metni cihazın üzerinde okur (Tesseract). Fotoğraf hiçbir yere gönderilmez. El yazısı ve üst üste yazılmış kesirler güvenilir okunmaz; bu yüzden öğrenci metni gönderilmeden önce onaylar.
- AI öğretmen kural tabanlıdır. Kesir, yüzde, oran, dört işlem ve basit denklem sorularını çözer, içerikteki konuları anlatır; bunların dışındaki sorularda bunu söyler.
- Ses, cihazın kendi seslerini kullanır. Türkçe ses kurulu değilse yalnızca altyazı görünür.
- Sesle soru sormak Expo Go'da çalışmaz; yazılı giriş açılır. Web'de tarayıcının desteği gerekir, tarayıcı ses tanımayı kendi bulut servisiyle yapabilir.
- Veriler yalnızca o cihazda saklanır; iki telefon arasında eşitlenmez.
- Öğretmenin elle yazdığı metinler çevrilmez, iki dilde de yazıldığı gibi görünür.
- Bildirimler uygulama içindedir, anlık bildirim (push) yoktur.

## Proje yapısı

| Klasör | İçerik |
|---|---|
| `src/app` | Rotalar (Expo Router) |
| `src/features`, `src/ui` | Ekran parçaları ve ortak bileşenler |
| `src/domain` | İş kuralları (saf fonksiyonlar) |
| `src/services` | Sahte API, AI, ses ve mikrofon |
| `src/store` | Kalıcı demo verisi |
| `src/content` | Dersler, sorular, video ve PDF bağlantıları |
| `media-pipeline` | Video, PDF ve ikonları üreten yerel araç |

Gerçek bir ürüne geçerken `src/services/mockApi.ts` ve `src/services/ai` gerçek servislerle değiştirilir; ekranlar aynı kalır.

Belgeler: [gereksinimler](docs/MASTER_PROMPT.md), [proje hafızası](docs/PROJECT_MEMORY.md), [çalışma kuralları](CLAUDE.md). Seslerin lisansları: [media-pipeline/README.md](media-pipeline/README.md).
