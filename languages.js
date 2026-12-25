/**
 * Language character coverage presets for Fontra Spacing Lab.
 * Grouped into: uppercase, lowercase, numerals, punctuation, diacritics, special.
 * These represent general Unicode character coverage checks—not official
 * Monotype or MyFonts certification standards.
 */

const BASE_NUMERALS = "0123456789";
const BASE_PUNCTUATION = ".,:;!?-'\"()[]/&–—…";
const BASE_SPECIAL = "@#$%+*=<>{}|~^`\\";
const ASCII_UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const ASCII_LOWER = "abcdefghijklmnopqrstuvwxyz";

export const LANGUAGE_PRESETS = {
  english: {
    id: "english",
    name: "English",
    sampleWords: ["Hamburg", "Typography", "Spacing", "Minimum", "Adhesion"],
    sampleParagraph:
      "Sphinx of black quartz, judge my vow. Clear spacing keeps dense paragraphs comfortable to read at every size.",
    groups: {
      uppercase: [...ASCII_UPPER],
      lowercase: [...ASCII_LOWER],
      numerals: [...BASE_NUMERALS],
      punctuation: [...BASE_PUNCTUATION],
      diacritics: [],
      special: [...BASE_SPECIAL],
    },
  },
  indonesian: {
    id: "indonesian",
    name: "Indonesian",
    sampleWords: ["Keterbacaan", "Tipografi", "Huruf", "Jarak", "Seimbang"],
    sampleParagraph:
      "Tata letak huruf yang seimbang membantu pembaca menelusuri paragraf panjang tanpa cepat lelah.",
    groups: {
      uppercase: [...ASCII_UPPER],
      lowercase: [...ASCII_LOWER],
      numerals: [...BASE_NUMERALS],
      punctuation: [...BASE_PUNCTUATION],
      diacritics: [],
      special: [...BASE_SPECIAL],
    },
  },
  french: {
    id: "french",
    name: "French",
    sampleWords: ["Élégance", "Garçon", "Cœur", "Noël", "À propos"],
    sampleParagraph:
      "Voix ambiguë d’un cœur qui au zéphyr préfère les jattes de kiwis. Les accents guident le rythme de lecture.",
    groups: {
      uppercase: [...ASCII_UPPER],
      lowercase: [...ASCII_LOWER],
      numerals: [...BASE_NUMERALS],
      punctuation: [...".,:;!?-'\"()[]/&«»–—…’"],
      diacritics: [..."ÀÂÄÆÇÉÈÊËÎÏÔŒÙÛÜŸàâäæçéèêëîïôœùûüÿ"],
      special: [...BASE_SPECIAL, "€"],
    },
  },
  german: {
    id: "german",
    name: "German",
    sampleWords: ["Größe", "Übung", "Straße", "Ähnlich", "Zwölf"],
    sampleParagraph:
      "Franz jagt im komplett verwahrlosten Taxi quer durch Bayern. Großzügige Laufweiten verbessern die Lesbarkeit.",
    groups: {
      uppercase: [...ASCII_UPPER],
      lowercase: [...ASCII_LOWER],
      numerals: [...BASE_NUMERALS],
      punctuation: [...".,:;!?-'\"()[]/&„“‚’–—…"],
      diacritics: [..."ÄÖÜẞäöüß"],
      special: [...BASE_SPECIAL, "€", "§"],
    },
  },
  spanish: {
    id: "spanish",
    name: "Spanish",
    sampleWords: ["Español", "Mañana", "Pingüino", "Diseño", "Rápido"],
    sampleParagraph:
      "El veloz murciélago hindú comía feliz cardillo y kiwi. La cigüeña tocaba el saxofón detrás del palenque de paja.",
    groups: {
      uppercase: [...ASCII_UPPER],
      lowercase: [...ASCII_LOWER],
      numerals: [...BASE_NUMERALS],
      punctuation: [...".,:;!?¿¡-'\"()[]/&–—…"],
      diacritics: [..."ÁÉÍÑÓÚÜáéíñóúü"],
      special: [...BASE_SPECIAL, "€"],
    },
  },
  latin_extended_basic: {
    id: "latin_extended_basic",
    name: "Latin Extended (Basic)",
    sampleWords: ["Łódź", "Český", "Gdańsk", "Välkommen", "Ångström"],
    sampleParagraph:
      "Combined diacritic coverage check across Western, Northern, and Central European Latin characters.",
    groups: {
      uppercase: [...ASCII_UPPER],
      lowercase: [...ASCII_LOWER],
      numerals: [...BASE_NUMERALS],
      punctuation: [...".,:;!?¿¡-'\"()[]/&«»„“–—…’"],
      diacritics: [
        ..."ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞẞ",
        ..."àáâãäåæçèéêëìíîïðñòóôõöøùúûüýþß",
        ..."ĀāĂăĄąĆćČčĎďĐđĒēĖėĘęĚěĞğĪīĮįİıŁłŃńŇňŌōŐőŒœŔŕŘřŚśŞşŠšŤťŪūŮůŰűŹźŻżŽž",
      ],
      special: [...BASE_SPECIAL, "€", "£", "¥", "§", "°"],
    },
  },
};

export const COVERAGE_GROUP_ORDER = [
  "uppercase",
  "lowercase",
  "numerals",
  "punctuation",
  "diacritics",
  "special",
];

export const COVERAGE_GROUP_LABELS = {
  uppercase: "Uppercase",
  lowercase: "Lowercase",
  numerals: "Numerals",
  punctuation: "Punctuation",
  diacritics: "Diacritics",
  special: "Special",
};

/**
 * Evaluate coverage for one or more selected language preset IDs.
 * @param {string[]} presetIds
 * @param {Set<string>} availableChars
 */
export function evaluateCoverage(presetIds, availableChars) {
  const merged = {};
  for (const key of COVERAGE_GROUP_ORDER) {
    merged[key] = new Set();
  }

  for (const id of presetIds) {
    const preset = LANGUAGE_PRESETS[id];
    if (!preset) continue;
    for (const key of COVERAGE_GROUP_ORDER) {
      for (const ch of preset.groups[key] || []) {
        merged[key].add(ch);
      }
    }
  }

  const groups = {};
  let totalRequired = 0;
  let totalSupported = 0;

  for (const key of COVERAGE_GROUP_ORDER) {
    const required = [...merged[key]];
    const supported = required.filter((ch) => availableChars.has(ch));
    const missing = required.filter((ch) => !availableChars.has(ch));
    totalRequired += required.length;
    totalSupported += supported.length;
    groups[key] = { required, supported, missing };
  }

  const percentage =
    totalRequired === 0 ? 100 : Math.round((totalSupported / totalRequired) * 1000) / 10;

  return {
    totalRequired,
    totalSupported,
    totalMissing: totalRequired - totalSupported,
    percentage,
    groups,
  };
}