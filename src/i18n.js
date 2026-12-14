import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

const uz = {
  title: 'Hayz kalendari',
  sub: 'Oxirgi hayz boshlangan sanani kiriting. Keyingi hayz, ovulyatsiya va unumli kunlar hisoblanadi.',
  last: 'Oxirgi hayz boshlangan sana',
  cycle: 'Sikl uzunligi (kun)',
  plen: 'Hayz davomiyligi (kun)',
  go: 'Hisoblash',
  clear: "Ma'lumotlarni o'chirish",
  next: 'Keyingi hayz',
  ovu: 'Ovulyatsiya',
  fert: 'Unumli kunlar',
  l1: 'Hayz',
  l2: 'Taxminiy hayz',
  l3: 'Unumli kunlar',
  l4: 'Ovulyatsiya',
  disc: "Diqqat: bu taxminiy hisob-kitob, tibbiy tashxis emas. Homiladorlikdan saqlanish uchun ishonib bo'lmaydi. Savollaringiz bo'lsa, shifokorga murojaat qiling.",
  priv: "Maxfiylik: kiritgan ma'lumotlaringiz faqat sizning brauzeringizda saqlanadi va hech qayerga yuborilmaydi.",
  wShort: "Sikl 21 kundan qisqa. Bu bir necha oy davom etsa, shifokorga murojaat qiling.",
  wLong: "Sikl 35 kundan uzun. Bu bir necha oy davom etsa, shifokorga murojaat qiling.",
  needDate: 'Iltimos, sanani kiriting.',
  months: ['Yanvar','Fevral','Mart','Aprel','May','Iyun','Iyul','Avgust','Sentabr','Oktabr','Noyabr','Dekabr'],
  dow: ['Du','Se','Ch','Pa','Ju','Sh','Ya'],
  locale: 'uz',
}

const en = {
  title: 'Period Calendar',
  sub: "Enter the first day of your last period. We'll estimate your next period, ovulation and fertile days.",
  last: 'First day of last period',
  cycle: 'Cycle length (days)',
  plen: 'Period length (days)',
  go: 'Calculate',
  clear: 'Clear my data',
  next: 'Next period',
  ovu: 'Ovulation',
  fert: 'Fertile window',
  l1: 'Period',
  l2: 'Predicted period',
  l3: 'Fertile days',
  l4: 'Ovulation',
  disc: 'Note: this is an estimate, not medical advice. It is not reliable as birth control. If you have concerns, please see a doctor.',
  priv: 'Privacy: your data is stored only in your browser and is never sent anywhere.',
  wShort: 'A cycle shorter than 21 days. If this keeps happening for several months, consider seeing a doctor.',
  wLong: 'A cycle longer than 35 days. If this keeps happening for several months, consider seeing a doctor.',
  needDate: 'Please choose a date.',
  months: ['January','February','March','April','May','June','July','August','September','October','November','December'],
  dow: ['Mo','Tu','We','Th','Fr','Sa','Su'],
  locale: 'en-GB',
}

const tr = {
  title: 'Adet Takvimi',
  sub: 'Son adet döneminizin ilk gününü girin. Sonraki adet, yumurtlama ve doğurgan günler hesaplanır.',
  last: 'Son adetin ilk günü',
  cycle: 'Döngü uzunluğu (gün)',
  plen: 'Adet süresi (gün)',
  go: 'Hesapla',
  clear: 'Verilerimi sil',
  next: 'Sonraki adet',
  ovu: 'Yumurtlama',
  fert: 'Doğurgan günler',
  l1: 'Adet',
  l2: 'Tahmini adet',
  l3: 'Doğurgan günler',
  l4: 'Yumurtlama',
  disc: 'Not: Bu bir tahmindir, tıbbi tavsiye değildir. Korunma yöntemi olarak güvenilir değildir. Endişeniz varsa lütfen bir doktora başvurun.',
  priv: 'Gizlilik: verileriniz yalnızca tarayıcınızda saklanır ve hiçbir yere gönderilmez.',
  wShort: 'Döngü 21 günden kısa. Bu birkaç ay sürerse bir doktora başvurun.',
  wLong: 'Döngü 35 günden uzun. Bu birkaç ay sürerse bir doktora başvurun.',
  needDate: 'Lütfen bir tarih seçin.',
  months: ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'],
  dow: ['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'],
  locale: 'tr-TR',
}

export const LANGS = ['uz', 'en', 'tr']

function initialLang() {
  try {
    const saved = localStorage.getItem('lang')
    if (LANGS.includes(saved)) return saved
  } catch {
    /* localStorage mavjud emas */
  }
  const nav = (navigator.language || '').slice(0, 2).toLowerCase()
  return LANGS.includes(nav) ? nav : 'uz'
}

i18n.use(initReactI18next).init({
  resources: {
    uz: { translation: uz },
    en: { translation: en },
    tr: { translation: tr },
  },
  lng: initialLang(),
  fallbackLng: 'uz',
  interpolation: { escapeValue: false },
  returnObjects: true,
})

export default i18n
