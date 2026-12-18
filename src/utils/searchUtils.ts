/**
 * Tri-lingual transliterated phonetic search utility across Georgian (KA), English (EN), and Hebrew (HE).
 * Supports fuzzy matching across holy artifacts, e.g.:
 *   "მეგილა" <-> "Megillah" <-> "Megila" <-> "מגילה"
 *   "მეზუზა" <-> "Mezuzah" <-> "Mezuza" <-> "מזוזה"
 *   "თეფილინი" <-> "Tefillin" <-> "Tefilin" <-> "תפילין"
 *   "თორა" <-> "Torah" <-> "Tora" <-> "תורה"
 *   "ხანუქია" <-> "Hanukkiah" <-> "Chanukiah" <-> "חנוכייה"
 *   "კიდუში" <-> "Kiddush" <-> "Kidush" <-> "קידוש"
 *   "შოფარი" <-> "Shofar" <-> "שופר"
 */

const TRANSLITERATION_SYNONYM_GROUPS: string[][] = [
  ['mezuzah', 'mezuza', 'mezuzot', 'מזוזה', 'מזוזות', 'მეზუზა', 'მეზუზები'],
  ['tefillin', 'tefilin', 'tfillin', 'תפילין', 'თეფილინი', 'თფილინი', 'rashi', 'rabbeinu tam'],
  ['megillah', 'megila', 'esther', 'hamelech', 'מגילה', 'מגילת אסתר', 'მეგილა', 'მეგილათ ესთერი'],
  ['torah', 'tora', 'sefer torah', 'sefer', 'תורה', 'ספר תורה', 'თორა', 'სეფერ თორა'],
  ['hanukkiah', 'hanukiah', 'chanukiah', 'chanukah', 'hanukkah', 'menorah', 'חנוכייה', 'חנוכה', 'מנורה', 'ხანუქია', 'ხანუკა'],
  ['kiddush', 'kidush', 'goblet', 'cup', 'קידוש', 'גביע', 'კიდუში', 'სასმისი'],
  ['shofar', 'shofarot', 'שופר', 'שופרות', 'შოფარი'],
  ['mantle', 'meil', 'מעיל', 'სამოსი', 'მეილი'],
  ['parochet', 'ark curtain', 'פרוכת', 'ფაროხეტი'],
  ['crown', 'keter', 'כתר', 'გვირგვინი', 'კეტერი'],
  ['finials', 'rimonim', 'רימונים', 'რიმონები'],
  ['breastplate', 'tas', 'טס', 'ტასი'],
  ['yad', 'pointer', 'יד', 'იადი'],
  ['seder', 'pesach', 'passover', 'סדר', 'פסח', 'קערת פסח', 'სედერი', 'პასექი'],
  ['etrog', 'sukkot', 'אתרוג', 'סוכות', 'ეთროგი', 'სუკოთი'],
  ['tallit', 'tzitzit', 'טלית', 'ציצית', 'ტალითი', 'ციცითი'],
  ['siddur', 'chumash', 'סידור', 'חומש', 'სიდური'],
  ['havdalah', 'besamim', 'הבדלה', 'בשמים', 'ჰავდალა'],
  ['shabbat', 'shabbos', 'candlesticks', 'challah', 'שבת', 'פמוטים', 'חלה', 'შაბათი', 'შანდლები'],
  ['silver', 'sterling', '925', 'כסף', '925 סטרלינג', 'ვერცხლი'],
  ['velvet', 'silk', 'קטיפה', 'משי', 'ხავერდი', 'აბრეშუმი'],
  ['magiah', 'checker', 'inspection', 'מגיה', 'בדיקה', 'მაგიაჰი', 'შემოწმება'],
  ['sofer', 'scribe', 'stam', 'סופר', 'סת״ם', 'სოფერი', 'სტამი'],
];

const NIKKUD_REGEX = /[\u0591-\u05C7]/g;

export function normalizeSearchToken(input: string): string {
  return input
    .toLowerCase()
    .replace(NIKKUD_REGEX, '')
    .replace(/['"`׳״\-_.,/\\()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function expandTransliterationTerms(query: string): string[] {
  const norm = normalizeSearchToken(query);
  if (!norm) return [];
  const words = norm.split(' ').filter(Boolean);
  const terms = new Set<string>([norm]);

  for (const w of words) {
    terms.add(w);
    for (const group of TRANSLITERATION_SYNONYM_GROUPS) {
      const normalizedGroup = group.map(normalizeSearchToken);
      const hit = normalizedGroup.some((g) => g === w || g.includes(w) || (w.length >= 3 && w.includes(g)));
      if (hit) {
        for (const synonym of normalizedGroup) {
          terms.add(synonym);
        }
      }
    }
  }

  return Array.from(terms);
}

export function matchesTransliteratedQuery(
  rawQuery: string,
  searchableFields: Array<string | undefined | null>
): boolean {
  const normQuery = normalizeSearchToken(rawQuery);
  if (!normQuery) return true;
  const combinedHaystack = normalizeSearchToken(
    searchableFields.filter((x): x is string => Boolean(x)).join(' ')
  );
  if (!combinedHaystack) return false;
  if (combinedHaystack.includes(normQuery)) return true;

  const expanded = expandTransliterationTerms(rawQuery);
  return expanded.some((term) => term.length >= 2 && combinedHaystack.includes(term));
}
