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

// One choice for the whole site: Google's googtrans cookie is site-wide, so a
// key per app left one app's picker disagreeing with what the page showed.
const STORAGE_KEY = "cd-lang";
// Where a choice made before the site-wide key lives; read once, then copied.
const LEGACY_KEY = "rallypoint-lang";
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

// BEGIN APP TERMS - generated by chandigital-ops/site-app-terms.py, do not edit by hand.
// The watch's own wording, from the app's strings.xml files.
const APP_TERMS = {
  "cs": {
    "Field_altitude": "Nadmořská výška",
    "Field_heart": "Tepová frekvence",
    "Field_vo2": "VO2 max",
    "MenuUnlock": "Odemknout",
    "Ring_battery": "Baterie hodinek",
    "Ring_calories": "Kalorie",
    "Ring_floors": "Vystoupaná patra",
    "Ring_intensity": "Intenzivní minuty",
    "Ring_steps": "Kroky",
    "Ring_stress": "Stres",
    "SettingCalorieGoal": "Cíl kalorií (kcal)",
    "SettingDataLeft": "Údaj vlevo",
    "SettingDataTop": "Údaj nad časem",
    "SettingRing1": "Vnější kruh",
    "SettingRing2": "Druhý kruh",
    "SettingRing3": "Třetí kruh",
    "SettingRing4": "Vnitřní kruh",
    "SettingTheme": "Barvy",
    "Theme_berry": "Lesní plody",
    "Theme_fire": "Oheň",
    "Theme_forest": "Les",
    "Theme_gold": "Zlato",
    "Theme_ice": "Led",
    "Theme_ocean": "Oceán",
    "Theme_rainbow": "Duha",
    "Theme_sunset": "Západ slunce",
    "TrialEnded": "Zkušební doba skončila"
  },
  "da": {
    "Field_altitude": "Højde",
    "Field_heart": "Puls",
    "Field_vo2": "VO2 max",
    "MenuUnlock": "Lås op",
    "Ring_battery": "Urets batteri",
    "Ring_calories": "Kalorier",
    "Ring_floors": "Etager besteget",
    "Ring_intensity": "Intensitetsminutter",
    "Ring_steps": "Skridt",
    "SettingCalorieGoal": "Kaloriemål (kcal)",
    "SettingDataLeft": "Data til venstre",
    "SettingDataTop": "Data over klokken",
    "SettingRing1": "Yderste ring",
    "SettingRing2": "Anden ring",
    "SettingRing3": "Tredje ring",
    "SettingRing4": "Inderste ring",
    "SettingTheme": "Farver",
    "Theme_berry": "Bær",
    "Theme_fire": "Ild",
    "Theme_forest": "Skov",
    "Theme_gold": "Guld",
    "Theme_ice": "Is",
    "Theme_mono": "Monokrom",
    "Theme_ocean": "Hav",
    "Theme_rainbow": "Regnbue",
    "Theme_sunset": "Solnedgang",
    "TrialEnded": "Prøveperioden er slut"
  },
  "de": {
    "Field_altitude": "Höhe",
    "Field_heart": "Herzfrequenz",
    "Field_vo2": "VO2max",
    "MenuUnlock": "Entsperren",
    "Ring_battery": "Uhr-Akku",
    "Ring_calories": "Kalorien",
    "Ring_floors": "Etagen hinauf",
    "Ring_intensity": "Intensitätsminuten",
    "Ring_steps": "Schritte",
    "SettingCalorieGoal": "Kalorienziel (kcal)",
    "SettingDataLeft": "Daten links",
    "SettingDataTop": "Daten über der Uhrzeit",
    "SettingRing1": "Äußerer Ring",
    "SettingRing2": "Zweiter Ring",
    "SettingRing3": "Dritter Ring",
    "SettingRing4": "Innerer Ring",
    "SettingTheme": "Farben",
    "Theme_berry": "Beere",
    "Theme_fire": "Feuer",
    "Theme_forest": "Wald",
    "Theme_ice": "Eis",
    "Theme_mono": "Monochrom",
    "Theme_ocean": "Ozean",
    "Theme_pastel": "Pastell",
    "Theme_rainbow": "Regenbogen",
    "Theme_sunset": "Sonnenuntergang",
    "TrialEnded": "Gratis-Testphase beendet"
  },
  "el": {
    "Field_altitude": "Υψόμετρο",
    "Field_heart": "Καρδιακός ρυθμός",
    "Field_vo2": "VO2 max",
    "MenuUnlock": "Ξεκλείδωμα",
    "Ring_battery": "Μπαταρία ρολογιού",
    "Ring_calories": "Θερμίδες",
    "Ring_floors": "Όροφοι που ανεβήκατε",
    "Ring_intensity": "Λεπτά έντασης",
    "Ring_steps": "Βήματα",
    "Ring_stress": "Στρες",
    "SettingCalorieGoal": "Στόχος θερμίδων (kcal)",
    "SettingDataLeft": "Αριστερά δεδομένα",
    "SettingDataTop": "Δεδομένα πάνω από ώρα",
    "SettingRing1": "Εξωτερικός κύκλος",
    "SettingRing2": "Δεύτερος κύκλος",
    "SettingRing3": "Τρίτος κύκλος",
    "SettingRing4": "Εσωτερικός κύκλος",
    "SettingTheme": "Χρώματα",
    "Theme_berry": "Μούρα",
    "Theme_fire": "Φωτιά",
    "Theme_forest": "Δάσος",
    "Theme_gold": "Χρυσό",
    "Theme_ice": "Πάγος",
    "Theme_mono": "Μονόχρωμο",
    "Theme_neon": "Νέον",
    "Theme_ocean": "Ωκεανός",
    "Theme_pastel": "Παστέλ",
    "Theme_rainbow": "Ουράνιο τόξο",
    "Theme_retro": "Ρετρό",
    "Theme_sunset": "Ηλιοβασίλεμα",
    "TrialEnded": "Η δωρεάν δοκιμή έληξε"
  },
  "en": {
    "Field_altitude": "Altitude",
    "Field_heart": "Heart Rate",
    "Field_vo2": "VO2 Max",
    "MenuUnlock": "Unlock",
    "Ring_battery": "Watch Battery",
    "Ring_body_battery": "Body Battery",
    "Ring_calories": "Calories",
    "Ring_floors": "Floors Climbed",
    "Ring_intensity": "Intensity Minutes",
    "Ring_steps": "Steps",
    "Ring_stress": "Stress",
    "SettingCalorieGoal": "Calorie goal (kcal)",
    "SettingDataLeft": "Left data",
    "SettingDataTop": "Data above time",
    "SettingRing1": "Outer ring",
    "SettingRing2": "Second ring",
    "SettingRing3": "Third ring",
    "SettingRing4": "Inner ring",
    "SettingTheme": "Colours",
    "Theme_berry": "Berry",
    "Theme_fire": "Fire",
    "Theme_forest": "Forest",
    "Theme_gold": "Gold",
    "Theme_ice": "Ice",
    "Theme_mono": "Mono",
    "Theme_neon": "Neon",
    "Theme_ocean": "Ocean",
    "Theme_pastel": "Pastel",
    "Theme_rainbow": "Rainbow",
    "Theme_retro": "Retro",
    "Theme_sunset": "Sunset",
    "TrialEnded": "Free trial ended"
  },
  "es": {
    "Field_altitude": "Altitud",
    "Field_heart": "Frecuencia cardiaca",
    "Field_vo2": "VO2 máximo",
    "MenuUnlock": "Desbloquear",
    "Ring_battery": "Batería del reloj",
    "Ring_calories": "Calorías",
    "Ring_floors": "Plantas subidas",
    "Ring_intensity": "Minutos de intensidad",
    "Ring_steps": "Pasos",
    "Ring_stress": "Estrés",
    "SettingCalorieGoal": "Objetivo calórico (kcal)",
    "SettingDataLeft": "Dato a la izquierda",
    "SettingDataTop": "Dato encima de la hora",
    "SettingRing1": "Anillo exterior",
    "SettingRing2": "Segundo anillo",
    "SettingRing3": "Tercer anillo",
    "SettingRing4": "Anillo interior",
    "SettingTheme": "Colores",
    "Theme_berry": "Frutos rojos",
    "Theme_fire": "Fuego",
    "Theme_forest": "Bosque",
    "Theme_gold": "Oro",
    "Theme_ice": "Hielo",
    "Theme_mono": "Monocromo",
    "Theme_neon": "Neón",
    "Theme_ocean": "Océano",
    "Theme_rainbow": "Arcoíris",
    "Theme_sunset": "Atardecer",
    "TrialEnded": "Prueba gratis terminada"
  },
  "fi": {
    "Field_altitude": "Korkeus",
    "Field_heart": "Syke",
    "Field_vo2": "VO2 max",
    "MenuUnlock": "Avaa lukitus",
    "Ring_battery": "Kellon akku",
    "Ring_calories": "Kalorit",
    "Ring_floors": "Nousseet kerrokset",
    "Ring_intensity": "Rasitusminuutit",
    "Ring_steps": "Askeleet",
    "Ring_stress": "Stressi",
    "SettingCalorieGoal": "Kaloritavoite (kcal)",
    "SettingDataLeft": "Vasen tieto",
    "SettingDataTop": "Tieto ajan yläpuolella",
    "SettingRing1": "Ulkorengas",
    "SettingRing2": "Toinen rengas",
    "SettingRing3": "Kolmas rengas",
    "SettingRing4": "Sisärengas",
    "SettingTheme": "Värit",
    "Theme_berry": "Marja",
    "Theme_fire": "Tuli",
    "Theme_forest": "Metsä",
    "Theme_gold": "Kulta",
    "Theme_ice": "Jää",
    "Theme_mono": "Harmaasävy",
    "Theme_ocean": "Meri",
    "Theme_pastel": "Pastelli",
    "Theme_rainbow": "Sateenkaari",
    "Theme_sunset": "Auringonlasku",
    "TrialEnded": "Ilmaiskokeilu päättyi"
  },
  "fr": {
    "Field_heart": "Fréquence cardiaque",
    "Field_vo2": "VO2 max",
    "MenuUnlock": "Déverrouiller",
    "Ring_battery": "Batterie de la montre",
    "Ring_floors": "Étages montés",
    "Ring_intensity": "Minutes intensives",
    "Ring_steps": "Pas",
    "SettingCalorieGoal": "Objectif calories (kcal)",
    "SettingDataLeft": "Donnée à gauche",
    "SettingDataTop": "Donnée en haut",
    "SettingRing1": "Anneau extérieur",
    "SettingRing2": "Deuxième anneau",
    "SettingRing3": "Troisième anneau",
    "SettingRing4": "Anneau intérieur",
    "SettingTheme": "Couleurs",
    "Theme_berry": "Fruits rouges",
    "Theme_fire": "Feu",
    "Theme_forest": "Forêt",
    "Theme_gold": "Or",
    "Theme_ice": "Glace",
    "Theme_mono": "Monochrome",
    "Theme_neon": "Néon",
    "Theme_ocean": "Océan",
    "Theme_rainbow": "Arc-en-ciel",
    "Theme_retro": "Rétro",
    "Theme_sunset": "Soleil couchant",
    "TrialEnded": "Essai gratuit terminé"
  },
  "hr": {
    "Field_altitude": "Nadmorska visina",
    "Field_heart": "Puls",
    "Field_vo2": "VO2 max",
    "MenuUnlock": "Otključaj",
    "Ring_battery": "Baterija sata",
    "Ring_calories": "Kalorije",
    "Ring_floors": "Popeti katovi",
    "Ring_intensity": "Minute intenzivnosti",
    "Ring_steps": "Koraci",
    "Ring_stress": "Stres",
    "SettingCalorieGoal": "Cilj kalorija (kcal)",
    "SettingDataLeft": "Podatak lijevo",
    "SettingDataTop": "Podatak iznad vremena",
    "SettingRing1": "Vanjski prsten",
    "SettingRing2": "Drugi prsten",
    "SettingRing3": "Treći prsten",
    "SettingRing4": "Unutarnji prsten",
    "SettingTheme": "Boje",
    "Theme_berry": "Šumsko voće",
    "Theme_fire": "Vatra",
    "Theme_forest": "Šuma",
    "Theme_gold": "Zlato",
    "Theme_ice": "Led",
    "Theme_rainbow": "Duga",
    "Theme_sunset": "Zalazak sunca",
    "TrialEnded": "Probno razdoblje isteklo"
  },
  "hu": {
    "Field_altitude": "Magasság",
    "Field_heart": "Pulzusszám",
    "Field_vo2": "VO2 max",
    "MenuUnlock": "Feloldás",
    "Ring_battery": "Óra akkumulátora",
    "Ring_calories": "Kalória",
    "Ring_floors": "Megmászott emeletek",
    "Ring_intensity": "Intenzív percek",
    "Ring_steps": "Lépések",
    "Ring_stress": "Stressz",
    "SettingCalorieGoal": "Kalóriacél (kcal)",
    "SettingDataLeft": "Bal oldali adat",
    "SettingDataTop": "Adat az idő felett",
    "SettingRing1": "Külső gyűrű",
    "SettingRing2": "Második gyűrű",
    "SettingRing3": "Harmadik gyűrű",
    "SettingRing4": "Belső gyűrű",
    "SettingTheme": "Színek",
    "Theme_berry": "Erdei gyümölcs",
    "Theme_fire": "Tűz",
    "Theme_forest": "Erdő",
    "Theme_gold": "Arany",
    "Theme_ice": "Jég",
    "Theme_mono": "Monokróm",
    "Theme_ocean": "Óceán",
    "Theme_pastel": "Pasztell",
    "Theme_rainbow": "Szivárvány",
    "Theme_retro": "Retró",
    "Theme_sunset": "Naplemente",
    "TrialEnded": "Ingyenes próbaidő vége"
  },
  "id": {
    "Field_altitude": "Ketinggian",
    "Field_heart": "Detak jantung",
    "Field_vo2": "VO2 Maks",
    "MenuUnlock": "Buka kunci",
    "Ring_battery": "Baterai jam",
    "Ring_calories": "Kalori",
    "Ring_floors": "Lantai dinaiki",
    "Ring_intensity": "Menit intensitas",
    "Ring_steps": "Langkah",
    "Ring_stress": "Stres",
    "SettingCalorieGoal": "Target kalori (kcal)",
    "SettingDataLeft": "Data kiri",
    "SettingDataTop": "Data di atas jam",
    "SettingRing1": "Cincin luar",
    "SettingRing2": "Cincin kedua",
    "SettingRing3": "Cincin ketiga",
    "SettingRing4": "Cincin dalam",
    "SettingTheme": "Warna",
    "Theme_berry": "Buah beri",
    "Theme_fire": "Api",
    "Theme_forest": "Hutan",
    "Theme_gold": "Emas",
    "Theme_ice": "Es",
    "Theme_mono": "Monokrom",
    "Theme_ocean": "Samudra",
    "Theme_rainbow": "Pelangi",
    "Theme_sunset": "Senja",
    "TrialEnded": "Uji coba gratis berakhir"
  },
  "it": {
    "Field_altitude": "Altitudine",
    "Field_heart": "Frequenza cardiaca",
    "Field_vo2": "VO2 max",
    "MenuUnlock": "Sblocca",
    "Ring_battery": "Batteria orologio",
    "Ring_calories": "Calorie",
    "Ring_floors": "Piani saliti",
    "Ring_intensity": "Minuti di intensità",
    "Ring_steps": "Passi",
    "SettingCalorieGoal": "Obiettivo calorie (kcal)",
    "SettingDataLeft": "Dato a sinistra",
    "SettingDataTop": "Dato sopra l'ora",
    "SettingRing1": "Anello esterno",
    "SettingRing2": "Secondo anello",
    "SettingRing3": "Terzo anello",
    "SettingRing4": "Anello interno",
    "SettingTheme": "Colori",
    "Theme_berry": "Frutti di bosco",
    "Theme_fire": "Fuoco",
    "Theme_forest": "Foresta",
    "Theme_gold": "Oro",
    "Theme_ice": "Ghiaccio",
    "Theme_mono": "Monocromo",
    "Theme_ocean": "Oceano",
    "Theme_pastel": "Pastello",
    "Theme_rainbow": "Arcobaleno",
    "Theme_retro": "Retrò",
    "Theme_sunset": "Tramonto",
    "TrialEnded": "Prova gratuita scaduta"
  },
  "ja": {
    "Field_altitude": "高度",
    "Field_heart": "心拍数",
    "Field_vo2": "VO2max",
    "MenuUnlock": "ロック解除",
    "Ring_battery": "時計のバッテリー",
    "Ring_calories": "カロリー",
    "Ring_floors": "上った階数",
    "Ring_intensity": "強度の高い運動時間",
    "Ring_steps": "歩数",
    "Ring_stress": "ストレス",
    "SettingCalorieGoal": "カロリー目標 (kcal)",
    "SettingDataLeft": "左側のデータ",
    "SettingDataTop": "時刻の上のデータ",
    "SettingRing1": "外側のリング",
    "SettingRing2": "2番目のリング",
    "SettingRing3": "3番目のリング",
    "SettingRing4": "内側のリング",
    "SettingTheme": "カラー",
    "Theme_berry": "ベリー",
    "Theme_fire": "ファイア",
    "Theme_forest": "フォレスト",
    "Theme_gold": "ゴールド",
    "Theme_ice": "アイス",
    "Theme_mono": "モノクロ",
    "Theme_neon": "ネオン",
    "Theme_ocean": "オーシャン",
    "Theme_pastel": "パステル",
    "Theme_rainbow": "レインボー",
    "Theme_retro": "レトロ",
    "Theme_sunset": "サンセット",
    "TrialEnded": "無料体験版終了"
  },
  "ko": {
    "Field_altitude": "고도",
    "Field_heart": "심박수",
    "MenuUnlock": "잠금 해제",
    "Ring_battery": "시계 배터리",
    "Ring_calories": "칼로리",
    "Ring_floors": "오른 층수",
    "Ring_intensity": "고강도 활동 시간",
    "Ring_steps": "걸음 수",
    "Ring_stress": "스트레스",
    "SettingCalorieGoal": "칼로리 목표 (kcal)",
    "SettingDataLeft": "왼쪽 데이터",
    "SettingDataTop": "시간 위 데이터",
    "SettingRing1": "바깥쪽 링",
    "SettingRing2": "두 번째 링",
    "SettingRing3": "세 번째 링",
    "SettingRing4": "안쪽 링",
    "SettingTheme": "색상",
    "Theme_berry": "베리",
    "Theme_fire": "불꽃",
    "Theme_forest": "숲",
    "Theme_gold": "골드",
    "Theme_ice": "얼음",
    "Theme_mono": "모노톤",
    "Theme_neon": "네온",
    "Theme_ocean": "바다",
    "Theme_pastel": "파스텔",
    "Theme_rainbow": "무지개",
    "Theme_retro": "레트로",
    "Theme_sunset": "노을",
    "TrialEnded": "무료 체험판 종료"
  },
  "ms": {
    "Field_altitude": "Altitud",
    "Field_heart": "Kadar denyutan jantung",
    "Field_vo2": "VO2 Maks",
    "MenuUnlock": "Buka kunci",
    "Ring_battery": "Bateri jam",
    "Ring_calories": "Kalori",
    "Ring_floors": "Tingkat dinaiki",
    "Ring_intensity": "Minit intensiti",
    "Ring_steps": "Langkah",
    "Ring_stress": "Tekanan",
    "SettingCalorieGoal": "Sasaran kalori (kcal)",
    "SettingDataLeft": "Data kiri",
    "SettingDataTop": "Data di atas masa",
    "SettingRing1": "Cincin luar",
    "SettingRing2": "Cincin kedua",
    "SettingRing3": "Cincin ketiga",
    "SettingRing4": "Cincin dalam",
    "SettingTheme": "Warna",
    "Theme_berry": "Buah beri",
    "Theme_fire": "Api",
    "Theme_forest": "Hutan",
    "Theme_gold": "Emas",
    "Theme_ice": "Ais",
    "Theme_mono": "Monokrom",
    "Theme_ocean": "Lautan",
    "Theme_rainbow": "Pelangi",
    "Theme_sunset": "Senja",
    "TrialEnded": "Percubaan percuma tamat"
  },
  "nl": {
    "Field_altitude": "Hoogte",
    "Field_heart": "Hartslag",
    "Field_vo2": "VO2 max",
    "MenuUnlock": "Ontgrendelen",
    "Ring_battery": "Horlogebatterij",
    "Ring_calories": "Calorieën",
    "Ring_floors": "Opgelopen trappen",
    "Ring_intensity": "Intensieve minuten",
    "Ring_steps": "Stappen",
    "SettingCalorieGoal": "Caloriedoel (kcal)",
    "SettingDataLeft": "Gegevens links",
    "SettingDataTop": "Gegevens boven tijd",
    "SettingRing1": "Buitenste ring",
    "SettingRing2": "Tweede ring",
    "SettingRing3": "Derde ring",
    "SettingRing4": "Binnenste ring",
    "SettingTheme": "Kleuren",
    "Theme_berry": "Bessen",
    "Theme_fire": "Vuur",
    "Theme_forest": "Bos",
    "Theme_gold": "Goud",
    "Theme_ice": "IJs",
    "Theme_mono": "Monochroom",
    "Theme_ocean": "Oceaan",
    "Theme_rainbow": "Regenboog",
    "Theme_sunset": "Zonsondergang",
    "TrialEnded": "Proefperiode voorbij"
  },
  "no": {
    "Field_altitude": "Høyde",
    "Field_heart": "Puls",
    "Field_vo2": "VO2-maks",
    "MenuUnlock": "Lås opp",
    "Ring_battery": "Klokkebatteri",
    "Ring_calories": "Kalorier",
    "Ring_floors": "Etasjer klatret",
    "Ring_intensity": "Intensitetsminutter",
    "Ring_steps": "Skritt",
    "SettingCalorieGoal": "Kalorimål (kcal)",
    "SettingDataLeft": "Data til venstre",
    "SettingDataTop": "Data over klokkeslett",
    "SettingRing1": "Ytre ring",
    "SettingRing2": "Andre ring",
    "SettingRing3": "Tredje ring",
    "SettingRing4": "Indre ring",
    "SettingTheme": "Farger",
    "Theme_berry": "Bær",
    "Theme_fire": "Ild",
    "Theme_forest": "Skog",
    "Theme_gold": "Gull",
    "Theme_ice": "Is",
    "Theme_mono": "Monokrom",
    "Theme_ocean": "Hav",
    "Theme_pastel": "Pastell",
    "Theme_rainbow": "Regnbue",
    "Theme_sunset": "Solnedgang",
    "TrialEnded": "Prøveperioden er over"
  },
  "pl": {
    "Field_altitude": "Wysokość",
    "Field_heart": "Tętno",
    "Field_vo2": "VO2 max",
    "MenuUnlock": "Odblokuj",
    "Ring_battery": "Bateria zegarka",
    "Ring_calories": "Kalorie",
    "Ring_floors": "Pokonane piętra",
    "Ring_intensity": "Minuty intensywności",
    "Ring_steps": "Kroki",
    "Ring_stress": "Stres",
    "SettingCalorieGoal": "Cel kalorii (kcal)",
    "SettingDataLeft": "Dane po lewej",
    "SettingDataTop": "Dane nad godziną",
    "SettingRing1": "Pierścień zewnętrzny",
    "SettingRing2": "Drugi pierścień",
    "SettingRing3": "Trzeci pierścień",
    "SettingRing4": "Pierścień wewnętrzny",
    "SettingTheme": "Kolory",
    "Theme_berry": "Jagody",
    "Theme_fire": "Ogień",
    "Theme_forest": "Las",
    "Theme_gold": "Złoto",
    "Theme_ice": "Lód",
    "Theme_pastel": "Pastele",
    "Theme_rainbow": "Tęcza",
    "Theme_sunset": "Zachód słońca",
    "TrialEnded": "Okres próbny minął"
  },
  "pt-BR": {
    "Field_heart": "Frequência cardíaca",
    "Field_vo2": "VO2 máx.",
    "MenuUnlock": "Desbloquear",
    "Ring_battery": "Bateria do relógio",
    "Ring_calories": "Calorias",
    "Ring_floors": "Andares subidos",
    "Ring_intensity": "Minutos de intensidade",
    "Ring_steps": "Passos",
    "Ring_stress": "Estresse",
    "SettingCalorieGoal": "Meta de calorias (kcal)",
    "SettingDataLeft": "Dados à esquerda",
    "SettingDataTop": "Dados acima da hora",
    "SettingRing1": "Anel externo",
    "SettingRing2": "Segundo anel",
    "SettingRing3": "Terceiro anel",
    "SettingRing4": "Anel interno",
    "SettingTheme": "Cores",
    "Theme_berry": "Frutas vermelhas",
    "Theme_fire": "Fogo",
    "Theme_forest": "Floresta",
    "Theme_gold": "Ouro",
    "Theme_ice": "Gelo",
    "Theme_mono": "Monocromático",
    "Theme_ocean": "Oceano",
    "Theme_rainbow": "Arco-íris",
    "Theme_retro": "Retrô",
    "Theme_sunset": "Pôr do sol",
    "TrialEnded": "Teste grátis encerrado"
  },
  "pt-PT": {
    "Field_heart": "Frequência cardíaca",
    "Field_vo2": "VO2 máx.",
    "MenuUnlock": "Desbloquear",
    "Ring_battery": "Bateria do relógio",
    "Ring_calories": "Calorias",
    "Ring_floors": "Pisos subidos",
    "Ring_intensity": "Minutos de intensidade",
    "Ring_steps": "Passos",
    "SettingCalorieGoal": "Objetivo calórico (kcal)",
    "SettingDataLeft": "Dados à esquerda",
    "SettingDataTop": "Dados acima da hora",
    "SettingRing1": "Anel exterior",
    "SettingRing2": "Segundo anel",
    "SettingRing3": "Terceiro anel",
    "SettingRing4": "Anel interior",
    "SettingTheme": "Cores",
    "Theme_berry": "Frutos vermelhos",
    "Theme_fire": "Fogo",
    "Theme_forest": "Floresta",
    "Theme_gold": "Ouro",
    "Theme_ice": "Gelo",
    "Theme_mono": "Monocromático",
    "Theme_neon": "Néon",
    "Theme_ocean": "Oceano",
    "Theme_rainbow": "Arco-íris",
    "Theme_sunset": "Pôr do sol",
    "TrialEnded": "Teste grátis terminado"
  },
  "sk": {
    "Field_altitude": "Nadmorská výška",
    "Field_heart": "Srdcový tep",
    "Field_vo2": "VO2 max",
    "MenuUnlock": "Odomknúť",
    "Ring_battery": "Batéria hodiniek",
    "Ring_calories": "Kalórie",
    "Ring_floors": "Vystúpané poschodia",
    "Ring_intensity": "Intenzívne minúty",
    "Ring_steps": "Kroky",
    "Ring_stress": "Stres",
    "SettingCalorieGoal": "Cieľ kalórií (kcal)",
    "SettingDataLeft": "Údaj vľavo",
    "SettingDataTop": "Údaj nad časom",
    "SettingRing1": "Vonkajší kruh",
    "SettingRing2": "Druhý kruh",
    "SettingRing3": "Tretí kruh",
    "SettingRing4": "Vnútorný kruh",
    "SettingTheme": "Farby",
    "Theme_berry": "Lesné plody",
    "Theme_fire": "Oheň",
    "Theme_forest": "Les",
    "Theme_gold": "Zlato",
    "Theme_ice": "Ľad",
    "Theme_neon": "Neón",
    "Theme_ocean": "Oceán",
    "Theme_rainbow": "Dúha",
    "Theme_sunset": "Západ slnka",
    "TrialEnded": "Skúšobná doba skončila"
  },
  "sl": {
    "Field_altitude": "Nadmorska višina",
    "Field_heart": "Srčni utrip",
    "Field_vo2": "VO2 max",
    "MenuUnlock": "Odkleni",
    "Ring_battery": "Baterija ure",
    "Ring_calories": "Kalorije",
    "Ring_floors": "Prehojena nadstropja",
    "Ring_intensity": "Minute intenzivnosti",
    "Ring_steps": "Koraki",
    "Ring_stress": "Stres",
    "SettingCalorieGoal": "Cilj kalorij (kcal)",
    "SettingDataLeft": "Podatek levo",
    "SettingDataTop": "Podatek nad uro",
    "SettingRing1": "Zunanji obroč",
    "SettingRing2": "Drugi obroč",
    "SettingRing3": "Tretji obroč",
    "SettingRing4": "Notranji obroč",
    "SettingTheme": "Barve",
    "Theme_berry": "Jagodičevje",
    "Theme_fire": "Ogenj",
    "Theme_forest": "Gozd",
    "Theme_gold": "Zlato",
    "Theme_ice": "Led",
    "Theme_rainbow": "Mavrica",
    "Theme_sunset": "Sončni zahod",
    "TrialEnded": "Preizkus je potekel"
  },
  "sv": {
    "Field_altitude": "Höjd",
    "Field_heart": "Puls",
    "Field_vo2": "VO2-max",
    "MenuUnlock": "Lås upp",
    "Ring_battery": "Klockans batteri",
    "Ring_calories": "Kalorier",
    "Ring_floors": "Klättrade våningar",
    "Ring_intensity": "Intensitetsminuter",
    "Ring_steps": "Steg",
    "SettingCalorieGoal": "Kalorimål (kcal)",
    "SettingDataLeft": "Data till vänster",
    "SettingDataTop": "Data ovanför tiden",
    "SettingRing1": "Yttre ringen",
    "SettingRing2": "Andra ringen",
    "SettingRing3": "Tredje ringen",
    "SettingRing4": "Inre ringen",
    "SettingTheme": "Färger",
    "Theme_berry": "Bär",
    "Theme_fire": "Eld",
    "Theme_forest": "Skog",
    "Theme_gold": "Guld",
    "Theme_ice": "Is",
    "Theme_mono": "Monokrom",
    "Theme_ocean": "Hav",
    "Theme_pastel": "Pastell",
    "Theme_rainbow": "Regnbåge",
    "Theme_sunset": "Solnedgång",
    "TrialEnded": "Testperioden är slut"
  },
  "th": {
    "Field_altitude": "ระดับความสูง",
    "Field_heart": "อัตราการเต้นของหัวใจ",
    "MenuUnlock": "ปลดล็อก",
    "Ring_battery": "แบตเตอรี่นาฬิกา",
    "Ring_calories": "แคลอรี",
    "Ring_floors": "จำนวนชั้นที่ขึ้น",
    "Ring_intensity": "นาทีความเข้มข้น",
    "Ring_steps": "จำนวนก้าว",
    "Ring_stress": "ความเครียด",
    "SettingCalorieGoal": "เป้าหมายแคลอรี (kcal)",
    "SettingDataLeft": "ข้อมูลด้านซ้าย",
    "SettingDataTop": "ข้อมูลเหนือเวลา",
    "SettingRing1": "วงแหวนนอก",
    "SettingRing2": "วงแหวนที่สอง",
    "SettingRing3": "วงแหวนที่สาม",
    "SettingRing4": "วงแหวนใน",
    "SettingTheme": "สี",
    "Theme_berry": "เบอร์รี",
    "Theme_fire": "เปลวไฟ",
    "Theme_forest": "ป่าไม้",
    "Theme_gold": "สีทอง",
    "Theme_ice": "น้ำแข็ง",
    "Theme_mono": "โมโนโครม",
    "Theme_neon": "นีออน",
    "Theme_ocean": "มหาสมุทร",
    "Theme_pastel": "พาสเทล",
    "Theme_rainbow": "สายรุ้ง",
    "Theme_retro": "เรโทร",
    "Theme_sunset": "พระอาทิตย์ตก",
    "TrialEnded": "หมดช่วงทดลองใช้ฟรี"
  },
  "zh-CN": {
    "Field_altitude": "海拔",
    "Field_heart": "心率",
    "Field_vo2": "最大摄氧量",
    "MenuUnlock": "解锁",
    "Ring_battery": "手表电量",
    "Ring_body_battery": "身体电量",
    "Ring_calories": "卡路里",
    "Ring_floors": "已爬楼层",
    "Ring_intensity": "强度活动分钟数",
    "Ring_steps": "步数",
    "Ring_stress": "压力",
    "SettingCalorieGoal": "卡路里目标 (千卡)",
    "SettingDataLeft": "左侧数据",
    "SettingDataTop": "时间上方数据",
    "SettingRing1": "外圈",
    "SettingRing2": "第二圈",
    "SettingRing3": "第三圈",
    "SettingRing4": "内圈",
    "SettingTheme": "配色",
    "Theme_berry": "莓果",
    "Theme_fire": "火焰",
    "Theme_forest": "森林",
    "Theme_gold": "金色",
    "Theme_ice": "冰霜",
    "Theme_mono": "黑白",
    "Theme_neon": "霓虹",
    "Theme_ocean": "海洋",
    "Theme_pastel": "粉彩",
    "Theme_rainbow": "彩虹",
    "Theme_retro": "复古",
    "Theme_sunset": "日落",
    "TrialEnded": "免费试用已结束"
  },
  "zh-TW": {
    "Field_altitude": "高度",
    "Field_heart": "心率",
    "Field_vo2": "最大攝氧量",
    "MenuUnlock": "解鎖",
    "Ring_battery": "手錶電量",
    "Ring_body_battery": "身體能量指數",
    "Ring_calories": "卡路里",
    "Ring_floors": "已爬樓層",
    "Ring_intensity": "強度活動分鐘數",
    "Ring_steps": "步數",
    "Ring_stress": "壓力",
    "SettingCalorieGoal": "卡路里目標 (大卡)",
    "SettingDataLeft": "左側資料",
    "SettingDataTop": "時間上方資料",
    "SettingRing1": "外圈",
    "SettingRing2": "第二圈",
    "SettingRing3": "第三圈",
    "SettingRing4": "內圈",
    "SettingTheme": "配色",
    "Theme_berry": "莓果",
    "Theme_fire": "火焰",
    "Theme_forest": "森林",
    "Theme_gold": "金色",
    "Theme_ice": "冰霜",
    "Theme_mono": "黑白",
    "Theme_neon": "霓虹",
    "Theme_ocean": "海洋",
    "Theme_pastel": "粉彩",
    "Theme_rainbow": "彩虹",
    "Theme_retro": "復古",
    "Theme_sunset": "日落",
    "TrialEnded": "免費試用已結束"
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
  "CamRemote", "LoopFace", "Padel Go", "ROXZONE", "Zepp OS", "Goal Rings",
  "FasTime", "Frolic"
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
  injectGoogleTranslate();
});
