# Proje hafızası

## Durum
Cezeri AI v.01 (0.1.0) tamamlandı (26 Aralık 2026). Smart Classroom turu da aynı sürüme eklendi; `v.01` etiketi bu turdan önceki commit'i gösterir, taşımak ürün sahibinin onayını bekliyor. Repo: https://github.com/resatkvc/cezeri_ai_demo (public, ürün sahibi tarafından açıldı). GitHub Actions kullanılmıyor.

## Kararlar
| Konu | Karar | Neden |
|---|---|---|
| Logo | Geçici demo logosu: dişli "C" ve su damlası | Repo public ve resmi logo için yazılı izin görülmedi. Resmi logo yalnızca yerelde kullanılabilir |
| Renk ve yazı | Navy #0F2E4A / #06213B, altın #D1A14A / #E8B240, krem #F7F5ED, Barlow | Okulun sitesinin CSS'inden ölçüldü |
| Tasarım fikri | Cezeri'nin su saati, dişliler ve otomatlar | Okulun adını taşıyan mühendise bağlı özgün kimlik |
| AI öğretmenler | Mizan (Matematik, Bilişim), Damla (Fen), Divit (Türkçe, Sosyal), Echo (İngilizce) | Microsoft Rocketbox (MIT) 3D insanları, `media-pipeline/teacher.mjs` ile saydam WebP kliplere çekildi. Uygulamada 3D motoru yok; klipler üç platformda aynı görünür |
| Videolar | `media-pipeline/video.mjs`: sınıf, yeni öğretmenler ve uygulamanın kendi tahta çizimleri; seslendirme Supertonic 3 | Özgün içerik. Piper'da Türkçe kadın sesi yoktu, Damla ve Echo erkek sesiyle konuşuyordu. Supertonic (OpenRAIL-M) sesin yapay olduğunun belirtilmesini ister; videonun başında ve Ayarlar'da yazıyor |
| Öğretmen sesleri | `src/services/ai/script.ts` her zaman söylenen cümleleri listeler, `media-pipeline/voices.mjs` kaydeder. Bir cevabın bütün cümleleri kayıtlıysa kayıt çalar, yoksa cevabın tamamını cihaz okur | Cihaz sesleri telefondan telefona değişiyor, bazılarında Türkçe ya da kadın sesi yok. Ders soruları bu yüzden konu başına 4 çeşitten seçilir (`LESSON_SEEDS`) |
| AI | Kural tabanlı, saf fonksiyonlar; gerçek çözücü ve soru üretici | LLM kullanılmaması istendi |
| Veri | Zustand + AsyncStorage; geçmiş sonuçlar `seededAt` değerinden yeniden üretilir | Küçük ve tekrarlanabilir demo verisi |
| Rol koruması | Her rol klasörünün `_layout.tsx` dosyasında `RoleArea` | Tek koruma üst düzeyde olunca rol değişimi yanlış sayfaya düşüyordu (#22) |
| Klavye | `src/ui/keyboard.tsx`, pencere başına bir kez (kabuk, giriş, sheet) | Kenardan kenara Android pencereleri küçülmüyor (#29). Ekranlara ayrıca `KeyboardAvoidingView` eklenmez |
| SVG kimlikleri | `React.useId()` | Gizli ekranlardaki aynı kimlikler web'de renkleri siliyordu (#26) |
| Commit metinleri | Claude ortak yazar satırı ve araç imzası yok | Ürün sahibinin isteği. PR #19 ve öncesindeki commit'lerde satır duruyor; silmek `main` geçmişini yeniden yazmayı gerektirir, onay bekliyor |
| GitHub dili | `.gitattributes` TypeScript'i öne çıkarır (PR #20) | İstatistik GitHub tarafında gecikmeli yenilenir |
| Git e-postası | Repo içinde GitHub noreply adresi | Kişisel e-posta public geçmişte görünmesin |

## Referans analizi
- cezeri.k12.tr: renk, tipografi, "Önce Karakter, Sonra Kariyer" dili, Cezerî mirası.
- aikolej.com: branş öğretmenleri, sesli ders, ödev akışı, veli paneli.
- mebi.eba.gov.tr: kısa video + özet + test düzeni, çalışma planı.
- khanmigo.ai: cevabı vermek yerine yönlendiren öğretmen tavrı.
- century.tech ve magicschool.ai otomatik erişime kapalıydı (403). Yalnızca arama sonuçlarındaki genel bilgi kullanıldı: konu ustalığı ve öneriler, öğretmen araçları.
- portal.aikolej.com giriş gerektiriyor; iç ekranları incelenmedi.

## Issue ve PR listesi
#1 temel · #2 marka ve kabuk · #3 giriş · #4 dil · #5 veri · #6 içerik · #7 video · #8 AI öğretmen · #9 öğrenci · #10 öğretmen · #11 veli · #12 yönetim · #13 market · #14 kalite ve sürüm · #22 rol değişimi · #26 öğretmen renkleri · #29 Android klavyesi

Smart Classroom turunun issue ve PR'ları aşağıdaki ilerleme tablosundadır.

İlk turun PR'ları #15 ile #31 arasında; her biri ilgili issue'yu kapatır. Teknoloji kararları PR #19, dil ayarı PR #20, README ve demo rehberi PR #28, Android düzeltmeleri PR #30.

## Doğrulama (26 Aralık 2026, Smart Classroom sonrası)
| Alan | Yapılan | Yapılmayan |
|---|---|---|
| Kod | TypeScript, ESLint, 120 Jest testi, web derlemesi | |
| Web (Chrome) | Üretim derlemesinde DEMO_GUIDE akışı 390 ve 1366 px; kesirler dersi baştan sona, TR ve EN; fotoğraf örnekleri TR ve EN | Firefox, masaüstü Safari |
| iPhone Safari (simülatör) | Giriş, ders, video | Gerçek cihaz |
| iPhone 17 simülatörü, Expo Go | Gerçek dokunuşla: dört rol, giriş formu, sesli ders, yazılı soru, video, PDF, ödev verme ve çözme, mesaj, simüle satın alma | Gerçek iPhone; mikrofon (Expo Go'da yok) |
| Android emülatörü, release APK | Tanıtım, giriş, sesli ders, yazılı soru, örnek fotoğraf okuma, kameranın ve mikrofonun açılması, video, PDF, dört rolün ana sayfası, İngilizce ders | Gerçek cihaz |
| Her yerde | | Kamerayla çekilmiş gerçek fotoğraf, gerçek konuşmayla ses tanıma |

Android'de örnek fotoğraf 4 çekirdekli emülatörde 1,3 saniyede, tek çekirdeklide yaklaşık 9 saniyede okundu. Maestro ekranda animasyon varken bekler; süreyi onunla ölçme.

## Android APK'yı yeniden üretme
`npx expo prebuild -p android`, ardından `android/` içinde `./gradlew assembleRelease`. Projenin yolunda boşluk olmamalı; kopyası boşluksuz bir klasörde derlenir. `android/` ve `release/` git dışındadır. Demo APK'sı `release/` klasöründedir ve debug anahtarıyla imzalıdır; mağazaya yüklenemez.

## Smart Classroom turu (26 Aralık 2026)
Talimat: `docs/ENHANCEMENT_BRIEF.md`. Sürüm v.01 olarak kalır.

**Boşluk analizi (canlı denendi):** soru sorunca sesli ders kapanıyor ve başa dönüyor (#33); öğretmenler robot; sınıf ve kamera yok; tahta sabit süreyle çiziliyor, sesi izlemiyor; öğretmen isimle karşılamıyor; payda sorusunda pizza yok; "anlamadım" ikinci seferde ders metnini tekrarlıyor.

**Rakiplerden öğrenilen:** AİKolej sesli branş öğretmeni ve MEB kazanım kodu; MyLecture konuşurken tahtaya çizme ve dersi bölme; MEBİ video ve çalışma planı; Khanmigo yönlendirme; CENTURY kişiselleştirme. MagicSchool 403 verdi, Chalk'ın yalnızca giriş sayfası okunabildi.

| Karar | Ayrıntı |
|---|---|
| Logo | Geçici Cezeri AI logosu kalır; okulun resmi logosu kullanılmaz (ürün sahibi) |
| 3D öğretmen | Aday: Microsoft Rocketbox (MIT). Klipler bilgisayarda üretilir, uygulamaya paketlenir. Yaklaşık 300 MB indirme ürün sahibinin ev internetine bırakıldı |
| Fotoğraftan soru (#44) | Cihazda yazı okuma, öğrenci onayı, mevcut çözücü. LLM ve sunucu yok |
| Web yayını (#42) | Ürün sahibi 26 Aralık 2026'da onayladı: bağlantıyla açık, istendiğinde kapatılır; kapalıyken "Lütfen geliştirici ile görüşün" yazar |

Sıra: #32 hafıza · #33, #36 ders akışı · #35, #37 sınıf, kamera ve ses eşleşmesi · #38 kesirler dersi · #44 fotoğraf · #34 3D öğretmen · #39, #40 görsel yenileme ve videolar · #41 iPhone · #42 web · #43 son kontrol

### İlerleme
| İş | Durum |
|---|---|
| #32, #33, #35, #36, #37 | Bitti (PR #45, #46, #47): duran ve süren ders, 3D sınıf, yönlendirilen kamera, tahtada soru |
| #38 kesirler dersi | Bitti: `src/services/ai/lesson.ts` içindeki `fractions`. Derste en az iki soru cevaplanırsa sonuç gelişime, öğretmene ve veliye işlenir |
| #34 3D öğretmenler | Bitti: `src/teachers/` (`StageTeacher` sınıfta, `Portrait` kartlarda). Kaydı olmayan cümlede cihaz sesi öğretmenin cinsiyetine göre `src/domain/voices.ts` ile seçilir; erkek sesi yoksa ton düşürülür |
| #44 fotoğraftan soru | Bitti: `src/features/photo/`, kurallar `src/domain/photoText.ts`. Okuyucu tek bir gizli web sayfasıdır (web'de iframe, telefonda WebView), bu yüzden Expo Go'da da çalışır. Basılı örnekler: `docs/kamera-ornek-sorular.pdf` |
| #40 videolar | Bitti (PR #51) |
| #39 giriş ve tanıtım görselleri | Bitti (PR #52): `TeamPhoto`; dişli deseni yalnızca açılış, şifre ve öğrenci ana sayfasında |
| Kayıtlı öğretmen sesleri (#53) | Bitti: 1.948 cümle, 23 MB, konuşma tanımayla örneklenerek denetlendi |
| #41 iPhone | Bitti (PR #55): iPhone 17 simülatöründe gerçek dokunuşla (Maestro). Fiziksel iPhone denenmedi |
| #42 web yayını | Bitti: https://cezeri-ai-demo.expo.app (Expo Hosting, `kavci_resat` hesabı). `npm run web:open` / `web:close` |
| Android'de örnek fotoğraf (#58) | Bitti (PR #59): yüklenen uygulamada paketteki resim dosya değil kaynaktır, önce dosyaya kopyalanır (`bundledDataUrl`). Gizli sayfada `toBlob` ve `img.decode()` kullanılmaz, Android bunları erteler |
| #43 son kontrol | Bitti: doğrulama tablosu yukarıda; iki tablodaki bölünen İngilizce başlıklar düzeltildi |

Yerel araçlar `.local-tools/` klasöründe (git dışında): `pr.sh`, `gh`, Chrome senaryoları `e2e/` (`BASE=http://localhost:8081 node flag.mjs 1280 800 f`), telefon akışları `maestro/`, eski Android betikleri.

## Ürün sahibinin istekleriyle değişenler (26 Aralık 2026, akşam)
| Konu | Karar |
|---|---|
| Giriş | Gerçekten yazılır; hesap türü seçilir. Hızlı giriş kartları, rol değiştirme penceresi ve Google simülasyonu kaldırıldı (MASTER_PROMPT 4. bölümden sapma, ürün sahibinin isteği). Bilgiler: `docs/GIRIS_BILGILERI.md` |
| Yetki | Kurallar `src/domain/access.ts`; başka hesabın sayfasında `src/ui/Denied.tsx` |
| Üst bölüm | Logo ve ad ana sayfaya gider; dil düğmesi, bildirim, hesap menüsü (`src/ui/AccountMenu.tsx`) |
| Açılış | Yalnızca mobil uygulamada, en çok 2,8 saniye. Slogan ürün sahibinden: "Geleceğe Hazırlanan Değil, Geleceği Şekillendiren Nesiller". Okulun sitesinde görülen söz: "Önce Karakter, Sonra Kariyer" |
| Fiyatlar | Temel: Kunduz 6. sınıf paketi aylık 1.199,99 TL (9 aylıkta 916,99 TL), Vitamin tek ders 2.950 TL/yıl, aylık 295 TL'den; üzerine %30. İngilizcede Euro, sabit 1 € = 55 TL (`toEuro`) |
| Ters işlem kontrolü | Cevaplardan ve soru çözümlerinden kaldırıldı |
| Ses tanıma | Web'de https gerekir. Kelimeyle söylenen işlemler `src/domain/spoken.ts` ile işarete çevrilir |
| Web'de ses ve video | Expo Hosting parça parça dosya vermiyor, Safari bunu ister; dosya önce tamamen yüklenir (`src/services/playable.web.ts`) |

Uyarı: Chrome'un sahte mikrofon ayarı ses tanımada geçerli değildir, gerçek mikrofon açılır. Testte `rec.start(track)` ile yalnızca üretilmiş ses ver (`.local-tools/e2e/talk.mjs`).

## Tanıtım sitesi ve herkese açık erişim (27 Aralık 2026)
Ürün sahibinin istekleri. Sunum 28 veya 29 Aralık 2026'da.

| Konu | Karar |
|---|---|
| Kişiler (#74, #84; yönetici adı bilerek mizahi) | Öğrenci Kerem Kavcı, sınıf arkadaşı Nesrin Kavcı, veli Halil Kavcı, öğretmen Reşat Kavcı, yönetici Erwin Eastwood |
| Makineler (#71) | `src/visuals/Machines.tsx`: Filli Su Saati, müzisyen otomatlı kayık, kale saati. Açılış ve tanıtım ekranlarında |
| Ders ekranı (#72) | Telefonda "Sınıf / Video" sekmesi, "Sohbeti büyüt", "Klavyeyi kapat"; videonun kendi düğmeleri |
| Hızlı erişim (#73) | "Kaldığın yerden devam et", tek dokunuşla etkinlikler, hafıza kartları |
| Web ile mobil ayrıldı (#80) | Web tanıtım sitesiyle açılır (`src/features/site`), mobil uygulama eskisi gibi açılış, tanıtım, giriş. Ana ekrana eklenen web sürümü de uygulama gibi başlar |
| Giriş alanının adı | "Cezeri Kampüs", düğme "Kampüse gir". AİKolej "Portal" dediği için ayrı ad seçildi; marka araştırması yapılmadı |
| Uygulama dağıtımı (#75) | `/indir` sayfası. Android: GitHub Release `demo-2026-12` içindeki APK. iPhone: Safari'den ana ekrana ekleme. TestFlight veya App Store ücretli Apple Developer hesabı ister |

**Yayın sınırı.** Expo Hosting'in ücretsiz planı kısa sürede yaklaşık 160 istekten sonra 429 veriyor (ölçüldü, belgelerde yazmıyor). Bir ziyaret 35 istek yapıyordu, 5 kişi aynı anda girince sayfa açılmıyordu. `npm run web:open` artık `tools/web/prepare.mjs` ile açılış dosyalarını tek pakette toplar ve bir service worker ekler: ilk ziyaret yaklaşık 8, sonraki 1 istek; reddedilen istek bekleyip yeniden denenir. Canlıda 20 eş zamanlı ziyaretçi 5-7 saniyede açtı. Aylık sınır 100.000 istek.

APK bağlantısı repo private yapılırsa çalışmaz. Yeni APK için aynı Release'teki dosya değiştirilir ve `versionCode` artırılır; yalnızca `armeabi-v7a,arm64-v8a` derlenir.

**Doğrulama:** 181 Jest testi; Chrome 390 ve 1366 px; canlı bağlantıda dört hesap ve video; iPhone 17 simülatöründe Safari, ana ekrana ekleme ve Expo Go'da video düğmeleri; Android emülatöründe yeni APK (giriş, soru, video). Gerçek telefonda, gerçek konuşmayla ve kamerayla çekilen fotoğrafla denenmedi.

## Sonraki adımlar
1. Sunum yapılacak telefonlarda DEMO_GUIDE'ı bir kez oynat (özellikle iPhone), kamerayla gerçek bir soru çek ve mikrofona konuş.
2. Sunumlar bitince `npm run web:close` ile web yayınını kapat.
3. Okuldan logo ve marka kullanım izni; sonra `npm run brand:official`.
4. Repo görünürlüğü kararı (ürün sahibi).
5. En son iş, ürün sahibi isteyince: gerçek ürüne geçiş raporu (sunucu, veritabanı, backend, frontend, loglar, AI ve yaklaşık maliyet).
