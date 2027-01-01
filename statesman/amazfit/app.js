const API_BASE = "https://chandigital.in/api/statesman-amazfit";

function query(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name) || "";
}

function setText(id, value) {
  const node = document.getElementById(id);
  if (node) {
    node.textContent = value;
  }
}

function setStatus(message, kind) {
  const node = document.getElementById("status");
  if (!node) {
    return;
  }
  node.textContent = message;
  node.className = kind ? `status ${kind}` : "status";
}

// Pull the current price from the worker (single source of truth) so the price
// display always matches what checkout charges. On any failure the hardcoded
// prices in index.html stay as a fallback.
async function loadPricing() {
  try {
    const res = await fetch(`${API_BASE}/api/pricing`);
    if (!res.ok) {
      return;
    }
    const pricing = await res.json();
    const {usd, inr} = pricing;
    const cur = document.documentElement.getAttribute("data-cur");
    const own = pricing.local && pricing.local[cur];
    const shown = own ? {EUR: "€", GBP: "£", CHF: "CHF ", AUD: "A$"}[cur] + own : `$${usd}`;
    setupAmounts(pricing);
    if (usd) {
      // Write into the number span only. Setting textContent on the whole
      // amount wipes its children, which would silently delete the "incl. tax"
      // pill the moment this fetch resolves. Falls back to the old behaviour
      // for any markup that predates the span.
      const setAmount = (el, text) => {
        const num = el.querySelector(".rp-price-num");
        if (num) { num.textContent = text; } else { el.textContent = text; }
      };
      document.querySelectorAll("#price-intl .rp-price-amount").forEach((el) => {
        setAmount(el, shown);
      });
      const statIntl = document.querySelector("#stat-price-intl strong");
      if (statIntl) statIntl.textContent = shown;
    }
    if (inr) {
      const inrInt = String(inr).replace(/\.00$/, "");
      document.querySelectorAll("#price-inr .rp-price-amount").forEach((el) => {
        const num = el.querySelector(".rp-price-num");
        if (num) { num.textContent = `₹${inrInt}`; } else { el.textContent = `₹${inrInt}`; }
      });
      const statInr = document.querySelector("#stat-price-inr strong");
      if (statInr) statInr.textContent = inrInt;
    }
  } catch (_) {
    // leave hardcoded HTML values as fallback
  }
}

// Paying more than the price. When the worker offers it (pricing.tips), the
// checkout form shows the price first, then the higher options and "Other".
// window.cdAmount(currency) tells the checkout what was chosen: undefined
// for the price, {value} for more, {error} for an unusable typed amount.
// Words stay in the page's HTML so they translate; only numbers are made here.
function setupAmounts(pricing) {
  const row = document.getElementById("unlock-amount-row");
  const tips = pricing && pricing.tips;
  if (!row || !tips) {
    return;
  }
  const wrap = document.getElementById("unlock-amount-custom-wrap");
  const input = document.getElementById("unlock-amount-custom");
  const symbolEl = document.getElementById("unlock-amount-symbol");
  const plain = (v) => String(v).replace(/\.00$/, "");
  const groups = {
    USD: {el: document.getElementById("amounts-intl"), symbol: "$", price: pricing.usd, options: tips.usd || [], max: tips.maxUsd},
    INR: {el: document.getElementById("amounts-inr"), symbol: "\u20B9", price: pricing.inr, options: tips.inr || [], max: tips.maxInr}
  };
  const state = {USD: null, INR: null};       // null: the price; a number; or "custom"

  Object.keys(groups).forEach((currency) => {
    const g = groups[currency];
    if (!g.el || !g.options.length) {
      return;
    }
    const other = g.el.querySelector('[data-amount="custom"]');
    [null].concat(g.options).forEach((value) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "rp-amount notranslate";
      b.setAttribute("translate", "no");
      b.dataset.amount = value === null ? "" : String(value);
      b.textContent = g.symbol + plain(value === null ? g.price : value);
      g.el.insertBefore(b, other);
    });
    const buttons = Array.prototype.slice.call(g.el.querySelectorAll(".rp-amount"));
    const select = (b) => {
      buttons.forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
      const v = b.dataset.amount;
      state[currency] = v === "" ? null : v;
      const custom = v === "custom";
      wrap.hidden = !custom;
      if (custom) {
        symbolEl.textContent = g.symbol;
        input.min = plain(g.price);
        input.max = String(g.max);
        input.placeholder = plain(g.price);
        input.focus();
      }
    };
    buttons.forEach((b) => b.addEventListener("click", () => select(b)));
    select(buttons[0]);
    wrap.hidden = true;
  });

  window.cdAmount = (currency) => {
    const g = groups[currency];
    const v = state[currency];
    if (!g || v === null || v === undefined) {
      return undefined;
    }
    if (v !== "custom") {
      return {value: String(v)};
    }
    const text = String(input.value || "").trim();
    const n = Number(text);
    if (!/^\d{1,6}(\.\d{1,2})?$/.test(text) || !(n >= Number(g.price))) {
      return {error: "Enter an amount of " + g.symbol + plain(g.price) + " or more."};
    }
    if (n > Number(g.max)) {
      return {error: "The most this page accepts is " + g.symbol + g.max + "."};
    }
    return {value: text};
  };
  row.hidden = false;
}

async function postJson(path, payload) {
  const response = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify(payload)
  });

  const text = await response.text();
  let data = null;
  if (text && text.length > 0) {
    data = JSON.parse(text);
  }

  if (!response.ok) {
    const message = data && data.error ? data.error : `Request failed (${response.status})`;
    throw new Error(message);
  }

  return data;
}
