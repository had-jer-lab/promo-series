import {createContext,useContext,useEffect,useState} from 'react'

const translations = {
  ar: {
    search:'البحث عن عنوان أو شخصية', allGenres:'جميع الأنواع', genre:'النوع',
    noSeries:'لا توجد مسلسلات هنا حاليا.', writeFirst:'اكتب أول مسلسل',
    likeError:'لم يتم تسجيل الإعجاب. حاول مرة أخرى.', copied:'تم نسخ الرابط!',
    reportSent:'تم إرسال البلاغ إلى المديرة.', reportError:'لم يتم إرسال البلاغ. حاول مرة أخرى.',
    backSeries:'العودة إلى المسلسلات', writtenBy:'كتبه', fictional:'قصة خيالية.',
    share:'مشاركة', report:'بلاغ', series:'المسلسلات', create:'إنشاء', loading:'جار التحميل…',
    impossible:'تعذر تحميل المسلسلات. تحقق من تشغيل Django.', allSeries:'جميع المسلسلات 🍿',
    notFound:'المسلسل غير موجود أو ما زال قيد التحميل.', latest:'أحدث الحلقات المنشورة',
    createSeries:'إنشاء مسلسلي 🎬', discover:'اكتشف المسلسلات 🍿',
    heroLine:'في مجموعتنا، لكل شخص قصة ليحكيها...', heroAction:'اختر طاقمك من المجموعة، اكتب مسلسلك وانشره. هيا، دورك!',
    readSeries:'قراءة المسلسل', by:'بواسطة', on:'في', noneForNow:'لا توجد مسلسلات هنا حاليا.',
    navSeries:'المسلسلات', navCreate:'إنشاء',
    roleCreator:'اسم المنشئة', roleHeroine:'البطلة', roleHero:'البطل ❤️', roleVillain:'الشرير 😈',
    roleFriend:'الصديقة المقربة', roleTraitor:'الخيانة 💔',
    villain:'الشرير',
    episode:'الحلقة',
    challenge:'تحدي العجلة 🎲',
    previousEpisode:'الحلقة السابقة', sequel:'تكملة', writeSequel:'كتابة تكملة', newStory:'قصة جديدة',
    guessAuthor:'خمّني الكاتبة 🕵️‍♀️', yourVote:'تصويتك', closedVotes:'أغلقت الكاتبة التصويت.',
    chooseAuthor:'اختر الكاتبة', choose:'اختر…', vote:'تصويت',
    authorSpace:'مساحة الكاتبة', secretKey:'مفتاحك السري', refresh:'تحديث النتائج',
    whoAuthor:'من هي الكاتبة حسب الأصوات؟', reveal:'كشف اسمي', hide:'إخفاء اسمي',
    closeVotes:'إغلاق التصويت', reopenVotes:'إعادة فتح التصويت', createPoll:'التصويت للتكملة',
    question:'السؤال', choices:'اختيارات، واحد في كل سطر', publishQuestion:'نشر السؤال',
    iAmAuthor:'أنا الكاتبة', authorKey:'مفتاح الكاتبة', validateKey:'تأكيد المفتاح',
    wrongKey:'مفتاح الكاتبة غير صحيح.', noVotes:'لا توجد أصوات حاليا.',
    votes:'صوت',
  }
}

const LanguageContext = createContext({lang:'fr',t:k=>k,setLang:()=>{},arabic:false})

export function I18nProvider({children}) {
  const [lang,setLangState] = useState(() => {
    try { return localStorage.getItem('language') === 'ar' ? 'ar' : 'fr' } catch { return 'fr' }
  })
  const setLang = value => {
    setLangState(value)
    try { localStorage.setItem('language',value) } catch {}
  }
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  },[lang])
  const t = key => lang === 'ar' ? (translations.ar[key] || key) : key
  return <LanguageContext.Provider value={{lang,setLang,t,arabic:lang==='ar'}}>{children}</LanguageContext.Provider>
}
export const useI18n = () => useContext(LanguageContext)

export const genreAr = {
  "Romance et comédie 😂❤️":"رومانسية وكوميديا 😂❤️",
  "Drame et trahison 💔":"دراما وخيانة 💔",
  "Mystère et vengeance 🔥":"غموض وانتقام 🔥",
  "Tout mélangé 🤡":"كل الأنواع معا 🤡",
  "Horreur 👻":"رعب 👻",
  "Comédie 😂":"كوميديا 😂",
}
export const lieuAr = {
  "À l'université 🎓":"في الجامعة 🎓",
  "Dans le palais d'une famille riche 🏰":"في قصر عائلة ثرية 🏰",
  "Dans une ville turque 🇹🇷":"في مدينة تركية 🇹🇷",
  "Dans un monde imaginaire ✨":"في عالم خيالي ✨",
  "Autre":"آخر",
}
