# Proje hafızası

## Durum
Cezeri AI v.01 (0.1.0) tamamlandı ve `v.01` etiketiyle işaretlendi (26 Aralık 2026). Repo: https://github.com/resatkvc/cezeri_ai_demo (public, ürün sahibi tarafından açıldı). GitHub Actions kullanılmıyor.

## Kararlar
| Konu | Karar | Neden |
|---|---|---|
| Logo | Geçici demo logosu: dişli "C" ve su damlası | Repo public ve resmi logo için yazılı izin görülmedi. Resmi logo yalnızca yerelde kullanılabilir |
| Renk ve yazı | Navy #0F2E4A / #06213B, altın #D1A14A / #E8B240, krem #F7F5ED, Barlow | Okulun sitesinin CSS'inden ölçüldü |
| Tasarım fikri | Cezeri'nin su saati, dişliler ve otomatlar | Okulun adını taşıyan mühendise bağlı özgün kimlik |
| AI öğretmenler | Mizan (Matematik, Bilişim), Damla (Fen), Divit (Türkçe, Sosyal), Echo (İngilizce) | Özgün karakterler; referans ürünlerin karakterleri kullanılmadı |
| Videolar | `media-pipeline/` ile uygulamanın kendi çizimlerinden üretiliyor, seslendirme Piper | Özgün içerik, CC0 / public domain sesler |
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

PR'lar #15 ile #31 arasında; her biri ilgili issue'yu kapatır. Teknoloji kararları PR #19, dil ayarı PR #20, README ve demo rehberi PR #28, Android düzeltmeleri PR #30.

## Doğrulama (26 Aralık 2026)
| Alan | Yapılan | Yapılmayan |
|---|---|---|
| Kod | TypeScript, ESLint, 92 Jest testi, web derlemesi | |
| Web (Chrome) | Dört rolün ekranları 390 ve 1280+ px, TR ve EN; DEMO_GUIDE akışı üretim derlemesinde | Safari, Firefox |
| Android | Release APK, emülatörde gerçek dokunuş: AI öğretmen, klavye, video, PDF, mikrofon izni ve reddi, roller, dil | Gerçek cihaz, gerçek konuşmayla ses tanıma |
| iOS | iPhone 17 simülatöründe Expo Go ile dört rolün ekranları | Dokunuş, klavye, video, PDF, mikrofon, gerçek cihaz |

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
| Web yayını (#42) | Adres ve görünürlük için ürün sahibinin onayı gerekir |

Sıra: #32 hafıza · #33, #36 ders akışı · #35, #37 sınıf, kamera ve ses eşleşmesi · #38 kesirler dersi · #44 fotoğraf · #34 3D öğretmen · #39, #40 görsel yenileme ve videolar · #41 iPhone · #42 web · #43 son kontrol

### Kaldığımız yer (26 Aralık 2026, akşam)
| İş | Durum |
|---|---|
| #32, #33, #35, #36, #37 | `main`'de (PR #45, #46, #47): duran ve süren ders, 3D sınıf, yönlendirilen kamera, tahtada soru |
| #38 kesirler dersi | Kod `feature/fractions-lesson` dalında, yalnızca yerel commit; push ve PR yapılmadı. TypeScript, ESLint, 108 test ve Chrome senaryosu (390 ve 1280 px) geçti |
| #38'de kalan | Ekran görüntülerine gözle bakmak, İngilizce akış, sonucun öğrenci gelişimine yazılması, DEMO_GUIDE'daki eski "Sesli anlatım" adımı ve rehber testi |
| #34, #39, #40, #41, #42, #43, #44 | Başlanmadı. 3D öğretmen indirmesi (yaklaşık 300 MB) ve fotoğraftan soru paketleri ev internetini bekliyor |

Devam ederken:
1. `git fetch origin`, `main` dalını güncelle, sonra `feature/fractions-lesson` içinde `git rebase --onto origin/main feature/smart-classroom`. Dal, squash edilen PR #47'nin dalından açıldı.
2. `npm run check`, #38'de kalanlar, push, PR, merge.
3. Sıradaki: #34 indirme arka planda başlar, bu sırada #44 ve #41.

Yerel araçlar `.local-tools/` klasöründe (git dışında): `pr.sh`, `gh`, Chrome senaryoları `e2e/` (`BASE=http://localhost:8081 node flag.mjs 1280 800 f`), Android betikleri.

## Sonraki adımlar
1. Sunum yapılacak telefonlarda DEMO_GUIDE'ı bir kez oynat (özellikle iPhone).
2. Okuldan logo ve marka kullanım izni; sonra `npm run brand:official`.
3. Repo görünürlüğü kararı (ürün sahibi).
4. Demo sonrası: gerçek backend ve model bağlantısı için kapsam (`src/services`).
