import type { KurdistanCity } from '../data/kurdistanCities';
import type { AsrMadhab, CalculationMethodId, CorePrayerKey, PrayerKey } from './prayerTimes';
import type { AdhanToneId } from './adhanAudio';

export type Dialect = 'badini' | 'sorani' | 'en';

export interface Translations {
  dir: 'rtl' | 'ltr';
  langCode: string;
  brandTitle: string;
  navToday: string;
  navMonthly: string;
  navQibla: string;
  navCities: string;
  navSettings: string;
  prayerTimesInPrefix: string;
  remainingShort: string;
  monthlyInPrefix: string;
  changeCity: string;
  selectCityTitle: string;
  searchCityPlaceholder: string;
  noCitiesFound: string;
  kurdistanTimeLabel: string;
  nextPrayerLabel: string;
  tomorrowLabel: string;
  remainingLabel: string;
  currentPeriodLabel: string;
  upcomingBadge: string;
  passedLabel: string;
  daylightLabel: string;
  midnightLabel: string;
  lastThirdLabel: string;
  imsakLabel: string;
  qiblaSectionTitle: string;
  qiblaFromNorth: string;
  distanceToMakkah: string;
  kmUnit: string;
  elevationLabel: string;
  metersUnit: string;
  citiesOverviewTitle: string;
  citiesOverviewSubtitle: string;
  monthlyTitle: string;
  monthlySubtitle: string;
  prevMonth: string;
  nextMonth: string;
  downloadCsv: string;
  printSchedule: string;
  dateColumn: string;
  todayBadge: string;
  settingsTitle: string;
  settingsSubtitle: string;
  dialectLabel: string;
  methodLabel: string;
  madhabLabel: string;
  timeFormatLabel: string;
  themeLabel: string;
  alertsLabel: string;
  alertsDescription: string;
  testSoundLabel: string;
  stopSoundLabel: string;
  enableBrowserNotifs: string;
  browserNotifsGranted: string;
  browserNotifsDenied: string;
  browserNotifsUnsupported: string;
  lightMode: string;
  darkMode: string;
  format24h: string;
  format12h: string;
  shafiLabel: string;
  hanafiLabel: string;
  footerNote: string;
  alertOn: string;
  alertOff: string;
  onboardingStep1: string;
  onboardingStep2: string;
  onboardingWelcomeTitle: string;
  onboardingLanguageTitle: string;
  onboardingLanguageSubtitle: string;
  onboardingCityTitle: string;
  onboardingCitySubtitle: string;
  onboardingNext: string;
  onboardingBack: string;
  onboardingFinish: string;
  cityLabel: string;
  adhanToneLabel: string;
  adhanToneHint: string;
  defaultBadge: string;
  previewPlayLabel: string;
  previewStopLabel: string;
  installAppTitle: string;
  installAppSubtitle: string;
  installAppButton: string;
  installAndroidSteps: string[];
  installIOSSteps: string[];
  closeLabel: string;
  offlineBadge: string;
  liveCompassActive: string;
  liveCompassWaiting: string;
  liveCompassEnableBtn: string;
  liveCompassUnavailable: string;
  qiblaAlignedBadge: string;
  qiblaTurnRight: string;
  qiblaTurnLeft: string;
  qiblaHoldFlatHint: string;
  phoneHeadingLabel: string;
  qiblaDistancePrefix: string;
  qiblaDistanceSuffix: string;
  qiblaWord: string;
  gpsRequesting: string;
  gpsActiveNearPrefix: string;
  gpsRequestBtn: string;
  gpsDeniedHint: string;
  compassNorth: string;
  compassSouth: string;
  compassEast: string;
  compassWest: string;
  compassIframeBlocked: string;
  compassPermissionBlocked: string;
  compassRetryBtn: string;
  enableNativeNotifs: string;
  nativeNotifsGranted: string;
  nativeNotifsDenied: string;
  nativeTestNotifBtn: string;
  nativeTestNotifScheduled: string;
  adhanTones: Record<AdhanToneId, { name: string; note: string }>;
  prayers: Record<PrayerKey, string>;
  methods: Record<CalculationMethodId, { name: string; note: string }>;
  kurdishMonths: string[];
  gregorianMonths: string[];
  weekdays: string[];
  cardinals: Record<'S' | 'SSW' | 'SW' | 'SSE', string>;
}

export const TRANSLATIONS: Record<Dialect, Translations> = {
  badini: {
    dir: 'rtl',
    langCode: 'ku',
    brandTitle: 'دەمێن بانگی',
    navToday: 'دەستپێک',
    navMonthly: 'هەیڤانە',
    navQibla: 'قیبلە',
    navCities: 'باژێر',
    navSettings: 'ڕێکخستن',
    prayerTimesInPrefix: 'دەمێن بانگا ل',
    remainingShort: 'ماویی',
    monthlyInPrefix: 'دەمێن بانگا ل هەیڤا',
    changeCity: 'گوهۆڕینا باژێری',
    selectCityTitle: 'باژێرێ خو ل کوردستانێ هەلبژێرە',
    searchCityPlaceholder: 'ل باژێری بگەڕە (بۆ نموونە: دهۆک، هەولێر...)',
    noCitiesFound: 'چ باژێر ب وی ناڤی نەهاتنە دیتن',
    kurdistanTimeLabel: 'دەمێ کوردستانێ',
    nextPrayerLabel: 'بانگێ داهاتی',
    tomorrowLabel: 'سبەهی',
    remainingLabel: 'دەمێ مای',
    currentPeriodLabel: 'دەمێ نوکە',
    upcomingBadge: 'بانگێ بهێت',
    passedLabel: 'دەربازبوو',
    daylightLabel: 'درێژاهیا رۆژێ',
    midnightLabel: 'نیڤا شەڤێ',
    lastThirdLabel: 'سێیەکا داوی یا شەڤێ',
    imsakLabel: 'پاشێڤ / ئیمساک',
    qiblaSectionTitle: 'ئاراستەیا قیبلێ',
    qiblaFromNorth: 'ژ باکورێ ڕاست',
    distanceToMakkah: 'دویراتی ژ مەککەها پیرۆز',
    kmUnit: 'کم',
    elevationLabel: 'بلنداهی ژ ئاستێ دەریایێ',
    metersUnit: 'م',
    citiesOverviewTitle: 'باژێرێن کوردستانێ ئەڤرۆ',
    citiesOverviewSubtitle: 'کلیک ل سەر هەر باژێرەکی بکە دا دەمێن وی ببینیت',
    monthlyTitle: 'خشتەیا هەیڤانە یا دەمێن بانگی',
    monthlySubtitle: 'دەمێن هەمی رۆژێن هەیڤێ بۆ باژێرێ هەلبژارتی',
    prevMonth: 'هەیڤا بەرێ',
    nextMonth: 'هەیڤا داهاتی',
    downloadCsv: 'داگرتنا CSV',
    printSchedule: 'چاپکرن',
    dateColumn: 'ڕێکەفت',
    todayBadge: 'ئەڤرۆ',
    settingsTitle: 'ڕێکخستنێن بانگی و ئەپی',
    settingsSubtitle: 'شێوازێ هژمارتنێ، زمان، و ئاگەهداریێن دەنگی ب دلێ خو رێکبێخە',
    dialectLabel: 'زمان و شێوەزار',
    methodLabel: 'شێوازێ هژمارتنێ',
    madhabLabel: 'مەزهەبێ دەمێ عەسرێ',
    timeFormatLabel: 'شێوازێ دەمژمێرێ',
    themeLabel: 'ڕەنگێ رووکاری',
    alertsLabel: 'ئاگەهداریا بانگی',
    alertsDescription: 'دەنگێ ئاگەهداریا نەرم د دەمێ هەر بانگەکی دا کار دکەت دەمێ ئەپ ڤەکری بیت.',
    testSoundLabel: 'تاقیکرنا دەنگی',
    stopSoundLabel: 'ڕاگرتنا دەنگی',
    enableBrowserNotifs: 'کاراکرنا ئاگەهداریا گەرۆکی',
    browserNotifsGranted: 'ئاگەهداری کارا یە',
    browserNotifsDenied: 'ئاگەهداری ژ لایێ گەرۆکی هاتیە گرتن',
    browserNotifsUnsupported: 'گەرۆک پشتەڤانیا ئاگەهداریێ ناکەت',
    lightMode: 'ڕۆناهی',
    darkMode: 'شەڤ',
    format24h: '٢٤ دەمژمێری',
    format12h: '١٢ دەمژمێری',
    shafiLabel: 'شافیعی (یا فەرمی ل کوردستانێ)',
    hanafiLabel: 'حەنەفی',
    footerNote: 'دەمێن بانگی ل گۆر جوگرافیا باژێرێن کوردستانێ (UTC+3) ب وردی دهێنە هژمارتن.',
    alertOn: 'ئاگەهداری کارا یە',
    alertOff: 'ئاگەهداری گرتی یە',
    onboardingStep1: 'قۆناغا ١ ژ ٢',
    onboardingStep2: 'قۆناغا ٢ ژ ٢',
    onboardingWelcomeTitle: 'بخێر بهێن بۆ دەمێن بانگی ل کوردستانێ',
    onboardingLanguageTitle: 'زمانێ ئەپی هەلبژێرە',
    onboardingLanguageSubtitle: 'تو دشێی پاشتر هەر دەمەکی زمان و شێوەزاری د ناڤ ڕێکخستنان دا بگوهۆڕی.',
    onboardingCityTitle: 'باژێرێ خو هەلبژێرە',
    onboardingCitySubtitle: 'دەمێن بانگی و ئاراستەیا قیبلێ ل گۆر باژێرێ هەلبژارتی دهێنە نیشاندان.',
    onboardingNext: 'پاشتر',
    onboardingBack: 'زڤڕین',
    onboardingFinish: 'دەستپێکرن',
    cityLabel: 'باژێر',
    adhanToneLabel: 'ئاواز و دەنگێن بانگی (هادئ و شەرعی)',
    adhanToneHint: 'ل دەستپێکێ ئێک یا هەلبژارتی یە؛ تو دشێی گوهداریێ ل هەمیان بکەی و ل گۆر دلێ خو بگوهۆڕی.',
    defaultBadge: 'بنەڕەتی',
    previewPlayLabel: 'لێدان',
    previewStopLabel: 'ڕاگرتن',
    installAppTitle: 'ئینستۆلکرنا ئەپی ل سەر مۆبایلێ',
    installAppSubtitle: 'دا وەکو ئەپەکێ سەربەخۆ ل سەر شاشا مۆبایلا خو دابنێی و بێ ئینتەرنێت ژی کار بکەت:',
    installAppButton: 'ئینستۆلکرن وەک ئەپ',
    installAndroidSteps: [
      'لینکا ئەپی د گەرۆکێ Chrome دا ل سەر مۆبایلا خو ڤەکە.',
      'ل سەری ل سەر نیشانا سێ خالان (⋮) کلیک بکە.',
      '«Add to Home screen» یان «Install app» هەلبژێرە و پاش «Install» کلیک بکە.',
    ],
    installIOSSteps: [
      'ل خوارێ د Safari دا ل سەر نیشانا Share کلیک بکە.',
      'بچە خوارێ و «Add to Home Screen» هەلبژێرە.',
    ],
    closeLabel: 'گرتن',
    offlineBadge: 'بێ ئینتەرنێت (دەمێن خەزنکری کار دکەن)',
    liveCompassActive: 'ڕێنیشاندەرێ زیندی کار دکەت',
    liveCompassWaiting: 'مۆبایلێ ب ڕاستی بگرە و بزڤڕینە...',
    liveCompassEnableBtn: 'کاراکرنا ڕێنیشاندەرێ زیندی',
    liveCompassUnavailable: 'ئامیرێ تە پشتەڤانیا سێنسەرێ قیبلێ (Compass) د گەرۆکی دا ناکەت',
    qiblaAlignedBadge: 'ئاراستەیا قیبلێ دروستە ✓',
    qiblaTurnRight: 'بۆ ڕاستێ بزڤڕە',
    qiblaTurnLeft: 'بۆ چەپێ بزڤڕە',
    qiblaHoldFlatHint: 'سەرێ مۆبایلێ دێ ڕاستەوخۆ ئاراستەیێ نیشان دەت',
    phoneHeadingLabel: 'ئاراستەیا مۆبایلێ',
    qiblaDistancePrefix: 'دویراتی ژ کەعبە',
    qiblaDistanceSuffix: 'کیلۆمەترە',
    qiblaWord: 'قیبلە',
    gpsRequesting: 'دیارکرنا جهێ تە ب GPS...',
    gpsActiveNearPrefix: 'جهێ تە یێ نوکە (GPS):',
    gpsRequestBtn: 'دەستنیشانکرنا جهێ من (GPS)',
    gpsDeniedHint: 'دەستیریا لوکەیشنێ نەهاتییە دان — ل گۆر باژێرێ هەلبژارتی دهێتە هژمارتن',
    compassNorth: 'باکور',
    compassSouth: 'باشور',
    compassEast: 'رۆژهەلات',
    compassWest: 'رۆژئاڤا',
    compassIframeBlocked: 'ل ناڤ پێشبینینێ سێنسەر کار ناکەت — ئەپی د Chrome دا یان ژ شاشا مۆبایلێ ڤەکە',
    compassPermissionBlocked: 'پشتڕاست ببە کو د Chrome دا «Motion sensors» ڕێگەپێدایە',
    compassRetryBtn: 'دووبارە پشکنینا سێنسەری',
    enableNativeNotifs: 'کاراکرنا دەنگ و ئاگەهداریا بانگی (خۆ دەمێ ئەپ گرتی)',
    nativeNotifsGranted: 'بانگ و ئاگەهداریا دەمێ گرتی کارا یە ✓',
    nativeNotifsDenied: 'ئاگەهداری گرتی یە — د ڕێکخستنێن مۆبایلێ دا ڤەکە',
    nativeTestNotifBtn: 'تاقیکرنا دەنگی پشتی ٥ چرکان (ئەپێ بگرە)',
    nativeTestNotifScheduled: 'پشتی ٥ چرکان دێ دەنگ هێت — نوکە ئەپێ بگرە!',
    adhanTones: {
      hijaz_serenity: {
        name: 'ئارامیا حیجازێ',
        note: 'ئاوازا هادئ یا مەقامێ حیجازێ (دەنگێ سەرەکی)',
      },
      kurd_dawn: {
        name: 'سپێدەیا کوردستانێ',
        note: 'مەقامێ کوردێ نەرم بۆ هشیاربوونەکا ب سەکینەت',
      },
      madinah_peace: {
        name: 'سەکینەتا مەدینێ',
        note: 'نۆتێن ڕاست یێن هێدی و دڵئارامکەر',
      },
      saba_whisper: {
        name: 'خشەیا سەبا',
        note: 'ئاوازا ڕۆحی یا سەبا ب دەنگەکێ نزم و نەرم',
      },
      bayati_breeze: {
        name: 'شنەیا بەیاتێ',
        note: 'مەقامێ بەیاتێ کلاسیک یێ مزگەفتێن کوردستانێ',
      },
      nahawand_night: {
        name: 'ئاوازا نەهاوەند',
        note: 'ئاوازەکا هێمن و ئارام بۆ مەغرەب و عەیشا',
      },
      tasbih_chime: {
        name: 'زەنگا تەسبیحاتان',
        note: 'چەند تۆنێن کورت و سادە بۆ بیرئینانا دەمێ نڤێژێ',
      },
      fajr_dew: {
        name: 'خەوناما بەرەبەیانێ',
        note: 'دەنگەکێ نەرم و هێدی هێدی بلند دبت بۆ سپێدێ',
      },
    },
    prayers: {
      imsak: 'ئیمساک',
      fajr: 'سپێدە',
      sunrise: 'رۆژهەلاتن',
      dhuhr: 'نیڤرۆ',
      asr: 'ئێڤاری',
      maghrib: 'مەغرەب',
      isha: 'عەیشا',
    },
    methods: {
      kurdistan_awqaf: {
        name: 'ئەوقافا هەرێما کوردستانێ (فەرمی)',
        note: 'خشتەیا فەرمی یا ٣٦٦ رۆژان بۆ مزگەفتێن کوردستانێ',
      },
      mwl: {
        name: 'ڕابیتا جیهانا ئیسلامی (MWL)',
        note: 'فەجر ١٨.٠° · عەیشا ١٧.٠°',
      },
      egyptian: {
        name: 'دەستەیا میسری (Egyptian)',
        note: 'فەجر ١٩.٥° · عەیشا ١٧.٥°',
      },
      umm_al_qura: {
        name: 'ئومولقورا — مەککە',
        note: 'فەجر ١٨.٥° · عەیشا ٩٠ خولەک پشتی مەغرەب',
      },
      isna: {
        name: 'ISNA',
        note: 'فەجر ١٥.٠° · عەیشا ١٥.٠°',
      },
    },
    kurdishMonths: [
      'خاکەلێوە',
      'گولان',
      'جۆزەردان',
      'پووشپەڕ',
      'گەلاوێژ',
      'خەرمانان',
      'ڕەزبەر',
      'گەڵاڕێزان',
      'سەرماوەرز',
      'بەفرانبار',
      'ڕێبەندان',
      'ڕەشەمێ',
    ],
    gregorianMonths: [
      'کانوونا دویێ',
      'شوبات',
      'ئادار',
      'نیسان',
      'ئایار',
      'حوزەیران',
      'تەمووز',
      'ئاب',
      'ئەیلول',
      'چریا ئێکێ',
      'چریا دویێ',
      'کانوونا ئێکێ',
    ],
    weekdays: [
      'ئێکشەمب',
      'دووشەمب',
      'سێشەمب',
      'چارشەمب',
      'پێنجشەمب',
      'ئەینی',
      'شەمبی',
    ],
    cardinals: {
      S: 'باشور',
      SSW: 'باشور-باشورێ رۆژئاڤا',
      SW: 'باشورێ رۆژئاڤا',
      SSE: 'باشور-باشورێ رۆژهەلات',
    },
  },
  sorani: {
    dir: 'rtl',
    langCode: 'ckb',
    brandTitle: 'کاتەکانی بانگ',
    navToday: 'دەستپێک',
    navMonthly: 'مانگانە',
    navQibla: 'قیبلە',
    navCities: 'شارەکان',
    navSettings: 'ڕێکخستن',
    prayerTimesInPrefix: 'کاتەکانی بانگ لە',
    remainingShort: 'ماوە',
    monthlyInPrefix: 'کاتەکانی بانگ لە مانگی',
    changeCity: 'گۆڕینی شار',
    selectCityTitle: 'شارەکەت لە کوردستان هەڵبژێرە',
    searchCityPlaceholder: 'گەڕان بۆ شار (بۆ نموونە: هەولێر، سلێمانی...)',
    noCitiesFound: 'هیچ شارێک بەم ناوە نەدۆزرایەوە',
    kurdistanTimeLabel: 'کاتی کوردستان',
    nextPrayerLabel: 'بانگی داهاتوو',
    tomorrowLabel: 'سبەی',
    remainingLabel: 'کاتی ماوە',
    currentPeriodLabel: 'کاتی ئێستا',
    upcomingBadge: 'بانگی داهاتوو',
    passedLabel: 'تێپەڕی',
    daylightLabel: 'درێژیی ڕۆژ',
    midnightLabel: 'نیوەشەو',
    lastThirdLabel: 'سێیەکی کۆتایی شەو',
    imsakLabel: 'پارشێو / ئیمساک',
    qiblaSectionTitle: 'ئاراستەی قیبلە',
    qiblaFromNorth: 'لە باکووری ڕاستەوە',
    distanceToMakkah: 'دووری لە مەککەی پیرۆز',
    kmUnit: 'کم',
    elevationLabel: 'بەرزی لە ئاستی دەریا',
    metersUnit: 'م',
    citiesOverviewTitle: 'شارەکانی کوردستان ئەمڕۆ',
    citiesOverviewSubtitle: 'کلیک لەسەر هەر شارێک بکە بۆ بینینی کاتەکانی',
    monthlyTitle: 'خشتەی مانگانەی کاتەکانی بانگ',
    monthlySubtitle: 'کاتەکانی هەموو ڕۆژەکانی مانگ بۆ شاری هەڵبژێردراو',
    prevMonth: 'مانگی پێشوو',
    nextMonth: 'مانگی داهاتوو',
    downloadCsv: 'داگرتنی CSV',
    printSchedule: 'چاپکردن',
    dateColumn: 'ڕێکەوت',
    todayBadge: 'ئەمڕۆ',
    settingsTitle: 'ڕێکخستنەکانی بانگ و ئەپ',
    settingsSubtitle: 'شێوازی هەژمارکردن و زمان و ئاگادارکردنەوەی دەنگی دیاری بکە',
    dialectLabel: 'زمان و شێوەزار',
    methodLabel: 'شێوازی هەژمارکردن',
    madhabLabel: 'مەزهەبی کاتی عەسر',
    timeFormatLabel: 'شێوازی کاتژمێر',
    themeLabel: 'ڕەنگی ڕووکار',
    alertsLabel: 'ئاگادارکردنەوەی بانگ',
    alertsDescription: 'دەنگی ئاگادارکردنەوەی نەرم لە کاتی هەر بانگێکدا لێدەدرێت کاتێک ئەپەکە کراوەیە.',
    testSoundLabel: 'تاقیکردنەوەی دەنگ',
    stopSoundLabel: 'وەستاندنی دەنگ',
    enableBrowserNotifs: 'چالاککردنی ئاگادارکردنەوەی وێبگەڕ',
    browserNotifsGranted: 'ئاگادارکردنەوە چالاکە',
    browserNotifsDenied: 'ئاگادارکردنەوە لە وێبگەڕ بلۆک کراوە',
    browserNotifsUnsupported: 'وێبگەڕەکە پشتگیری ناکات',
    lightMode: 'ڕووناک',
    darkMode: 'تاریک',
    format24h: '٢٤ کاتژمێری',
    format12h: '١٢ کاتژمێری',
    shafiLabel: 'شافیعی (فەرمی لە کوردستان)',
    hanafiLabel: 'حەنەفی',
    footerNote: 'کاتەکانی بانگ بە وردی بەپێی جوگرافیای شارەکانی کوردستان (UTC+3) هەژمار دەکرێن.',
    alertOn: 'ئاگادارکردنەوە چالاکە',
    alertOff: 'ئاگادارکردنەوە ناچالاکە',
    onboardingStep1: 'قۆناغی ١ لە ٢',
    onboardingStep2: 'قۆناغی ٢ لە ٢',
    onboardingWelcomeTitle: 'بەخێربێن بۆ کاتەکانی بانگ لە کوردستان',
    onboardingLanguageTitle: 'زمانی ئەپ هەڵبژێرە',
    onboardingLanguageSubtitle: 'دواتر لە هەر کاتێکدا دەتوانیت زمانەکە لە ڕێکخستنەکان بگۆڕیت.',
    onboardingCityTitle: 'شارەکەت هەڵبژێرە',
    onboardingCitySubtitle: 'کاتەکانی بانگ و ئاراستەی قیبلە بەپێی شاری هەڵبژێردراو پیشان دەدرێن.',
    onboardingNext: 'دواتر',
    onboardingBack: 'گەڕانەوە',
    onboardingFinish: 'دەستپێکردن',
    cityLabel: 'شار',
    adhanToneLabel: 'ئاواز و دەنگە ئاینییەکان (هێمن و شەرعی)',
    adhanToneHint: 'لە سەرەتادا یەک دانە هەڵبژێردراوە؛ دەتوانیت گوێ لە هەمووان بگریت و بە دڵی خۆت بیگۆڕیت.',
    defaultBadge: 'بنەڕەتی',
    previewPlayLabel: 'لێدان',
    previewStopLabel: 'وەستاندن',
    installAppTitle: 'دامەزراندنی ئەپ لەسەر مۆبایل',
    installAppSubtitle: 'بۆ ئەوەی وەک ئەپێکی سەربەخۆ لەسەر مۆبایلەکەت هەبێت و بێ ئینتەرنێت کار بکات:',
    installAppButton: 'دامەزراندن وەک ئەپ',
    installAndroidSteps: [
      'لینکی ئەپەکە لە گەڕۆکی Chrome لەسەر مۆبایلەکەت بکەرەوە.',
      'لە سەرەوە کلیک لەسەر سێ خاڵەکە (⋮) بکە.',
      '«Add to Home screen» یان «Install app» هەڵبژێرە و پاشان «Install» دابگرە.',
    ],
    installIOSSteps: [
      'لە خوارەوەی Safari کلیک لەسەر دوگمەی Share بکە.',
      'بڕۆ خوارەوە و «Add to Home Screen» هەڵبژێرە.',
    ],
    closeLabel: 'داخستن',
    offlineBadge: 'بێ ئینتەرنێت (کاتە خەزنکراوەکان کار دەکەن)',
    liveCompassActive: 'قیبلەنمایی زیندوو کار دەکات',
    liveCompassWaiting: 'مۆبایلەکە بە تەختی بگرە و بیسووڕێنە...',
    liveCompassEnableBtn: 'چالاککردنی قیبلەنمای زیندوو',
    liveCompassUnavailable: 'ئامێرەکەت پشتگیریی هەستەوەری قیبلە لە وێبگەڕدا ناکات',
    qiblaAlignedBadge: 'ئاراستەی قیبلە دروستە ✓',
    qiblaTurnRight: 'بۆ لای ڕاست بسووڕێ',
    qiblaTurnLeft: 'بۆ لای چەپ بسووڕێ',
    qiblaHoldFlatHint: 'سەری مۆبایلەکە ڕاستەوخۆ ئاراستە پیشان دەدات',
    phoneHeadingLabel: 'ئاراستەی مۆبایل',
    qiblaDistancePrefix: 'دووریت لە کەعبە',
    qiblaDistanceSuffix: 'کیلۆمەترە',
    qiblaWord: 'قیبلە',
    gpsRequesting: 'دۆزینەوەی شوێنەکەت بە GPS...',
    gpsActiveNearPrefix: 'شوێنی ئێستات (GPS):',
    gpsRequestBtn: 'دیاریکردنی شوێنەکەم (GPS)',
    gpsDeniedHint: 'مۆڵەتی شوێن نەدراوە — بەپێی شاری هەڵبژێردراو هەژمار دەکرێت',
    compassNorth: 'باکور',
    compassSouth: 'باشور',
    compassEast: 'ڕۆژهەڵات',
    compassWest: 'ڕۆژئاوا',
    compassIframeBlocked: 'لە ناو پێشبینیندا هەستەوەر کار ناکات — ئەپەکە لە Chrome یان شاشەی سەرەکی بکەرەوە',
    compassPermissionBlocked: 'دڵنیابە لەوەی لە Chrome مۆڵەتی «Motion sensors» دراوە',
    compassRetryBtn: 'دووبارە پشکنینی هەستەوەر',
    enableNativeNotifs: 'چالاککردنی دەنگ و ئاگادارکردنەوەی بانگ (تەنانەت لە کاتی داخراوی)',
    nativeNotifsGranted: 'بانگ و ئاگادارکردنەوە لە پاشبنەمادا چالاکە ✓',
    nativeNotifsDenied: 'ئاگادارکردنەوە ڕێگەی پێ نەدراوە — لە ڕێکخستنەکانی مۆبایل چالاکی بکە',
    nativeTestNotifBtn: 'تاقیکردنەوەی دەنگ دوای ٥ چرکە (ئەپ دابخە)',
    nativeTestNotifScheduled: 'دوای ٥ چرکە دەنگ دێت — ئێستا ئەپەکە دابخە!',
    adhanTones: {
      hijaz_serenity: {
        name: 'ئارامیی حیجاز',
        note: 'ئاوازی هێمنی مەقامی حیجاز (دەنگی سەرەکی)',
      },
      kurd_dawn: {
        name: 'بەیانیی کوردستان',
        note: 'مەقامی کوردی نەرم بۆ بەخەبەرهاتنێکی ئارام',
      },
      madinah_peace: {
        name: 'ئارامیی مەدینە',
        note: 'نۆتەی ڕاستی هێواش و دڵئارامکەرەوە',
      },
      saba_whisper: {
        name: 'نەرمیی سەبا',
        note: 'ئاوازی ڕۆحیی سەبا بە دەنگێکی نزم و ئارام',
      },
      bayati_breeze: {
        name: 'شنەی بەیات',
        note: 'مەقامی بەیاتی کلاسیکی مزگەوتەکانی کوردستان',
      },
      nahawand_night: {
        name: 'ئاوازی نەهاوەند',
        note: 'ئاوازێکی هێمن بۆ کاتەکانی ئێوارە و شەو',
      },
      tasbih_chime: {
        name: 'زەنگی تەسبیحات',
        note: 'چەند تۆنێکی کورت و سادە بۆ بیرهێنانەوەی نوێژ',
      },
      fajr_dew: {
        name: 'شەونمی بەرەبەیان',
        note: 'دەنگێکی نەرم و هێواش تایبەت بە کاتی بەیانی',
      },
    },
    prayers: {
      imsak: 'ئیمساک',
      fajr: 'بەیانی',
      sunrise: 'خۆرهەڵات',
      dhuhr: 'نیوەڕۆ',
      asr: 'عەسر',
      maghrib: 'مەغریب',
      isha: 'عیشا',
    },
    methods: {
      kurdistan_awqaf: {
        name: 'ئەوقافی هەرێمی کوردستان (فەرمی)',
        note: 'خشتەی فەرمی ٣٦٦ ڕۆژەی مزگەوتەکانی کوردستان',
      },
      mwl: {
        name: 'ڕابیتەی جیهانی ئیسلامی (MWL)',
        note: 'فەجر ١٨.٠° · عیشا ١٧.٠°',
      },
      egyptian: {
        name: 'دەستەی میسری (Egyptian)',
        note: 'فەجر ١٩.٥° · عیشا ١٧.٥°',
      },
      umm_al_qura: {
        name: 'ئومولقورا — مەککە',
        note: 'فەجر ١٨.٥° · عیشا ٩٠ خولەک دوای مەغریب',
      },
      isna: {
        name: 'ISNA',
        note: 'فەجر ١٥.٠° · عیشا ١٥.٠°',
      },
    },
    kurdishMonths: [
      'خاکەلێوە',
      'گوڵان',
      'جۆزەردان',
      'پووشپەڕ',
      'گەلاوێژ',
      'خەرمانان',
      'ڕەزبەر',
      'گەڵاڕێزان',
      'سەرماوەرز',
      'بەفرانبار',
      'ڕێبەندان',
      'ڕەشەمێ',
    ],
    gregorianMonths: [
      'کانوونی دووەم',
      'شوبات',
      'ئازار',
      'نیسان',
      'ئایار',
      'حوزەیران',
      'تەمووز',
      'ئاب',
      'ئەیلوول',
      'تشرینی یەکەم',
      'تشرینی دووەم',
      'کانوونی یەکەم',
    ],
    weekdays: [
      'یەکشەممە',
      'دووشەممە',
      'سێشەممە',
      'چوارشەممە',
      'پێنجشەممە',
      'هەینی',
      'شەممە',
    ],
    cardinals: {
      S: 'باشوور',
      SSW: 'باشوور-باشووری ڕۆژئاوا',
      SW: 'باشووری ڕۆژئاوا',
      SSE: 'باشوور-باشووری ڕۆژهەڵات',
    },
  },
  en: {
    dir: 'ltr',
    langCode: 'en',
    brandTitle: 'Kurdistan Adhan',
    navToday: 'Home',
    navMonthly: 'Monthly',
    navQibla: 'Qibla',
    navCities: 'Cities',
    navSettings: 'Settings',
    prayerTimesInPrefix: 'Prayer times in',
    remainingShort: 'Left',
    monthlyInPrefix: 'Prayer times in',
    changeCity: 'Change City',
    selectCityTitle: 'Select a City in Kurdistan',
    searchCityPlaceholder: 'Search city (e.g. Duhok, Erbil, Sulaymaniyah...)',
    noCitiesFound: 'No Kurdistan cities match that search',
    kurdistanTimeLabel: 'Kurdistan Time',
    nextPrayerLabel: 'Next Prayer',
    tomorrowLabel: 'Tomorrow',
    remainingLabel: 'Remaining',
    currentPeriodLabel: 'Current Window',
    upcomingBadge: 'Next',
    passedLabel: 'Passed',
    daylightLabel: 'Daylight',
    midnightLabel: 'Midnight',
    lastThirdLabel: 'Last Third of Night',
    imsakLabel: 'Imsak',
    qiblaSectionTitle: 'Qibla Direction',
    qiblaFromNorth: 'from True North',
    distanceToMakkah: 'Distance to Makkah',
    kmUnit: 'km',
    elevationLabel: 'Elevation',
    metersUnit: 'm',
    citiesOverviewTitle: 'Kurdistan Cities Today',
    citiesOverviewSubtitle: 'Click any city to switch your active schedule',
    monthlyTitle: 'Monthly Prayer Timetable',
    monthlySubtitle: 'Full month astronomical timetable for the selected city',
    prevMonth: 'Previous Month',
    nextMonth: 'Next Month',
    downloadCsv: 'Download CSV',
    printSchedule: 'Print',
    dateColumn: 'Date',
    todayBadge: 'Today',
    settingsTitle: 'Calculation & Alert Settings',
    settingsSubtitle: 'Customize method, dialect, clock format, and audio alerts',
    dialectLabel: 'Language / Dialect',
    methodLabel: 'Calculation Method',
    madhabLabel: 'Asr Juristic Method',
    timeFormatLabel: 'Clock Format',
    themeLabel: 'Appearance',
    alertsLabel: 'Adhan Audio Alerts',
    alertsDescription: 'Plays a gentle harmonic chime when an enabled prayer time arrives while this tab is open.',
    testSoundLabel: 'Preview Chime',
    stopSoundLabel: 'Stop Sound',
    enableBrowserNotifs: 'Enable Browser Notifications',
    browserNotifsGranted: 'Browser Notifications Enabled',
    browserNotifsDenied: 'Notifications Blocked in Browser',
    browserNotifsUnsupported: 'Browser Notifications Unsupported',
    lightMode: 'Light',
    darkMode: 'Dark',
    format24h: '24-Hour',
    format12h: '12-Hour',
    shafiLabel: "Shafi'i (Kurdistan Standard)",
    hanafiLabel: 'Hanafi',
    footerNote: 'Official and astronomical prayer times for Kurdistan Region cities (UTC+3).',
    alertOn: 'Alert enabled',
    alertOff: 'Alert muted',
    onboardingStep1: 'Step 1 of 2',
    onboardingStep2: 'Step 2 of 2',
    onboardingWelcomeTitle: 'Welcome to Kurdistan Adhan',
    onboardingLanguageTitle: 'Choose Your Language',
    onboardingLanguageSubtitle: 'You can change your language or dialect anytime from Settings.',
    onboardingCityTitle: 'Select Your City',
    onboardingCitySubtitle: 'Prayer times and Qibla direction are tailored to your chosen city.',
    onboardingNext: 'Continue',
    onboardingBack: 'Back',
    onboardingFinish: 'Get Started',
    cityLabel: 'City',
    adhanToneLabel: 'Calm Religious Prayer Tones',
    adhanToneHint: 'One serene tone is selected by default; preview and switch between all calm maqam tones anytime.',
    defaultBadge: 'Default',
    previewPlayLabel: 'Play',
    previewStopLabel: 'Stop',
    installAppTitle: 'Install as Mobile App',
    installAppSubtitle: 'Add Kurdistan Adhan to your home screen for quick launch and offline access:',
    installAppButton: 'Install App',
    installAndroidSteps: [
      'Open this link in Chrome on your Android phone.',
      'Tap the three-dots menu (⋮) in the top corner.',
      'Tap "Add to Home screen" or "Install app", then tap "Install".',
    ],
    installIOSSteps: [
      'Tap the Share button in Safari.',
      'Scroll down and tap "Add to Home Screen".',
    ],
    closeLabel: 'Close',
    offlineBadge: 'Offline Mode — Saved prayer schedules active',
    liveCompassActive: 'Live Compass Active',
    liveCompassWaiting: 'Hold phone flat and rotate gently...',
    liveCompassEnableBtn: 'Enable Live Compass',
    liveCompassUnavailable: 'Compass sensor unavailable in this browser',
    qiblaAlignedBadge: 'Facing Qibla ✓',
    qiblaTurnRight: 'Turn right',
    qiblaTurnLeft: 'Turn left',
    qiblaHoldFlatHint: 'Align the Kaaba icon with the top of your phone',
    phoneHeadingLabel: 'Phone Heading',
    qiblaDistancePrefix: 'Distance to Kaaba is',
    qiblaDistanceSuffix: 'km',
    qiblaWord: 'Qibla',
    gpsRequesting: 'Detecting your GPS location...',
    gpsActiveNearPrefix: 'Your location (GPS):',
    gpsRequestBtn: 'Use My GPS Location',
    gpsDeniedHint: 'Location permission denied — using selected city',
    compassNorth: 'N',
    compassSouth: 'S',
    compassEast: 'E',
    compassWest: 'W',
    compassIframeBlocked: 'Compass sensors are blocked in preview frame — open directly in Chrome or your installed app',
    compassPermissionBlocked: 'Please allow Motion sensors in Chrome site settings',
    compassRetryBtn: 'Retry Compass Sensor',
    enableNativeNotifs: 'Enable Background Adhan Alerts & Sound',
    nativeNotifsGranted: 'Background Adhan Alerts Active ✓',
    nativeNotifsDenied: 'Notifications Blocked — Enable in Phone Settings',
    nativeTestNotifBtn: 'Test Sound in 5s (Close App)',
    nativeTestNotifScheduled: 'Test alert scheduled in 5 seconds — minimize the app now!',
    adhanTones: {
      hijaz_serenity: {
        name: 'Hijaz Serenity',
        note: 'Calm classic Hijaz maqam cadence (Default tone)',
      },
      kurd_dawn: {
        name: 'Kurdistan Dawn',
        note: 'Gentle Maqam Kurd melody for peaceful awakening',
      },
      madinah_peace: {
        name: 'Madinah Tranquility',
        note: 'Slow floating Rast harmonic intervals',
      },
      saba_whisper: {
        name: 'Saba Contemplation',
        note: 'Soft spiritual Saba tone with low warmth',
      },
      bayati_breeze: {
        name: 'Bayati Breeze',
        note: 'Traditional mosque Bayati phrase',
      },
      nahawand_night: {
        name: 'Nahawand Evening',
        note: 'Smooth reflective cadence for sunset & night',
      },
      tasbih_chime: {
        name: 'Gentle Tasbih Chime',
        note: 'Minimal crystal reminder notes',
      },
      fajr_dew: {
        name: 'Fajr Dewdrop',
        note: 'Gradual, non-startling dawn reminder',
      },
    },
    prayers: {
      imsak: 'Imsak',
      fajr: 'Fajr',
      sunrise: 'Sunrise',
      dhuhr: 'Dhuhr',
      asr: 'Asr',
      maghrib: 'Maghrib',
      isha: 'Isha',
    },
    methods: {
      kurdistan_awqaf: {
        name: 'Kurdistan Awqaf (Official)',
        note: 'Official 366-day Kurdistan mosque timetable',
      },
      mwl: {
        name: 'Muslim World League',
        note: 'Fajr 18.0° · Isha 17.0°',
      },
      egyptian: {
        name: 'Egyptian General Authority',
        note: 'Fajr 19.5° · Isha 17.5°',
      },
      umm_al_qura: {
        name: 'Umm al-Qura (Makkah)',
        note: 'Fajr 18.5° · Isha 90 min after Maghrib',
      },
      isna: {
        name: 'ISNA',
        note: 'Fajr 15.0° · Isha 15.0°',
      },
    },
    kurdishMonths: [
      'Xakelewe',
      'Gulan',
      'Cozerdan',
      'Pushper',
      'Gelawej',
      'Xermanan',
      'Rezber',
      'Gelarizan',
      'Sermawerz',
      'Befranbar',
      'Rebendan',
      'Reshemi',
    ],
    gregorianMonths: [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ],
    weekdays: [
      'Sunday',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
    ],
    cardinals: {
      S: 'South',
      SSW: 'South-Southwest',
      SW: 'Southwest',
      SSE: 'South-Southeast',
    },
  },
};

export function getCityName(city: KurdistanCity, dialect: Dialect): string {
  if (dialect === 'badini') return city.nameBadini;
  if (dialect === 'sorani') return city.nameSorani;
  return city.nameEn;
}

export function getCityGovernorate(city: KurdistanCity, dialect: Dialect): string {
  if (dialect === 'badini') return city.governorateBadini;
  if (dialect === 'sorani') return city.governorateSorani;
  return city.governorateEn;
}

export function formatDurationReadable(totalMinutes: number, dialect: Dialect): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (dialect === 'en') return `${h}h ${m}m`;
  if (dialect === 'sorani') return `${h} کاتژمێر و ${m} خولەک`;
  return `${h} دەمژمێر و ${m} خولەک`;
}

export const CORE_PRAYER_KEYS: CorePrayerKey[] = [
  'fajr',
  'sunrise',
  'dhuhr',
  'asr',
  'maghrib',
  'isha',
];

export const ALL_METHODS: CalculationMethodId[] = [
  'kurdistan_awqaf',
  'mwl',
  'egyptian',
  'isna',
];

export const ALL_MADHABS: AsrMadhab[] = ['shafi', 'hanafi'];
