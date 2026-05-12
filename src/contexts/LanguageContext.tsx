import React, {
  useEffect,
  useState,
  createContext,
  useContext,
  ReactNode,
} from 'react';

type Language = 'en' | 'ar';

interface Translations {
  [key: string]: {
    [key: string]: string;
  };
}

const translations: Translations = {
  en: {
    // Nav
    menu: 'MENU',
    home: 'Home',
    dashboard: 'Dashboard',
    events: 'Events',
    gallery: 'Gallery',
    calendar: 'Calendar',
    aiAssistant: 'AI Assistant',
    contact: 'Contact',
    profile: 'Profile',
    settings: 'Settings',
    pricing: 'Pricing',
    login: 'Sign In',
    logout: 'Sign Out',
    upgrade: 'Upgrade',

    // Landing
    howItWorks: 'How It Works',
    howTitle: 'How your party works',
    howSubtitle: 'Plan your perfect event in minutes',

    step1Title: 'Create Event',
    step1Desc: 'Set up your event with details, date, and budget',

    step2Title: 'Manage Guests',
    step2Desc:
      'Add guests, send invitations, track RSVPs in real-time',

    step3Title: 'Smart Budget',
    step3Desc:
      'AI-powered budget breakdown and optimization',

    step4Title: 'Launch & Track',
    step4Desc:
      'Monitor everything from your personalized dashboard',

    aiTitle: 'Smart Event Assistant',
    aiSubtitle:
      'Powered by AI to make every decision easier',

    aiCard1Title: 'Budget Analyzer',
    aiCard1Desc:
      'Understand where every dollar goes with intelligent spending insights',

    aiCard2Title: 'Checklist Generator',
    aiCard2Desc:
      'Get customized task lists based on your event type and scale',

    aiCard3Title: 'Risk Detector',
    aiCard3Desc:
      'Identify planning issues before they become problems',

    galleryTitle: 'Our Previous Events',
    gallerySubtitle: 'Moments we helped create',

    footerTagline:
      'Where intelligent planning meets unforgettable events.',

    features: 'Features',
    about: 'About',
    rights: 'All rights reserved.',

    // App tabs
    guests: 'Guests',
    checklist: 'Checklist',
    budget: 'Budget',
    seating: 'Seating',
    timeline: 'Timeline',
    overview: 'Overview',
    ai: 'AI Insights',

    // Common
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    add: 'Add',
    create: 'Create',
    back: 'Back',
    next: 'Next',
    done: 'Done',

    loading: 'Loading…',
    saving: 'Saving…',
    error: 'Error',

    name: 'Name',
    email: 'Email',
    phone: 'Phone',
    date: 'Date',
    location: 'Location',
    type: 'Type',

    search: 'Search',
    filter: 'Filter',
    status: 'Status',

    accepted: 'Accepted',
    pending: 'Pending',
    declined: 'Declined',

    total: 'Total',
    confirmed: 'Confirmed',

    // Settings
    notifications: 'Notifications',
    appearance: 'Appearance',
    language: 'Language',
    darkMode: 'Dark Mode',
    animations: 'Animations',
    changePassword: 'Change Password',
    deleteAccount: 'Delete Account',

    // Events
    createEvent: 'Create Event',
    eventTitle: 'Event Title',
    eventType: 'Event Type',
    expectedGuests: 'Expected Guests',
    totalBudget: 'Total Budget',

    // Checklist
    addTask: 'Add Task',
    noTasks: 'No tasks yet',
    allDone: 'All tasks complete!',

    // Seating
    addTable: 'Add Table',
    autoAssign: 'Auto Assign',
    resetSeating: 'Reset',
    unassigned: 'Unassigned',
    seats: 'Seats',

    // Upgrade
    upgradePremium: 'Upgrade to Premium',
    monthlyPlan: 'Monthly – $10/mo',
    lifetimePlan: 'Lifetime – $100',

    aiLimitMsg: "You've reached your AI limit.",
    upgradeToUnlock: 'Upgrade to Premium',
  },

  ar: {
    // Nav
    menu: 'القائمة',
    home: 'الرئيسية',
    dashboard: 'لوحة القيادة',
    events: 'الفعاليات',
    gallery: 'المعرض',
    calendar: 'التقويم',
    aiAssistant: 'المساعد الذكي',
    contact: 'اتصل بنا',
    profile: 'الملف الشخصي',
    settings: 'الإعدادات',
    pricing: 'الأسعار',
    login: 'تسجيل الدخول',
    logout: 'تسجيل الخروج',
    upgrade: 'ترقية',

    // Landing
    howItWorks: 'كيف يعمل',
    howTitle: 'كيف تعمل حفلتك',
    howSubtitle: 'خطط لفعاليتك المثالية في دقائق',

    step1Title: 'إنشاء فعالية',
    step1Desc:
      'قم بإعداد فعاليتك بالتفاصيل والتاريخ والميزانية',

    step2Title: 'إدارة الضيوف',
    step2Desc:
      'أضف الضيوف، أرسل الدعوات، وتتبع الردود في الوقت الفعلي',

    step3Title: 'الميزانية الذكية',
    step3Desc:
      'تحليل الميزانية وتحسينها مدعوم بالذكاء الاصطناعي',

    step4Title: 'الإطلاق والمتابعة',
    step4Desc:
      'راقب كل شيء من لوحة القيادة المخصصة لك',

    aiTitle: 'مساعد الفعاليات الذكي',
    aiSubtitle:
      'مدعوم بالذكاء الاصطناعي لجعل كل قرار أسهل',

    aiCard1Title: 'محلل الميزانية',
    aiCard1Desc:
      'افهم أين يذهب كل دولار مع رؤى الإنفاق الذكية',

    aiCard2Title: 'مولّد قائمة المهام',
    aiCard2Desc:
      'احصل على قوائم مهام مخصصة بناءً على نوع وحجم فعاليتك',

    aiCard3Title: 'كاشف المخاطر',
    aiCard3Desc:
      'تحديد مشكلات التخطيط قبل أن تصبح مشاكل',

    galleryTitle: 'فعالياتنا السابقة',
    gallerySubtitle: 'لحظات ساعدنا في صنعها',

    footerTagline:
      'حيث يلتقي التخطيط الذكي بالفعاليات التي لا تُنسى.',

    features: 'المميزات',
    about: 'عن المنصة',
    rights: 'جميع الحقوق محفوظة.',

    // App tabs
    guests: 'الضيوف',
    checklist: 'قائمة المهام',
    budget: 'الميزانية',
    seating: 'ترتيب الجلوس',
    timeline: 'الجدول الزمني',
    overview: 'نظرة عامة',
    ai: 'تحليل الذكاء الاصطناعي',

    // Common
    save: 'حفظ',
    cancel: 'إلغاء',
    delete: 'حذف',
    edit: 'تعديل',
    add: 'إضافة',
    create: 'إنشاء',
    back: 'رجوع',
    next: 'التالي',
    done: 'تم',

    loading: '…جاري التحميل',
    saving: '…جاري الحفظ',
    error: 'خطأ',

    name: 'الاسم',
    email: 'البريد الإلكتروني',
    phone: 'الهاتف',
    date: 'التاريخ',
    location: 'الموقع',
    type: 'النوع',

    search: 'بحث',
    filter: 'تصفية',
    status: 'الحالة',

    accepted: 'مقبول',
    pending: 'في الانتظار',
    declined: 'مرفوض',

    total: 'الإجمالي',
    confirmed: 'مؤكد',

    // Settings
    notifications: 'الإشعارات',
    appearance: 'المظهر',
    language: 'اللغة',
    darkMode: 'الوضع الداكن',
    animations: 'الحركات',
    changePassword: 'تغيير كلمة المرور',
    deleteAccount: 'حذف الحساب',

    // Events
    createEvent: 'إنشاء فعالية',
    eventTitle: 'عنوان الفعالية',
    eventType: 'نوع الفعالية',
    expectedGuests: 'عدد الضيوف المتوقع',
    totalBudget: 'الميزانية الإجمالية',

    // Checklist
    addTask: 'إضافة مهمة',
    noTasks: 'لا توجد مهام بعد',
    allDone: 'تم إنجاز جميع المهام!',

    // Seating
    addTable: 'إضافة طاولة',
    autoAssign: 'تعيين تلقائي',
    resetSeating: 'إعادة تعيين',
    unassigned: 'غير مُعيَّن',
    seats: 'مقاعد',

    // Upgrade
    upgradePremium: 'الترقية إلى بريميوم',
    monthlyPlan: 'شهري – 10$/شهر',
    lifetimePlan: 'مدى الحياة – 100$',

    aiLimitMsg:
      'لقد وصلت إلى حد استخدام الذكاء الاصطناعي.',

    upgradeToUnlock: 'الترقية للفتح',
  },
};

interface LanguageContextType {
  language: Language;
  toggleLanguage: () => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<
  LanguageContextType | undefined
>(undefined);

export const LanguageProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('planit_language');

    return saved === 'ar' || saved === 'en'
      ? saved
      : 'en';
  });

  useEffect(() => {
    document.documentElement.dir =
      language === 'ar' ? 'rtl' : 'ltr';

    document.documentElement.lang = language;

    localStorage.setItem(
      'planit_language',
      language
    );
  }, [language]);

  const toggleLanguage = () => {
    setLanguage((prev) =>
      prev === 'en' ? 'ar' : 'en'
    );
  };

  const t = (key: string): string =>
    translations[language][key] ||
    translations.en[key] ||
    key;

  return (
    <LanguageContext.Provider
      value={{
        language,
        toggleLanguage,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error(
      'useLanguage must be used within a LanguageProvider'
    );
  }

  return context;
};