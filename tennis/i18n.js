const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "cs", label: "Čeština" },
  { code: "da", label: "Dansk" },
  { code: "de", label: "Deutsch" },
  { code: "es", label: "Español" },
  { code: "fi", label: "Suomi" },
  { code: "fr", label: "Français" },
  { code: "hu", label: "Magyar" },
  { code: "id", label: "Bahasa Indonesia" },
  { code: "it", label: "Italiano" },
  { code: "ko", label: "한국어" },
  { code: "nl", label: "Nederlands" },
  { code: "no", label: "Norsk" },
  { code: "ja", label: "日本語" },
  { code: "pl", label: "Polski" },
  // Google Translate exposes Portuguese as a single language code.
  { code: "pt-BR", label: "Português (Brasil)", translateCode: "pt" },
  { code: "pt-PT", label: "Português (Portugal)", translateCode: "pt" },
  { code: "sv", label: "Svenska" },
  { code: "th", label: "ไทย" },
  { code: "zh-CN", label: "简体中文" },
  { code: "zh-TW", label: "繁體中文" }
];

// Scoring-setting names, generated from the app's own strings.xml files so
// the website always shows exactly the terms the watch shows. The cells are
// marked notranslate; applyModeNames() swaps them per selected language.
const MODE_NAMES = {
  "cs": {
    "f1set": "1 set",
    "fbo3": "Nejlepší z 3",
    "fbo5": "Nejlepší z 5",
    "ftb10": "TB to 10",
    "ftb3": "Tiebreak 3.",
    "ftb7": "TB to 7",
    "menuFormat": "Formát",
    "menuScoring": "Skóre",
    "menuSetStyle": "Typ setu",
    "noad": "Bez výhody",
    "standard": "Standardní",
    "style4": "4 hry",
    "style6": "6 her"
  },
  "da": {
    "f1set": "1 sæt",
    "fbo3": "Bedst af 3",
    "fbo5": "Bedst af 5",
    "ftb10": "TB to 10",
    "ftb3": "Tiebreak 3.",
    "ftb7": "TB to 7",
    "menuFormat": "Format",
    "menuScoring": "Scoring",
    "menuSetStyle": "Sættype",
    "noad": "Uden fordel",
    "standard": "Standard",
    "style4": "4 partier",
    "style6": "6 partier"
  },
  "de": {
    "f1set": "1 Satz",
    "fbo3": "Best of 3",
    "fbo5": "Best of 5",
    "ftb10": "TB to 10",
    "ftb3": "Tiebreak 3.",
    "ftb7": "TB to 7",
    "menuFormat": "Format",
    "menuScoring": "Zählweise",
    "menuSetStyle": "Satz-Typ",
    "noad": "Ohne Vorteil",
    "standard": "Standard",
    "style4": "4 Spiele",
    "style6": "6 Spiele"
  },
  "en": {
    "f1set": "1 Set",
    "fbo3": "Best of 3",
    "fbo5": "Best of 5",
    "ftb10": "TB to 10",
    "ftb3": "Tiebreak 3rd",
    "ftb7": "TB to 7",
    "menuFormat": "Format",
    "menuScoring": "Scoring",
    "menuSetStyle": "Set Style",
    "noad": "No-Ad",
    "standard": "Standard",
    "style4": "4-Game",
    "style6": "6-Game"
  },
  "es": {
    "f1set": "1 set",
    "fbo3": "Al mejor de 3",
    "fbo5": "Al mejor de 5",
    "ftb10": "TB to 10",
    "ftb3": "Tiebreak 3.º",
    "ftb7": "TB to 7",
    "menuFormat": "Formato",
    "menuScoring": "Puntuación",
    "menuSetStyle": "Tipo de set",
    "noad": "Sin ventaja",
    "standard": "Estándar",
    "style4": "4 juegos",
    "style6": "6 juegos"
  },
  "fi": {
    "f1set": "1 erä",
    "fbo3": "Paras 3:sta",
    "fbo5": "Paras 5:sta",
    "ftb10": "TB to 10",
    "ftb3": "Tiebreak 3.",
    "ftb7": "TB to 7",
    "menuFormat": "Muoto",
    "menuScoring": "Pisteytys",
    "menuSetStyle": "Erätyyppi",
    "noad": "Ei etua",
    "standard": "Vakio",
    "style4": "4 peliä",
    "style6": "6 peliä"
  },
  "fr": {
    "f1set": "1 set",
    "fbo3": "Au meilleur de 3",
    "fbo5": "Au meilleur de 5",
    "ftb10": "TB to 10",
    "ftb3": "Tie-break 3e",
    "ftb7": "TB to 7",
    "menuFormat": "Format",
    "menuScoring": "Comptage",
    "menuSetStyle": "Type de set",
    "noad": "Sans avantage",
    "standard": "Standard",
    "style4": "4 jeux",
    "style6": "6 jeux"
  },
  "hu": {
    "f1set": "1 szett",
    "fbo3": "Legjobb 3-ból",
    "fbo5": "Legjobb 5-ből",
    "ftb10": "TB to 10",
    "ftb3": "Tiebreak 3.",
    "ftb7": "TB to 7",
    "menuFormat": "Formátum",
    "menuScoring": "Számolás",
    "menuSetStyle": "Szett típusa",
    "noad": "Előny nélkül",
    "standard": "Normál",
    "style4": "4 játék",
    "style6": "6 játék"
  },
  "id": {
    "f1set": "1 set",
    "fbo3": "Terbaik dari 3",
    "fbo5": "Terbaik dari 5",
    "ftb10": "TB to 10",
    "ftb3": "Tiebreak ke-3",
    "ftb7": "TB to 7",
    "menuFormat": "Format",
    "menuScoring": "Penilaian",
    "menuSetStyle": "Jenis Set",
    "noad": "Tanpa Ad",
    "standard": "Standar",
    "style4": "4 gim",
    "style6": "6 gim"
  },
  "it": {
    "f1set": "1 set",
    "fbo3": "Al meglio di 3",
    "fbo5": "Al meglio di 5",
    "ftb10": "TB to 10",
    "ftb3": "Tiebreak 3°",
    "ftb7": "TB to 7",
    "menuFormat": "Formato",
    "menuScoring": "Punteggio",
    "menuSetStyle": "Tipo di set",
    "noad": "Senza vantaggi",
    "standard": "Standard",
    "style4": "4 game",
    "style6": "6 game"
  },
  "ja": {
    "f1set": "1セット",
    "fbo3": "3セットマッチ",
    "fbo5": "5セットマッチ",
    "ftb10": "TB to 10",
    "ftb3": "3セット目TB",
    "ftb7": "TB to 7",
    "menuFormat": "形式",
    "menuScoring": "採点",
    "menuSetStyle": "セット形式",
    "noad": "ノーアド",
    "standard": "標準",
    "style4": "4ゲーム",
    "style6": "6ゲーム"
  },
  "ko": {
    "f1set": "1세트",
    "fbo3": "3판 2선승",
    "fbo5": "5판 3선승",
    "ftb10": "TB to 10",
    "ftb3": "3세트 타이브레이크",
    "ftb7": "TB to 7",
    "menuFormat": "형식",
    "menuScoring": "채점",
    "menuSetStyle": "세트 방식",
    "noad": "노애드",
    "standard": "표준",
    "style4": "4게임",
    "style6": "6게임"
  },
  "nl": {
    "f1set": "1 set",
    "fbo3": "Best of 3",
    "fbo5": "Best of 5",
    "ftb10": "TB to 10",
    "ftb3": "Tiebreak 3e",
    "ftb7": "TB to 7",
    "menuFormat": "Formaat",
    "menuScoring": "Telling",
    "menuSetStyle": "Settype",
    "noad": "Geen voordeel",
    "standard": "Standaard",
    "style4": "4 games",
    "style6": "6 games"
  },
  "no": {
    "f1set": "1 sett",
    "fbo3": "Best av 3",
    "fbo5": "Best av 5",
    "ftb10": "TB to 10",
    "ftb3": "Tiebreak 3.",
    "ftb7": "TB to 7",
    "menuFormat": "Format",
    "menuScoring": "Poeng",
    "menuSetStyle": "Sett-type",
    "noad": "Uten fordel",
    "standard": "Standard",
    "style4": "4 game",
    "style6": "6 game"
  },
  "pl": {
    "f1set": "1 set",
    "fbo3": "Najlepszy z 3",
    "fbo5": "Najlepszy z 5",
    "ftb10": "TB to 10",
    "ftb3": "Tiebreak 3.",
    "ftb7": "TB to 7",
    "menuFormat": "Format",
    "menuScoring": "Punktacja",
    "menuSetStyle": "Typ seta",
    "noad": "Bez przewagi",
    "standard": "Standard",
    "style4": "4 gemy",
    "style6": "6 gemów"
  },
  "pt-BR": {
    "f1set": "1 set",
    "fbo3": "Melhor de 3",
    "fbo5": "Melhor de 5",
    "ftb10": "TB to 10",
    "ftb3": "Tiebreak 3º",
    "ftb7": "TB to 7",
    "menuFormat": "Formato",
    "menuScoring": "Pontuação",
    "menuSetStyle": "Tipo de set",
    "noad": "Sem vantagem",
    "standard": "Padrão",
    "style4": "4 games",
    "style6": "6 games"
  },
  "pt-PT": {
    "f1set": "1 set",
    "fbo3": "Melhor de 3",
    "fbo5": "Melhor de 5",
    "ftb10": "TB to 10",
    "ftb3": "Tiebreak 3.º",
    "ftb7": "TB to 7",
    "menuFormat": "Formato",
    "menuScoring": "Pontuação",
    "menuSetStyle": "Tipo de set",
    "noad": "Sem vantagem",
    "standard": "Padrão",
    "style4": "4 jogos",
    "style6": "6 jogos"
  },
  "sv": {
    "f1set": "1 set",
    "fbo3": "Bäst av 3",
    "fbo5": "Bäst av 5",
    "ftb10": "TB to 10",
    "ftb3": "Tiebreak 3:e",
    "ftb7": "TB to 7",
    "menuFormat": "Format",
    "menuScoring": "Poäng",
    "menuSetStyle": "Set-typ",
    "noad": "Utan fördel",
    "standard": "Standard",
    "style4": "4 gem",
    "style6": "6 gem"
  },
  "th": {
    "f1set": "1 เซต",
    "fbo3": "ดีที่สุดใน 3",
    "fbo5": "ดีที่สุดใน 5",
    "ftb10": "TB to 10",
    "ftb3": "ไทเบรกเซต 3",
    "ftb7": "TB to 7",
    "menuFormat": "รูปแบบ",
    "menuScoring": "การนับแต้ม",
    "menuSetStyle": "ชนิดเซต",
    "noad": "ไม่มีแอด",
    "standard": "มาตรฐาน",
    "style4": "4 เกม",
    "style6": "6 เกม"
  },
  "zh-CN": {
    "f1set": "1盘",
    "fbo3": "三盘两胜",
    "fbo5": "五盘三胜",
    "ftb10": "TB to 10",
    "ftb3": "第三盘抢十",
    "ftb7": "TB to 7",
    "menuFormat": "赛制",
    "menuScoring": "计分",
    "menuSetStyle": "盘制",
    "noad": "无占先",
    "standard": "标准",
    "style4": "4局",
    "style6": "6局"
  },
  "zh-TW": {
    "f1set": "1盤",
    "fbo3": "三盤兩勝",
    "fbo5": "五盤三勝",
    "ftb10": "TB to 10",
    "ftb3": "第三盤搶十",
    "ftb7": "TB to 7",
    "menuFormat": "賽制",
    "menuScoring": "計分",
    "menuSetStyle": "盤制",
    "noad": "無占先",
    "standard": "標準",
    "style4": "4局",
    "style6": "6局"
  }
};

// One choice for the whole site: Google's googtrans cookie is site-wide, so a
// key per app left one app's picker disagreeing with what the page showed.
const STORAGE_KEY = "cd-lang";
// Where a choice made before the site-wide key lives; read once, then copied.
const LEGACY_KEY = "tennis-lang";
const GOOGLE_LANG_CODES = LANGUAGES
  .filter((l) => l.code !== "en")
  .map((l) => l.translateCode || l.code)
  .filter((code, index, allCodes) => allCodes.indexOf(code) === index);

function getLangMeta(code) {
  return LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];
}

function isLang(code) {
  return Boolean(code) && LANGUAGES.some((l) => l.code === code);
}

function readStored(key) {
  try {
    return localStorage.getItem(key) || "";
  } catch (e) {
    // localStorage may be blocked
    return "";
  }
}

function getStoredLang() {
  const stored = readStored(STORAGE_KEY);
  return isLang(stored) ? stored : "en";
}

function storeLang(code) {
  // English is saved too, not cleared: nothing saved means "never chose",
  // and a first visit with nothing saved follows the browser's language.
  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch (e) {
    // ignore
  }
}

// One browser language tag ("pt-BR", "zh-Hant-HK", "nb") to a picker code,
// or "" when the picker doesn't offer it.
function matchLang(tag) {
  const lower = String(tag || "").toLowerCase().replace(/_/g, "-");
  const exact = LANGUAGES.find((l) => l.code.toLowerCase() === lower);
  if (exact) return exact.code;
  const base = lower.split("-")[0];
  if (base === "pt") return "pt-BR";
  if (base === "zh") return /hant|tw|hk|mo/.test(lower) ? "zh-TW" : "zh-CN";
  if (base === "nb" || base === "nn") return "no";
  if (base === "in") return "id";
  const meta = LANGUAGES.find((l) => l.code === base);
  return meta ? meta.code : "";
}

// The first language in the visitor's own list that the picker offers. A
// list that puts English first (or before any offered language) stays English.
function detectLang() {
  const prefs = navigator.languages && navigator.languages.length
    ? navigator.languages
    : [navigator.language];
  for (const tag of prefs) {
    const code = matchLang(tag);
    if (code) return code;
  }
  return "en";
}

// First visit, no language chosen yet: start in the browser's language when
// the picker offers it. Most buyers are outside English-speaking countries,
// and in-app browsers (Instagram, TikTok) offer no translate bar of their
// own. Saved as if picked, so every page follows it and choosing English
// afterwards sticks. Nothing is saved for English. When nothing can be
// saved, getStoredLang() still says English: a choice that can't be kept
// must not trap anyone in a translation they can't switch off.
(function startInVisitorLanguage() {
  const saved = readStored(STORAGE_KEY);
  let code = isLang(saved) ? saved : "";
  if (saved && !code) {
    // Chosen on a page whose picker offers more languages than this one.
    // This page stays English; the choice is left alone for those pages.
    if (/(?:^|;\s*)googtrans=/.test(document.cookie)) clearGoogleTranslateCookie();
    return;
  }
  if (!code) {
    // A choice made before the site-wide key existed.
    const legacy = readStored(LEGACY_KEY);
    if (isLang(legacy)) code = legacy;
  }
  const chosen = Boolean(code);
  if (!code) code = detectLang();
  if (code === "en") {
    // Google translates any page that finds its googtrans cookie, whatever
    // the picker says. Drop a leftover one before Google loads.
    if (/(?:^|;\s*)googtrans=/.test(document.cookie)) clearGoogleTranslateCookie();
    if (!chosen) return;
  }
  if (saved !== code) {
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch (e) {
      // ignore
    }
  }
})();

function findGoogleSelect() {
  return document.querySelector("select.goog-te-combo");
}

function waitFor(predicate, timeoutMs) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    (function check() {
      const value = predicate();
      if (value) return resolve(value);
      if (Date.now() - start > timeoutMs) return reject(new Error("timeout"));
      setTimeout(check, 80);
    })();
  });
}

async function applyLanguage(code) {
  const meta = getLangMeta(code);
  const targetCode = code === "en" ? "" : meta.translateCode || meta.code;
  let select;
  try {
    // Google adds its <select> before filling in the languages; setting the
    // value on the empty list does nothing, and the page stays English.
    // Without a googtrans cookie (a first visit) nothing else starts it.
    select = await waitFor(() => {
      const s = findGoogleSelect();
      if (!s) return null;
      if (!targetCode) return s;
      return Array.prototype.some.call(s.options, (o) => o.value === targetCode) ? s : null;
    }, 8000);
  } catch (err) {
    return;
  }
  if (select.value === targetCode) {
    // Google's widget pre-selects the language from its googtrans cookie,
    // but on some page loads it never starts the translation. A change
    // event with the same value is ignored, so step through "" first.
    // Nothing to do when the page already shows a translation.
    const cls = document.documentElement.classList;
    if (!targetCode) return;
    if ((cls.contains("translated-ltr") || cls.contains("translated-rtl")) && document.querySelector("font[style]")) return;
    select.value = "";
    select.dispatchEvent(new Event("change", { bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 1200));
  }
  select.value = targetCode;
  select.dispatchEvent(new Event("change", { bubbles: true }));
}

function clearGoogleTranslateCookie() {
  const host = window.location.hostname;
  const candidates = ["", host, "." + host];
  if (host && host.includes(".")) {
    candidates.push("." + host.split(".").slice(-2).join("."));
  }
  candidates.forEach((domain) => {
    let cookie = "googtrans=; path=/; max-age=0";
    if (domain) cookie += `; domain=${domain}`;
    document.cookie = cookie;
  });
}


function applyModeNames(code) {
  const names = MODE_NAMES[code] || MODE_NAMES.en;
  document.querySelectorAll("[data-mode-name]").forEach((el) => {
    const name = names[el.dataset.modeName];
    if (name) el.textContent = name;
  });
}

// BEGIN APP TERMS - generated by chandigital-ops/site-app-terms.py, do not edit by hand.
// The watch's own wording, from the app's strings.xml files.
const APP_TERMS = {
  "cs": {
    "BottomStatClock": "Hodiny",
    "BottomStatMenuItem": "Dolní stat",
    "BottomStatTimer": "Časovač",
    "GameSettingsTitle": "Nastavení hry",
    "HistoryTitle": "Minulé hry",
    "MatchType": "Typ",
    "MatchTypeIndoor": "Hala",
    "MatchTypeOutdoor": "Venku",
    "MenuSaveExit": "Uložit a ukončit",
    "ModeDoubles": "Čtyřhra",
    "ModeSingles": "Dvouhra",
    "RefreshLicense": "Obnovit licenci",
    "ScoringNoAd": "Bez výhody",
    "ScoringStandard": "Standardní",
    "SettingsMenuItem": "Nastavení"
  },
  "da": {
    "BottomStatClock": "Ur",
    "BottomStatMenuItem": "Nedre stat",
    "GameSettingsTitle": "Kampindstillinger",
    "HistoryTitle": "Tidligere kampe",
    "MatchTypeIndoor": "Indendørs",
    "MatchTypeOutdoor": "Udendørs",
    "MenuSaveExit": "Gem og afslut",
    "ModeDoubles": "Double",
    "ModeSingles": "Single",
    "RefreshLicense": "Opdater licens",
    "ScoringNoAd": "Uden fordel",
    "SettingsMenuItem": "Indstillinger"
  },
  "de": {
    "BottomStatClock": "Uhr",
    "BottomStatMenuItem": "Untere Anzeige",
    "GameSettingsTitle": "Spieleinstellungen",
    "HistoryTitle": "Frühere Spiele",
    "MatchType": "Typ",
    "MatchTypeIndoor": "Halle",
    "MatchTypeOutdoor": "Draußen",
    "MenuSaveExit": "Speichern & Beenden",
    "ModeDoubles": "Doppel",
    "ModeSingles": "Einzel",
    "RefreshLicense": "Lizenz aktualisieren",
    "ScoringNoAd": "Ohne Vorteil",
    "SettingsMenuItem": "Einstellungen"
  },
  "en": {
    "BottomStatClock": "Clock",
    "BottomStatMenuItem": "Bottom Stat",
    "BottomStatTimer": "Timer",
    "GameSettingsTitle": "Game Settings",
    "HistoryTitle": "Past Games",
    "MatchType": "Type",
    "MatchTypeIndoor": "Indoor",
    "MatchTypeOutdoor": "Outdoor",
    "MenuSaveExit": "Save & Exit",
    "ModeDoubles": "Doubles",
    "ModeSingles": "Singles",
    "RefreshLicense": "Refresh License",
    "ScoringNoAd": "No-Ad",
    "ScoringStandard": "Standard",
    "SettingsMenuItem": "Settings"
  },
  "es": {
    "BottomStatClock": "Reloj",
    "BottomStatMenuItem": "Stat inferior",
    "BottomStatTimer": "Crono",
    "GameSettingsTitle": "Ajustes del partido",
    "HistoryTitle": "Partidos anteriores",
    "MatchType": "Tipo",
    "MatchTypeIndoor": "Interior",
    "MatchTypeOutdoor": "Exterior",
    "MenuSaveExit": "Guardar y salir",
    "ModeDoubles": "Dobles",
    "ModeSingles": "Individual",
    "RefreshLicense": "Actualizar licencia",
    "ScoringNoAd": "Sin ventaja",
    "ScoringStandard": "Estándar",
    "SettingsMenuItem": "Ajustes"
  },
  "fi": {
    "BottomStatClock": "Kello",
    "BottomStatMenuItem": "Alarivi",
    "BottomStatTimer": "Ajastin",
    "GameSettingsTitle": "Pelin asetukset",
    "HistoryTitle": "Aiemmat pelit",
    "MatchType": "Tyyppi",
    "MatchTypeIndoor": "Sisällä",
    "MatchTypeOutdoor": "Ulkona",
    "MenuSaveExit": "Tallenna ja lopeta",
    "ModeDoubles": "Nelinpeli",
    "ModeSingles": "Yksinpeli",
    "RefreshLicense": "Päivitä lisenssi",
    "ScoringNoAd": "Ei etua",
    "ScoringStandard": "Vakio",
    "SettingsMenuItem": "Asetukset"
  },
  "fr": {
    "BottomStatClock": "Horloge",
    "BottomStatMenuItem": "Stat bas",
    "BottomStatTimer": "Minuteur",
    "GameSettingsTitle": "Réglages du match",
    "HistoryTitle": "Parties passées",
    "MatchTypeIndoor": "Intérieur",
    "MatchTypeOutdoor": "Extérieur",
    "MenuSaveExit": "Enregistrer et quitter",
    "ModeDoubles": "Double",
    "ModeSingles": "Simple",
    "RefreshLicense": "Actualiser la licence",
    "ScoringNoAd": "Sans avantage",
    "SettingsMenuItem": "Réglages"
  },
  "hu": {
    "BottomStatClock": "Óra",
    "BottomStatMenuItem": "Alsó stat",
    "BottomStatTimer": "Időzítő",
    "GameSettingsTitle": "Játékbeállítások",
    "HistoryTitle": "Korábbi meccsek",
    "MatchType": "Típus",
    "MatchTypeIndoor": "Terem",
    "MatchTypeOutdoor": "Szabadtér",
    "MenuSaveExit": "Mentés és kilépés",
    "ModeDoubles": "Páros",
    "ModeSingles": "Egyes",
    "RefreshLicense": "Licenc frissítése",
    "ScoringNoAd": "Előny nélkül",
    "ScoringStandard": "Normál",
    "SettingsMenuItem": "Beállítások"
  },
  "id": {
    "BottomStatClock": "Jam",
    "BottomStatMenuItem": "Stat bawah",
    "GameSettingsTitle": "Pengaturan permainan",
    "HistoryTitle": "Game Sebelumnya",
    "MatchType": "Tipe",
    "MatchTypeIndoor": "Dalam",
    "MatchTypeOutdoor": "Luar",
    "MenuSaveExit": "Simpan & keluar",
    "ModeDoubles": "Ganda",
    "ModeSingles": "Tunggal",
    "RefreshLicense": "Perbarui lisensi",
    "ScoringNoAd": "Tanpa Ad",
    "ScoringStandard": "Standar",
    "SettingsMenuItem": "Pengaturan"
  },
  "it": {
    "BottomStatClock": "Orologio",
    "BottomStatMenuItem": "Stat bassa",
    "GameSettingsTitle": "Impostazioni partita",
    "HistoryTitle": "Partite passate",
    "MatchType": "Tipo",
    "MenuSaveExit": "Salva ed esci",
    "ModeDoubles": "Doppio",
    "ModeSingles": "Singolo",
    "RefreshLicense": "Aggiorna licenza",
    "ScoringNoAd": "Senza vantaggi",
    "SettingsMenuItem": "Impostazioni"
  },
  "ja": {
    "BottomStatClock": "時刻",
    "BottomStatMenuItem": "下部表示",
    "BottomStatTimer": "タイマー",
    "GameSettingsTitle": "ゲーム設定",
    "HistoryTitle": "過去の試合",
    "MatchType": "タイプ",
    "MatchTypeIndoor": "屋内",
    "MatchTypeOutdoor": "屋外",
    "MenuSaveExit": "保存して終了",
    "ModeDoubles": "ダブルス",
    "ModeSingles": "シングルス",
    "RefreshLicense": "ライセンス更新",
    "ScoringNoAd": "ノーアド",
    "ScoringStandard": "標準",
    "SettingsMenuItem": "設定"
  },
  "ko": {
    "BottomStatClock": "시계",
    "BottomStatMenuItem": "하단 통계",
    "BottomStatTimer": "타이머",
    "GameSettingsTitle": "게임 설정",
    "HistoryTitle": "지난 경기",
    "MatchType": "유형",
    "MatchTypeIndoor": "실내",
    "MatchTypeOutdoor": "실외",
    "MenuSaveExit": "저장 후 종료",
    "ModeDoubles": "복식",
    "ModeSingles": "단식",
    "RefreshLicense": "라이선스 갱신",
    "ScoringNoAd": "노애드",
    "ScoringStandard": "표준",
    "SettingsMenuItem": "설정"
  },
  "nl": {
    "BottomStatClock": "Klok",
    "BottomStatMenuItem": "Onderste stat",
    "GameSettingsTitle": "Spelinstellingen",
    "HistoryTitle": "Eerdere games",
    "MatchTypeIndoor": "Binnen",
    "MatchTypeOutdoor": "Buiten",
    "MenuSaveExit": "Opslaan & sluiten",
    "ModeDoubles": "Dubbel",
    "ModeSingles": "Enkel",
    "RefreshLicense": "Licentie vernieuwen",
    "ScoringNoAd": "Geen voordeel",
    "ScoringStandard": "Standaard",
    "SettingsMenuItem": "Instellingen"
  },
  "no": {
    "BottomStatClock": "Klokke",
    "BottomStatMenuItem": "Nedre stat",
    "GameSettingsTitle": "Spillinnstillinger",
    "HistoryTitle": "Tidligere kamper",
    "MatchTypeIndoor": "Innendørs",
    "MatchTypeOutdoor": "Utendørs",
    "MenuSaveExit": "Lagre og avslutt",
    "ModeDoubles": "Double",
    "ModeSingles": "Single",
    "RefreshLicense": "Oppdater lisens",
    "ScoringNoAd": "Uten fordel",
    "SettingsMenuItem": "Innstillinger"
  },
  "pl": {
    "BottomStatClock": "Zegar",
    "BottomStatMenuItem": "Dolna stat",
    "GameSettingsTitle": "Ustawienia gry",
    "HistoryTitle": "Poprzednie gry",
    "MatchType": "Typ",
    "MatchTypeIndoor": "Hala",
    "MatchTypeOutdoor": "Na zewnątrz",
    "MenuSaveExit": "Zapisz i wyjdź",
    "ModeDoubles": "Debel",
    "ModeSingles": "Singiel",
    "RefreshLicense": "Odśwież licencję",
    "ScoringNoAd": "Bez przewagi",
    "SettingsMenuItem": "Ustawienia"
  },
  "pt-BR": {
    "BottomStatClock": "Relógio",
    "BottomStatMenuItem": "Stat inferior",
    "BottomStatTimer": "Cronômetro",
    "GameSettingsTitle": "Config. do jogo",
    "HistoryTitle": "Jogos anteriores",
    "MatchType": "Tipo",
    "MatchTypeIndoor": "Interno",
    "MatchTypeOutdoor": "Externo",
    "MenuSaveExit": "Salvar e sair",
    "ModeDoubles": "Duplas",
    "ModeSingles": "Simples",
    "RefreshLicense": "Atualizar licença",
    "ScoringNoAd": "Sem vantagem",
    "ScoringStandard": "Padrão",
    "SettingsMenuItem": "Configurações"
  },
  "pt-PT": {
    "BottomStatClock": "Relógio",
    "BottomStatMenuItem": "Stat inferior",
    "BottomStatTimer": "Cronómetro",
    "GameSettingsTitle": "Definições do jogo",
    "HistoryTitle": "Jogos anteriores",
    "MatchType": "Tipo",
    "MatchTypeIndoor": "Interior",
    "MatchTypeOutdoor": "Exterior",
    "MenuSaveExit": "Guardar e sair",
    "ModeDoubles": "Duplas",
    "ModeSingles": "Simples",
    "RefreshLicense": "Atualizar licença",
    "ScoringNoAd": "Sem vantagem",
    "ScoringStandard": "Padrão",
    "SettingsMenuItem": "Definições"
  },
  "sv": {
    "BottomStatClock": "Klocka",
    "BottomStatMenuItem": "Nedre stat",
    "GameSettingsTitle": "Spelinställningar",
    "HistoryTitle": "Tidigare matcher",
    "MatchType": "Typ",
    "MatchTypeIndoor": "Inomhus",
    "MatchTypeOutdoor": "Utomhus",
    "MenuSaveExit": "Spara och avsluta",
    "ModeDoubles": "Dubbel",
    "ModeSingles": "Singel",
    "RefreshLicense": "Uppdatera licens",
    "ScoringNoAd": "Utan fördel",
    "SettingsMenuItem": "Inställningar"
  },
  "th": {
    "BottomStatClock": "นาฬิกา",
    "BottomStatMenuItem": "สถิติล่าง",
    "BottomStatTimer": "ตัวจับเวลา",
    "GameSettingsTitle": "ตั้งค่าเกม",
    "HistoryTitle": "เกมที่ผ่านมา",
    "MatchType": "ประเภท",
    "MatchTypeIndoor": "ในร่ม",
    "MatchTypeOutdoor": "กลางแจ้ง",
    "MenuSaveExit": "บันทึกและออก",
    "ModeDoubles": "คู่",
    "ModeSingles": "เดี่ยว",
    "RefreshLicense": "รีเฟรชใบอนุญาต",
    "ScoringNoAd": "ไม่มีแอด",
    "ScoringStandard": "มาตรฐาน",
    "SettingsMenuItem": "การตั้งค่า"
  },
  "zh-CN": {
    "BottomStatClock": "时钟",
    "BottomStatMenuItem": "底部统计",
    "BottomStatTimer": "计时器",
    "GameSettingsTitle": "比赛设置",
    "HistoryTitle": "历史对局",
    "MatchType": "类型",
    "MatchTypeIndoor": "室内",
    "MatchTypeOutdoor": "室外",
    "MenuSaveExit": "保存并退出",
    "ModeDoubles": "双打",
    "ModeSingles": "单打",
    "RefreshLicense": "刷新许可证",
    "ScoringNoAd": "无占先",
    "ScoringStandard": "标准",
    "SettingsMenuItem": "设置"
  },
  "zh-TW": {
    "BottomStatClock": "時鐘",
    "BottomStatMenuItem": "底部統計",
    "BottomStatTimer": "計時器",
    "GameSettingsTitle": "比賽設定",
    "HistoryTitle": "歷史對局",
    "MatchType": "類型",
    "MatchTypeIndoor": "室內",
    "MatchTypeOutdoor": "室外",
    "MenuSaveExit": "儲存並退出",
    "ModeDoubles": "雙打",
    "ModeSingles": "單打",
    "RefreshLicense": "重新整理授權",
    "ScoringNoAd": "無占先",
    "ScoringStandard": "標準",
    "SettingsMenuItem": "設定"
  }
};

// Nodes marked data-app-term="<watch string id>" are notranslate; this writes
// the watch's own word for the chosen language into them, so the page names
// every menu and button exactly as the watch shows it.
function applyAppTerms(code) {
  const names = APP_TERMS[code] || {};
  document.querySelectorAll("[data-app-term]").forEach((el) => {
    const id = el.dataset.appTerm;
    const name = names[id] || APP_TERMS.en[id];
    if (name) el.textContent = name;
  });
}
// END APP TERMS

function setLang(code) {
  const previous = getStoredLang();
  storeLang(code);
  updatePickerSelection(code);
  applyAppTerms(code);
  applyModeNames(code);
  if (code === "en" && previous !== "en") {
    // Google's TranslateElement sets a googtrans cookie on change events,
    // which would auto-re-translate on reload. Clear it before reloading.
    clearGoogleTranslateCookie();
    window.location.reload();
    return;
  }
  applyLanguage(code);
}

function updatePickerSelection(code) {
  document.querySelectorAll(".lang-option").forEach((opt) => {
    opt.classList.toggle("lang-option--active", opt.dataset.lang === code);
    opt.setAttribute("aria-checked", opt.dataset.lang === code ? "true" : "false");
  });
  const label = document.querySelector("[data-lang-current]");
  if (label) {
    const meta = getLangMeta(code);
    label.textContent = meta.label;
  }
}

function googleTranslateElementInit() {
  // eslint-disable-next-line no-undef
  new google.translate.TranslateElement(
    {
      pageLanguage: "en",
      includedLanguages: GOOGLE_LANG_CODES.join(","),
      autoDisplay: false
    },
    "google_translate_element"
  );
  const stored = getStoredLang();
  if (stored !== "en") {
    applyLanguage(stored);
  }
}
window.googleTranslateElementInit = googleTranslateElementInit;

function buildLangPicker() {
  const root = document.querySelector("[data-lang-picker]");
  if (!root) return;

  const current = getStoredLang();
  const currentMeta = getLangMeta(current);

  const button = document.createElement("button");
  button.type = "button";
  button.className = "lang-button notranslate";
  button.setAttribute("translate", "no");
  button.setAttribute("aria-haspopup", "true");
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-label", "Select language");
  button.innerHTML = `
    <svg class="lang-button__icon" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="2" y1="12" x2="22" y2="12"></line>
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
    </svg>
    <span class="lang-button__label" data-lang-current>${currentMeta.label}</span>
    <svg class="lang-button__chevron" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polyline points="6 9 12 15 18 9"></polyline>
    </svg>
  `;

  const panel = document.createElement("div");
  panel.className = "lang-panel notranslate";
  panel.setAttribute("translate", "no");
  panel.setAttribute("role", "menu");
  panel.hidden = true;

  const search = document.createElement("div");
  search.className = "lang-search";
  search.innerHTML = `
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7"></circle>
      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
    <input type="text" class="lang-search__input" placeholder="Search language" aria-label="Search language" autocomplete="off" spellcheck="false">
  `;
  const searchInput = search.querySelector(".lang-search__input");

  const list = document.createElement("div");
  list.className = "lang-list";

  const checkSvg = `<svg class="lang-option__check" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>`;

  LANGUAGES.forEach(({ code, label }) => {
    const opt = document.createElement("button");
    opt.type = "button";
    opt.className = "lang-option" + (code === current ? " lang-option--active" : "");
    opt.dataset.lang = code;
    opt.dataset.search = label.toLowerCase();
    opt.setAttribute("role", "menuitemradio");
    opt.setAttribute("aria-checked", code === current ? "true" : "false");
    opt.innerHTML = `<span class="lang-option__label">${label}</span>${checkSvg}`;
    opt.addEventListener("click", () => {
      closePanel();
      if (code === getStoredLang()) return;
      setLang(code);
    });
    list.appendChild(opt);
  });

  panel.appendChild(search);
  panel.appendChild(list);

  function openPanel() {
    panel.hidden = false;
    root.classList.add("lang-picker--open");
    button.setAttribute("aria-expanded", "true");
    searchInput.value = "";
    filterOptions("");
    requestAnimationFrame(() => searchInput.focus());
  }

  function closePanel() {
    panel.hidden = true;
    root.classList.remove("lang-picker--open");
    button.setAttribute("aria-expanded", "false");
  }

  function filterOptions(query) {
    const q = query.trim().toLowerCase();
    list.querySelectorAll(".lang-option").forEach((opt) => {
      opt.hidden = q !== "" && opt.dataset.search.indexOf(q) === -1;
    });
  }

  searchInput.addEventListener("input", (e) => filterOptions(e.target.value));
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const firstVisible = list.querySelector(".lang-option:not([hidden])");
      if (firstVisible) firstVisible.click();
    }
  });

  button.addEventListener("click", (event) => {
    event.stopPropagation();
    if (panel.hidden) { openPanel(); } else { closePanel(); }
  });

  document.addEventListener("click", (event) => {
    if (!root.contains(event.target)) closePanel();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) {
      closePanel();
      button.focus();
    }
  });

  root.appendChild(button);
  root.appendChild(panel);
}

function injectGoogleTranslate() {
  if (document.getElementById("google_translate_script")) return;
  if (!document.getElementById("google_translate_element")) {
    const host = document.createElement("div");
    host.id = "google_translate_element";
    host.setAttribute("aria-hidden", "true");
    document.body.appendChild(host);
  }

  const script = document.createElement("script");
  script.id = "google_translate_script";
  script.src =
    "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
  script.async = true;
  document.body.appendChild(script);
}

// Names Google must leave alone. Left to itself it turns "Drink Water!" into
// "Buvez de l'eau !" and "Table Tennis Go" into "Tischtennis Go". Longest
// first, so "Table Tennis Go" is not taken as "Tennis Go". Case-sensitive:
// "remember to drink water" is a sentence, not the app.
const SHIELD_NAMES = [
  "Garmin Connect IQ", "Table Tennis Go", "Earn Your Beer", "Garmin Connect",
  "Pickleball Go", "Badminton Go", "Chan Digital", "Drink Water!", "Drink Water",
  "Connect IQ", "Pill Time!", "Pill Time", "Tennis Go", "Squash Go", "QRGANISER",
  "CamRemote", "LoopFace", "Padel Go", "ROXZONE", "Zepp OS",
  "Goal Rings", "FasTime", "Frolic"
];

function isShielded(el) {
  return Boolean(el && el.closest && el.closest(".notranslate, [translate='no']"));
}

function shieldElement(el) {
  el.classList.add("notranslate");
  el.setAttribute("translate", "no");
}

// Runs once, before Google's script is added. Three things:
//  1. App and brand names are marked notranslate wherever they appear.
//  2. A bare count like "21+" or "12h" is marked too. Alone, "21+" reads as
//     an age (German: "Ab 21 Jahren" for the languages count) and "12h" as a
//     time of day ("12 Uhr" for the trial length).
//  3. Google drops the space between a shielded word and the text beside it
//     ("Wähle dieAmericanoFormat"), and a full stop or comma straight after
//     one ("Chan DigitalAlle Rechte vorbehalten."). The punctuation is
//     shielded with the word, and an empty marker goes wherever a space sat
//     next to a shielded word; a rule that applies only on a translated page
//     makes the marker a space. English pages render exactly as before.
function shieldForTranslation() {
  if (!document.body || document.body.dataset.cdShielded) return;
  document.body.dataset.cdShielded = "1";

  const escaped = SHIELD_NAMES.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const nameRe = new RegExp("(?<![A-Za-z0-9])(?:" + escaped.join("|") + ")(?![A-Za-z0-9])", "g");
  const skipTags = /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|SELECT|OPTION|TITLE|CODE|PRE)$/;

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);

  nodes.forEach((node) => {
    const parent = node.parentElement;
    if (!parent || skipTags.test(parent.tagName) || parent.closest("svg") || isShielded(parent)) return;
    const text = node.nodeValue;
    const trimmed = text.trim();
    if (!trimmed) return;
    const alone = Array.prototype.every.call(
      parent.childNodes,
      (c) => c === node || (c.nodeType === 3 && !c.nodeValue.trim())
    );
    if (alone && /^\d+[+h]$/.test(trimmed)) {
      shieldElement(parent);
      return;
    }
    nameRe.lastIndex = 0;
    if (!nameRe.test(text)) return;
    // The element holds the name and nothing else: shield the element.
    if (alone && SHIELD_NAMES.indexOf(trimmed) >= 0) {
      shieldElement(parent);
      return;
    }
    // Text sitting directly in a flex or grid box: a wrapper there would
    // become its own item and split the line. Leave those to Google.
    if (/flex|grid/.test(getComputedStyle(parent).display)) return;
    const frag = document.createDocumentFragment();
    let last = 0;
    nameRe.lastIndex = 0;
    let m;
    while ((m = nameRe.exec(text))) {
      if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      // Not a <span>: page styles target spans by tag, and this must inherit.
      const el = document.createElement("cd-nt");
      shieldElement(el);
      el.textContent = m[0];
      frag.appendChild(el);
      last = m.index + m[0].length;
    }
    if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    parent.replaceChild(frag, node);
  });

  const isInline = (el) => getComputedStyle(el).display === "inline";
  const shieldedInline = () =>
    Array.prototype.filter.call(
      document.querySelectorAll(".notranslate, [translate='no']"),
      (el) => !el.closest("svg") && isInline(el)
    );
  // The text node beside el in reading order, looking out through inline
  // parents that el begins (or ends): in "Visit the <a>Padel Go page</a>"
  // the text before the shielded name sits outside the link. `anchor` is the
  // element at that level, the one the text is a sibling of.
  const neighbour = (el, dir) => {
    let n = el;
    for (;;) {
      const sib = dir < 0 ? n.previousSibling : n.nextSibling;
      if (sib) return sib.nodeType === 3 ? { text: sib, anchor: n } : null;
      const up = n.parentElement;
      if (!up || up === document.body || !isInline(up)) return null;
      n = up;
    }
  };

  shieldedInline().forEach((el) => {
    const nb = neighbour(el, 1);
    // A possessive goes with the name too: "Garmin Connect's hydration card"
    // otherwise comes back as "Garmin ConnectDie Trinkkarte".
    const m = nb && /^(?:['\u2019]s(?![A-Za-z]))?[.,;:!?)\]]*/.exec(nb.text.nodeValue);
    if (!m || !m[0]) return;
    const punct = document.createElement("cd-nt");
    shieldElement(punct);
    punct.textContent = m[0];
    nb.text.parentNode.insertBefore(punct, nb.text);
    nb.text.nodeValue = nb.text.nodeValue.slice(m[0].length);
  });

  const spacer = () => {
    const el = document.createElement("cd-nt");
    el.className = "cd-sp";
    el.setAttribute("aria-hidden", "true");
    return el;
  };
  shieldedInline().forEach((el) => {
    const before = neighbour(el, -1);
    if (before && /\s$/.test(before.text.nodeValue)) {
      before.anchor.parentNode.insertBefore(spacer(), before.anchor);
    }
    const after = neighbour(el, 1);
    if (after && /^\s/.test(after.text.nodeValue)) {
      after.text.parentNode.insertBefore(spacer(), after.text);
    }
  });

  // Rules for translated pages only. Besides the space marker: translated
  // button labels are longer ("Unlock full access" is "Schalten Sie den
  // vollen Zugriff frei") and, unable to wrap, widened the hero past a
  // phone's edge, so labels may wrap and the hero column may shrink; and on
  // a phone a heading that becomes one long word hyphenates, not overflows.
  const style = document.createElement("style");
  style.textContent =
    'html[class*="translated-"] .cd-sp::before{content:" "}' +
    'html[class*="translated-"] .button{white-space:normal;text-align:center;line-height:1.2;padding-block:6px}' +
    '@media (max-width:980px){html[class*="translated-"] .hero{grid-template-columns:minmax(0,1fr)}}' +
    '@media (max-width:720px){html[class*="translated-"] :is(h1,h2,h3,h4){hyphens:auto;overflow-wrap:anywhere}}';
  document.head.appendChild(style);
}

document.addEventListener("DOMContentLoaded", () => {
  applyAppTerms(getStoredLang());
  shieldForTranslation();
  buildLangPicker();
  applyModeNames(getStoredLang());
  injectGoogleTranslate();
});
