const basicLatin = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
const punctuation = ".,:;!?¡¿'\"“”‘’()[]{}<>/\\@#$%&*+-=—–_…·";

// Character inventories are practical language-coverage presets, not certification lists.
export const LANGUAGES = {
  en: { name: "English", extra: "", sample: "The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs." },
  id: { name: "Indonesian", extra: "", sample: "Saya belajar tipografi dan merancang huruf untuk berbagai kebutuhan desain." },
  fr: { name: "French", extra: "ÀÂÆÇÉÈÊËÎÏÔŒÙÛÜŸàâæçéèêëîïôœùûüÿ", sample: "Portez ce vieux whisky au juge blond qui fume. Où est déjà Noël ?" },
  de: { name: "German", extra: "ÄÖÜẞäöüß", sample: "Franz jagt im komplett verwahrlosten Taxi quer durch Bayern. Grüße aus Köln!" },
  es: { name: "Spanish", extra: "ÁÉÍÑÓÚÜ¡¿áéíñóúü", sample: "El pingüino Wenceslao hizo kilómetros bajo exhaustiva lluvia y frío." },
  pt: { name: "Portuguese", extra: "ÁÂÃÀÇÉÊÍÓÔÕÚÜáâãàçéêíóôõúü", sample: "Luís e João põem açúcar no café; a ação começa amanhã." },
  tr: { name: "Turkish", extra: "ÇĞİÖŞÜçğıöşü", sample: "Pijamalı hasta yağız şoföre çabucak güvendi." },
  vi: { name: "Vietnamese", extra: "ĂÂĐÊÔƠƯăâđêôơưÀÁẢÃẠẦẤẨẪẬẮẮẲẴẶÈÉẺẼẸỀẾỂỄỆÌÍỈĨỊÒÓỎÕỌỒỐỔỖỘỜỚỞỠỢÙÚỦŨỤỪỨỬỮỰỲÝỶỸỴàáảãạầấẩẫậằắẳẵặèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ", sample: "Tiếng Việt có dấu sắc, huyền, hỏi, ngã và nặng." },
  pl: { name: "Polish", extra: "ĄĆĘŁŃÓŚŹŻąćęłńóśźż", sample: "Pchnąć w tę łódź jeża lub ośm skrzyń fig." },
  cs: { name: "Czech", extra: "ÁČĎÉĚÍŇÓŘŠŤÚŮÝŽáčďéěíňóřšťúůýž", sample: "Příliš žluťoučký kůň úpěl ďábelské ódy." },
  ro: { name: "Romanian", extra: "ĂÂÎȘȚăâîșțŞŢşţ", sample: "Învățăm să scriem corect în limba română." },
  nl: { name: "Dutch", extra: "Ĳĳ", sample: "Pa's wijze lynx bezag vroom het fikse aquaduct." }
};

export const CATEGORY_SETS = {
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  numerals: "0123456789",
  punctuation,
  diacritics: "ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿĂăĄąĆćČčĎďĐđĘęĚěĞğİıŁłŃńŇňŐőŒœŘřŚśŞşŠšȘșȚțŤťŮůŰűŹźŻżŽžƠơƯư",
  special: "©®™€£¥¢§¶†‡•°µ×÷±≠≤≥∞"
};

export function getRequiredCharacters(languageCodes) {
  const extra = languageCodes.map((code) => LANGUAGES[code]?.extra || "").join("");
  return [...new Set([...basicLatin, ...punctuation, ...CATEGORY_SETS.special, ...extra])];
}

export function getSampleText(languageCodes) {
  return languageCodes.map((code) => LANGUAGES[code]?.sample).filter(Boolean).join("\n\n");
}
