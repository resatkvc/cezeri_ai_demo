import type { Role } from '@/domain/types';
import { s } from '@/content/build';

/** Where the Android file of the current version is offered. */
export const APK_URL = 'https://github.com/resatkvc/cezeri_ai_demo/releases/download/demo-2026-12/cezeri-ai-v01.apk';

export const nav = [
  { id: 'ogretmenler', text: s('AI Öğretmenler | AI Teachers') },
  { id: 'mufredat', text: s('Müfredat | Curriculum') },
  { id: 'kimler', text: s('Kimler için | For whom') },
  { id: 'paketler', text: s('Paketler | Packages') },
  { id: 'indir', text: s('Uygulama | App') },
];

export const copy = {
  campus: s('Cezeri Kampüs | Cezeri Campus'),
  enter: s('Kampüse gir | Enter the campus'),
  menu: s('Menü | Menu'),
  hero1: s('Geleceğe Hazırlanan Değil, | Not Just Ready for the Future,'),
  hero2: s('Geleceği Şekillendiren Nesiller | Generations Who Shape It'),
  heroText: s('Cezeri AI, her öğrenciye konuşan ve tahtaya çizen dört AI öğretmen verir. Öğretmen, aile ve okul aynı gelişimi aynı anda görür. | Cezeri AI gives every student four AI teachers who speak and draw on the board. Teachers, families and the school see the same progress at the same time.'),
  how: s('Bir ders nasıl geçer? | How does a lesson work?'),
  live: s('Uygulamanın kendi sınıfı, şu an canlı | The app’s own classroom, live right now'),
  teachersT: s('Her dersin kendi öğretmeni var | Every subject has its own teacher'),
  teachersD: s('Dört öğretmenin dördü de kendi tarzıyla anlatır. Türkçe ve İngilizce konuşur, istediğin yerde durup sorunu dinler. | Each of the four teaches in their own style. They speak Turkish and English, and stop to listen whenever you have a question.'),
  curT: s('Demo müfredatı | The demo curriculum'),
  curD: s('6. sınıf ağırlıklı altı ders. Her konuda video, konuşan öğretmen, özet, hafıza kartları, test ve PDF var. | Six subjects, mainly grade 6. Every topic has a video, a speaking teacher, a summary, flash cards, a quiz and a PDF.'),
  open: s('Herkese açık | Open to all'), locked: s('Paketle açılır | With a package'),
  whoT: s('Aynı kampüs, dört ayrı ekran | One campus, four different views'),
  whoD: s('Herkes kendi hesabıyla girer ve yalnızca kendi işine yarayanı görür. | Everyone signs in with their own account and sees only what helps them.'),
  storyT: s('Adını 800 yıllık bir mühendisten alıyor | Named after an engineer from 800 years ago'),
  storyD: s('Cezerî, 1206’da tamamladığı kitabında su saatlerini, otomatları ve dişli makineleri çizimleriyle anlattı. Uygulamadaki günlük plan onun su saati gibi dolar; açılışta gördüğün makineler onun fikirlerinden esinlenerek yeniden çizildi. | In the book he completed in 1206, Al-Jazari described water clocks, automata and geared machines with drawings. The daily plan in the app fills up like his water clock, and the machines on the opening screens are new drawings inspired by his ideas.'),
  priceT: s('Aileler için paketler | Packages for families'),
  priceD: s('Temel konular okul lisansıyla bütün öğrencilere açıktır. Paketler, evde daha fazlasını isteyen aileler içindir. | Core topics are open to all students with the school licence. Packages are for families who want more at home.'),
  priceNote: s('Örnek fiyatlardır; bu tanıtım sürümünde ödeme alınmaz. | Sample prices; no payment is taken in this demo.'),
  appT: s('Telefonuna al | Take it with you'),
  appD: s('Aynı hesap telefonda, tablette ve bilgisayarda çalışır. | The same account works on phones, tablets and computers.'),
  appQr: s('Telefonunun kamerasını koda tut, bu sayfa telefonunda açılsın. | Point your phone camera at the code to open this page on your phone.'),
  android: s('Android uygulaması | Android app'),
  androidDo: s('Android için indir | Download for Android'),
  ios: s('iPhone ve iPad | iPhone and iPad'),
  web: s('Bilgisayar | Computer'),
  webD: s('Kurulum gerekmez. Chrome, Safari veya Edge ile açıp hesabınla gir. | Nothing to install. Open it in Chrome, Safari or Edge and sign in.'),
  faqT: s('Merak edilenler | Questions people ask'),
  endT: s('Kampüsü kendin gez | See the campus for yourself'),
  endD: s('Sana verilen hesap bilgileriyle öğrenci, öğretmen, veli veya yönetici olarak gir. | Sign in as a student, teacher, parent or manager with the details you were given.'),
  foot: s('Tanıtım sürümü v.01. Kişiler ve sonuçlar kurgudur, AI cevapları simüledir ve ödeme alınmaz. | Demo version v.01. People and results are fictional, AI answers are simulated and no payment is taken.'),
  back: s('Tanıtım sitesi | Product site'),
};

export const facts = [
  { n: 4, text: s('konuşan AI öğretmen | speaking AI teachers') },
  { n: 6, text: s('ders | subjects') },
  { n: 0, text: s('konu, her birinde video ve test | topics, each with a video and a quiz') },
  { n: 2, text: s('dil: Türkçe ve İngilizce | languages: Turkish and English') },
];

export const steps = [
  { icon: 'human-male-board', title: s('Dinle ve izle | Listen and watch'), text: s('Öğretmen seni adınla karşılar, konuyu anlatırken tahtaya çizer. | The teacher greets you by name and draws while explaining.') },
  { icon: 'microphone-outline', title: s('Dilediğin an sor | Ask at any moment'), text: s('Yaz, konuş ya da sorunun fotoğrafını çek. Ders durur, cevabı adım adım gelir. | Type, speak or photograph your question. The lesson stops and the answer comes step by step.') },
  { icon: 'cards-outline', title: s('Pekiştir | Practise'), text: s('Hafıza kartları ve mini testle tekrar et. Yanlışların planına kendiliğinden girer. | Review with flash cards and a short quiz. Mistakes join your plan by themselves.') },
  { icon: 'account-group-outline', title: s('Birlikte gör | See it together'), text: s('Sonuç aynı anda öğretmenin sınıf haritasına ve velinin ekranına düşer. | The result reaches the teacher’s class map and the parent’s screen at once.') },
];

export const roles: { role: Role; title: ReturnType<typeof s>; points: ReturnType<typeof s>[] }[] = [
  { role: 'student', title: s('Öğrenci: her gün ne yapacağını bilir | Students know what to do each day'), points: [s('Eksiklerine göre kurulan günlük plan | A daily plan built around weak topics'), s('Sesle, yazıyla veya fotoğrafla soru sorma | Questions by voice, text or photo'), s('Video, özet, kart ve teste tek dokunuş | Video, summary, cards and quiz in one tap'), s('Kaldığın yerden devam etme | Continue where you stopped')] },
  { role: 'teacher', title: s('Öğretmen: hazırlığa değil, öğrenciye vakit ayırır | Teachers spend time on students, not on preparation'), points: [s('Hangi öğrencinin hangi konuda zorlandığını gösteren konu haritası | A topic map that shows who struggles where'), s('Soru, sınav ve ders planı hazırlayan AI Stüdyo | AI Studio for questions, exams and lesson plans'), s('Tek adımda ödev ve süreli sınav verme | Homework and timed exams in one step'), s('Veliye mesaj taslağı ve yazışma | Draft messages and chat with parents')] },
  { role: 'parent', title: s('Veli: sormadan bilir, doğru yerde destek olur | Parents know without asking and help where it counts'), points: [s('Haftalık gelişim ve son sonuçlar | Weekly progress and latest results'), s('“Evde nasıl destek olabilirim?” sorusuna somut öneriler | Concrete answers to “How can I help at home?”'), s('Öğretmenle doğrudan mesajlaşma | Direct messages with the teacher'), s('Çocuğuna uygun paketi seçme | Choosing the right package')] },
  { role: 'admin', title: s('Okul: bütün tabloyu tek ekranda görür | The school sees the whole picture'), points: [s('Sınıf ve ders bazında başarı | Success by class and subject'), s('Kullanıcı ve içerik yönetimi | User and content management'), s('AI kullanım ve gelir raporları | AI usage and revenue reports'), s('Her rol yalnızca kendi sayfasını açabilir | Each role can open only its own pages')] },
];

export const iosSteps = [s('Bu sayfayı Safari’de aç | Open this page in Safari'), s('Paylaş’a dokun. Görünmüyorsa önce sağ alttaki ••• düğmesine bas | Tap Share. If you cannot see it, press ••• at the bottom right first'), s('“Ana Ekrana Ekle”yi seç. Listede yoksa “Daha Fazla”ya dokun | Choose “Add to Home Screen”. If it is not listed, tap “More”'), s('Cezeri AI simgesinden aç | Open it from the Cezeri AI icon')];
export const androidSteps = [s('Düğmeye dokun, dosya insin (yaklaşık 155 MB) | Tap the button to download the file (about 155 MB)'), s('İnen dosyayı aç, “Bu kaynağa izin ver”i seç | Open the file and allow this source'), s('Yükle’ye dokun ve uygulamayı aç | Tap Install and open the app')];

export const faq = [
  { q: s('Cevapları gerçek bir yapay zekâ mı veriyor? | Does a real AI give the answers?'), a: s('Bu tanıtım sürümünde hayır. Cevaplar hazır derslerden ve adım adım çalışan bir soru çözücüden gelir. Yapı, gerçek bir yapay zekâ modeli bağlanabilecek şekilde kuruldu. | Not in this demo. Answers come from prepared lessons and a step-by-step problem solver. The product is built so that a real AI model can be connected.') },
  { q: s('Çektiğim fotoğraf bir yere gönderiliyor mu? | Is my photo sent anywhere?'), a: s('Hayır, fotoğraftaki yazı cihazında okunur ve fotoğraf saklanmaz. Sesli soruda ise konuşmanı tarayıcının veya telefonun kendi ses tanıma hizmeti yazıya çevirir. | No. The text is read on your device and the photo is not kept. For voice questions, the speech service of your browser or phone turns speech into text.') },
  { q: s('Satın alırsam para ödeyecek miyim? | Will I be charged if I buy something?'), a: s('Hayır. Paket satın alma adımları gösterim amaçlıdır; kart bilgisi istenmez ve ödeme alınmaz. | No. The purchase steps are for show; no card is requested and no payment is taken.') },
  { q: s('Sonuçlarım başka cihazda görünür mü? | Will I see my results on another device?'), a: s('Henüz değil. Tanıtım sürümünde her cihaz kendi verisini tutar. Ortak hesap için sunucu gerekir ve bu, sonraki aşamanın işidir. | Not yet. In the demo each device keeps its own data. Shared accounts need a server, which belongs to the next stage.') },
];
