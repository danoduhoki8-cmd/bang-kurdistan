export type DhikrCategoryId = 'morning' | 'evening' | 'after_prayer' | 'sleep' | 'general';

export interface LocalizedText {
  badini: string;
  sorani: string;
  en: string;
}

export interface DhikrItem {
  id: string;
  category: DhikrCategoryId;
  arabic: string;
  meaning: LocalizedText;
  source: LocalizedText;
  targetCount: number;
}

export const DHIKR_CATEGORIES: Array<{
  id: DhikrCategoryId;
  label: LocalizedText;
  subtitle: LocalizedText;
}> = [
  {
    id: 'morning',
    label: {
      badini: 'سپێدێ',
      sorani: 'بەیانیان',
      en: 'Morning',
    },
    subtitle: {
      badini: 'زکرێن پاراستن و بەرەکەتا سپێدێ',
      sorani: 'زیکرەکانی پاراستن و بەرەکەتی بەیانیان',
      en: 'Morning remembrance & protection',
    },
  },
  {
    id: 'evening',
    label: {
      badini: 'ئێڤاری',
      sorani: 'ئێواران',
      en: 'Evening',
    },
    subtitle: {
      badini: 'زکرێن ئارامی و پاراستنا شەڤێ',
      sorani: 'زیکرەکانی ئارامی و پاراستنی شەو',
      en: 'Evening serenity & protection',
    },
  },
  {
    id: 'after_prayer',
    label: {
      badini: 'پشتی نڤێژێ',
      sorani: 'دوای نوێژ',
      en: 'After Prayer',
    },
    subtitle: {
      badini: 'زکرێن سوننەت یێن پشتی نڤێژێن فەرز',
      sorani: 'زیکرە سوننەتەکانی دوای نوێژە فەرزەکان',
      en: 'Authentic adhkar after obligatory prayers',
    },
  },
  {
    id: 'sleep',
    label: {
      badini: 'نڤستنێ',
      sorani: 'خەوتن',
      en: 'Sleep',
    },
    subtitle: {
      badini: 'زکرێن ئارامکرنا دلی بەری نڤستنێ',
      sorani: 'زیکرەکانی ئارامکردنەوەی دڵ پێش خەوتن',
      en: 'Remembrance before going to sleep',
    },
  },
  {
    id: 'general',
    label: {
      badini: 'تەسبیح',
      sorani: 'تەسبیحات',
      en: 'Tasbih',
    },
    subtitle: {
      badini: 'زکرێن گشتی یێن خێرێ و هەمی دەمان',
      sorani: 'زیکرە گشتییەکانی هەموو کاتەکان',
      en: 'Virtuous dhikr for every moment',
    },
  },
];

export const ADHKAR_ITEMS: DhikrItem[] = [
  // Morning Adhkar
  {
    id: 'm_ayat_kursi',
    category: 'morning',
    arabic:
      'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
    meaning: {
      badini:
        'خودێ چ خودایێن دی ژبلی وی نینن؛ یێ زیندی و راگرێ هەمی تشتانە. نە خەو و نە نڤستن وی دگرن. هەمی تشتێن د ئەسمانان و عەردی دا یێن وی نە. کی دشێت شەفاعەتێ ل نک وی بکەت ژبلی ب دەستیریا وی؟ ئەو دزانیت چ ل پێش و پاش وانە و ئەو ژ زانینا وی ناهێنە هایدارکرن ژبلی ئەوا وی بڤێت. کورسیێ وی ئەسمان و عەرد ڤەگرتینە و پاراستنا وان وی ناوەستینیت، و ئەو یێ بلند و مەزنە.',
      sorani:
        'خودا هیچ پەرستراوێکی تر نییە جگە لە ئەو؛ هەمیشە زیندوو و ڕاگری هەموو بوونەوەرە. نە خەواڵوویی و نە خەو نایگرێت. هەموو ئەوەی لە ئاسمانەکان و زەویدایە هی ئەوە. کێ دەتوانێت شەفاعەت بکات لای ئەو مەگەر بە مۆڵەتی خۆی؟ ئاگای لە پێش و پاشیانە و بە زانستەکەی نازانن مەگەر بە ویستی ئەو. کورسییەکەی ئاسمانەکان و زەوی گرتووەتەوە و پاراستنیان ماندووی ناکات و ئەو بەرز و گەورەیە.',
      en: 'Allah — there is no deity except Him, the Ever-Living, the Sustainer of all existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and on earth. His Kursi extends over both, and their preservation tires Him not; He is the Most High, the Most Great.',
    },
    source: {
      badini: 'ئایەتولکورسی — قورئانا پیروز',
      sorani: 'ئایەتولکورسی — قورئانی پیرۆز',
      en: 'Ayat al-Kursi (Al-Baqarah 2:255)',
    },
    targetCount: 1,
  },
  {
    id: 'm_asbahna',
    category: 'morning',
    arabic:
      'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    meaning: {
      badini:
        'مە و هەمی مولکێ جیهانێ بۆ خودێ سپێدە کر، و سوپاس بۆ خودێ. چ خودایێن دی ژبلی خودێ نینن، یێ بێ شەریکە؛ مولک و حەمد هەمی بۆ وی نە و ئەو ل سەر هەمی تشتان یێ خودان شیانە.',
      sorani:
        'ئێمە و هەموو موڵکی جیهان بۆ خودا بەیانیمان کردەوە، و سوپاس بۆ خودا. هیچ پەرستراوێک نییە جگە لە خودای تاقانەی بێ هاوبەش؛ موڵک و ستایش هی ئەوە و بەسەر هەموو شتێکدا بەتوانایە.',
      en: 'We have reached the morning and at this very time all sovereignty belongs to Allah, and all praise is for Allah. None has the right to be worshipped except Allah alone, without partner; to Him belongs all sovereignty and praise, and He is over all things omnipotent.',
    },
    source: {
      badini: 'سەحیحێ موسلیم',
      sorani: 'سەحیحی موسلیم',
      en: 'Sahih Muslim',
    },
    targetCount: 1,
  },
  {
    id: 'm_sayyid_istighfar',
    category: 'morning',
    arabic:
      'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
    meaning: {
      badini:
        'ئەی خودێ، تۆ پەروەردگارێ منی و چ خودایێن دی ژبلی تە نینن. تە ئەز ئافراندیمە و ئەز بەندێ تە مە، و ئەز ل سەر پەیمان و سۆزا تە مە هندی بشێم. پەنایێ ب تە دبەم ژ خرابیێن کارێن من. دانپێدانێ ب نیعمەتێن تە ل سەر خۆ و گونەهێن خۆ دکەم؛ من عەفوو بکە، چونکی کەس گونەهان نابەخشیت ژبلی تە.',
      sorani:
        'ئەی خودایە، تۆ پەروەردگارمی و هیچ پەرستراوێک نییە جگە لە تۆ. منت دروست کردووە و بەندەی تۆم، تا بتوانم لەسەر پەیمان و بەڵێنەکەت دەبم. پەنات پێ دەگرم لە خراپەی ئەوەی کردوومە. دان دەنێم بە نیعمەتەکانت لەسەرم و بە تاوانەکانم؛ لێم خۆشبە چونکە هیچ کەس لە تاوانەکان خۆش نابێت جگە لە تۆ.',
      en: 'O Allah, You are my Lord, none has the right to be worshipped except You. You created me and I am Your servant, faithful to Your covenant as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your favors and my sins, so forgive me, for none forgives sins except You.',
    },
    source: {
      badini: 'سەییدول ئیستیغفار — سەحیحێ بوخاری',
      sorani: 'سەیدول ئیستیغفار — سەحیحی بوخاری',
      en: 'Sayyid al-Istighfar — Sahih al-Bukhari',
    },
    targetCount: 1,
  },
  {
    id: 'm_bismillah_ladhi',
    category: 'morning',
    arabic:
      'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    meaning: {
      badini:
        'ب ناڤێ خودێ یێ کو دگەل ناڤێ وی چ تشتەک ل عەردی و ئەسمانان نەشێت زیانێ بگەهینیت، و ئەو یێ بهیسەر و زانایە.',
      sorani:
        'بە ناوی ئەو خودایەی کە لەگەڵ ناوەکەیدا هیچ شتێک لە زەوی و ئاسماندا زیان ناگەیەنێت، و ئەو بیسەر و زانایە.',
      en: 'In the name of Allah, with whose name nothing on earth or in the heavens can cause harm, and He is the All-Hearing, All-Knowing.',
    },
    source: {
      badini: 'ئەبو داوود و ترمزی (٣ جاران)',
      sorani: 'ئەبو داوود و ترمزی (٣ جار)',
      en: 'Abu Dawud & At-Tirmidhi (3x)',
    },
    targetCount: 3,
  },
  {
    id: 'm_raditu',
    category: 'morning',
    arabic: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا',
    meaning: {
      badini:
        'ئەز رازی بووم کو خودێ پەروەردگارێ من بیت، ئیسلام ئاینێ من بیت، و موحەممەد (س.خ) پێغەمبەرێ من بیت.',
      sorani:
        'ڕازی بووم بەوەی خودا پەروەردگارم بێت، ئیسلام ئاینم بێت، و موحەممەد (د.خ) پێغەمبەرم بێت.',
      en: 'I am pleased with Allah as my Lord, with Islam as my religion, and with Muhammad (peace be upon him) as my Prophet.',
    },
    source: {
      badini: 'ئەحمەد و ئەبو داوود (٣ جاران)',
      sorani: 'ئەحمەد و ئەبو داوود (٣ جار)',
      en: 'Ahmad & Abu Dawud (3x)',
    },
    targetCount: 3,
  },
  {
    id: 'm_subhanallah_bihamdih',
    category: 'morning',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    meaning: {
      badini: 'پاکی و بێ عەیبی بۆ خودێ یە و سوپاس هەر بۆ وی یە.',
      sorani: 'پاکی و بێگەردی بۆ خودایە و سوپاس و ستایش بۆ ئەوە.',
      en: 'Glory be to Allah and praise be to Him.',
    },
    source: {
      badini: 'سەحیحێ موسلیم (١٠٠ جاران)',
      sorani: 'سەحیحی موسلیم (١٠٠ جار)',
      en: 'Sahih Muslim (100x)',
    },
    targetCount: 100,
  },

  // Evening Adhkar
  {
    id: 'e_amsayna',
    category: 'evening',
    arabic:
      'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    meaning: {
      badini:
        'مە و هەمی مولکێ جیهانێ بۆ خودێ ئێڤار کر، و حەمد بۆ خودێ. چ خودایێن دی ژبلی خودێ نینن، یێ بێ شەریکە؛ مولک و سوپاس بۆ وی نە و ئەو ل سەر هەمی تشتان خودان شیانە.',
      sorani:
        'ئێمە و هەموو موڵکی جیهان بۆ خودا ئێوارەمان کرد، و ستایش بۆ خودا. هیچ پەرستراوێک نییە جگە لە خودای تاقانە؛ موڵک و ستایش هی ئەوە و بەسەر هەموو شتێکدا بەتوانایە.',
      en: 'We have reached the evening and all sovereignty belongs to Allah, and all praise is for Allah. None has the right to be worshipped except Allah alone; to Him belongs all sovereignty and praise, and He has power over all things.',
    },
    source: {
      badini: 'سەحیحێ موسلیم',
      sorani: 'سەحیحی موسلیم',
      en: 'Sahih Muslim',
    },
    targetCount: 1,
  },
  {
    id: 'e_audhu_kalimat',
    category: 'evening',
    arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
    meaning: {
      badini:
        'پەنایێ ب پەیڤێن تەمام یێن خودێ دبەم ژ خرابیێن هەر تشتەکی کو وی ئافراندی.',
      sorani:
        'پەنا دەگرم بە وشە تەواوەکانی خودا لە خراپەی هەموو ئەوەی دروستی کردووە.',
      en: 'I seek refuge in the perfect words of Allah from the evil of what He has created.',
    },
    source: {
      badini: 'سەحیحێ موسلیم (٣ جاران)',
      sorani: 'سەحیحی موسلیم (٣ جار)',
      en: 'Sahih Muslim (3x)',
    },
    targetCount: 3,
  },
  {
    id: 'e_bismillah_ladhi',
    category: 'evening',
    arabic:
      'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    meaning: {
      badini:
        'ب ناڤێ خودێ یێ کو دگەل ناڤێ وی چ تشتەک ل عەردی و ئەسمانان نەشێت زیانێ بگەهینیت، و ئەو یێ بهیسەر و زانایە.',
      sorani:
        'بە ناوی ئەو خودایەی کە لەگەڵ ناوەکەیدا هیچ شتێک لە زەوی و ئاسماندا زیان ناگەیەنێت، و ئەو بیسەر و زانایە.',
      en: 'In the name of Allah, with whose name nothing on earth or in heaven can cause harm, and He is the All-Hearing, All-Knowing.',
    },
    source: {
      badini: 'ئەبو داوود و ترمزی (٣ جاران)',
      sorani: 'ئەبو داوود و ترمزی (٣ جار)',
      en: 'Abu Dawud & At-Tirmidhi (3x)',
    },
    targetCount: 3,
  },
  {
    id: 'e_allahumma_bika',
    category: 'evening',
    arabic:
      'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ',
    meaning: {
      badini:
        'ئەی خودێ، ب تە مە ئێڤار کر، ب تە مە سپێدە کر، ب تە دژین، ب تە دمرین، و زڤڕین هەر بۆ نک تە یە.',
      sorani:
        'ئەی خودایە، بە تۆ ئێوارەمان کرد، بە تۆ بەیانیمان کردەوە، بە تۆ دەژین، بە تۆ دەمرین، و گەڕانەوەش بۆ لای تۆیە.',
      en: 'O Allah, by Your leave we have reached the evening and morning, by You we live and die, and to You is the final return.',
    },
    source: {
      badini: 'ترمزی و ئەبو داوود',
      sorani: 'ترمزی و ئەبو داوود',
      en: 'At-Tirmidhi & Abu Dawud',
    },
    targetCount: 1,
  },
  {
    id: 'e_hasbiya_allah',
    category: 'evening',
    arabic:
      'حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ ۖ عَلَيْهِ تَوَكَّلْتُ ۖ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
    meaning: {
      badini:
        'خودێ بەسی منە، چ خودایێن دی ژبلی وی نینن؛ ئەز پشتا خۆ ب وی دگرێدەم و ئەو پەروەردگارێ عەرشێ مەزنە.',
      sorani:
        'خودام بەسە، هیچ پەرستراوێک نییە جگە لە ئەو؛ پشتم بەو بەستووە و ئەو پەروەردگاری عەرشی مەزنە.',
      en: 'Sufficient for me is Allah; there is no deity except Him. On Him I have relied, and He is the Lord of the Great Throne.',
    },
    source: {
      badini: 'ئەبو داوود (٧ جاران)',
      sorani: 'ئەبو داوود (٧ جار)',
      en: 'Abu Dawud (7x)',
    },
    targetCount: 7,
  },

  // After Prayer
  {
    id: 'ap_istighfar',
    category: 'after_prayer',
    arabic: 'أَسْتَغْفِرُ اللَّهَ',
    meaning: {
      badini: 'ئەز داخوازا لێبۆرینێ ژ خودێ دکەم.',
      sorani: 'داوای لێخۆشبوون لە خودا دەکەم.',
      en: 'I seek forgiveness from Allah.',
    },
    source: {
      badini: 'سەحیحێ موسلیم (٣ جاران)',
      sorani: 'سەحیحی موسلیم (٣ جار)',
      en: 'Sahih Muslim (3x)',
    },
    targetCount: 3,
  },
  {
    id: 'ap_salam',
    category: 'after_prayer',
    arabic: 'اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ',
    meaning: {
      badini:
        'ئەی خودێ، تۆ سەلام و ئاشتییێ و ئاشتی ژ نک تە یە، تۆ یێ پیرۆز و مەزنی ئەی خودانێ شکۆ و ڕێزێ.',
      sorani:
        'ئەی خودایە، تۆ سەلام و ئاشتیت و ئاشتی لە تۆوەیە، پیرۆز و بەرزیت ئەی خاوەنی شکۆ و ڕێز.',
      en: 'O Allah, You are Peace and from You comes peace. Blessed are You, O Possessor of majesty and honor.',
    },
    source: {
      badini: 'سەحیحێ موسلیم',
      sorani: 'سەحیحی موسلیم',
      en: 'Sahih Muslim',
    },
    targetCount: 1,
  },
  {
    id: 'ap_subhanallah',
    category: 'after_prayer',
    arabic: 'سُبْحَانَ اللَّهِ',
    meaning: {
      badini: 'پاکی و بێ عەیبی بۆ خودێ یە.',
      sorani: 'پاکی و بێگەردی بۆ خودایە.',
      en: 'Glory be to Allah.',
    },
    source: {
      badini: 'سەحیحێ موسلیم (٣٣ جاران)',
      sorani: 'سەحیحی موسلیم (٣٣ جار)',
      en: 'Sahih Muslim (33x)',
    },
    targetCount: 33,
  },
  {
    id: 'ap_alhamdulillah',
    category: 'after_prayer',
    arabic: 'الْحَمْدُ لِلَّهِ',
    meaning: {
      badini: 'سوپاس و حەمد هەمی بۆ خودێ نە.',
      sorani: 'سوپاس و ستایش هەمووی بۆ خودایە.',
      en: 'All praise is due to Allah.',
    },
    source: {
      badini: 'سەحیحێ موسلیم (٣٣ جاران)',
      sorani: 'سەحیحی موسلیم (٣٣ جار)',
      en: 'Sahih Muslim (33x)',
    },
    targetCount: 33,
  },
  {
    id: 'ap_allahuakbar',
    category: 'after_prayer',
    arabic: 'اللَّهُ أَكْبَرُ',
    meaning: {
      badini: 'خودێ ژ هەمی تشتان مەزنترە.',
      sorani: 'خودا لە هەموو شتێک گەورەترە.',
      en: 'Allah is the Greatest.',
    },
    source: {
      badini: 'سەحیحێ موسلیم (٣٣ جاران)',
      sorani: 'سەحیحی موسلیم (٣٣ جار)',
      en: 'Sahih Muslim (33x)',
    },
    targetCount: 33,
  },
  {
    id: 'ap_tahlil',
    category: 'after_prayer',
    arabic:
      'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    meaning: {
      badini:
        'چ خودایێن دی ژبلی خودێ نینن، یێ بێ شەریکە؛ مولک و سوپاس بۆ وی نە و ئەو ل سەر هەمی تشتان خودان شیانە.',
      sorani:
        'هیچ پەرستراوێک نییە جگە لە خودای تاقانەی بێ هاوبەش؛ موڵک و ستایش هی ئەوە و بەسەر هەموو شتێکدا بەتوانایە.',
      en: 'None has the right to be worshipped except Allah alone, without partner. To Him belongs all sovereignty and praise, and He is over all things omnipotent.',
    },
    source: {
      badini: 'تەمامکرنا ١٠٠ی — سەحیحێ موسلیم',
      sorani: 'تەواوکردنی ١٠٠ — سەحیحی موسلیم',
      en: 'Completing the 100 — Sahih Muslim',
    },
    targetCount: 1,
  },

  // Before Sleep
  {
    id: 's_bismika',
    category: 'sleep',
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    meaning: {
      badini: 'ب ناڤێ تە ئەی خودێ، ئەز دنڤم (دمرم) و هشیار دبم (دژیم).',
      sorani: 'بە ناوی تۆ ئەی خودایە، دەمرم (دەخەوم) و زیندوو دەبمەوە (هەڵدەستم).',
      en: 'In Your name, O Allah, I die (sleep) and I live (wake up).',
    },
    source: {
      badini: 'سەحیحێ بوخاری',
      sorani: 'سەحیحی بوخاری',
      en: 'Sahih al-Bukhari',
    },
    targetCount: 1,
  },
  {
    id: 's_qini_adhab',
    category: 'sleep',
    arabic: 'اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ',
    meaning: {
      badini: 'ئەی خودێ، من بپارێزە ژ سزایێ خۆ ل رۆژا تۆ بەندەیێن خۆ زیندی دکەیەڤە.',
      sorani: 'ئەی خودایە، بمپارێزە لە سزاکەت لەو ڕۆژەی بەندەکانت زیندوو دەکەیتەوە.',
      en: 'O Allah, protect me from Your punishment on the Day You resurrect Your servants.',
    },
    source: {
      badini: 'ئەبو داوود و ترمزی (٣ جاران)',
      sorani: 'ئەبو داوود و ترمزی (٣ جار)',
      en: 'Abu Dawud & At-Tirmidhi (3x)',
    },
    targetCount: 3,
  },
  {
    id: 's_tasbih_fatima',
    category: 'sleep',
    arabic: 'سُبْحَانَ اللَّهِ (٣٣) • الْحَمْدُ لِلَّهِ (٣٣) • اللَّهُ أَكْبَرُ (٣٤)',
    meaning: {
      badini:
        'سێ و سێ جاران پاکی بۆ خودێ، سێ و سێ جاران سوپاس بۆ خودێ، و سێ و چوار جاران خودێ مەزنترینە — ژ خادمەکی بۆ مرۆڤی چێترە.',
      sorani:
        '٣٣ جار پاکی بۆ خودا، ٣٣ جار سوپاس بۆ خودا، ٣٤ جار خودا گەورەترینە — لە خزمەتکارێک باشترە بۆ خەوتن.',
      en: 'Glory be to Allah (33x), Praise be to Allah (33x), Allah is the Greatest (34x) — the cherished prophetic bedtime remembrance.',
    },
    source: {
      badini: 'تەسبیحا فاطمێ — سەحیحێ بوخاری و موسلیم',
      sorani: 'تەسبیحاتی فاتیمە — بوخاری و موسلیم',
      en: 'Tasbih of Fatimah — Bukhari & Muslim',
    },
    targetCount: 1,
  },
  {
    id: 's_alhamdulillah_atama',
    category: 'sleep',
    arabic:
      'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا، وَكَفَانَا، وَآوَانَا، فَكَمْ مِمَّنْ لَا كَافِيَ لَهُ وَلَا مُؤْوِيَ',
    meaning: {
      badini:
        'سوپاس بۆ وی خودایێ خوارن و ڤەخوارن دایە مە، پێدڤیێن مە تەمام کرین و جهێ حەواندنێ دایە مە؛ چونکی گەلەک هەنە چ خودان و جهێ حەواندنێ نینن.',
      sorani:
        'سوپاس بۆ ئەو خودایەی خواردن و خواردنەوەی پێ داین، پێداویستییەکانی بۆ دابین کردین و پەنای داین؛ چونکە زۆر کەس هەن هیچ پەنا و پشتیوانێکیان نییە.',
      en: 'All praise is for Allah who fed us, gave us drink, sufficed us, and sheltered us; for how many have none to suffice or shelter them.',
    },
    source: {
      badini: 'سەحیحێ موسلیم',
      sorani: 'سەحیحی موسلیم',
      en: 'Sahih Muslim',
    },
    targetCount: 1,
  },

  // General Dhikr & Tasbih
  {
    id: 'g_subhan_azim',
    category: 'general',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    meaning: {
      badini:
        'پاکی و سوپاس بۆ خودێ یە، پاکی بۆ خودێ یێ مەزنە — دوو پەیڤن ل سەر زمانێ مرۆڤی سفکن، د تەرازویا خێران دا گرانن، و ل نک خودێ یێن خۆشتڤینە.',
      sorani:
        'پاکی و سوپاس بۆ خودایە، پاکی بۆ خودای مەزنە — دوو وشەن لەسەر زمان سووکن، لە تەرازووی چاکەدا قورسن و خۆشەویستن لای خودا.',
      en: 'Glory be to Allah and praise Him; Glory be to Allah the Supreme — two phrases light on the tongue, heavy on the scale, and beloved to the Most Merciful.',
    },
    source: {
      badini: 'سەحیحێ بوخاری و موسلیم',
      sorani: 'سەحیحی بوخاری و موسلیم',
      en: 'Sahih al-Bukhari & Muslim',
    },
    targetCount: 33,
  },
  {
    id: 'g_salawat',
    category: 'general',
    arabic: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَىٰ نَبِيِّنَا مُحَمَّدٍ',
    meaning: {
      badini: 'ئەی خودێ، دلوڤانی و سڵاڤێن خۆ بێخە سەر پێغەمبەرێ مە موحەممەد (س.خ).',
      sorani: 'ئەی خودایە، دروود و سڵاو بڕێژە بەسەر پێغەمبەرمان موحەممەد (د.خ).',
      en: 'O Allah, send prayers and peace upon our Prophet Muhammad.',
    },
    source: {
      badini: 'سەڵەوات — سەحیحێ موسلیم',
      sorani: 'سەڵاوات — سەحیحی موسلیم',
      en: 'Salawat — Sahih Muslim',
    },
    targetCount: 10,
  },
  {
    id: 'g_hawqala',
    category: 'general',
    arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    meaning: {
      badini:
        'چ گوهۆڕین و هێز نینن ژبلی ب خودێ — گەنجینەیەکە ژ گەنجینەیێن بەحەشتێ.',
      sorani:
        'هیچ هێز و توانایەک نییە مەگەر بە پشتیوانیی خودا — گەنجینەیەکە لە گەنجینەکانی بەهەشت.',
      en: 'There is no power nor strength except through Allah — a treasure from the treasures of Paradise.',
    },
    source: {
      badini: 'سەحیحێ بوخاری و موسلیم',
      sorani: 'سەحیحی بوخاری و موسلیم',
      en: 'Sahih al-Bukhari & Muslim',
    },
    targetCount: 33,
  },
  {
    id: 'g_astaghfirullah',
    category: 'general',
    arabic: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ',
    meaning: {
      badini: 'ئەز داخوازا لێبۆرینێ ژ خودایێ مەزن دکەم و تۆبە دکەم بۆ نک وی.',
      sorani: 'داوای لێخۆشبوون لە خودای مەزن دەکەم و دەگەڕێمەوە (تۆبە دەکەم) بۆ لای ئەو.',
      en: 'I seek forgiveness from Allah the Almighty and turn to Him in repentance.',
    },
    source: {
      badini: 'سەحیحێ موسلیم',
      sorani: 'سەحیحی موسلیم',
      en: 'Sahih Muslim',
    },
    targetCount: 33,
  },
  {
    id: 'g_tahlil',
    category: 'general',
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ',
    meaning: {
      badini: 'چ خودایێن دی ژبلی خودێ نینن — باشترین زکرە.',
      sorani: 'هیچ پەرستراوێک نییە جگە لە خودا — باشترین زیکرە.',
      en: 'There is no deity worthy of worship except Allah — the best remembrance.',
    },
    source: {
      badini: 'ترمزی و ئیبن ماجە',
      sorani: 'ترمزی و ئیبن ماجە',
      en: 'At-Tirmidhi & Ibn Majah',
    },
    targetCount: 100,
  },
];
