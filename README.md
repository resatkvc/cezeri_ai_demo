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

### Telefonda deneme

1. Telefona **Expo Go** uygulamasını kurun. Telefon ve bilgisayar aynı Wi-Fi ağında olmalı.
2. Bilgisayarda `npm start` çalıştırın.
3. **Android:** Expo Go içinden QR kodu okutun. **iPhone:** önce hem bilgisayarda (`npx expo login`) hem de telefondaki Expo Go'da **aynı Expo hesabıyla** giriş yapın, sonra kamerayla QR kodu okutun.
4. Bağlanmazsa `npx expo start --tunnel` deneyin (ilk seferde yardımcı bir paket kurmayı önerir); bazı okul ve misafir ağları cihazları birbirinden ayırır.

### Diğer komutlar

| Komut | Ne yapar |
|---|---|
| `npm run check` | TypeScript, ESLint ve Jest |
| `npm run build:web` | Web çıktısını `dist/` klasörüne üretir |
| `npx expo prebuild -p android`, ardından `cd android && ./gradlew assembleRelease` | Android APK üretir (mikrofon dâhil). Yolunda boşluk olmayan bir klasör kullanın |
| `npm run brand:official -- logo.png` | İzin varsa resmi logoyu yalnızca bu bilgisayarda gösterir |

### Web sürümünü paylaşma

| Komut | Ne yapar |
|---|---|
| `npm run web:open` | Web sürümünü derler ve Expo Hosting'de açar (yaklaşık 2 dakika) |
| `npm run web:close` | Demoyu kapatır; bağlantıda "Lütfen geliştirici ile görüşün" yazar (birkaç saniye) |

Adres hep aynıdır: https://cezeri-ai-demo.expo.app. Tanıtım sitesi açılır, **Kampüse gir** ile hesaplara geçilir. Telefona kurma sayfası: https://cezeri-ai-demo.expo.app/indir (Android dosyası ve iPhone adımları). Bağlantıyı bilen herkes sayfayı görür, girmek için hesap bilgisi gerekir ([docs/GIRIS_BILGILERI.md](docs/GIRIS_BILGILERI.md)). Sayfa arama motorlarına kapalıdır (`noindex`). Değişikliğin herkese ulaşması bir iki dakika sürebilir. Komutlar için bilgisayarda Expo hesabına giriş yapılmış olmalıdır (`npx expo login`).

## Demo hesapları

Öğrenci, öğretmen, veli ve yönetici hesaplarının bilgileri: [docs/GIRIS_BILGILERI.md](docs/GIRIS_BILGILERI.md)

Hesap değiştirmek için sağ üstteki profil resmi → **Çıkış yap**. Demo verisi **Ayarlar** sayfasından sıfırlanır. Her hesap yalnızca kendi sayfalarını açar.

## Neler var?

- **Web tanıtım sitesi:** canlı sınıf, öğretmenler, müfredat, dört rolün gerçek ekranları, paketler, kurulum. Mobil uygulama doğrudan açılış ve giriş ekranıyla başlar.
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
- Derslerin ve sık sorulan soruların sesi önceden yapay zekâ ile kaydedilmiştir (Supertonic 3). Yeni sorulan bir sorunun cevabı ve "Nesrin" dışındaki isimler cihazın kendi sesiyle okunur; Türkçe ses kurulu değilse yalnızca altyazı görünür.
- Sesle soru sormak web'de Chrome ve Safari'de (yalnızca `https` bağlantısında), Android'de yüklenen uygulamada çalışır; tarayıcı sesi kendi bulut servisinde yazıya çevirir. Expo Go'da ses tanıma yoktur, orada klavyenin mikrofon tuşu kullanılır.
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
| `media-pipeline` | Video, ses, PDF, 3D sınıf ve öğretmenleri üreten yerel araç |

Gerçek bir ürüne geçerken `src/services/mockApi.ts` ve `src/services/ai` gerçek servislerle değiştirilir; ekranlar aynı kalır.

Belgeler: [gereksinimler](docs/MASTER_PROMPT.md), [proje hafızası](docs/PROJECT_MEMORY.md), [çalışma kuralları](CLAUDE.md). Seslerin ve modellerin lisansları: [media-pipeline/README.md](media-pipeline/README.md).
