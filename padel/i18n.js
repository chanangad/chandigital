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

// Scoring-mode names, generated from the app's own strings.xml files so the
// website always shows exactly the terms the watch shows. These cells are
// marked notranslate; applyModeNames() swaps them per selected language.
const MODE_NAMES = {
  "cs": {
    "americano": "Americano",
    "endmatch": "Ukončit zápas",
    "freeplay": "Volná hra",
    "golden": "Zlatý míček",
    "pointsperround": "Bodů na kolo",
    "silver": "Stříbrný míček",
    "standard": "Standard",
    "star": "Hvězdný míček"
  },
  "da": {
    "americano": "Americano",
    "endmatch": "Afslut kamp",
    "freeplay": "Frit spil",
    "golden": "Guldbold",
    "pointsperround": "Point pr. runde",
    "silver": "Sølvbold",
    "standard": "Standard",
    "star": "Stjernebold"
  },
  "de": {
    "americano": "Americano",
    "endmatch": "Match beenden",
    "freeplay": "Freies Spiel",
    "golden": "Goldpunkt",
    "pointsperround": "Punkte pro Runde",
    "silver": "Silberpunkt",
    "standard": "Standard",
    "star": "Sternpunkt"
  },
  "en": {
    "americano": "Americano",
    "endmatch": "End Match",
    "freeplay": "Free Play",
    "golden": "Golden Point",
    "pointsperround": "Points per round",
    "silver": "Silver Point",
    "standard": "Standard",
    "star": "Star Point"
  },
  "es": {
    "americano": "Americano",
    "endmatch": "Finalizar partido",
    "freeplay": "Juego libre",
    "golden": "Punto de oro",
    "pointsperround": "Puntos por ronda",
    "silver": "Punto de plata",
    "standard": "Estándar",
    "star": "Punto estrella"
  },
  "fi": {
    "americano": "Americano",
    "endmatch": "Lopeta ottelu",
    "freeplay": "Vapaa peli",
    "golden": "Kultapiste",
    "pointsperround": "Pisteet / kierros",
    "silver": "Hopeapiste",
    "standard": "Vakio",
    "star": "Tähtipiste"
  },
  "fr": {
    "americano": "Americano",
    "endmatch": "Terminer le match",
    "freeplay": "Jeu libre",
    "golden": "Point en or",
    "pointsperround": "Points par manche",
    "silver": "Point en argent",
    "standard": "Standard",
    "star": "Point étoile"
  },
  "hu": {
    "americano": "Americano",
    "endmatch": "Meccs befejezése",
    "freeplay": "Szabad játék",
    "golden": "Arany pont",
    "pointsperround": "Pont körönként",
    "silver": "Ezüst pont",
    "standard": "Standard",
    "star": "Csillag pont"
  },
  "id": {
    "americano": "Americano",
    "endmatch": "Akhiri pertandingan",
    "freeplay": "Main bebas",
    "golden": "Poin emas",
    "pointsperround": "Poin per ronde",
    "silver": "Poin perak",
    "standard": "Standar",
    "star": "Poin bintang"
  },
  "it": {
    "americano": "Americana",
    "endmatch": "Termina partita",
    "freeplay": "Gioco libero",
    "golden": "Punto d'oro",
    "pointsperround": "Punti per round",
    "silver": "Punto d'argento",
    "standard": "Standard",
    "star": "Punto stella"
  },
  "ja": {
    "americano": "アメリカーノ",
    "endmatch": "試合を終了",
    "freeplay": "フリープレー",
    "golden": "ゴールデンポイント",
    "pointsperround": "ラウンドの点数",
    "silver": "シルバーポイント",
    "standard": "スタンダード",
    "star": "スターポイント"
  },
  "ko": {
    "americano": "아메리카노",
    "endmatch": "경기 종료",
    "freeplay": "자유 플레이",
    "golden": "골든 포인트",
    "pointsperround": "라운드당 포인트",
    "silver": "실버 포인트",
    "standard": "스탠다드",
    "star": "스타 포인트"
  },
  "nl": {
    "americano": "Americano",
    "endmatch": "Partij beëindigen",
    "freeplay": "Vrij spel",
    "golden": "Gouden punt",
    "pointsperround": "Punten per ronde",
    "silver": "Zilveren punt",
    "standard": "Standaard",
    "star": "Sterpunt"
  },
  "no": {
    "americano": "Americano",
    "endmatch": "Avslutt kamp",
    "freeplay": "Fritt spill",
    "golden": "Gullpoeng",
    "pointsperround": "Poeng per runde",
    "silver": "Sølvpoeng",
    "standard": "Standard",
    "star": "Stjernepoeng"
  },
  "pl": {
    "americano": "Americano",
    "endmatch": "Zakończ mecz",
    "freeplay": "Gra dowolna",
    "golden": "Złoty punkt",
    "pointsperround": "Punkty na rundę",
    "silver": "Srebrny punkt",
    "standard": "Standard",
    "star": "Gwiezdny punkt"
  },
  "pt-BR": {
    "americano": "Americano",
    "endmatch": "Encerrar partida",
    "freeplay": "Jogo livre",
    "golden": "Ponto de ouro",
    "pointsperround": "Pontos por rodada",
    "silver": "Ponto de prata",
    "standard": "Padrão",
    "star": "Ponto estrela"
  },
  "pt-PT": {
    "americano": "Americano",
    "endmatch": "Terminar partida",
    "freeplay": "Jogo livre",
    "golden": "Ponto de oro",
    "pointsperround": "Pontos por ronda",
    "silver": "Ponto de prata",
    "standard": "Padrão",
    "star": "Ponto estrela"
  },
  "sv": {
    "americano": "Americano",
    "endmatch": "Avsluta match",
    "freeplay": "Fritt spel",
    "golden": "Guldpoäng",
    "pointsperround": "Poäng per omgång",
    "silver": "Silverpoäng",
    "standard": "Standard",
    "star": "Stjärnpoäng"
  },
  "th": {
    "americano": "อเมริกาโน",
    "endmatch": "จบแมตช์",
    "freeplay": "เล่นอิสระ",
    "golden": "โกลเดนพอยต์",
    "pointsperround": "แต้มต่อรอบ",
    "silver": "ซิลเวอร์พอยต์",
    "standard": "มาตรฐาน",
    "star": "สตาร์พอยต์"
  },
  "zh-CN": {
    "americano": "美式 Americano",
    "endmatch": "结束比赛",
    "freeplay": "自由模式",
    "golden": "黄金分",
    "pointsperround": "每轮分数",
    "silver": "白银分",
    "standard": "标准",
    "star": "星点"
  },
  "zh-TW": {
    "americano": "美式 Americano",
    "endmatch": "結束比賽",
    "freeplay": "自由模式",
    "golden": "黃金分",
    "pointsperround": "每輪分數",
    "silver": "白銀分",
    "standard": "標準",
    "star": "星點"
  }
};

// One choice for the whole site: Google's googtrans cookie is site-wide, so a
// key per app left one app's picker disagreeing with what the page showed.
const STORAGE_KEY = "cd-lang";
// Where a choice made before the site-wide key lives; read once, then copied.
const LEGACY_KEY = "padel-lang";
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
    "AboutMenuItem": "O aplikaci",
    "BottomStatClock": "Hodiny",
    "BottomStatMenuItem": "Dolní stat",
    "BottomStatTimer": "Časovač",
    "GameSettingsTitle": "Nastavení hry",
    "HistoryTitle": "Minulé hry",
    "MatchFormat1Set": "1 set",
    "MatchFormatBo3": "Na 3 sety",
    "MatchFormatTb3": "Tiebreak 3.",
    "MatchType": "Typ",
    "MatchTypeIndoor": "Hala",
    "MatchTypeOutdoor": "Venku",
    "MenuNextMatch": "Další zápas",
    "MenuSaveExit": "Uložit a ukončit",
    "ModeDoubles": "Čtyřhra",
    "ModeSingles": "Dvouhra",
    "RefreshLicense": "Obnovit licenci",
    "ScoringNoAd": "Zlatý míček",
    "ScoringSilver": "Stříbrný míček",
    "ScoringStar": "Hvězdný míček",
    "SettingsMenuItem": "Nastavení",
    "TargetMenuItem": "Bodů na kolo",
    "UnlockTitle": "Odemknout"
  },
  "da": {
    "AboutMenuItem": "Om",
    "BottomStatClock": "Ur",
    "BottomStatMenuItem": "Nedre stat",
    "GameSettingsTitle": "Kampindstillinger",
    "HistoryTitle": "Tidligere kampe",
    "MatchFormat1Set": "1 sæt",
    "MatchFormatBo3": "Bedst af 3",
    "MatchFormatTb3": "Afgørende TB",
    "MatchTypeIndoor": "Indendørs",
    "MatchTypeOutdoor": "Udendørs",
    "MenuNextMatch": "Næste kamp",
    "MenuSaveExit": "Gem og afslut",
    "ModeDoubles": "Double",
    "ModeSingles": "Single",
    "RefreshLicense": "Opdater licens",
    "ScoringNoAd": "Guldbold",
    "ScoringSilver": "Sølvbold",
    "ScoringStar": "Stjernebold",
    "SettingsMenuItem": "Indstillinger",
    "TargetMenuItem": "Point pr. runde",
    "UnlockTitle": "Lås op"
  },
  "de": {
    "AboutMenuItem": "Info",
    "BottomStatClock": "Uhr",
    "BottomStatMenuItem": "Untere Anzeige",
    "GameSettingsTitle": "Spieleinstellungen",
    "HistoryTitle": "Frühere Spiele",
    "MatchFormat1Set": "1 Satz",
    "MatchFormatTb3": "Match-TB",
    "MatchType": "Typ",
    "MatchTypeIndoor": "Halle",
    "MatchTypeOutdoor": "Draußen",
    "MenuNextMatch": "Nächstes Match",
    "MenuSaveExit": "Speichern & Beenden",
    "ModeDoubles": "Doppel",
    "ModeSingles": "Einzel",
    "RefreshLicense": "Lizenz aktualisieren",
    "ScoringNoAd": "Goldpunkt",
    "ScoringSilver": "Silberpunkt",
    "ScoringStar": "Sternpunkt",
    "SettingsMenuItem": "Einstellungen",
    "TargetMenuItem": "Punkte pro Runde",
    "UnlockTitle": "Entsperren"
  },
  "en": {
    "AboutMenuItem": "About",
    "BottomStatClock": "Clock",
    "BottomStatMenuItem": "Bottom Stat",
    "BottomStatTimer": "Timer",
    "GameSettingsTitle": "Game Settings",
    "HistoryTitle": "Past Games",
    "MatchFormat1Set": "1 Set",
    "MatchFormatBo3": "Best of 3",
    "MatchFormatTb10": "TB to 10",
    "MatchFormatTb3": "Tiebreak 3rd",
    "MatchFormatTb7": "TB to 7",
    "MatchType": "Type",
    "MatchTypeIndoor": "Indoor",
    "MatchTypeOutdoor": "Outdoor",
    "MenuNextMatch": "Next Match",
    "MenuSaveExit": "Save & Exit",
    "ModeDoubles": "Doubles",
    "ModeSingles": "Singles",
    "RefreshLicense": "Refresh License",
    "ScoringNoAd": "Golden Point",
    "ScoringSilver": "Silver Point",
    "ScoringStandard": "Standard",
    "ScoringStar": "Star Point",
    "SettingsMenuItem": "Settings",
    "TargetMenuItem": "Points per round",
    "UnlockTitle": "Unlock App"
  },
  "es": {
    "AboutMenuItem": "Acerca de",
    "BottomStatClock": "Reloj",
    "BottomStatMenuItem": "Stat inferior",
    "BottomStatTimer": "Crono",
    "GameSettingsTitle": "Ajustes del partido",
    "HistoryTitle": "Partidos anteriores",
    "MatchFormat1Set": "1 set",
    "MatchFormatBo3": "Al mejor de 3",
    "MatchFormatTb3": "TB decisivo",
    "MatchType": "Tipo",
    "MatchTypeIndoor": "Interior",
    "MatchTypeOutdoor": "Exterior",
    "MenuNextMatch": "Siguiente partido",
    "MenuSaveExit": "Guardar y salir",
    "ModeDoubles": "Dobles",
    "ModeSingles": "Individual",
    "RefreshLicense": "Actualizar licencia",
    "ScoringNoAd": "Punto de oro",
    "ScoringSilver": "Punto de plata",
    "ScoringStandard": "Estándar",
    "ScoringStar": "Punto estrella",
    "SettingsMenuItem": "Ajustes",
    "TargetMenuItem": "Puntos por ronda",
    "UnlockTitle": "Desbloquear"
  },
  "fi": {
    "AboutMenuItem": "Tietoja",
    "BottomStatClock": "Kello",
    "BottomStatMenuItem": "Alarivi",
    "BottomStatTimer": "Ajastin",
    "GameSettingsTitle": "Pelin asetukset",
    "HistoryTitle": "Aiemmat pelit",
    "MatchFormat1Set": "1 erä",
    "MatchFormatBo3": "Paras 3:sta",
    "MatchFormatTb3": "Ratkaiseva TB",
    "MatchType": "Tyyppi",
    "MatchTypeIndoor": "Sisällä",
    "MatchTypeOutdoor": "Ulkona",
    "MenuNextMatch": "Seuraava ottelu",
    "MenuSaveExit": "Tallenna ja lopeta",
    "ModeDoubles": "Nelinpeli",
    "ModeSingles": "Yksinpeli",
    "RefreshLicense": "Päivitä lisenssi",
    "ScoringNoAd": "Kultapiste",
    "ScoringSilver": "Hopeapiste",
    "ScoringStandard": "Vakio",
    "ScoringStar": "Tähtipiste",
    "SettingsMenuItem": "Asetukset",
    "TargetMenuItem": "Pisteet / kierros",
    "UnlockTitle": "Avaa lukitus"
  },
  "fr": {
    "AboutMenuItem": "À propos",
    "BottomStatClock": "Horloge",
    "BottomStatMenuItem": "Stat bas",
    "BottomStatTimer": "Minuteur",
    "GameSettingsTitle": "Réglages du match",
    "HistoryTitle": "Parties passées",
    "MatchFormat1Set": "1 set",
    "MatchFormatBo3": "Au meilleur des 3",
    "MatchFormatTb3": "Jeu décisif",
    "MatchTypeIndoor": "Intérieur",
    "MatchTypeOutdoor": "Extérieur",
    "MenuNextMatch": "Match suivant",
    "MenuSaveExit": "Enregistrer et quitter",
    "ModeDoubles": "Double",
    "ModeSingles": "Simple",
    "RefreshLicense": "Actualiser la licence",
    "ScoringNoAd": "Point en or",
    "ScoringSilver": "Point en argent",
    "ScoringStar": "Point étoile",
    "SettingsMenuItem": "Réglages",
    "TargetMenuItem": "Points par manche",
    "UnlockTitle": "Déverrouiller"
  },
  "hu": {
    "AboutMenuItem": "Névjegy",
    "BottomStatClock": "Óra",
    "BottomStatMenuItem": "Alsó stat",
    "BottomStatTimer": "Időzítő",
    "GameSettingsTitle": "Játékbeállítások",
    "HistoryTitle": "Korábbi meccsek",
    "MatchFormat1Set": "1 szett",
    "MatchFormatBo3": "Legjobb 3-ból",
    "MatchFormatTb3": "Döntő TB",
    "MatchType": "Típus",
    "MatchTypeIndoor": "Terem",
    "MatchTypeOutdoor": "Szabadtér",
    "MenuNextMatch": "Következő meccs",
    "MenuSaveExit": "Mentés és kilépés",
    "ModeDoubles": "Páros",
    "ModeSingles": "Egyes",
    "RefreshLicense": "Licenc frissítése",
    "ScoringNoAd": "Arany pont",
    "ScoringSilver": "Ezüst pont",
    "ScoringStar": "Csillag pont",
    "SettingsMenuItem": "Beállítások",
    "TargetMenuItem": "Pont körönként",
    "UnlockTitle": "Feloldás"
  },
  "id": {
    "AboutMenuItem": "Tentang",
    "BottomStatClock": "Jam",
    "BottomStatMenuItem": "Stat bawah",
    "GameSettingsTitle": "Pengaturan permainan",
    "HistoryTitle": "Game Sebelumnya",
    "MatchFormat1Set": "1 set",
    "MatchFormatBo3": "Terbaik dari 3",
    "MatchFormatTb3": "TB penentu",
    "MatchType": "Tipe",
    "MatchTypeIndoor": "Dalam",
    "MatchTypeOutdoor": "Luar",
    "MenuNextMatch": "Pertandingan berikutnya",
    "MenuSaveExit": "Simpan & keluar",
    "ModeDoubles": "Ganda",
    "ModeSingles": "Tunggal",
    "RefreshLicense": "Perbarui lisensi",
    "ScoringNoAd": "Poin emas",
    "ScoringSilver": "Poin perak",
    "ScoringStandard": "Standar",
    "ScoringStar": "Poin bintang",
    "SettingsMenuItem": "Pengaturan",
    "TargetMenuItem": "Poin per ronde",
    "UnlockTitle": "Buka Kunci"
  },
  "it": {
    "AboutMenuItem": "Info",
    "BottomStatClock": "Orologio",
    "BottomStatMenuItem": "Stat bassa",
    "GameSettingsTitle": "Impostazioni partita",
    "HistoryTitle": "Partite passate",
    "MatchFormat1Set": "1 set",
    "MatchFormatBo3": "Al meglio dei 3",
    "MatchFormatTb3": "TB decisivo",
    "MatchType": "Tipo",
    "MenuNextMatch": "Prossima partita",
    "MenuSaveExit": "Salva ed esci",
    "ModeDoubles": "Doppio",
    "ModeSingles": "Singolo",
    "RefreshLicense": "Aggiorna licenza",
    "ScoringNoAd": "Punto d'oro",
    "ScoringSilver": "Punto d'argento",
    "ScoringStar": "Punto stella",
    "SettingsMenuItem": "Impostazioni",
    "TargetMenuItem": "Punti per round",
    "UnlockTitle": "Sblocca"
  },
  "ja": {
    "AboutMenuItem": "情報",
    "BottomStatClock": "時刻",
    "BottomStatMenuItem": "下部表示",
    "BottomStatTimer": "タイマー",
    "GameSettingsTitle": "ゲーム設定",
    "HistoryTitle": "過去の試合",
    "MatchFormat1Set": "1セット",
    "MatchFormatBo3": "3セット2先",
    "MatchFormatTb3": "デシタイブレーク",
    "MatchType": "タイプ",
    "MatchTypeIndoor": "屋内",
    "MatchTypeOutdoor": "屋外",
    "MenuNextMatch": "次の試合",
    "MenuSaveExit": "保存して終了",
    "ModeDoubles": "ダブルス",
    "ModeSingles": "シングルス",
    "RefreshLicense": "ライセンス更新",
    "ScoringNoAd": "ゴールデンポイント",
    "ScoringSilver": "シルバーポイント",
    "ScoringStandard": "スタンダード",
    "ScoringStar": "スターポイント",
    "SettingsMenuItem": "設定",
    "TargetMenuItem": "ラウンドの点数",
    "UnlockTitle": "ロック解除"
  },
  "ko": {
    "AboutMenuItem": "정보",
    "BottomStatClock": "시계",
    "BottomStatMenuItem": "하단 통계",
    "BottomStatTimer": "타이머",
    "GameSettingsTitle": "게임 설정",
    "HistoryTitle": "지난 경기",
    "MatchFormat1Set": "1세트",
    "MatchFormatBo3": "3세트 중 2선승",
    "MatchFormatTb3": "결승 타이브레이크",
    "MatchType": "유형",
    "MatchTypeIndoor": "실내",
    "MatchTypeOutdoor": "실외",
    "MenuNextMatch": "다음 경기",
    "MenuSaveExit": "저장 후 종료",
    "ModeDoubles": "복식",
    "ModeSingles": "단식",
    "RefreshLicense": "라이선스 갱신",
    "ScoringNoAd": "골든 포인트",
    "ScoringSilver": "실버 포인트",
    "ScoringStandard": "스탠다드",
    "ScoringStar": "스타 포인트",
    "SettingsMenuItem": "설정",
    "TargetMenuItem": "라운드당 포인트",
    "UnlockTitle": "잠금 해제"
  },
  "nl": {
    "AboutMenuItem": "Over",
    "BottomStatClock": "Klok",
    "BottomStatMenuItem": "Onderste stat",
    "GameSettingsTitle": "Spelinstellingen",
    "HistoryTitle": "Eerdere games",
    "MatchFormat1Set": "1 set",
    "MatchFormatTb3": "Match-TB",
    "MatchTypeIndoor": "Binnen",
    "MatchTypeOutdoor": "Buiten",
    "MenuNextMatch": "Volgende partij",
    "MenuSaveExit": "Opslaan & sluiten",
    "ModeDoubles": "Dubbel",
    "ModeSingles": "Enkel",
    "RefreshLicense": "Licentie vernieuwen",
    "ScoringNoAd": "Gouden punt",
    "ScoringSilver": "Zilveren punt",
    "ScoringStandard": "Standaard",
    "ScoringStar": "Sterpunt",
    "SettingsMenuItem": "Instellingen",
    "TargetMenuItem": "Punten per ronde",
    "UnlockTitle": "Ontgrendelen"
  },
  "no": {
    "AboutMenuItem": "Om",
    "BottomStatClock": "Klokke",
    "BottomStatMenuItem": "Nedre stat",
    "GameSettingsTitle": "Spillinnstillinger",
    "HistoryTitle": "Tidligere kamper",
    "MatchFormat1Set": "1 sett",
    "MatchFormatBo3": "Best av 3",
    "MatchFormatTb3": "Avgjørende TB",
    "MatchTypeIndoor": "Innendørs",
    "MatchTypeOutdoor": "Utendørs",
    "MenuNextMatch": "Neste kamp",
    "MenuSaveExit": "Lagre og avslutt",
    "ModeDoubles": "Double",
    "ModeSingles": "Single",
    "RefreshLicense": "Oppdater lisens",
    "ScoringNoAd": "Gullpoeng",
    "ScoringSilver": "Sølvpoeng",
    "ScoringStar": "Stjernepoeng",
    "SettingsMenuItem": "Innstillinger",
    "TargetMenuItem": "Poeng per runde",
    "UnlockTitle": "Lås opp"
  },
  "pl": {
    "AboutMenuItem": "O aplikacji",
    "BottomStatClock": "Zegar",
    "BottomStatMenuItem": "Dolna stat",
    "GameSettingsTitle": "Ustawienia gry",
    "HistoryTitle": "Poprzednie gry",
    "MatchFormat1Set": "1 set",
    "MatchFormatBo3": "Do 2 wygranych z 3",
    "MatchFormatTb3": "Decydujący TB",
    "MatchType": "Typ",
    "MatchTypeIndoor": "Hala",
    "MatchTypeOutdoor": "Na zewnątrz",
    "MenuNextMatch": "Następny mecz",
    "MenuSaveExit": "Zapisz i wyjdź",
    "ModeDoubles": "Debel",
    "ModeSingles": "Singiel",
    "RefreshLicense": "Odśwież licencję",
    "ScoringNoAd": "Złoty punkt",
    "ScoringSilver": "Srebrny punkt",
    "ScoringStar": "Gwiezdny punkt",
    "SettingsMenuItem": "Ustawienia",
    "TargetMenuItem": "Punkty na rundę",
    "UnlockTitle": "Odblokuj"
  },
  "pt-BR": {
    "AboutMenuItem": "Sobre",
    "BottomStatClock": "Relógio",
    "BottomStatMenuItem": "Stat inferior",
    "BottomStatTimer": "Cronômetro",
    "GameSettingsTitle": "Config. do jogo",
    "HistoryTitle": "Jogos anteriores",
    "MatchFormat1Set": "1 set",
    "MatchFormatBo3": "Melhor de 3",
    "MatchFormatTb3": "TB decisivo",
    "MatchType": "Tipo",
    "MatchTypeIndoor": "Interno",
    "MatchTypeOutdoor": "Externo",
    "MenuNextMatch": "Próxima partida",
    "MenuSaveExit": "Salvar e sair",
    "ModeDoubles": "Duplas",
    "ModeSingles": "Simples",
    "RefreshLicense": "Atualizar licença",
    "ScoringNoAd": "Ponto de ouro",
    "ScoringSilver": "Ponto de prata",
    "ScoringStandard": "Padrão",
    "ScoringStar": "Ponto estrela",
    "SettingsMenuItem": "Configurações",
    "TargetMenuItem": "Pontos por rodada",
    "UnlockTitle": "Desbloquear"
  },
  "pt-PT": {
    "AboutMenuItem": "Sobre",
    "BottomStatClock": "Relógio",
    "BottomStatMenuItem": "Stat inferior",
    "BottomStatTimer": "Cronómetro",
    "GameSettingsTitle": "Definições do jogo",
    "HistoryTitle": "Jogos anteriores",
    "MatchFormat1Set": "1 set",
    "MatchFormatBo3": "Melhor de 3",
    "MatchFormatTb3": "TB decisivo",
    "MatchType": "Tipo",
    "MatchTypeIndoor": "Interior",
    "MatchTypeOutdoor": "Exterior",
    "MenuNextMatch": "Próxima partida",
    "MenuSaveExit": "Guardar e sair",
    "ModeDoubles": "Duplas",
    "ModeSingles": "Simples",
    "RefreshLicense": "Atualizar licença",
    "ScoringNoAd": "Ponto de ouro",
    "ScoringSilver": "Ponto de prata",
    "ScoringStandard": "Padrão",
    "ScoringStar": "Ponto estrela",
    "SettingsMenuItem": "Definições",
    "TargetMenuItem": "Pontos por ronda",
    "UnlockTitle": "Desbloquear"
  },
  "sv": {
    "AboutMenuItem": "Om",
    "BottomStatClock": "Klocka",
    "BottomStatMenuItem": "Nedre stat",
    "GameSettingsTitle": "Spelinställningar",
    "HistoryTitle": "Tidigare matcher",
    "MatchFormat1Set": "1 set",
    "MatchFormatBo3": "Bäst av 3",
    "MatchFormatTb3": "Avgörande TB",
    "MatchType": "Typ",
    "MatchTypeIndoor": "Inomhus",
    "MatchTypeOutdoor": "Utomhus",
    "MenuNextMatch": "Nästa match",
    "MenuSaveExit": "Spara och avsluta",
    "ModeDoubles": "Dubbel",
    "ModeSingles": "Singel",
    "RefreshLicense": "Uppdatera licens",
    "ScoringNoAd": "Guldpoäng",
    "ScoringSilver": "Silverpoäng",
    "ScoringStar": "Stjärnpoäng",
    "SettingsMenuItem": "Inställningar",
    "TargetMenuItem": "Poäng per omgång",
    "UnlockTitle": "Lås upp"
  },
  "th": {
    "AboutMenuItem": "เกี่ยวกับ",
    "BottomStatClock": "นาฬิกา",
    "BottomStatMenuItem": "สถิติล่าง",
    "BottomStatTimer": "ตัวจับเวลา",
    "GameSettingsTitle": "ตั้งค่าเกม",
    "HistoryTitle": "เกมที่ผ่านมา",
    "MatchFormat1Set": "1 เซต",
    "MatchFormatBo3": "ดีที่สุดจาก 3",
    "MatchFormatTb3": "ไทเบรกตัดสิน",
    "MatchType": "ประเภท",
    "MatchTypeIndoor": "ในร่ม",
    "MatchTypeOutdoor": "กลางแจ้ง",
    "MenuNextMatch": "แมตช์ถัดไป",
    "MenuSaveExit": "บันทึกและออก",
    "ModeDoubles": "คู่",
    "ModeSingles": "เดี่ยว",
    "RefreshLicense": "รีเฟรชใบอนุญาต",
    "ScoringNoAd": "โกลเดนพอยต์",
    "ScoringSilver": "ซิลเวอร์พอยต์",
    "ScoringStandard": "มาตรฐาน",
    "ScoringStar": "สตาร์พอยต์",
    "SettingsMenuItem": "การตั้งค่า",
    "TargetMenuItem": "แต้มต่อรอบ",
    "UnlockTitle": "ปลดล็อก"
  },
  "zh-CN": {
    "AboutMenuItem": "关于",
    "BottomStatClock": "时钟",
    "BottomStatMenuItem": "底部统计",
    "BottomStatTimer": "计时器",
    "GameSettingsTitle": "比赛设置",
    "HistoryTitle": "历史对局",
    "MatchFormat1Set": "1盘",
    "MatchFormatBo3": "三盘两胜",
    "MatchFormatTb3": "决胜盘抢七",
    "MatchType": "类型",
    "MatchTypeIndoor": "室内",
    "MatchTypeOutdoor": "室外",
    "MenuNextMatch": "下一场比赛",
    "MenuSaveExit": "保存并退出",
    "ModeDoubles": "双打",
    "ModeSingles": "单打",
    "RefreshLicense": "刷新许可证",
    "ScoringNoAd": "黄金分",
    "ScoringSilver": "白银分",
    "ScoringStandard": "标准",
    "ScoringStar": "星点",
    "SettingsMenuItem": "设置",
    "TargetMenuItem": "每轮分数",
    "UnlockTitle": "解锁"
  },
  "zh-TW": {
    "AboutMenuItem": "關於",
    "BottomStatClock": "時鐘",
    "BottomStatMenuItem": "底部統計",
    "BottomStatTimer": "計時器",
    "GameSettingsTitle": "比賽設定",
    "HistoryTitle": "歷史對局",
    "MatchFormat1Set": "1盤",
    "MatchFormatBo3": "三盤兩勝",
    "MatchFormatTb3": "決勝盤搶七",
    "MatchType": "類型",
    "MatchTypeIndoor": "室內",
    "MatchTypeOutdoor": "室外",
    "MenuNextMatch": "下一場比賽",
    "MenuSaveExit": "儲存並退出",
    "ModeDoubles": "雙打",
    "ModeSingles": "單打",
    "RefreshLicense": "重新整理授權",
    "ScoringNoAd": "黃金分",
    "ScoringSilver": "白銀分",
    "ScoringStandard": "標準",
    "ScoringStar": "星點",
    "SettingsMenuItem": "設定",
    "TargetMenuItem": "每輪分數",
    "UnlockTitle": "解鎖"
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
