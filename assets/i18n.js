// The site's one translation script: language picker, Google Translate,
// and the shielding that keeps app names and watch wording intact. Every page
// loads this file. An app's own pages load <app>/i18n-terms.js first, which
// leaves that app's data in window.CD_I18N:
//   terms          the watch's wording for [data-app-term] nodes, per language
//   modeNames      the same for [data-mode-name] cells (scoring modes)
//   moreLanguages  true when the app ships the ten extra languages
//   legacyKey      the app's old per-app language key
const CD_PAGE = window.CD_I18N || {};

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

// Apps that ship in more languages than the list above say so in their
// i18n-terms.js, and their pages offer these as well.
if (CD_PAGE.moreLanguages) {
  LANGUAGES.push(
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
  );
}

// One choice for the whole site: Google's googtrans cookie is site-wide, so a
// key per app left one app's picker disagreeing with what the page showed.
const STORAGE_KEY = "cd-lang";
// Where a choice made before the site-wide key lives; read once, then copied.
const LEGACY_KEY = CD_PAGE.legacyKey || "rallypoint-lang";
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
  // A page that also exists written in that language opens there, instead
  // of being translated. "Read in English" on the written page saves
  // English first, so nobody is sent straight back.
  const written = writtenPage(code);
  if (written) window.location.replace(written);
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

// Nodes marked data-app-term="<watch string id>" are notranslate; this writes
// the watch's own word for the chosen language into them, so the page names
// every menu and button exactly as the watch shows it. The words come from
// the app's strings.xml files by way of its i18n-terms.js.
const APP_TERMS = CD_PAGE.terms || { en: {} };

function applyAppTerms(code) {
  const names = APP_TERMS[code] || {};
  document.querySelectorAll("[data-app-term]").forEach((el) => {
    const id = el.dataset.appTerm;
    const name = names[id] || APP_TERMS.en[id];
    if (name) el.textContent = name;
  });
}

// Scoring-mode names work the same way for cells marked data-mode-name.
const MODE_NAMES = CD_PAGE.modeNames || { en: {} };

function applyModeNames(code) {
  const names = MODE_NAMES[code] || MODE_NAMES.en;
  document.querySelectorAll("[data-mode-name]").forEach((el) => {
    const name = names[el.dataset.modeName];
    if (name) el.textContent = name;
  });
}

// Some pages exist in a second language written by hand, under /de/ and so on.
// The English page names them with <link rel="alternate" hreflang="de">:
// choosing that language in the picker opens the written page instead of
// translating this one. A link to such a page carries the other address as
// data-href-de="...", used while the site is shown in that language. A page
// written in every language has data-written="/{lang}/..." instead.
function writtenPage(code) {
  if (code === "en") return "";
  const link = document.querySelector('link[rel="alternate"][hreflang="' + code + '"]');
  const path = link ? new URL(link.href).pathname : "";
  return path && path !== window.location.pathname ? path : "";
}

function applyWrittenLinks(code) {
  document.querySelectorAll("a[data-href-de], a[data-written]").forEach((el) => {
    if (!el.dataset.hrefEn) el.dataset.hrefEn = el.getAttribute("href");
    const every = code !== "en" && el.dataset.written ? el.dataset.written.replace("{lang}", code.toLowerCase()) : "";
    el.setAttribute("href", el.getAttribute("data-href-" + code) || every || el.dataset.hrefEn);
  });
}

// Headings written by hand, for the racket apps' pages (the ones sold for
// Garmin and Amazfit). Google misreads short ones: "court diagram" came out as
// a law court's. Keyed by the English heading, so a heading that is reworded
// here or on the page simply goes back to Google until its entry follows.
const WRITTEN_HEADINGS = {
  de: {
    "Features": "Funktionen",
    "On your watch": "Auf der Uhr",
    "How it works": "So funktioniert's",
    "Everything you need on the padel court": "Alles Wichtige für den Padel-Platz",
    "Everything you need on the tennis court": "Alles Wichtige für den Tennisplatz",
    "Everything you need on the pickleball court": "Alles Wichtige für den Pickleball-Platz",
    "Everything you need on the badminton court": "Alles Wichtige für das Badminton-Feld",
    "Everything you need on the squash court": "Alles Wichtige für den Squash-Court",
    "Everything you need at the table": "Alles Wichtige für die Tischtennisplatte",
    "Seven match formats": "Sieben Spielformate",
    "Match formats": "Spielformate",
    "Four scoring modes": "Vier Zählweisen",
    "Live court diagram": "Spielfeld in Echtzeit",
    "Visual serve indicator": "Aufschlag immer im Blick",
    "One press per point": "Ein Tastendruck pro Punkt",
    "Singles & doubles": "Einzel und Doppel",
    "Undo last point": "Letzten Punkt zurücknehmen",
    "Warm-up": "Aufwärmen",
    "Summary and past matches": "Zusammenfassung und frühere Spiele",
    "Warm-up, summary and past matches": "Aufwärmen, Zusammenfassung und frühere Spiele",
    "Game length": "Satzlänge",
    "Your game length": "Satzlänge frei wählbar",
    "Rally scoring": "Rally-Point-Zählweise",
    "The serve switches itself": "Der Aufschlag wechselt automatisch",
    "PAR or English scoring": "PAR oder englische Zählweise",
    "Game ball and match ball": "Satzball und Matchball",
    "Interval & warm-up": "Satzpause und Aufwärmen",
    "Court colours": "Spielfeldfarben",
    "Americano and Mexicano": "Americano und Mexicano",
    "Point-count rounds, scored for you": "Punkterunden, automatisch gezählt",
    "Service box": "Aufschlagbox",
    "Shows where every serve comes from": "Zeigt, woher jeder Aufschlag kommt",
    "Padel scoring, whichever way your club plays it": "Padel-Zählweisen für jeden Club",
    "Real tennis scoring, on your wrist": "Echte Tennis-Zählweise am Handgelenk",
    "Pickleball's serving rules, handled": "Aufschlagregeln beim Pickleball, automatisch umgesetzt",
    "Badminton rally scoring, served right": "Badminton-Zählweise mit dem richtigen Aufschlagfeld",
    "Squash scoring, whichever way your club plays it": "Squash-Zählweisen für jeden Club",
    "Table tennis serving, counted for you": "Aufschlagwechsel beim Tischtennis, automatisch gezählt",
    "Score a point": "Punkt zählen",
    "Recorded": "Aufzeichnung",
    "Past matches": "Frühere Spiele",
    "Free to try": "Kostenlos testen",
    "Download": "Download",
    "Watches": "Uhren",
    "Set it up": "Einrichten",
    "Claim code": "Einlösecode",
    "Match": "Match",
    "Padel Go on a Garmin": "Padel Go auf Garmin",
    "Padel Go on an Amazfit": "Padel Go auf Amazfit",
    "Tennis Go on a Garmin": "Tennis Go auf Garmin",
    "Tennis Go on an Amazfit": "Tennis Go auf Amazfit",
    "Pickleball Go on a Garmin": "Pickleball Go auf Garmin",
    "Pickleball Go on an Amazfit": "Pickleball Go auf Amazfit",
    "Badminton Go on a Garmin": "Badminton Go auf Garmin",
    "Badminton Go on an Amazfit": "Badminton Go auf Amazfit",
    "Squash Go on a Garmin": "Squash Go auf Garmin",
    "Squash Go on an Amazfit": "Squash Go auf Amazfit",
    "Table Tennis Go on a Garmin": "Table Tennis Go auf Garmin",
    "Table Tennis Go on an Amazfit": "Table Tennis Go auf Amazfit",
  }
};
const WRITTEN_SPOTS = "h2, .eyebrow, .rp-feature > strong, .rp-facts dt";
let writtenSpots = null;

function applyWrittenHeadings(code) {
  if (!writtenSpots) {
    writtenSpots = [];
    if (document.querySelector(".rp-platform")) {
      document.querySelectorAll(WRITTEN_SPOTS).forEach((el) => {
        writtenSpots.push({ el: el, key: el.textContent.trim().replace(/\s+/g, " "), html: el.innerHTML, on: false });
      });
    }
  }
  const words = WRITTEN_HEADINGS[code] || {};
  writtenSpots.forEach((spot) => {
    const word = Object.prototype.hasOwnProperty.call(words, spot.key) ? words[spot.key] : "";
    if (word) {
      spot.el.textContent = word;
      shieldElement(spot.el);
      spot.on = true;
    } else if (spot.on) {
      // Back to English for Google to translate, the app's name still shielded.
      spot.el.innerHTML = spot.html.replace(/^([A-Z][A-Za-z ]* Go)(?= on an? )/,
        '<cd-nt class="notranslate" translate="no">$1</cd-nt>');
      spot.el.classList.remove("notranslate");
      spot.el.removeAttribute("translate");
      spot.on = false;
    }
  });
}

function setLang(code) {
  const previous = getStoredLang();
  storeLang(code);
  updatePickerSelection(code);
  const written = writtenPage(code);
  if (written) {
    window.location.href = written;
    return;
  }
  applyAppTerms(code);
  applyModeNames(code);
  applyWrittenLinks(code);
  applyWrittenHeadings(code);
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
  "Garmin Connect IQ", "Table Tennis Go", "Beautiful Sugar", "Beautiful Pulse", "Earn Your Beer", "Garmin Connect",
  "Pickleball Go", "Badminton Go", "Chan Digital", "Drink Water!", "Drink Water",
  "Connect IQ", "Goal Rings", "Pill Time!", "Pill Time", "Tennis Go", "Squash Go",
  "QRGANISER", "CamRemote", "LoopFace", "Padel Go", "ROXZONE", "FasTime", "FASTIME",
  "Zepp OS", "Frolic", "Statesman", "Weather Hours", "Katana", "Groovy"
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

// The footer's year follows the calendar, so no page goes stale in January.
function refreshFooterYear() {
  const node = document.querySelector(".site-footer p");
  const text = node && node.firstChild;
  if (!text || text.nodeType !== 3) return;
  const year = new Date().getFullYear();
  text.nodeValue = text.nodeValue.replace(/\b20\d\d\b/, (y) => String(Math.max(Number(y), year)));
}

document.addEventListener("DOMContentLoaded", () => {
  refreshFooterYear();
  applyAppTerms(getStoredLang());
  applyWrittenHeadings(getStoredLang());
  shieldForTranslation();
  buildLangPicker();
  applyModeNames(getStoredLang());
  applyWrittenLinks(getStoredLang());
  injectGoogleTranslate();
});
