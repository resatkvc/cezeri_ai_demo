# Cezeri AI: çalışma kuralları

Her yeni oturumda önce şunları oku:
1. `docs/MASTER_PROMPT.md`: değişmez başlangıç gereksinimleri. Ürün sahibinin açık onayı olmadan değiştirilmez.
2. `docs/ENHANCEMENT_BRIEF.md`: Smart Classroom iyileştirme talimatı (26 Aralık 2026). Aynı kural geçerlidir.
3. `docs/PROJECT_MEMORY.md`: kararlar, durum, issue ve PR numaraları, sonraki adımlar. İş ilerledikçe güncellenir.

## Kod
- Expo SDK 58, Expo Router, TypeScript strict. Rotalar `src/app/`, diğer her şey `src/` altında.
- Paketleri `npx expo install <paket>` ile ekle.
- Bütün metinler iki dillidir. Arayüz metni `src/i18n/strings.ts`, içerik metni `s('Türkçe | English')`.
- İş kuralları `src/domain/` içinde saf fonksiyondur ve testi vardır. Ekranlar yalnızca `src/store` ve `src/services` ile konuşur.
- Gerçek backend, LLM, ödeme veya cloud ekleme. Simüle edilen özellikleri arayüzde dürüstçe belirt.
- `src/content` veya `src/services/ai` içindeki konuşma metni değişirse `media-pipeline/voices.mjs` yeniden çalıştırılır; `clips.test.ts` eksik kaydı bildirir.
- Çalışmayan buton, boş ekran, placeholder bırakma.

## Teknoloji seçimleri ve gerekçeleri
Durum: uygulama kodunun tamamı (`src/`) TypeScript, JavaScript'ten taşınacak bir şey yok. Tek kod tabanı Android, iOS ve Web'i hedefler. Proje sıfırdan kurulmaz, gereksiz migration yapılmaz; öncelik çalışan, stabil ve etkileyici demodur.

| Seçim | Gerekçe |
|---|---|
| TypeScript (strict) | Baştaki tercih. İki dilli içerik ve dört rolün ortak verisinde hataları derlemede yakalar |
| Expo SDK 58, React Native 0.88, React 19 | Tek kod tabanı, birbirine uyumlu paket sürümleri, native klasörleri elle yönetmeden geliştirme |
| Expo Router | Dosya tabanlı rotalar; web adresleri ve mobil geçişler aynı yapıdan gelir |
| Zustand + AsyncStorage | Az kodla ortak ve kalıcı demo verisi. Backend gelirse yalnızca store ve servisler değişir |
| i18next + `s('TR | EN')` | Arayüz için standart kütüphane, içerik için iki dili yan yana tutan kısa yazım |
| react-native-svg | Öğretmenler, tahta çizimleri, grafikler ve logo tek teknolojiyle üç platformda aynı görünür |
| Reanimated | Splash, geçiş ve ilerleme animasyonları |
| expo-video, expo-audio, expo-speech | Paketlenmiş dersler ve kayıtlı öğretmen sesleri. Kaydı olmayan cümleyi cihazın kendi sesi okur; sunucu gerekmez |
| expo-image, saydam WebP klipler | 3D öğretmenler önceden çekildi; uygulamada 3D motoru yok, üç platformda aynı görünür |
| expo-image-picker, react-native-webview, Tesseract | Fotoğraftan soru. Yazı cihazda okunur, fotoğraf hiçbir yere gitmez; Expo Go'da da çalışır |
| expo-speech-recognition | Mikrofon. Expo Go'da yoktur, orada yazılı giriş devreye girer |
| Kural tabanlı AI (`src/services/ai`) | LLM istenmedi; sonuçlar tahmin edilebilir ve test edilebilir. `think()` yerine gerçek model bağlanabilir |
| Jest (jest-expo), ESLint | Expo'nun desteklediği kurulum |
| `media-pipeline/` (JavaScript + Python) | Yalnızca video, ses, PDF, ikon, sınıf ve öğretmen görüntüsü üreten yerel araç. Uygulamaya dâhil değildir, TypeScript'e çevrilmesi gerekmez |

## Kontrol
`npm run check` (TypeScript + ESLint + Jest) ve `npm run build:web`. Çalıştırılmamış testi başarılı gösterme.

## Git
- Doğrudan `main` üzerinde geliştirme yok. Her iş: issue → branch (`feature/…`, `fix/…`, `docs/…`) → push → PR → kontrol → merge → issue kapat.
- Commit mesajları profesyonel İngilizce ve issue numaralı.
- Commit ve PR metinlerine Claude ortak yazar satırı (`Co-Authored-By`) veya araç imzası eklenmez (ürün sahibinin isteği).
- GitHub Actions workflow'u oluşturma veya çalıştırma (limit 12 Ocak 2027'ye kadar dolu).
- Repo görünürlüğünü ürün sahibinin açık onayı olmadan değiştirme.
- Okulun resmi logosu repoya eklenmez (`assets/brand-private/` gitignore'dadır).
