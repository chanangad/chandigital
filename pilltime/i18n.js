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
  { code: "zh-TW", label: "繁體中文" },
  { code: "el", label: "Ελληνικά" },
  { code: "hr", label: "Hrvatski" },
  { code: "sl", label: "Slovenščina" },
  { code: "sk", label: "Slovenčina" },
  { code: "et", label: "Eesti" },
  { code: "lv", label: "Latviešu" },
  { code: "lt", label: "Lietuvių" },
  { code: "ro", label: "Română" },
  { code: "bg", label: "Български" },
  { code: "ms", label: "Bahasa Melayu" }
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
  "bg": {
    "ActLate": "Приех го по-късно",
    "ActSkip": "Пропусни",
    "ActSnooze": "Отложи",
    "ActTaken": "Прието",
    "ChangeTime": "Смени часа",
    "MedLogNow": "Отбележи доза сега",
    "MedRefilled": "Попълване",
    "MenuMeds": "Моите лекарства",
    "MenuReminders": "Напомняния",
    "MenuSync": "Добавяне или обновяване",
    "MenuToday": "Днес",
    "MenuUnlock": "Отключване",
    "TakenEarlier": "Прието по-рано"
  },
  "cs": {
    "ActLate": "Užito pozdě",
    "ActSkip": "Vynechat",
    "ActSnooze": "Odložit",
    "ActTaken": "Užito",
    "ChangeTime": "Změnit čas",
    "MedLogNow": "Zapsat dávku teď",
    "MedRefilled": "Doplněno",
    "MenuMeds": "Moje léky",
    "MenuReminders": "Připomínky",
    "MenuSync": "Přidat či upravit léky",
    "MenuToday": "Dnes",
    "MenuUnlock": "Odemknout",
    "TakenEarlier": "Užito dříve"
  },
  "da": {
    "ActLate": "Tog den sent",
    "ActSkip": "Spring over",
    "ActSnooze": "Udsæt",
    "ActTaken": "Taget",
    "ChangeTime": "Ret tidspunkt",
    "MedLogNow": "Registrer en dosis nu",
    "MedRefilled": "Fyldt op",
    "MenuMeds": "Min medicin",
    "MenuReminders": "Påmindelser",
    "MenuSync": "Tilføj/opdater medicin",
    "MenuToday": "I dag",
    "MenuUnlock": "Lås op",
    "TakenEarlier": "Taget tidligere"
  },
  "de": {
    "ActLate": "Später eingenommen",
    "ActSkip": "Auslassen",
    "ActSnooze": "Schlummern",
    "ActTaken": "Eingenommen",
    "ChangeTime": "Zeit ändern",
    "MedLogNow": "Jetzt Dosis erfassen",
    "MedRefilled": "Nachgefüllt",
    "MenuMeds": "Meine Medikamente",
    "MenuReminders": "Erinnerungen",
    "MenuSync": "Medikamente aktualisieren",
    "MenuToday": "Heute",
    "MenuUnlock": "Entsperren",
    "TakenEarlier": "Früher eingenommen"
  },
  "el": {
    "ActLate": "Το πήρα αργότερα",
    "ActSkip": "Παράλειψη",
    "ActSnooze": "Αναβολή",
    "ActTaken": "Το πήρα",
    "ChangeTime": "Αλλαγή ώρας",
    "MedLogNow": "Καταγραφή δόσης τώρα",
    "MedRefilled": "Αναπλήρωση",
    "MenuMeds": "Τα φάρμακά μου",
    "MenuReminders": "Υπενθυμίσεις",
    "MenuSync": "Προσθήκη ή ενημέρωση",
    "MenuToday": "Σήμερα",
    "MenuUnlock": "Ξεκλείδωμα",
    "TakenEarlier": "Το πήρα νωρίτερα"
  },
  "en": {
    "ActLate": "Took it late",
    "ActSkip": "Skip",
    "ActSnooze": "Snooze",
    "ActTaken": "Taken",
    "ChangeTime": "Change time",
    "MedLogNow": "Log a dose now",
    "MedRefilled": "Refilled",
    "MenuMeds": "My meds",
    "MenuReminders": "Reminders",
    "MenuSync": "Add or update meds",
    "MenuToday": "Today",
    "MenuUnlock": "Unlock",
    "TakenEarlier": "Taken earlier"
  },
  "es": {
    "ActLate": "La tomé tarde",
    "ActSkip": "Saltar",
    "ActSnooze": "Posponer",
    "ActTaken": "Tomada",
    "ChangeTime": "Cambiar hora",
    "MedLogNow": "Registrar dosis ahora",
    "MedRefilled": "Reponer",
    "MenuMeds": "Mis medicinas",
    "MenuReminders": "Recordatorios",
    "MenuSync": "Añadir o cambiar medicinas",
    "MenuToday": "Hoy",
    "MenuUnlock": "Desbloquear",
    "TakenEarlier": "Tomada antes"
  },
  "et": {
    "ActLate": "Võtsin hiljem",
    "ActSkip": "Jäta vahele",
    "ActSnooze": "Lükka edasi",
    "ActTaken": "Võetud",
    "ChangeTime": "Muuda aega",
    "MedLogNow": "Märgi annus kohe",
    "MedRefilled": "Täiendatud",
    "MenuMeds": "Minu ravimid",
    "MenuReminders": "Meeldetuletused",
    "MenuSync": "Lisa või uuenda ravimeid",
    "MenuToday": "Täna",
    "MenuUnlock": "Ava lukk",
    "TakenEarlier": "Võetud varem"
  },
  "fi": {
    "ActLate": "Otin myöhässä",
    "ActSkip": "Ohita",
    "ActSnooze": "Torkku",
    "ActTaken": "Otettu",
    "ChangeTime": "Muuta aikaa",
    "MedLogNow": "Kirjaa annos nyt",
    "MedRefilled": "Täydennetty",
    "MenuMeds": "Omat lääkkeet",
    "MenuReminders": "Muistutukset",
    "MenuSync": "Lisää tai päivitä lääkkeet",
    "MenuToday": "Tänään",
    "MenuUnlock": "Avaa lukitus",
    "TakenEarlier": "Otettu aiemmin"
  },
  "fr": {
    "ActLate": "Pris en retard",
    "ActSkip": "Sauter",
    "ActSnooze": "Répéter",
    "ActTaken": "Pris",
    "ChangeTime": "Modifier l'heure",
    "MedLogNow": "Noter une prise",
    "MedRefilled": "Stock refait",
    "MenuMeds": "Mes médicaments",
    "MenuReminders": "Rappels",
    "MenuSync": "Ajouter/modifier",
    "MenuToday": "Aujourd'hui",
    "MenuUnlock": "Déverrouiller",
    "TakenEarlier": "Pris plus tôt"
  },
  "hr": {
    "ActLate": "Uzeto kasnije",
    "ActSkip": "Preskoči",
    "ActSnooze": "Odgodi",
    "ActTaken": "Uzeto",
    "ChangeTime": "Promijeni vrijeme",
    "MedLogNow": "Upiši dozu sada",
    "MedRefilled": "Nadopunjeno",
    "MenuMeds": "Moji lijekovi",
    "MenuReminders": "Podsjetnici",
    "MenuSync": "Dodaj ili ažuriraj lijekove",
    "MenuToday": "Danas",
    "MenuUnlock": "Otključaj",
    "TakenEarlier": "Uzeto ranije"
  },
  "hu": {
    "ActLate": "Később bevettem",
    "ActSkip": "Kihagyás",
    "ActSnooze": "Szundi",
    "ActTaken": "Bevéve",
    "ChangeTime": "Idő módosítása",
    "MedLogNow": "Adag rögzítése most",
    "MedRefilled": "Feltöltve",
    "MenuMeds": "Gyógyszereim",
    "MenuReminders": "Emlékeztetők",
    "MenuSync": "Hozzáadás vagy frissítés",
    "MenuToday": "Ma",
    "MenuUnlock": "Feloldás",
    "TakenEarlier": "Korábban bevettem"
  },
  "id": {
    "ActLate": "Diminum terlambat",
    "ActSkip": "Lewati",
    "ActSnooze": "Tunda",
    "ActTaken": "Diminum",
    "ChangeTime": "Ubah waktu",
    "MedLogNow": "Catat dosis sekarang",
    "MedRefilled": "Stok diisi ulang",
    "MenuMeds": "Obat saya",
    "MenuReminders": "Pengingat",
    "MenuSync": "Tambah atau perbarui obat",
    "MenuToday": "Hari ini",
    "MenuUnlock": "Buka kunci",
    "TakenEarlier": "Diminum lebih awal"
  },
  "it": {
    "ActLate": "Presa in ritardo",
    "ActSkip": "Salta",
    "ActSnooze": "Posticipa",
    "ActTaken": "Presa",
    "ChangeTime": "Modifica orario",
    "MedLogNow": "Registra una dose ora",
    "MedRefilled": "Rifornito",
    "MenuMeds": "I miei farmaci",
    "MenuReminders": "Promemoria",
    "MenuSync": "Aggiungi/aggiorna farmaci",
    "MenuToday": "Oggi",
    "MenuUnlock": "Sblocca",
    "TakenEarlier": "Presa prima"
  },
  "ja": {
    "ActLate": "遅れて服用",
    "ActSkip": "スキップ",
    "ActSnooze": "スヌーズ",
    "ActTaken": "服用済み",
    "ChangeTime": "時刻を変更",
    "MedLogNow": "今すぐ服用を記録",
    "MedRefilled": "補充済み",
    "MenuMeds": "お薬一覧",
    "MenuReminders": "リマインダー",
    "MenuSync": "薬を追加・更新",
    "MenuToday": "今日",
    "MenuUnlock": "ロック解除",
    "TakenEarlier": "過去の時刻で記録"
  },
  "ko": {
    "ActLate": "늦게 복용함",
    "ActSkip": "건너뛰기",
    "ActSnooze": "다시 알림",
    "ActTaken": "복용함",
    "ChangeTime": "시간 변경",
    "MedLogNow": "지금 복용 기록",
    "MedRefilled": "보충함",
    "MenuMeds": "내 약",
    "MenuReminders": "알림",
    "MenuSync": "약 추가 또는 업데이트",
    "MenuToday": "오늘",
    "MenuUnlock": "잠금 해제",
    "TakenEarlier": "이전 시간으로 기록"
  },
  "lt": {
    "ActLate": "Pavartojau vėliau",
    "ActSkip": "Praleisti",
    "ActSnooze": "Atidėti",
    "ActTaken": "Pavartota",
    "ChangeTime": "Keisti laiką",
    "MedLogNow": "Pažymėti dozę dabar",
    "MedRefilled": "Papildyta",
    "MenuMeds": "Mano vaistai",
    "MenuReminders": "Priminimai",
    "MenuSync": "Pridėti ar atnaujinti",
    "MenuToday": "Šiandien",
    "MenuUnlock": "Atrakinti",
    "TakenEarlier": "Pavartota anksčiau"
  },
  "lv": {
    "ActLate": "Lietoju vēlāk",
    "ActSkip": "Izlaist",
    "ActSnooze": "Atlikt",
    "ActTaken": "Lietots",
    "ChangeTime": "Mainīt laiku",
    "MedLogNow": "Atzīmēt devu tagad",
    "MedRefilled": "Papildināts",
    "MenuMeds": "Manas zāles",
    "MenuReminders": "Atgādinājumi",
    "MenuSync": "Pievienot/atjaunot zāles",
    "MenuToday": "Šodien",
    "MenuUnlock": "Atbloķēt",
    "TakenEarlier": "Lietots agrāk"
  },
  "ms": {
    "ActLate": "Diambil lewat",
    "ActSkip": "Langkau",
    "ActSnooze": "Tunda",
    "ActTaken": "Diambil",
    "ChangeTime": "Tukar masa",
    "MedLogNow": "Rekod dos sekarang",
    "MedRefilled": "Stok ditambah",
    "MenuMeds": "Ubat saya",
    "MenuReminders": "Peringatan",
    "MenuSync": "Tambah/kemas kini ubat",
    "MenuToday": "Hari ini",
    "MenuUnlock": "Buka kunci",
    "TakenEarlier": "Diambil lebih awal"
  },
  "nl": {
    "ActLate": "Later ingenomen",
    "ActSkip": "Overslaan",
    "ActSnooze": "Sluimeren",
    "ActTaken": "Ingenomen",
    "ChangeTime": "Tijd wijzigen",
    "MedLogNow": "Nu een dosis noteren",
    "MedRefilled": "Aangevuld",
    "MenuMeds": "Mijn medicijnen",
    "MenuReminders": "Herinneringen",
    "MenuSync": "Medicijnen toevoegen of bijwerken",
    "MenuToday": "Vandaag",
    "MenuUnlock": "Ontgrendelen",
    "TakenEarlier": "Eerder ingenomen"
  },
  "no": {
    "ActLate": "Tok den sent",
    "ActSkip": "Hopp over",
    "ActSnooze": "Slumre",
    "ActTaken": "Tatt",
    "ChangeTime": "Endre tid",
    "MedLogNow": "Registrer en dose nå",
    "MedRefilled": "Fylt på",
    "MenuMeds": "Mine medisiner",
    "MenuReminders": "Påminnelser",
    "MenuSync": "Legg til/oppdater medisiner",
    "MenuToday": "I dag",
    "MenuUnlock": "Lås opp",
    "TakenEarlier": "Tatt tidligere"
  },
  "pl": {
    "ActLate": "Przyjęto później",
    "ActSkip": "Pomiń",
    "ActSnooze": "Drzemka",
    "ActTaken": "Przyjęto",
    "ChangeTime": "Zmień godzinę",
    "MedLogNow": "Zapisz dawkę teraz",
    "MedRefilled": "Uzupełniono",
    "MenuMeds": "Moje leki",
    "MenuReminders": "Przypomnienia",
    "MenuSync": "Dodaj lub zmień leki",
    "MenuToday": "Dziś",
    "MenuUnlock": "Odblokuj",
    "TakenEarlier": "Przyjęto wcześniej"
  },
  "pt-BR": {
    "ActLate": "Tomei atrasado",
    "ActSkip": "Pular",
    "ActSnooze": "Adiar",
    "ActTaken": "Tomado",
    "ChangeTime": "Alterar horário",
    "MedLogNow": "Registrar uma dose agora",
    "MedRefilled": "Reposto",
    "MenuMeds": "Meus remédios",
    "MenuReminders": "Lembretes",
    "MenuSync": "Adicionar ou atualizar",
    "MenuToday": "Hoje",
    "MenuUnlock": "Desbloquear",
    "TakenEarlier": "Tomado mais cedo"
  },
  "pt-PT": {
    "ActLate": "Tomei mais tarde",
    "ActSkip": "Saltar",
    "ActSnooze": "Adiar",
    "ActTaken": "Tomado",
    "ChangeTime": "Alterar hora",
    "MedLogNow": "Registar uma toma agora",
    "MedRefilled": "Reposto",
    "MenuMeds": "Os meus medicamentos",
    "MenuReminders": "Lembretes",
    "MenuSync": "Adicionar ou atualizar",
    "MenuToday": "Hoje",
    "MenuUnlock": "Desbloquear",
    "TakenEarlier": "Tomado mais cedo"
  },
  "ro": {
    "ActLate": "L-am luat târziu",
    "ActSkip": "Omite",
    "ActSnooze": "Amână",
    "ActTaken": "Luat",
    "ChangeTime": "Schimbă ora",
    "MedLogNow": "Înregistrează o doză acum",
    "MedRefilled": "Stoc refăcut",
    "MenuMeds": "Medicamentele mele",
    "MenuReminders": "Mementouri",
    "MenuSync": "Adaugă sau actualizează",
    "MenuToday": "Azi",
    "MenuUnlock": "Deblochează",
    "TakenEarlier": "Luat mai devreme"
  },
  "sk": {
    "ActLate": "Užité neskôr",
    "ActSkip": "Vynechať",
    "ActSnooze": "Odložiť",
    "ActTaken": "Užité",
    "ChangeTime": "Zmeniť čas",
    "MedLogNow": "Zapísať dávku teraz",
    "MedRefilled": "Doplnené",
    "MenuMeds": "Moje lieky",
    "MenuReminders": "Pripomienky",
    "MenuSync": "Pridať či upraviť lieky",
    "MenuToday": "Dnes",
    "MenuUnlock": "Odomknúť",
    "TakenEarlier": "Užité skôr"
  },
  "sl": {
    "ActLate": "Vzeto z zamudo",
    "ActSkip": "Izpusti",
    "ActSnooze": "Odloži",
    "ActTaken": "Vzeto",
    "ChangeTime": "Spremeni čas",
    "MedLogNow": "Vpiši odmerek zdaj",
    "MedRefilled": "Dopolnjeno",
    "MenuMeds": "Moja zdravila",
    "MenuReminders": "Opomniki",
    "MenuSync": "Dodaj ali posodobi zdravila",
    "MenuToday": "Danes",
    "MenuUnlock": "Odkleni",
    "TakenEarlier": "Vzeto prej"
  },
  "sv": {
    "ActLate": "Tog den sent",
    "ActSkip": "Hoppa över",
    "ActSnooze": "Snooza",
    "ActTaken": "Tagen",
    "ChangeTime": "Ändra tid",
    "MedLogNow": "Logga en dos nu",
    "MedRefilled": "Påfylld",
    "MenuMeds": "Mina mediciner",
    "MenuReminders": "Påminnelser",
    "MenuSync": "Lägg till/ändra mediciner",
    "MenuToday": "Idag",
    "MenuUnlock": "Lås upp",
    "TakenEarlier": "Tagen tidigare"
  },
  "th": {
    "ActLate": "ทานแล้วแต่ช้า",
    "ActSkip": "ข้าม",
    "ActSnooze": "เตือนอีกครั้ง",
    "ActTaken": "ทานแล้ว",
    "ChangeTime": "เปลี่ยนเวลา",
    "MedLogNow": "บันทึกการทานตอนนี้",
    "MedRefilled": "เติมยาแล้ว",
    "MenuMeds": "ยาของฉัน",
    "MenuReminders": "การเตือน",
    "MenuSync": "เพิ่มหรืออัปเดตยา",
    "MenuToday": "วันนี้",
    "MenuUnlock": "ปลดล็อก",
    "TakenEarlier": "ทานไปก่อนหน้านี้"
  },
  "zh-CN": {
    "ActLate": "已迟服",
    "ActSkip": "跳过",
    "ActSnooze": "稍后提醒",
    "ActTaken": "已服",
    "ChangeTime": "修改时间",
    "MedLogNow": "立即记录一次服药",
    "MedRefilled": "已补药",
    "MenuMeds": "我的药品",
    "MenuReminders": "提醒",
    "MenuSync": "添加或更新药品",
    "MenuToday": "今天",
    "MenuUnlock": "解锁",
    "TakenEarlier": "补记服药时间"
  },
  "zh-TW": {
    "ActLate": "已遲服",
    "ActSkip": "略過",
    "ActSnooze": "稍後提醒",
    "ActTaken": "已服",
    "ChangeTime": "修改時間",
    "MedLogNow": "立即記錄一次服藥",
    "MedRefilled": "已補藥",
    "MenuMeds": "我的藥品",
    "MenuReminders": "提醒",
    "MenuSync": "新增或更新藥品",
    "MenuToday": "今天",
    "MenuUnlock": "解鎖",
    "TakenEarlier": "補記服藥時間"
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
  injectGoogleTranslate();
});
