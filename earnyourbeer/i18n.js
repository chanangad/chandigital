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
    "FlashCheers": "Na zdraví!",
    "MenuPro": "Odemknout",
    "MenuShare": "Sdílet kartu",
    "Rank0": "Dnes řídím",
    "Rank8": "Sudperman",
    "RefreshLicense": "Obnovit licenci"
  },
  "da": {
    "FlashCheers": "Skål!",
    "MenuPro": "Lås op",
    "MenuShare": "Del kort",
    "Rank0": "Aftenens chauffør",
    "Rank8": "Fadtastisk",
    "RefreshLicense": "Opdater licens"
  },
  "de": {
    "FlashCheers": "Prost!",
    "MenuPro": "Freischalten",
    "MenuShare": "Karte teilen",
    "Rank0": "Fahrer vom Dienst",
    "Rank8": "Fasslegende",
    "RefreshLicense": "Lizenz aktualisieren"
  },
  "el": {
    "FlashCheers": "Γεια μας!",
    "MenuPro": "Ξεκλείδωμα",
    "MenuShare": "Κοινοποίηση κάρτας",
    "Rank0": "Σήμερα οδηγώ",
    "Rank8": "Βαρελόθρυλος",
    "RefreshLicense": "Ανανέωση άδειας"
  },
  "en": {
    "FlashCheers": "Cheers!",
    "MenuPro": "Unlock",
    "MenuShare": "Share card",
    "Rank0": "Designated Driver",
    "Rank8": "Kegend",
    "RefreshLicense": "Refresh License"
  },
  "es": {
    "FlashCheers": "¡Salud!",
    "MenuPro": "Desbloquear",
    "MenuShare": "Compartir tarjeta",
    "Rank0": "Hoy conduzco yo",
    "Rank8": "Barrilegendario",
    "RefreshLicense": "Actualizar licencia"
  },
  "fi": {
    "FlashCheers": "Kippis!",
    "MenuPro": "Avaa lukitus",
    "MenuShare": "Jaa kortti",
    "Rank0": "Tänään kuskina",
    "Rank8": "Tynnyrilegenda",
    "RefreshLicense": "Päivitä lisenssi"
  },
  "fr": {
    "FlashCheers": "Santé !",
    "MenuPro": "Débloquer",
    "MenuShare": "Partager la carte",
    "Rank0": "Capitaine de soirée",
    "Rank8": "Légende du fût",
    "RefreshLicense": "Actualiser la licence"
  },
  "hr": {
    "FlashCheers": "Živjeli!",
    "MenuPro": "Otključaj",
    "MenuShare": "Podijeli karticu",
    "Rank0": "Danas vozim",
    "Rank8": "Bačvena legenda",
    "RefreshLicense": "Osvježi licencu"
  },
  "hu": {
    "FlashCheers": "Egészség!",
    "MenuPro": "Feloldás",
    "MenuShare": "Kártya megosztása",
    "Rank0": "Ma én vezetek",
    "Rank8": "Hordólegenda",
    "RefreshLicense": "Licenc frissítése"
  },
  "id": {
    "FlashCheers": "Bersulang!",
    "MenuPro": "Buka kunci",
    "MenuShare": "Bagikan kartu",
    "Rank0": "Sopir Malam Ini",
    "Rank8": "Legentong",
    "RefreshLicense": "Perbarui Lisensi"
  },
  "it": {
    "FlashCheers": "Cin cin!",
    "MenuPro": "Sblocca",
    "MenuShare": "Condividi scheda",
    "Rank0": "Autista della serata",
    "Rank8": "Gran fusto",
    "RefreshLicense": "Aggiorna licenza"
  },
  "ja": {
    "FlashCheers": "乾杯！",
    "MenuPro": "ロック解除",
    "MenuShare": "カードを共有",
    "Rank0": "ハンドルキーパー",
    "Rank8": "樽レジェンド",
    "RefreshLicense": "ライセンスを更新"
  },
  "ko": {
    "FlashCheers": "건배!",
    "MenuPro": "잠금 해제",
    "MenuShare": "카드 공유",
    "Rank0": "오늘은 내가 운전",
    "Rank8": "전설의 술고래",
    "RefreshLicense": "라이선스 새로고침"
  },
  "nl": {
    "FlashCheers": "Proost!",
    "MenuPro": "Ontgrendel",
    "MenuShare": "Kaart delen",
    "Rank0": "Bob van de avond",
    "Rank8": "Vatlegende",
    "RefreshLicense": "Licentie vernieuwen"
  },
  "no": {
    "FlashCheers": "Skål!",
    "MenuPro": "Lås opp",
    "MenuShare": "Del kort",
    "Rank0": "Kveldens sjåfør",
    "Rank8": "Fatastisk",
    "RefreshLicense": "Oppdater lisens"
  },
  "pl": {
    "FlashCheers": "Na zdrowie!",
    "MenuPro": "Odblokuj",
    "MenuShare": "Udostępnij kartę",
    "Rank0": "Dziś prowadzę",
    "Rank8": "Kegenda",
    "RefreshLicense": "Odśwież licencję"
  },
  "pt-BR": {
    "FlashCheers": "Saúde!",
    "MenuPro": "Desbloquear",
    "MenuShare": "Compartilhar",
    "Rank0": "Motorista da vez",
    "Rank8": "Barrilendário",
    "RefreshLicense": "Atualizar licença"
  },
  "pt-PT": {
    "FlashCheers": "Saúde!",
    "MenuPro": "Desbloquear",
    "MenuShare": "Partilhar cartão",
    "Rank0": "Condutor de serviço",
    "Rank8": "Barrilendário",
    "RefreshLicense": "Atualizar licença"
  },
  "sk": {
    "FlashCheers": "Na zdravie!",
    "MenuPro": "Odomknúť",
    "MenuShare": "Zdieľať kartu",
    "Rank0": "Dnes šoférujem",
    "Rank8": "Sudová legenda",
    "RefreshLicense": "Obnoviť licenciu"
  },
  "sl": {
    "FlashCheers": "Na zdravje!",
    "MenuPro": "Odkleni",
    "MenuShare": "Deli kartico",
    "Rank0": "Danes vozim",
    "Rank8": "Sodna legenda",
    "RefreshLicense": "Osveži licenco"
  },
  "sv": {
    "FlashCheers": "Skål!",
    "MenuPro": "Lås upp",
    "MenuShare": "Dela kort",
    "Rank0": "Dagens chaufför",
    "Rank8": "Fatlegend",
    "RefreshLicense": "Uppdatera licens"
  },
  "th": {
    "FlashCheers": "ชนแก้ว!",
    "MenuPro": "ปลดล็อก",
    "MenuShare": "แชร์การ์ด",
    "Rank0": "สารถีประจำวง",
    "Rank8": "ตำนานคอแข็ง",
    "RefreshLicense": "รีเฟรชไลเซนส์"
  },
  "zh-CN": {
    "FlashCheers": "干杯！",
    "MenuPro": "解锁",
    "MenuShare": "分享卡片",
    "Rank0": "今晚我开车",
    "Rank8": "千杯不醉",
    "RefreshLicense": "刷新许可证"
  },
  "zh-TW": {
    "FlashCheers": "乾杯！",
    "MenuPro": "解鎖",
    "MenuShare": "分享卡片",
    "Rank0": "今晚我開車",
    "Rank8": "千杯不醉",
    "RefreshLicense": "重新整理授權"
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
