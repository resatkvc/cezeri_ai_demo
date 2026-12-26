# Proje hafızası

## Durum
Cezeri AI v.01 (0.1.0) geliştiriliyor. Milestone: "Cezeri AI v.01". Repo: https://github.com/resatkvc/cezeri_ai_demo (public, ürün sahibi tarafından açıldı).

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
| Git e-postası | Repo içinde GitHub noreply adresi | Kişisel e-posta public geçmişte görünmesin |

## Referans analizi
- cezeri.k12.tr: renk, tipografi, "Önce Karakter, Sonra Kariyer" dili, Cezerî mirası.
- aikolej.com: branş öğretmenleri, sesli ders, ödev akışı, veli paneli.
- mebi.eba.gov.tr: kısa video + özet + test düzeni, çalışma planı.
- khanmigo.ai: cevabı vermek yerine yönlendiren öğretmen tavrı.
- century.tech ve magicschool.ai otomatik erişime kapalıydı (403). Yalnızca arama sonuçlarındaki genel bilgi kullanıldı: konu ustalığı ve öneriler, öğretmen araçları.
- portal.aikolej.com giriş gerektiriyor; iç ekranları incelenmedi.

## Issue listesi
#1 temel · #2 marka ve kabuk · #3 giriş · #4 dil · #5 veri · #6 içerik · #7 video · #8 AI öğretmen · #9 öğrenci · #10 öğretmen · #11 veli · #12 yönetim · #13 market · #14 kalite ve sürüm

## Sonraki adımlar
Ekranlar, testler, Android / iOS / Web doğrulaması, DEMO_GUIDE, v.01 etiketi.
