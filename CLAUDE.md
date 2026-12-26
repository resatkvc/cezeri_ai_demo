# Cezeri AI: çalışma kuralları

Her yeni oturumda önce şunları oku:
1. `docs/MASTER_PROMPT.md`: değişmez başlangıç gereksinimleri. Ürün sahibinin açık onayı olmadan değiştirilmez.
2. `docs/PROJECT_MEMORY.md`: kararlar, durum, issue ve PR numaraları, sonraki adımlar. İş ilerledikçe güncellenir.

## Kod
- Expo SDK 58, Expo Router, TypeScript strict. Rotalar `src/app/`, diğer her şey `src/` altında.
- Paketleri `npx expo install <paket>` ile ekle.
- Bütün metinler iki dillidir. Arayüz metni `src/i18n/strings.ts`, içerik metni `s('Türkçe | English')`.
- İş kuralları `src/domain/` içinde saf fonksiyondur ve testi vardır. Ekranlar yalnızca `src/store` ve `src/services` ile konuşur.
- Gerçek backend, LLM, ödeme veya cloud ekleme. Simüle edilen özellikleri arayüzde dürüstçe belirt.
- Çalışmayan buton, boş ekran, placeholder bırakma.

## Kontrol
`npm run check` (TypeScript + ESLint + Jest) ve `npm run build:web`. Çalıştırılmamış testi başarılı gösterme.

## Git
- Doğrudan `main` üzerinde geliştirme yok. Her iş: issue → branch (`feature/…`, `fix/…`, `docs/…`) → push → PR → kontrol → merge → issue kapat.
- Commit mesajları profesyonel İngilizce ve issue numaralı.
- GitHub Actions workflow'u oluşturma veya çalıştırma (limit 12 Ocak 2027'ye kadar dolu).
- Repo görünürlüğünü ürün sahibinin açık onayı olmadan değiştirme.
- Okulun resmi logosu repoya eklenmez (`assets/brand-private/` gitignore'dadır).
