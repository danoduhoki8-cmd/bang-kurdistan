/**
 * Scholarly Hafs 'an 'Asim Quranic Tajweed & Phonetic Kurdish Transliteration Engine.
 *
 * Models actual Quran recitation rules rather than naive character replacement:
 * - Hamzat al-Wasl drop in connected speech (both standalone ٱ and prefixed وَٱ/فَٱ/بِٱ) & 3rd-letter verb rule
 * - Al-Shamsiyyah vs Al-Qamariyyah assimilation with natural syllable coda linking (رەببیل-عالەمیین, یەومید-دیین)
 * - Iltaqa al-Sakinayn (shortening preceding long vowels across Wasl boundaries: اهْدِنَا الصِّ -> ئیھدینەص-صی)
 * - Lafz al-Jalalah (الله) Tafkheem (ڵڵ) vs Tarqeeq (لل)
 * - Ra (ر) Tafkheem (ڕ) vs Tarqeeq (ر)
 * - Noon Sakinah & Tanween rules across word boundaries (Iqlab, Idgham w/ & w/o Ghunnah, Izhar, Ikhfa) + Uthmani post-Idgham Shaddah cleanup
 * - Noon al-Wiqayah connecting Tanween into Hamzat al-Wasl (ـنی)
 * - Meem Sakinah Idgham Shafawi
 * - Uthmani silent letters (U+06DF ۟, U+06E0 ۠, plural وا), Dagger Alif (ٰ), Silah (ۥ / ۦ), Maddah (ٓ)
 * - Distinguishing dotless Ya (فِى, ٱلْحَىُّ) from Alif Maqsurah (عَلَىٰ, هُدًى)
 * - Huroof Muqatta'at openings & Surah 11:41 Imalah (مَجْر۪ىٰهَا -> مەجرێھا)
 * - Waqf (stop at end of ayah): sukoon ending, Ta Marbuta -> ھ, Tanween Fath -> Madd 'Iwad ا
 */

export type TajweedRuleKey =
  | 'muqattaat'
  | 'wasl'
  | 'shamsiyyah'
  | 'tafkheem_jalalah'
  | 'tarqeeq_jalalah'
  | 'tafkheem_ra'
  | 'idgham_ghunnah'
  | 'idgham_no_ghunnah'
  | 'iqlab'
  | 'madd'
  | 'silah'
  | 'imalah'
  | 'waqf';

export interface KurdishAyahResult {
  kurdish: string;
  rules: TajweedRuleKey[];
}

interface ParsedUnit {
  base: string;
  hasFatha: boolean;
  hasKasra: boolean;
  hasDamma: boolean;
  hasSukoon: boolean;
  hasShaddah: boolean;
  hasTanweenFath: boolean;
  hasTanweenDamm: boolean;
  hasTanweenKasr: boolean;
  hasDaggerAlif: boolean;
  hasMaddah: boolean;
  hasHamzaAbove: boolean;
  hasHamzaBelow: boolean;
  hasSilentZero: boolean;
  hasWaslZero: boolean;
  hasSmallHighMeem: boolean;
  hasSmallWaw: boolean;
  hasSmallYa: boolean;
}

const FATHA = '\u064E';
const DAMMA = '\u064F';
const KASRA = '\u0650';
const SHADDAH = '\u0651';
const SUKOON = '\u0652';
const MADDAH = '\u0653';
const HAMZA_ABOVE = '\u0654';
const HAMZA_BELOW = '\u0655';
const TANWEEN_FATH = '\u064B';
const TANWEEN_DAMM = '\u064C';
const TANWEEN_KASR = '\u064D';
const DAGGER_ALIF = '\u0670';
const ALIF_WASLA = '\u0671';
const TATWEEL = '\u0640';
const SILENT_ZERO = '\u06DF';
const WASL_ZERO = '\u06E0';
const SMALL_HIGH_MEEM = '\u06E2';
const SMALL_WAF_SILAH = '\u06E5';
const SMALL_YA_SILAH = '\u06E6';
const SMALL_LOW_MEEM = '\u06ED';

const NON_SPOKEN_MARKS = /[\uFEFF\u06D6-\u06DE\u06E9\u06EB-\u06EC]/g;
const STRIP_NO_SPACE_MARKS = /\u06EA/g;

const SUN_LETTERS = new Set([
  'ت', 'ث', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ل', 'ن',
]);

const IDGHAM_GHUNNAH = new Set(['ي', 'ن', 'م', 'و']);
const IDGHAM_NO_GHUNNAH = new Set(['ل', 'ر']);

const DIACRITICS = new Set([
  FATHA, DAMMA, KASRA, SHADDAH, SUKOON, MADDAH,
  HAMZA_ABOVE, HAMZA_BELOW, TANWEEN_FATH, TANWEEN_DAMM, TANWEEN_KASR,
  DAGGER_ALIF, SILENT_ZERO, WASL_ZERO, SMALL_HIGH_MEEM,
  SMALL_WAF_SILAH, SMALL_YA_SILAH, SMALL_LOW_MEEM, '\u06DC', '\u06E1', '\u06E3', '\u06E4', '\u06E7', '\u06E8',
]);

const MUQATTAAT_MAP: Record<string, string> = {
  الم: 'ئەلیف · لاااام-مییییم',
  المص: 'ئەلیف · لاااام-مییییم · سااااد',
  الر: 'ئەلیف · لاااام · ڕا',
  المر: 'ئەلیف · لاااام-مییییم · ڕا',
  كهيعص: 'کااااف · ها · یا · عەیییین · سااااد',
  طه: 'تا · ها',
  طسم: 'تا · سیییین-مییییم',
  طس: 'تا · سیییین',
  يس: 'یا · سیییین',
  ص: 'سااااد',
  حم: 'حا · مییییم',
  عسق: 'عەیییین · سیییین · قااااف',
  ق: 'قااااف',
  ن: 'نوووون',
};

const ARABIC_TO_KURDISH_CONSONANT: Record<string, string> = {
  ب: 'ب',
  ت: 'ت',
  ث: 'ث',
  ج: 'ج',
  ح: 'ح',
  خ: 'خ',
  د: 'د',
  ذ: 'ذ',
  ر: 'ر',
  ز: 'ز',
  س: 'س',
  ش: 'ش',
  ص: 'ص',
  ض: 'ض',
  ط: 'ط',
  ظ: 'ظ',
  ع: 'ع',
  غ: 'غ',
  ف: 'ف',
  ق: 'ق',
  ك: 'ک',
  ل: 'ل',
  م: 'م',
  ن: 'ن',
  ه: 'ھ',
  و: 'و',
  ي: 'ی',
  ء: 'ئ',
  أ: 'ئ',
  إ: 'ئ',
  ؤ: 'ئ',
  ئ: 'ئ',
  آ: 'ئ',
  ة: 'ت',
};

function stripNonBaseMarks(word: string): string {
  return word
    .replace(NON_SPOKEN_MARKS, '')
    .replace(STRIP_NO_SPACE_MARKS, '')
    .replace(/[\u064B-\u065F\u0670\u06DF-\u06ED\u0640]/g, '')
    .replace(/ٱ/g, 'ا');
}

function parseArabicUnits(word: string): ParsedUnit[] {
  const cleaned = word.replace(NON_SPOKEN_MARKS, '').replace(STRIP_NO_SPACE_MARKS, '').trim();
  const units: ParsedUnit[] = [];

  for (const ch of cleaned) {
    if (DIACRITICS.has(ch)) {
      const current = units[units.length - 1];
      if (!current) continue;
      if (ch === FATHA) current.hasFatha = true;
      else if (ch === KASRA) current.hasKasra = true;
      else if (ch === DAMMA) current.hasDamma = true;
      else if (ch === SUKOON || ch === '\u06E1') current.hasSukoon = true;
      else if (ch === SHADDAH) current.hasShaddah = true;
      else if (ch === TANWEEN_FATH) current.hasTanweenFath = true;
      else if (ch === TANWEEN_DAMM) current.hasTanweenDamm = true;
      else if (ch === TANWEEN_KASR) current.hasTanweenKasr = true;
      else if (ch === DAGGER_ALIF) current.hasDaggerAlif = true;
      else if (ch === MADDAH) current.hasMaddah = true;
      else if (ch === HAMZA_ABOVE) current.hasHamzaAbove = true;
      else if (ch === HAMZA_BELOW) current.hasHamzaBelow = true;
      else if (ch === SILENT_ZERO) current.hasSilentZero = true;
      else if (ch === WASL_ZERO) current.hasWaslZero = true;
      else if (ch === SMALL_HIGH_MEEM) current.hasSmallHighMeem = true;
      else if (ch === SMALL_WAF_SILAH) current.hasSmallWaw = true;
      else if (ch === SMALL_YA_SILAH) current.hasSmallYa = true;
      continue;
    }

    units.push({
      base: ch,
      hasFatha: false,
      hasKasra: false,
      hasDamma: false,
      hasSukoon: false,
      hasShaddah: false,
      hasTanweenFath: false,
      hasTanweenDamm: false,
      hasTanweenKasr: false,
      hasDaggerAlif: false,
      hasMaddah: false,
      hasHamzaAbove: false,
      hasHamzaBelow: false,
      hasSilentZero: false,
      hasWaslZero: false,
      hasSmallHighMeem: false,
      hasSmallWaw: false,
      hasSmallYa: false,
    });
  }

  return units.filter((u) => {
    if (u.base !== TATWEEL) return true;
    return u.hasHamzaAbove || u.hasHamzaBelow || u.hasDaggerAlif;
  });
}

function hasAnyShortVowel(u: ParsedUnit): boolean {
  return (
    u.hasFatha ||
    u.hasKasra ||
    u.hasDamma ||
    u.hasTanweenFath ||
    u.hasTanweenDamm ||
    u.hasTanweenKasr
  );
}

function isPurePlainAlif(u: ParsedUnit): boolean {
  return u.base === 'ا' && !hasAnyShortVowel(u) && !u.hasHamzaAbove && !u.hasHamzaBelow;
}

function isAlifWaslWord(units: ParsedUnit[]): boolean {
  if (units.length === 0) return false;
  const first = units[0];
  if (first.base === ALIF_WASLA) return true;
  if (
    first.base === 'ا' &&
    !hasAnyShortVowel(first) &&
    !first.hasMaddah &&
    !first.hasHamzaAbove &&
    !first.hasHamzaBelow
  ) {
    if (units[1]?.base === 'ل') return true;
    if (units[1] && (units[1].hasSukoon || !hasAnyShortVowel(units[1]))) return true;
  }
  return false;
}

function getInitialWaslVowel(units: ParsedUnit[]): 'ئە' | 'ئی' | 'ئو' {
  if (units[1]?.base === 'ل') return 'ئە';
  const third = units[3];
  if (third && third.hasDamma) return 'ئو';
  return 'ئی';
}

function isLafzAlJalalah(bare: string): boolean {
  return (
    bare === 'الله' ||
    bare === 'لله' ||
    bare === 'بالله' ||
    bare === 'تالله' ||
    bare === 'والله' ||
    bare === 'فالله' ||
    bare === 'ابالله'
  );
}

function isRaHeavy(units: ParsedUnit[], idx: number, isEndOfAyah: boolean): boolean {
  const u = units[idx];
  if (u.hasFatha || u.hasDamma || u.hasTanweenFath || u.hasTanweenDamm || u.hasDaggerAlif) {
    return true;
  }
  if (u.hasKasra || u.hasTanweenKasr) {
    return false;
  }
  const prev = units[idx - 1];
  if (!prev) return true;
  if (prev.hasFatha || prev.hasDamma || prev.base === 'ا' || prev.base === 'و') {
    return true;
  }
  if (prev.hasKasra || prev.base === 'ي' || prev.base === 'ى') {
    const next = units[idx + 1];
    if (
      next &&
      !isEndOfAyah &&
      ['ص', 'ض', 'ط', 'ظ', 'ق', 'غ', 'خ'].includes(next.base) &&
      !next.hasKasra
    ) {
      return true;
    }
    return false;
  }
  return false;
}

function getLastSpokenVowelType(units: ParsedUnit[]): 'fatha' | 'damma' | 'kasra' | 'consonant' {
  for (let k = units.length - 1; k >= 0; k--) {
    const u = units[k];
    if (u.hasSilentZero) continue;
    if (u.hasDamma || u.hasTanweenDamm || u.hasSmallWaw) return 'damma';
    if (u.hasKasra || u.hasTanweenKasr || u.hasSmallYa) return 'kasra';
    if (u.hasFatha || u.hasTanweenFath || u.hasDaggerAlif) return 'fatha';
    if (u.base === 'ا' || u.base === 'ى') {
      const prev = units[k - 1];
      if (prev?.hasKasra) return 'kasra';
      if (prev?.hasFatha) return 'fatha';
      return 'kasra';
    }
    if (u.base === 'ي') return 'kasra';
    if (u.base === 'و') return 'damma';
    return 'consonant';
  }
  return 'consonant';
}

function getFirstEffectiveConsonant(units: ParsedUnit[]): string | null {
  if (units.length === 0) return null;
  if (isAlifWaslWord(units)) {
    if (units[1]?.base === 'ل') {
      if (units[1].hasShaddah) return 'ل';
      const afterLam = units[2];
      if (afterLam && SUN_LETTERS.has(afterLam.base)) return afterLam.base;
      return 'ل';
    }
    return units[1]?.base ?? null;
  }
  return units[0].base;
}

function wordEndsWithTanween(units: ParsedUnit[]): 'fath' | 'damm' | 'kasr' | null {
  for (let k = units.length - 1; k >= 0; k--) {
    const u = units[k];
    if (u.hasSilentZero) continue;
    if (u.hasTanweenFath) return 'fath';
    if (u.hasTanweenDamm) return 'damm';
    if (u.hasTanweenKasr) return 'kasr';
    if (isPurePlainAlif(u) || u.base === 'ى') continue;
    break;
  }
  return null;
}

function wordEndsWithNoonSakinah(units: ParsedUnit[]): boolean {
  const last = units[units.length - 1];
  return (
    last?.base === 'ن' &&
    !hasAnyShortVowel(last) &&
    !last.hasShaddah &&
    !last.hasDaggerAlif
  );
}

function wordEndsWithMeemSakinah(units: ParsedUnit[]): boolean {
  const last = units[units.length - 1];
  return last?.base === 'م' && !hasAnyShortVowel(last) && !last.hasShaddah;
}

interface RenderWordResult {
  text: string;
  /** Coda consonant(s) to fuse onto the END of the previous word before placing '-' */
  codaOnPrev: string | null;
  /** Whether the next word's leading shaddah was already emitted by this word's Idgham */
  consumedNextShaddah: boolean;
}

function renderWord(
  rawWord: string,
  prevUnits: ParsedUnit[] | null,
  nextUnits: ParsedUnit[] | null,
  isFirstInUtterance: boolean,
  isLastInAyah: boolean,
  suppressLeadingShaddah: boolean,
  rulesSet: Set<TajweedRuleKey>
): RenderWordResult {
  const bare = stripNonBaseMarks(rawWord);

  if (MUQATTAAT_MAP[bare]) {
    rulesSet.add('muqattaat');
    rulesSet.add('madd');
    return { text: MUQATTAAT_MAP[bare], codaOnPrev: null, consumedNextShaddah: false };
  }

  if (bare === 'مجرىها' || bare === 'مجريها') {
    rulesSet.add('imalah');
    return { text: 'مەجرێھا', codaOnPrev: null, consumedNextShaddah: false };
  }

  if (bare === 'بسم') {
    return { text: 'بیسمی', codaOnPrev: null, consumedNextShaddah: false };
  }

  const units = parseArabicUnits(rawWord);
  if (units.length === 0) {
    return { text: '', codaOnPrev: null, consumedNextShaddah: false };
  }

  if ((bare === 'أنا' || bare === 'انا') && units[units.length - 1]?.hasWaslZero) {
    return {
      text: isLastInAyah ? 'ئەنا' : 'ئەنە',
      codaOnPrev: null,
      consumedNextShaddah: false,
    };
  }

  if (bare.startsWith('ءاعجم') || rawWord.includes('\u06EC')) {
    return {
      text: isLastInAyah ? 'ئا-ئەعجەمیی' : 'ئا-ئەعجەمیییون',
      codaOnPrev: null,
      consumedNextShaddah: false,
    };
  }

  const nextStartsWithWasl = nextUnits ? isAlifWaslWord(nextUnits) : false;
  const nextFirstConsonant = nextUnits ? getFirstEffectiveConsonant(nextUnits) : null;
  const prevVowelType = prevUnits ? getLastSpokenVowelType(prevUnits) : 'consonant';

  // Lafz al-Jalalah ("الله", "لله", "والله", ...)
  if (isLafzAlJalalah(bare)) {
    const isHeavy =
      bare.startsWith('لله') || bare.startsWith('بالله')
        ? false
        : isFirstInUtterance
          ? true
          : prevVowelType === 'fatha' || prevVowelType === 'damma';

    if (isHeavy) rulesSet.add('tafkheem_jalalah');
    else rulesSet.add('tarqeeq_jalalah');

    const lamSingle = isHeavy ? 'ڵ' : 'ل';
    const lamDouble = isHeavy ? 'ڵڵ' : 'لل';
    const lastUnit = units[units.length - 1];
    let suffix = '';
    if (isLastInAyah) {
      rulesSet.add('waqf');
      suffix = 'ھ';
    } else {
      suffix = lastUnit.hasDamma ? 'ھو' : lastUnit.hasKasra ? 'ھی' : 'ھە';
    }

    if (bare === 'لله') {
      return {
        text: `لیل-${lamSingle}ا${suffix}`,
        codaOnPrev: null,
        consumedNextShaddah: false,
      };
    }
    if (bare === 'بالله') {
      return {
        text: `بیل-${lamSingle}ا${suffix}`,
        codaOnPrev: null,
        consumedNextShaddah: false,
      };
    }
    if (bare === 'تالله') {
      return {
        text: `تە${lamSingle}-${lamSingle}ا${suffix}`,
        codaOnPrev: null,
        consumedNextShaddah: false,
      };
    }
    if (bare === 'والله') {
      return {
        text: `وە${lamSingle}-${lamSingle}ا${suffix}`,
        codaOnPrev: null,
        consumedNextShaddah: false,
      };
    }
    if (bare === 'فالله') {
      return {
        text: `فە${lamSingle}-${lamSingle}ا${suffix}`,
        codaOnPrev: null,
        consumedNextShaddah: false,
      };
    }

    if (isFirstInUtterance) {
      return {
        text: `ئە${lamDouble}ا${suffix}`,
        codaOnPrev: null,
        consumedNextShaddah: false,
      };
    }
    rulesSet.add('wasl');
    return {
      text: `${lamSingle}ا${suffix}`,
      codaOnPrev: lamSingle,
      consumedNextShaddah: false,
    };
  }

  // Leading Hamzat al-Wasl handling + syllable-coda attachment to previous word
  let startIdx = 0;
  let prefix = '';
  let codaOnPrev: string | null = null;
  let suppressFirstConsonantShaddah = suppressLeadingShaddah;

  if (isAlifWaslWord(units)) {
    const lamUnit = units[1];
    const isDefiniteArticle = lamUnit?.base === 'ل';
    const isRelativePronounWithShaddaLam = isDefiniteArticle && lamUnit.hasShaddah; // الَّذِي, الَّتِي, اللَّائِي

    if (isFirstInUtterance) {
      prefix = getInitialWaslVowel(units);
      if (isRelativePronounWithShaddaLam) {
        rulesSet.add('shamsiyyah');
        startIdx = 1; // Let 'ل' with Shaddah render 'لل' -> ئەللەذیی
      } else if (isDefiniteArticle) {
        const afterLam = units[2];
        if (afterLam && SUN_LETTERS.has(afterLam.base)) {
          rulesSet.add('shamsiyyah');
          startIdx = 2; // Sun letter carries shaddah -> ئەضضااللیین
        } else {
          prefix += 'ل';
          startIdx = 2;
        }
      } else {
        startIdx = 1;
      }
    } else {
      rulesSet.add('wasl');
      if (isRelativePronounWithShaddaLam) {
        rulesSet.add('shamsiyyah');
        codaOnPrev = 'ل';
        suppressFirstConsonantShaddah = true; // 'ل' already attached to prev -> صیڕاطەل-لەذیینە
        startIdx = 1;
      } else if (isDefiniteArticle) {
        const afterLam = units[2];
        if (afterLam && SUN_LETTERS.has(afterLam.base)) {
          rulesSet.add('shamsiyyah');
          let kSun: string;
          if (afterLam.base === 'ر') {
            rulesSet.add('tafkheem_ra');
            kSun = isRaHeavy(units, 2, isLastInAyah) ? 'ڕ' : 'ر';
          } else {
            kSun = ARABIC_TO_KURDISH_CONSONANT[afterLam.base] ?? afterLam.base;
          }
          codaOnPrev = kSun;
          suppressFirstConsonantShaddah = true; // Put 1st copy on prev word: ڕەحمانیر-ڕەحییم
          startIdx = 2;
        } else {
          codaOnPrev = 'ل';
          startIdx = 2;
        }
      } else {
        // Verb starting with ٱ connected mid-phrase (e.g. رَبَّنَا ٱغْفِرْ, قَالُوا ٱدْعُ):
        // Attach the first consonant only with empty-string marker if needed, or clean hyphen
        codaOnPrev = '';
        startIdx = 1;
      }
    }
  }

  const tanweenKind = wordEndsWithTanween(units);
  const endsNoonSakin = wordEndsWithNoonSakinah(units);
  const endsMeemSakin = wordEndsWithMeemSakinah(units);
  let consumedNextShaddah = false;

  const out: string[] = prefix ? [prefix] : [];

  for (let i = startIdx; i < units.length; i++) {
    const u = units[i];
    const prev = i > 0 ? units[i - 1] : null;
    const next = i + 1 < units.length ? units[i + 1] : null;
    const isFinalUnit = i === units.length - 1;

    // Silent Uthmani zero (۟) or wasl zero (۠)
    if (u.hasSilentZero) continue;
    if (u.hasWaslZero && !isLastInAyah) continue;

    // Internal prefixed Hamzat al-Wasl (e.g. وَٱلنَّاسِ, فَٱلْحَقَّ, وَٱنْحَرْ, وَٱمْرَأَتُهُۥ)
    if (u.base === ALIF_WASLA && i > 0) {
      rulesSet.add('wasl');
      if (next?.base === 'ل') {
        if (next.hasShaddah) {
          rulesSet.add('shamsiyyah');
          // Let next 'ل' emit 'لل' naturally (وَلْل... -> وەللەتیی)
        } else {
          const afterLam = units[i + 2];
          if (afterLam && SUN_LETTERS.has(afterLam.base)) {
            rulesSet.add('shamsiyyah');
            i++; // Skip silent 'ل' so sun letter doubles naturally: وَٱلنَّاسِ -> وەنناس
          }
        }
      }
      continue;
    }

    // Silent plural-ending Alif after Waw (قَالُوا)
    if (
      u.base === 'ا' &&
      !hasAnyShortVowel(u) &&
      prev?.base === 'و' &&
      (i === units.length - 1 || units[i + 1]?.hasSilentZero)
    ) {
      continue;
    }

    // Silent Alif in مِائَة
    if (u.base === 'ا' && !hasAnyShortVowel(u) && prev?.base === 'م' && prev.hasKasra && next?.base === 'ئ') {
      continue;
    }

    // Idgham Mutajanisayn / Mutaqaribayn inside word (e.g. عَبَدتُّمْ -> عەبەتتوم):
    // First consonant has NO vowel and NO explicit sukoon, followed immediately by a Shaddah consonant
    if (
      !hasAnyShortVowel(u) &&
      !u.hasSukoon &&
      !u.hasShaddah &&
      !u.hasDaggerAlif &&
      next?.hasShaddah &&
      ['د', 'ت', 'ذ', 'ث', 'ب', 'ط'].includes(u.base)
    ) {
      continue;
    }

    // Tatweel-carried Hamza (يَـُٔودُهُۥ, قُرْءَان)
    if (u.base === TATWEEL) {
      out.push('ئ');
      if (u.hasDamma) {
        if (next && next.base === 'و' && !hasAnyShortVowel(next) && !next.hasShaddah) {
          out.push(next.hasMaddah ? 'ووو' : 'وو');
          i++;
        } else {
          out.push('و');
        }
      } else if (u.hasKasra) {
        out.push('ی');
      } else if (u.hasFatha) {
        if (!(next && next.base === 'ا' && !hasAnyShortVowel(next))) {
          out.push('ە');
        }
      } else if (u.hasDaggerAlif) {
        out.push('ا');
      }
      continue;
    }

    // Special Uthmani وٰ without Fatha (ٱلصَّلَوٰةَ, ٱلزَّكَوٰةَ, ٱلْحَيَوٰةَ) -> silent و, read ا!
    // IMPORTANT: Do NOT trigger when و HAS Fatha (e.g. ٱلسَّمَٰوَٰتِ -> وَا)!
    if (u.base === 'و' && u.hasDaggerAlif && !u.hasFatha && !u.hasDamma && !u.hasKasra) {
      out.push(u.hasMaddah ? 'اا' : 'ا');
      if (u.hasMaddah) rulesSet.add('madd');
      continue;
    }

    // Bare Alif Madd
    if (u.base === 'ا' && !hasAnyShortVowel(u) && !u.hasHamzaAbove && !u.hasHamzaBelow) {
      if (prev?.hasTanweenFath) continue;
      if (isFinalUnit && nextStartsWithWasl && !isLastInAyah) {
        rulesSet.add('wasl');
        out.push('ە');
        continue;
      }
      if (prev?.hasFatha) {
        if (u.hasMaddah) {
          rulesSet.add('madd');
          out.push('اا');
        } else {
          out.push('ا');
        }
      } else if (u.hasMaddah) {
        rulesSet.add('madd');
        out.push('ئاا');
      } else if (i === 0) {
        out.push('ئا');
      }
      continue;
    }

    // Pure Alif Maqsura or Dotless Final Ya (ONLY when 'ى' has NO short vowels/sukoon/shaddah!)
    const isVowellessDotlessYa =
      u.base === 'ى' && !hasAnyShortVowel(u) && !u.hasShaddah && !u.hasSukoon;

    if (isVowellessDotlessYa) {
      if (prev?.hasTanweenFath) continue;

      const isAlifSound = u.hasDaggerAlif || Boolean(prev?.hasFatha);
      if (isFinalUnit && nextStartsWithWasl && !isLastInAyah) {
        rulesSet.add('wasl');
        out.push(isAlifSound ? 'ە' : 'ی');
        continue;
      }
      if (isAlifSound) {
        if (u.hasMaddah) {
          rulesSet.add('madd');
          out.push('اا');
        } else {
          out.push('ا');
        }
      } else {
        // Uthmani final dotless Ya = long Ya (فِى, ٱلَّذِى, أَبِى, إِنِّىٓ)
        if (u.hasMaddah) {
          rulesSet.add('madd');
          out.push('ییی');
        } else {
          out.push('یی');
        }
      }
      continue;
    }

    // Pure Waw Madd (و without short vowel/shaddah/sukoon after Damma)
    if (
      u.base === 'و' &&
      !hasAnyShortVowel(u) &&
      !u.hasShaddah &&
      !u.hasSukoon &&
      !u.hasDaggerAlif &&
      prev?.hasDamma
    ) {
      const nextIsSilentEnding =
        isFinalUnit ||
        (i === units.length - 2 && (units[i + 1].hasSilentZero || isPurePlainAlif(units[i + 1])));
      if (nextIsSilentEnding && nextStartsWithWasl && !isLastInAyah) {
        rulesSet.add('wasl');
        out.push('و');
        continue;
      }
      if (u.hasMaddah) {
        rulesSet.add('madd');
        out.push('ووو');
      } else {
        out.push('وو');
      }
      continue;
    }

    // Pure Ya Madd (ي without short vowel/shaddah/sukoon after Kasra)
    if (
      u.base === 'ي' &&
      !hasAnyShortVowel(u) &&
      !u.hasShaddah &&
      !u.hasSukoon &&
      prev?.hasKasra
    ) {
      if (isFinalUnit && nextStartsWithWasl && !isLastInAyah) {
        rulesSet.add('wasl');
        out.push('ی');
        continue;
      }
      if (u.hasMaddah) {
        rulesSet.add('madd');
        out.push('ییی');
      } else {
        out.push('یی');
      }
      continue;
    }

    // Trailing Noon Sakinah at word boundary
    if (
      isFinalUnit &&
      endsNoonSakin &&
      !isLastInAyah &&
      nextUnits &&
      !nextStartsWithWasl &&
      nextFirstConsonant
    ) {
      if (u.hasSmallHighMeem || nextFirstConsonant === 'ب') {
        rulesSet.add('iqlab');
        out.push('م');
        continue;
      }
      if (IDGHAM_NO_GHUNNAH.has(nextFirstConsonant)) {
        rulesSet.add('idgham_no_ghunnah');
        consumedNextShaddah = true;
        out.push(nextFirstConsonant === 'ر' ? 'ڕ' : 'ل');
        continue;
      }
      if (IDGHAM_GHUNNAH.has(nextFirstConsonant)) {
        rulesSet.add('idgham_ghunnah');
        consumedNextShaddah = true;
        out.push(ARABIC_TO_KURDISH_CONSONANT[nextFirstConsonant] ?? 'ن');
        continue;
      }
      out.push('ن');
      continue;
    }

    // Mid-word Noon Sakinah + ب -> Iqlab (أَنبِئْهُمْ)
    if (
      u.base === 'ن' &&
      !hasAnyShortVowel(u) &&
      !u.hasShaddah &&
      (u.hasSmallHighMeem || next?.base === 'ب')
    ) {
      rulesSet.add('iqlab');
      out.push('م');
      continue;
    }

    // Trailing Meem Sakinah + م -> Idgham Shafawi
    if (
      isFinalUnit &&
      endsMeemSakin &&
      !isLastInAyah &&
      nextUnits &&
      !nextStartsWithWasl &&
      nextFirstConsonant === 'م'
    ) {
      rulesSet.add('idgham_ghunnah');
      consumedNextShaddah = true;
      out.push('م');
      continue;
    }

    // Consonant Mapping
    let kCons: string;
    if (u.base === 'ر') {
      const heavy = isRaHeavy(units, i, isLastInAyah);
      if (heavy) rulesSet.add('tafkheem_ra');
      kCons = heavy ? 'ڕ' : 'ر';
    } else if (u.base === 'ة') {
      if (isLastInAyah) {
        rulesSet.add('waqf');
        kCons = 'ھ';
      } else {
        kCons = 'ت';
      }
    } else if (u.base === 'ى') {
      // Uthmani 'ى' WITH vowels/shaddah/sukoon (ٱلْحَىُّ, شَىْءٍ, ٱلْعَلِىُّ) IS consonant 'ی'!
      kCons = 'ی';
    } else if (u.base === 'ا' && (u.hasHamzaAbove || u.hasHamzaBelow || hasAnyShortVowel(u))) {
      kCons = 'ئ';
    } else if (u.base === 'آ') {
      kCons = 'ئ';
    } else {
      kCons = ARABIC_TO_KURDISH_CONSONANT[u.base] ?? u.base;
    }

    out.push(kCons);
    const shouldSkipThisShaddah = i === startIdx && suppressFirstConsonantShaddah;
    if (u.hasShaddah && !shouldSkipThisShaddah) {
      if (
        !(isFinalUnit && isLastInAyah && (kCons === 'و' || kCons === 'ی')) &&
        kCons !== 'ی'
      ) {
        out.push(kCons);
      } else if (kCons === 'ی' && !u.hasKasra && !prev?.hasKasra) {
        // Keep double Ya only when distinct consonantal Shaddah (e.g. إِيَّاكَ -> ئییاکە, حَيُّ -> حەیو -> wait keep ئییاکە!)
        out.push('ی');
      }
    }

    // Check following explicit Long Vowel or Dagger Alif
    const followedByPlainAlif =
      next &&
      next.base === 'ا' &&
      !hasAnyShortVowel(next) &&
      !next.hasHamzaAbove &&
      !next.hasHamzaBelow &&
      !next.hasSilentZero &&
      !(u.base === 'م' && u.hasKasra && next.base === 'ا');

    const followedByAlifMaqsura =
      next &&
      (next.base === 'ى' || next.base === 'ا') &&
      (next.hasDaggerAlif || (u.hasFatha && next.base === 'ى')) &&
      !hasAnyShortVowel(next) &&
      !next.hasShaddah &&
      !next.hasSukoon;

    const followedByWawMadd =
      next &&
      next.base === 'و' &&
      !hasAnyShortVowel(next) &&
      !next.hasShaddah &&
      !next.hasSukoon &&
      !next.hasSilentZero &&
      !next.hasDaggerAlif &&
      u.hasDamma;

    const followedByYaMadd =
      next &&
      (next.base === 'ي' ||
        (next.base === 'ى' && !next.hasDaggerAlif && !next.hasShaddah && !next.hasSukoon)) &&
      !hasAnyShortVowel(next) &&
      !next.hasShaddah &&
      !next.hasSukoon &&
      !next.hasSilentZero &&
      u.hasKasra;

    // A) End-of-Ayah Waqf
    if (isFinalUnit && isLastInAyah) {
      if (u.hasTanweenFath && u.base !== 'ة') {
        rulesSet.add('waqf');
        out.push('ا');
      } else if (u.hasDaggerAlif) {
        out.push(u.hasMaddah ? 'اا' : 'ا');
      } else if (u.base === 'ة' || hasAnyShortVowel(u)) {
        rulesSet.add('waqf');
      }
      continue;
    }

    const isBeforeFinalTanweenAlif =
      i === units.length - 2 &&
      u.hasTanweenFath &&
      (isPurePlainAlif(units[i + 1]) || units[i + 1].base === 'ى');

    if (isBeforeFinalTanweenAlif && isLastInAyah) {
      rulesSet.add('waqf');
      if (u.base !== 'ة') out.push('ا');
      continue;
    }

    // B) Dagger Alif
    if (u.hasDaggerAlif) {
      if (isFinalUnit && nextStartsWithWasl && !isLastInAyah) {
        rulesSet.add('wasl');
        out.push('ە');
      } else if (u.hasMaddah) {
        rulesSet.add('madd');
        out.push('اا');
      } else {
        out.push('ا');
      }
      continue;
    }

    // C) آ Maddah
    if (u.base === 'آ') {
      rulesSet.add('madd');
      out.push('ا');
      continue;
    }

    // D) Tanween (ً ٌ ٍ) with Cross-Word Tajweed
    if (u.hasTanweenFath || u.hasTanweenDamm || u.hasTanweenKasr) {
      const baseVowel = u.hasTanweenFath ? 'ە' : u.hasTanweenDamm ? 'و' : 'ی';

      if (nextStartsWithWasl && nextUnits) {
        rulesSet.add('wasl');
        out.push(`${baseVowel}نی`);
        continue;
      }

      if (!nextUnits || !nextFirstConsonant) {
        out.push(`${baseVowel}ن`);
        continue;
      }

      if (nextFirstConsonant === 'ب') {
        rulesSet.add('iqlab');
        out.push(`${baseVowel}م`);
      } else if (IDGHAM_NO_GHUNNAH.has(nextFirstConsonant)) {
        rulesSet.add('idgham_no_ghunnah');
        consumedNextShaddah = true;
        out.push(`${baseVowel}${nextFirstConsonant === 'ر' ? 'ڕ' : 'ل'}`);
      } else if (IDGHAM_GHUNNAH.has(nextFirstConsonant)) {
        rulesSet.add('idgham_ghunnah');
        consumedNextShaddah = true;
        out.push(`${baseVowel}${ARABIC_TO_KURDISH_CONSONANT[nextFirstConsonant] ?? 'ن'}`);
      } else {
        out.push(`${baseVowel}ن`);
      }
      continue;
    }

    // E) Short Fatha / Damma / Kasra
    if (u.hasFatha) {
      if (!followedByPlainAlif && !followedByAlifMaqsura) {
        out.push('ە');
      }
    } else if (u.hasDamma) {
      if (!followedByWawMadd) {
        out.push('و');
      }
      if (u.hasSmallWaw) {
        if (isLastInAyah) {
          rulesSet.add('waqf');
        } else {
          rulesSet.add('silah');
          if (u.hasMaddah) rulesSet.add('madd');
          out[out.length - 1] = u.hasMaddah ? 'ووو' : 'وو';
        }
      }
    } else if (u.hasKasra) {
      if (!followedByYaMadd) {
        out.push('ی');
      }
      if (u.hasSmallYa) {
        if (isLastInAyah) {
          rulesSet.add('waqf');
        } else {
          rulesSet.add('silah');
          if (u.hasMaddah) rulesSet.add('madd');
          out[out.length - 1] = u.hasMaddah ? 'ییی' : 'یی';
        }
      }
    }
  }

  void tanweenKind;

  return {
    text: out.join('').replace(/یییی/g, 'ییی').replace(/وووو/g, 'ووو'),
    codaOnPrev,
    consumedNextShaddah,
  };
}

/**
 * Converts a full Uthmani Arabic ayah into scholarly Kurdish phonetic script
 * along with the list of Tajweed rules applied in that ayah.
 */
export function transliterateAyahToKurdish(uthmaniText: string): KurdishAyahResult {
  const rulesSet = new Set<TajweedRuleKey>();
  const cleaned = uthmaniText.replace(NON_SPOKEN_MARKS, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return { kurdish: '', rules: [] };

  const rawWords = cleaned.split(' ').filter((w) => stripNonBaseMarks(w).length > 0);
  if (rawWords.length === 0) return { kurdish: '', rules: [] };

  const parsedAll = rawWords.map((w) => parseArabicUnits(w));
  const renderedParts: string[] = [];
  let suppressNextShaddah = false;

  for (let i = 0; i < rawWords.length; i++) {
    const prevUnits = i > 0 ? parsedAll[i - 1] : null;
    const nextUnits = i + 1 < rawWords.length ? parsedAll[i + 1] : null;
    const isFirstInUtterance = i === 0;
    const isLastInAyah = i === rawWords.length - 1;

    const { text, codaOnPrev, consumedNextShaddah } = renderWord(
      rawWords[i],
      prevUnits,
      nextUnits,
      isFirstInUtterance,
      isLastInAyah,
      suppressNextShaddah,
      rulesSet
    );

    suppressNextShaddah = consumedNextShaddah;

    if (!text) continue;
    if (codaOnPrev !== null && renderedParts.length > 0) {
      renderedParts[renderedParts.length - 1] =
        `${renderedParts[renderedParts.length - 1]}${codaOnPrev}-${text}`;
    } else {
      renderedParts.push(text);
    }
  }

  return {
    kurdish: renderedParts.join(' ').trim(),
    rules: Array.from(rulesSet),
  };
}
