/* Springtime Daisies web shop. The reading is produced by the sales server ONLY after payment is confirmed.
   Nothing here decides "paid": this page asks the server. */
"use strict";
const API = "https://springtime-sales.springtimely.workers.dev";   // <- your sales server (same as in the kiosk app)
const SDK = "https://static.airwallex.com/components/sdk/v1/index.js";
const ORDER_KEY = "springtime_shop_order";
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const DEFAULT_PRICES = { TAROT: 555, COMPATIBILITY: 888, WEEKLY: 1111 };
let prices = { ...DEFAULT_PRICES };

const T = {
  e: {
    foot: "Springtime Daisies · 万物复苏", note: "For reflection and entertainment only. Not professional, medical, legal or financial advice. Readings are generated for you on purchase.",
    homeTitle: "Springtime Readings", homeSub: "Pick a reading, pay securely, and read it right here.",
    p: {
      TAROT: ["One-Card Tarot Reading", "A single card drawn for you, with insight on overall, love, career, money, a gentle suggestion and lucky notes."],
      COMPATIBILITY: ["Compatibility Reading", "Two birthdays, one reading: Western sun signs and BaZi pillars, with scores, three side-meters and advice."],
      WEEKLY: ["Full Weekly Fortune", "The next seven days from today, day by day, with your week's theme, brightest and gentler days, love, career, money, wellbeing and a tarot card for the week."],
    },
    buy: "Choose", back: "← Back", pay: "Pay", paying: "Opening secure checkout…",
    birthday: "Your birthday", birthA: "Person A's birthday", birthB: "Person B's birthday", tarotNote: "No details needed. Your card is drawn once your payment is confirmed.",
    agree: "I understand this is a digital reading for entertainment, delivered straight after payment, and cannot be refunded once shown. I agree to the terms below.",
    terms: "Terms & refunds", termsBody: "Readings are for entertainment and reflection. They are generated the moment your payment is confirmed and are digital goods, so they cannot be refunded once displayed. If you were charged but could not see your reading, message us on Instagram @springtime_daisies with the time of payment and we will make it right. Your birthday is used only to produce your reading and is not stored on our server; it stays in your link and browser.",
    needBirth: "Please enter a valid birthday.", needAgree: "Please tick the box to continue.", failed: "Something went wrong. Please try again in a moment.",
    waiting: "Confirming your payment…", slow: "This is taking a little longer. Keep this page open; your reading will appear as soon as the payment is confirmed.",
    notPaid: "We did not receive a payment for this order.", again: "Start again", expired: "This order expired before payment was completed.",
    save: "Keep this link to open your reading again:", copy: "Copy link", copied: "Copied", more: "Get another reading", up: "upright", rev: "reversed",
    cTitle: "Your compatibility reading", sec: "Side meters",
    tz: "Prices in SGD.", wrong: "This link does not look right.",
  },
  z: {
    foot: "万物复苏 · Springtime Daisies", note: "仅供自我观照与娱乐，不构成专业、医疗、法律或财务建议。解读在付款确认后为你即时生成。",
    homeTitle: "Springtime 占卜", homeSub: "选择一项解读，安全付款，直接在此阅读。",
    p: {
      TAROT: ["单张塔罗解读", "为你抽一张牌，解读总体、爱情、事业、财运，并附小建议与幸运提示。"],
      COMPATIBILITY: ["合盘解读", "输入两人生日：西方星座与八字合参，附评分、三项侧面指标与建议。"],
      WEEKLY: ["完整周运势", "从今天起的未来七天，逐日解读，含本周主题、最亮与宜放慢的日子、爱情、事业、财运、身心，以及本周一张塔罗牌。"],
    },
    buy: "选择", back: "← 返回", pay: "付款", paying: "正在打开安全收银台…",
    birthday: "你的生日", birthA: "甲方生日", birthB: "乙方生日", tarotNote: "无需填写资料，付款确认后为你抽牌。",
    agree: "我了解这是即时交付的数字解读，仅供娱乐，展示后不可退款，并同意下方条款。",
    terms: "条款与退款", termsBody: "解读仅供娱乐与自我观照。付款确认的一刻即为你生成，属于数字商品，展示后不可退款。若你已被扣款却未能看到解读，请在 Instagram @springtime_daisies 私信我们并附上付款时间，我们会妥善处理。你的生日仅用于生成解读，不会存储在我们的服务器，只保留在你的链接与浏览器中。",
    needBirth: "请填写有效的生日。", needAgree: "请先勾选同意。", failed: "出了点问题，请稍后再试。",
    waiting: "正在确认你的付款…", slow: "确认需要多一点时间。请保持此页面打开，付款一确认，解读就会出现。",
    notPaid: "我们没有收到此订单的付款。", again: "重新开始", expired: "此订单在付款完成前已过期。",
    save: "请保存此链接，以便再次打开你的解读：", copy: "复制链接", copied: "已复制", more: "再来一次解读", up: "正位", rev: "逆位",
    cTitle: "你们的合盘解读", sec: "侧面指标",
    tz: "价格以新加坡元计。", wrong: "这个链接似乎不太对。",
  },
};

const qs = () => new URLSearchParams(location.search);
let lang = (qs().get("l") || (/^zh/i.test(navigator.language || "") ? "z" : "e")) === "z" ? "z" : "e";
const t = () => T[lang];
const money = (c) => "S$" + (c / 100).toFixed(2);
const api = async (path, opt) => { const r = await fetch(API + path, opt); let j = null; try { j = await r.json(); } catch { /* empty */ } return { status: r.status, j }; };
const post = (path, body) => api(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

function setLang(l) { lang = l; const u = new URL(location.href); u.searchParams.set("l", l); history.replaceState(null, "", u); main(); }
$("#bEn").onclick = () => setLang("e"); $("#bZh").onclick = () => setLang("z");

/* ---------- home & form ---------- */
function home() {
  const x = t();
  $("#out").innerHTML = `<div class="fade"><h1>${esc(x.homeTitle)}</h1><p class="sub">${esc(x.homeSub)} ${esc(x.tz)}</p>` +
    ["TAROT", "COMPATIBILITY", "WEEKLY"].map((s) => `<div class="prod"><div><h2>${esc(x.p[s][0])}</h2><p>${esc(x.p[s][1])}</p></div><div style="text-align:center"><div class="price">${money(prices[s])}</div><button class="cta" data-s="${s}">${esc(x.buy)}</button></div></div>`).join("") + `</div>`;
  document.querySelectorAll("button[data-s]").forEach((b) => (b.onclick = () => form(b.dataset.s)));
}

function form(service) {
  const x = t(), today = new Date().toISOString().slice(0, 10);
  const inputs = service === "TAROT" ? `<p class="sub">${esc(x.tarotNote)}</p>`
    : service === "COMPATIBILITY" ? `<label>${esc(x.birthA)}</label><input type="date" id="da" max="${today}"><label>${esc(x.birthB)}</label><input type="date" id="db" max="${today}">`
    : `<label>${esc(x.birthday)}</label><input type="date" id="da" max="${today}">`;
  $("#out").innerHTML = `<div class="fade"><h1>${esc(x.p[service][0])}</h1><p class="sub">${money(prices[service])}</p><div class="box">${inputs}
    <label class="chk"><input type="checkbox" id="ok"><span>${esc(x.agree)}</span></label>
    <details><summary>${esc(x.terms)}</summary><p class="legal">${esc(x.termsBody)}</p></details>
    <div class="err" id="err"></div><div class="row2"><button class="ghost" id="back">${esc(x.back)}</button><button class="cta" id="pay">${esc(x.pay)} ${money(prices[service])}</button></div></div></div>`;
  $("#back").onclick = home;
  $("#pay").onclick = () => pay(service);
}

async function pay(service) {
  const x = t(), err = (m) => ($("#err").textContent = m), a = $("#da") ? $("#da").value : "", b = $("#db") ? $("#db").value : "";
  if (service !== "TAROT" && !a) return err(x.needBirth);
  if (service === "COMPATIBILITY" && !b) return err(x.needBirth);
  if (!$("#ok").checked) return err(x.needAgree);
  const btn = $("#pay"); btn.disabled = true; err(x.paying);
  try {
    const r = await post("/web/orders", { service, a, b });
    if (r.status !== 200) { btn.disabled = false; return err(r.status === 400 ? x.needBirth : x.failed); }
    const o = r.j;
    // The link we come back to after paying carries everything needed to open the reading again.
    const back = new URL(location.origin + location.pathname);
    back.searchParams.set("o", o.id); back.searchParams.set("k", o.binding); back.searchParams.set("v", service);
    if (a) back.searchParams.set("a", a); if (b) back.searchParams.set("b", b); back.searchParams.set("t", o.start); back.searchParams.set("l", lang);
    try { localStorage.setItem(ORDER_KEY, back.toString()); } catch { /* private mode: the link still works */ }
    await new Promise((res, rej) => { if (window.AirwallexComponentsSDK) return res(); const s = document.createElement("script"); s.src = SDK; s.onload = res; s.onerror = () => rej(new Error("sdk")); document.head.appendChild(s); });
    const init = await window.AirwallexComponentsSDK.init({ env: o.sdkEnv, enabledElements: ["payments"] });
    const payments = init.payments || init;
    payments.redirectToCheckout({
      env: o.sdkEnv, mode: "payment", currency: o.currency, intent_id: o.intentId, client_secret: o.clientSecret,
      successUrl: back.toString(), failUrl: back.toString() + "&f=1", locale: lang === "z" ? "zh" : "en",
      appearance: { mode: "light", variables: { colorBrand: "#C9A36B" } },
    });
  } catch { btn.disabled = false; err(x.failed); }
}

/* ---------- after payment: confirm, then fetch the reading ---------- */
async function result() {
  const q = qs(), x = t(), id = q.get("o"), service = q.get("v");
  if (!/^[0-9a-f-]{36}$/.test(id || "") || !["TAROT", "COMPATIBILITY", "WEEKLY"].includes(service)) { $("#out").innerHTML = `<div class="note"><p>${esc(x.wrong)}</p><button class="ghost" id="h">${esc(x.again)}</button></div>`; $("#h").onclick = () => (location.href = location.pathname); return; }
  $("#out").innerHTML = `<div class="note fade"><div class="spin"></div><p>${esc(x.waiting)}</p><p class="sub" id="slow"></p></div>`;
  const started = Date.now();
  for (;;) {
    const r = await api(`/web/orders/${id}`);
    if (r.status === 200 && r.j.status === "paid") break;
    if (r.status === 404 || (r.status === 200 && ["expired", "failed", "cancelled"].includes(r.j.status))) {
      $("#out").innerHTML = `<div class="note"><p>${esc(r.j && r.j.status === "expired" ? x.expired : x.notPaid)}</p><button class="cta" id="h">${esc(x.again)}</button></div>`;
      $("#h").onclick = () => (location.href = location.pathname); return;
    }
    if (q.get("f") && Date.now() - started > 15000) { $("#out").innerHTML = `<div class="note"><p>${esc(x.notPaid)}</p><button class="cta" id="h">${esc(x.again)}</button></div>`; $("#h").onclick = () => (location.href = location.pathname); return; }
    if (Date.now() - started > 20000 && $("#slow")) $("#slow").textContent = x.slow;
    await new Promise((res) => setTimeout(res, 2000));
  }
  const body = { binding: q.get("k"), a: q.get("a") || "", b: q.get("b") || "", start: q.get("t") || "", lang };
  const r = await post(`/web/orders/${id}/reading`, body);
  if (r.status !== 200) { $("#out").innerHTML = `<div class="note"><p>${esc(r.status === 403 ? x.wrong : x.failed)}</p></div>`; return; }
  render(r.j.reading);
}

/* ---------- renderers ---------- */
const secs = (list) => list.map((s) => `<section><h2>${esc(s.icon)} ${esc(s.title)}</h2><p>${esc(s.body)}</p></section>`).join("");
const bars = (days) => `<div class="chart">${days.map((d) => `<i style="height:${Math.max(5, d.score)}%" title="${esc(d.label)} · ${d.score}"></i>`).join("")}</div>`;
function render(r, preview) {
  const x = t(); let h = "";
  if (r.kind === "tarot") {
    h = `<h1>${esc(r.title)}</h1><p class="sub">${esc(r.sub)}</p><div class="hero"><img class="card ${r.rev ? "rev" : ""}" src="${encodeURIComponent(r.cardId)}.jpg" alt="${esc(r.title)}"></div>${secs(r.sections)}<p class="blessing">${esc(r.blessing)}</p>`;
  } else if (r.kind === "compat") {
    h = `<h1>${esc(r.title)}</h1><p class="sub">${esc(r.sub)}</p><div class="hero"><div class="score">${r.score}</div><div class="sub">/ 100</div><div class="pair"><div>${esc(r.a)}</div><div>${esc(r.b)}</div></div></div>` +
      `<h2 style="font-weight:400;font-size:18px;color:var(--ok);margin:16px 4px 0">◐ ${esc(r.secMeters)}</h2>` +
      r.meters.map((m) => `<div class="meter"><div class="row"><span>${esc(m.name)}</span><b>${m.percent}%</b></div><div class="bar"><i style="width:${m.percent}%"></i></div><p>${esc(m.note)}</p></div>`).join("") + secs(r.sections) + `<p class="blessing">${esc(r.blessing)}</p>`;
  } else {
    const w = r.week;
    h = `<h1>${esc(r.title)}</h1><p class="sub">${esc(r.sub)}</p><section><p>${esc(r.intro)}</p></section>` +
      `<h1 style="margin-top:22px;font-size:21px">${esc(w.theme)}</h1>` +
      `<section><h2>◐ ${esc(r.labels.dayByDay)}</h2>${bars(w.days)}<div class="wk"><span>${esc(r.labels.score)}: <b>${w.score}</b></span><span>${esc(r.labels.best)}: <b>${esc(w.best.join(" · "))}</b></span><span>${esc(r.labels.care)}: <b>${esc(w.care.join(" · "))}</b></span></div>` +
      w.days.map((d) => `<p style="margin:8px 0 0;font-size:15px"><b>${esc(d.label)}</b> · ${d.score}<br><span style="color:var(--mute)">${esc(d.note)}</span></p>`).join("") + `</section>` +
      secs(w.sections) +
      `<section><h2>🂠 ${esc(r.labels.card)}</h2><div class="wcard"><img class="${w.card.rev ? "rev" : ""}" src="${encodeURIComponent(w.card.id)}.jpg" alt="${esc(w.card.name)}"><div><b>${esc(w.card.name)}</b> · ${esc(w.card.orient)}<p>${esc(w.card.text)}</p></div></div></section>` +
      `<p class="note">${esc(r.disclaimer)}</p>`;
  }
  const link = location.href;
  if (preview) { $("#out").innerHTML = `<div class="fade">${h}</div>`; return; }
  h += `<div class="box"><p style="margin:0 0 8px;font-size:15px">${esc(x.save)}</p><div class="row2"><button class="ghost" id="cp">${esc(x.copy)}</button><button class="ghost" id="more">${esc(x.more)}</button></div></div>`;
  $("#out").innerHTML = `<div class="fade">${h}</div>`;
  document.title = (r.title || "") + " · Springtime Daisies";
  $("#cp").onclick = async () => { try { await navigator.clipboard.writeText(link); $("#cp").textContent = x.copied; } catch { prompt(x.save, link); } };
  $("#more").onclick = () => (location.href = location.pathname + "?l=" + lang);
  try { localStorage.removeItem(ORDER_KEY); } catch { /* ignore */ }
}

/* ---------- owner-only preview (?preview=1): needs your /admin password, no payment, nothing is logged ---------- */
let ownerPw = "";
function previewForm(last) {
  const x = t(), today = new Date().toISOString().slice(0, 10);
  $("#out").innerHTML = `<div class="fade"><h1>Owner preview</h1><p class="sub">Not a sale. Nothing is saved or charged.</p><div class="box">
    <label>Admin password (same as /admin)</label><input type="password" id="pw" value="${esc(ownerPw)}" style="font:inherit;width:100%;padding:10px 12px;border:1px solid var(--gold);border-radius:12px;background:var(--bg);color:var(--ink)">
    <label>Reading</label><select id="sv" style="font:inherit;width:100%;padding:10px 12px;border:1px solid var(--gold);border-radius:12px;background:var(--bg);color:var(--ink)">
      <option value="TAROT">${esc(x.p.TAROT[0])}</option><option value="COMPATIBILITY">${esc(x.p.COMPATIBILITY[0])}</option><option value="WEEKLY">${esc(x.p.WEEKLY[0])}</option></select>
    <label>${esc(x.birthA)}</label><input type="date" id="da" max="${today}" value="1990-05-17"><label>${esc(x.birthB)}</label><input type="date" id="db" max="${today}" value="1992-11-03">
    <div class="err" id="err"></div><div class="row2"><span></span><button class="cta" id="go">Show reading</button></div></div><div id="res"></div></div>`;
  if (last) $("#sv").value = last;
  $("#go").onclick = async () => {
    ownerPw = $("#pw").value; const sv = $("#sv").value;
    const r = await api("/web/preview", { method: "POST", headers: { "content-type": "application/json", Authorization: "Basic " + btoa("admin:" + ownerPw) }, body: JSON.stringify({ service: sv, a: $("#da").value, b: $("#db").value, lang }) });
    if (r.status !== 200) { $("#err").textContent = r.status === 401 ? "Wrong password." : t().failed; return; }
    $("#err").textContent = ""; const box = document.createElement("div"); render(r.j.reading, true);
    const out = $("#out").innerHTML; previewForm(sv); $("#res").innerHTML = out; $("#res").scrollIntoView({ behavior: "smooth" });
  };
}

async function main() {
  const x = t();
  document.documentElement.lang = lang === "z" ? "zh" : "en";
  $("#bEn").setAttribute("aria-pressed", lang === "e"); $("#bZh").setAttribute("aria-pressed", lang === "z");
  $("#foot").innerHTML = `${esc(x.foot)} · <a href="https://instagram.com/springtime_daisies" rel="noopener">@springtime_daisies</a><br>${esc(x.note)}`;
  if (qs().get("preview")) return previewForm();
  if (qs().get("o")) return result();
  try { const r = await api("/web/config"); if (r.status === 200 && r.j.prices) prices = { ...DEFAULT_PRICES, ...r.j.prices }; } catch { /* use defaults */ }
  home();
}
main();
