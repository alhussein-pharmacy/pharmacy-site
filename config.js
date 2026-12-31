/**
 * ============================================================
 * إعدادات الصيدلية — الملف الوحيد اللي محتاج تعدّله
 * ============================================================
 * غيّر القيم اللي بين علامات التنصيص "" ببيانات صيدليتك الحقيقية.
 *
 * تنبيه أمان مهم جداً:
 * لا تضع أبداً المفتاح السري (service_role key) في هذا الملف!
 * ضع فقط رابط المشروع (Project URL) ومفتاح (anon / publishable) العام.
 */

window.PHARMACY_CONFIG = {
  // اسم الصيدلية
  name: "[اسم الصيدلية]",
  shortDescription: "رعاية دوائية موثوقة وتوصيل سريع لباب بيتك",

  // جملة الترحيب في القسم الرئيسي
  heroTitle: "صحتك وصحة أسرتك… أقرب لك مما تتخيل",
  heroSubtitle:
    "اطلب أدويتك ومنتجات العناية اليومية بسهولة من [اسم الصيدلية]، مع توصيل سريع ودفع عند الاستلام واستشارة صيدلانية متخصصة.",

  // رقم الواتساب (بالصيغة الدولية بدون + أو مسافات، مثال مصر: 201001234567)
  whatsappNumber: "[رقم الواتساب]",

  // أرقام التليفون للاتصال المباشر
  phoneNumbers: ["[الأرقام]"],

  // عنوان الصيدلية
  address: "[العنوان]",

  // نص مواعيد العمل كما تريد أن يظهر للزوار
  workingHoursText: "[المواعيد]",

  // جدول مواعيد العمل لحساب حالة (مفتوحة الآن / مغلقة الآن) تلقائياً
  // بتوقيت مصر (Africa/Cairo) — عدّل الأوقات بصيغة 24 ساعة (مثال: 09:00 إلى 23:30)
  // لو الصيدلية شغالة 24 ساعة خلي is24Hours: true
  schedule: {
    timezone: "Africa/Cairo",
    is24Hours: false,
    // الأيام: 0=الأحد، 1=الاثنين، 2=الثلاثاء، 3=الأربعاء، 4=الخميس، 5=الجمعة، 6=السبت
    // يمكنك وضع null لأي يوم إجازة
    days: {
      0: { open: "09:00", close: "23:59" },
      1: { open: "09:00", close: "23:59" },
      2: { open: "09:00", close: "23:59" },
      3: { open: "09:00", close: "23:59" },
      4: { open: "09:00", close: "23:59" },
      5: { open: "13:00", close: "23:59" },
      6: { open: "09:00", close: "23:59" },
    },
  },

  // العملة والتوصيل
  currency: "ج.م",
  deliveryFee: 25,
  // مبلغ التوصيل المجاني [المبلغ] — غيّر الرقم للحد اللي يناسب صيدليتك
  freeDeliveryThreshold: 300,
  // لو عايز النص يظهر بشكل محدد قبل ما تغير الرقم، سيب القيمة فارغة "" ليحسبها تلقائياً
  freeDeliveryPlaceholderText: "[المبلغ]",

  // عدد المنتجات الظاهرة في البداية قبل الضغط على "عرض المزيد"
  initialProductsCount: 6,
  productsStepCount: 6,

  // إعدادات Supabase (اتركها فارغة للمعاينة التجريبية قبل الربط)
  // ⚠️ ضع المفتاح العام (anon / publishable) فقط — لا تضع service_role أبداً!
    supabase: {
    url: "https://jengkolokilzmugwbnsv.supabase.co",
    anonKey: "sb_publishable_eBFryB-F-ELuRW8viRxsfA_iCHw6qqv",
  },

  // آراء العملاء الحقيقية فقط (لا تضع آراء وهمية!)
  // رابط اختياري لصفحتك على خرائط جوجل لإضافة تقييم حقيقي
  googleReviewsUrl: "",
  reviews: [
    // مثال لطريقة إضافة رأي حقيقي بعد استلامه من عميل فعلي:
    // {
    //   name: "أحمد محمود",
    //   rating: 5,
    //   date: "ديسمبر 2026",
    //   text: "سرعة في التوصيل واهتمام ممتاز من الصيدلي."
    // }
  ],

  // رابط اختياري للخريطة (Google Maps)
  mapUrl: "",

  // أقسام المنتجات
  categories: [
    { id: "الكل", label: "الكل", icon: "grid" },
    { id: "مسكنات", label: "مسكنات", icon: "pill" },
    { id: "برد وكحة", label: "برد وكحة", icon: "wind" },
    { id: "فيتامينات", label: "فيتامينات", icon: "sun" },
    { id: "عناية", label: "عناية", icon: "sparkles" },
    { id: "أطفال", label: "أطفال", icon: "baby" },
    { id: "إسعافات", label: "إسعافات", icon: "cross" },
  ],
};

// خريطة الصور الافتراضية لكل قسم (تُستخدم لو المنتج ملهوش صورة خاصة)
window.CATEGORY_DEFAULT_IMAGES = {
  مسكنات: "./assets/cat_painkillers.jpg",
  "برد وكحة": "./assets/cat_cold_cough.jpg",
  فيتامينات: "./assets/cat_vitamins.jpg",
  عناية: "./assets/cat_care.jpg",
  أطفال: "./assets/cat_kids.jpg",
  إسعافات: "./assets/cat_first_aid.jpg",
};

// منتجات تجريبية للعرض المباشر قبل ربط Supabase
// بعد الربط بـ Supabase سيتم تحميل المنتجات تلقائياً من جدول products
window.DEMO_PRODUCTS = [
  {
    id: "demo-1",
    name: "باراسيتامول 500 مجم (20 قرص)",
    category: "مسكنات",
    description: "مسكن للآلام وخافض للحرارة مناسب للبالغين عند الصداع أو الإجهاد.",
    price: 35,
    discount_price: 28,
    requires_rx: false,
    image_url: "./assets/cat_painkillers.jpg",
    stock_qty: 40,
    is_active: true,
  },
  {
    id: "demo-4",
    name: "شراب أعشاب مهدئ للكحة (120 مل)",
    category: "برد وكحة",
    description: "تركيبة لطيفة بخلاصة اللبلاب والزعتر لتهدئة الكحة وتلطيف الحلق.",
    price: 85,
    discount_price: 70,
    requires_rx: false,
    image_url: "./assets/cat_cold_cough.jpg",
    stock_qty: 30,
    is_active: true,
  },
  {
    id: "demo-7",
    name: "فيتامين د3 تركيز 1000 وحدة (60 كبسولة)",
    category: "فيتامينات",
    description: "يدعم صحة العظام والمناعة اليومية بتركيبة سهلة البلع.",
    price: 165,
    discount_price: 139,
    requires_rx: false,
    image_url: "./assets/cat_vitamins.jpg",
    stock_qty: 35,
    is_active: true,
  },
  {
    id: "demo-10",
    name: "كريم مرطب طبي للبشرة الجافة (200 مل)",
    category: "عناية",
    description: "ترطيب عميق خالٍ من العطور ومناسب للبشرة الحساسة والمعرضة للجفاف.",
    price: 195,
    discount_price: 160,
    requires_rx: false,
    image_url: "./assets/cat_care.jpg",
    stock_qty: 28,
    is_active: true,
  },
  {
    id: "demo-13",
    name: "لوشن لطيف للأطفال (250 مل)",
    category: "أطفال",
    description: "يحافظ على نعومة بشرة الطفل الحساسة بتركيبة خفيفة مختبرة طبياً.",
    price: 145,
    discount_price: 125,
    requires_rx: false,
    image_url: "./assets/cat_kids.jpg",
    stock_qty: 30,
    is_active: true,
  },
  {
    id: "demo-16",
    name: "شنطة إسعافات أولية منزلية",
    category: "إسعافات",
    description: "تحتوي على شاش معقم، ضمادات لاصقة، رباط ضاغط ومطهر أساسي للمنزل.",
    price: 260,
    discount_price: 215,
    requires_rx: false,
    image_url: "./assets/cat_first_aid.jpg",
    stock_qty: 14,
    is_active: true,
  },
  {
    id: "demo-2",
    name: "إيبوبروفين 400 مجم (20 قرص)",
    category: "مسكنات",
    description: "مضاد للالتهاب ومسكن للآلام العضلية وآلام الأسنان. يُصرف بإشراف صيدلي.",
    price: 48,
    discount_price: null,
    requires_rx: true,
    image_url: "./assets/cat_painkillers.jpg",
    stock_qty: 25,
    is_active: true,
  },
  {
    id: "demo-6",
    name: "مضاد حيوي واسع المجال (روشتة)",
    category: "برد وكحة",
    description: "لا يُصرف إلا بوصفة طبية معتمدة من الطبيب المعالج وتحديد الجرعة المناسبة.",
    price: 120,
    discount_price: null,
    requires_rx: true,
    image_url: "./assets/cat_cold_cough.jpg",
    stock_qty: 15,
    is_active: true,
  },
  {
    id: "demo-8",
    name: "فيتامين سي + زنك فوار (20 قرص)",
    category: "فيتامينات",
    description: "مكمل يومي لدعم مناعة الجسم وتقليل الإجهاد بنكهة البرتقال المنعشة.",
    price: 95,
    discount_price: null,
    requires_rx: false,
    image_url: "./assets/cat_vitamins.jpg",
    stock_qty: 50,
    is_active: true,
  },
  {
    id: "demo-12",
    name: "كريم علاجي موضعي (روشتة)",
    category: "عناية",
    description: "تركيبة جلدية طبية تُصرف تحت إشراف طبيب الجلدية فقط.",
    price: 90,
    discount_price: null,
    requires_rx: true,
    image_url: "./assets/cat_care.jpg",
    stock_qty: 12,
    is_active: true,
  },
  {
    id: "demo-14",
    name: "ترمومتر رقمي سريع للأطفال",
    category: "أطفال",
    description: "قياس دقيق وسهل خلال ثوانٍ بطرف مرن وآمن للأطفال والرضع.",
    price: 130,
    discount_price: null,
    requires_rx: false,
    image_url: "./assets/cat_kids.jpg",
    stock_qty: 16,
    is_active: true,
  },
  {
    id: "demo-17",
    name: "مطهر جروح لطيف (100 مل)",
    category: "إسعافات",
    description: "مناسب لتنظيف الجروح السطحية والخدوش البسيطة قبل تغطيتها بالضمادة.",
    price: 55,
    discount_price: null,
    requires_rx: false,
    image_url: "./assets/cat_first_aid.jpg",
    stock_qty: 38,
    is_active: true,
  },
  {
    id: "demo-3",
    name: "ديكلوفيناك جِل مسكن موضعي (50 جم)",
    category: "مسكنات",
    description: "جِل سريع الامتصاص لتخفيف آلام المفاصل والظهر والشد العضلي.",
    price: 75,
    discount_price: 62,
    requires_rx: false,
    image_url: "./assets/cat_painkillers.jpg",
    stock_qty: 18,
    is_active: true,
  },
  {
    id: "demo-5",
    name: "بخاخ ماء بحر للأنف (100 مل)",
    category: "برد وكحة",
    description: "يساعد على ترطيب الأنف وتنظيفه وتخفيف الاحتقان بشكل طبيعي يومياً.",
    price: 110,
    discount_price: null,
    requires_rx: false,
    image_url: "./assets/cat_cold_cough.jpg",
    stock_qty: 22,
    is_active: true,
  },
  {
    id: "demo-9",
    name: "أوميجا 3 نقي (30 كبسولة)",
    category: "فيتامينات",
    description: "يساهم في دعم صحة القلب والتركيز والنشاط اليومي.",
    price: 220,
    discount_price: 185,
    requires_rx: false,
    image_url: "./assets/cat_vitamins.jpg",
    stock_qty: 20,
    is_active: true,
  },
  {
    id: "demo-11",
    name: "غسول وجه لطيف متوازن (150 مل)",
    category: "عناية",
    description: "ينظف البشرة بعمق دون أن يسبب جفافاً، مناسب للاستخدام الصباحي والمسائي.",
    price: 175,
    discount_price: null,
    requires_rx: false,
    image_url: "./assets/cat_care.jpg",
    stock_qty: 24,
    is_active: true,
  },
  {
    id: "demo-15",
    name: "محلول معالجة الجفاف للأطفال (10 أكياس)",
    category: "أطفال",
    description: "يساعد في تعويض الأملاح والسوائل عند النزلات المعوية بإرشاد الطبيب.",
    price: 42,
    discount_price: null,
    requires_rx: false,
    image_url: "./assets/cat_kids.jpg",
    stock_qty: 45,
    is_active: true,
  },
  {
    id: "demo-18",
    name: "علبة لصقات طبية مقاومة للماء (40 قطعة)",
    category: "إسعافات",
    description: "مقاسات متنوعة تحمي الجروح الصغيرة مع تهوية مناسبة وثبات مريح.",
    price: 45,
    discount_price: 38,
    requires_rx: false,
    image_url: "./assets/cat_first_aid.jpg",
    stock_qty: 60,
    is_active: true,
  },
];
