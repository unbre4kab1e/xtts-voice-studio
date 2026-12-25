/* Atelier Voix: studio UI (no dependencies). Translations live in i18n.js. */
"use strict";

// ------------------------------------------------------------------ constants
const DEFAULTS = { temperature: 0.75, speed: 1, top_p: 0.85, top_k: 50, repetition_penalty: 5, length_penalty: 1, block_gap: 0.35, format: "wav" };
const STYLE_KEYS = ["neutre", "chuchote", "amical", "narration", "promo", "podcast", "dramatique", "energique"];
const PAUSES = ["short pause", "long pause", "breath"];
const EXPRESSIONS = ["laugh", "chuckle", "giggle", "sigh", "gasp", "cough", "sneeze", "yawn", "cry", "sob", "groan", "cheer", "scream", "sniff", "phew", "tsk", "hmm", "throat-clearing"];
const SPEECH_LOCALE = { fr: "fr-FR", en: "en-US", es: "es-ES", de: "de-DE", it: "it-IT", pt: "pt-PT", pl: "pl-PL", tr: "tr-TR", ru: "ru-RU", nl: "nl-NL", cs: "cs-CZ", ar: "ar-MA", "zh-cn": "zh-CN", hu: "hu-HU", ko: "ko-KR", ja: "ja-JP", hi: "hi-IN" };
// canonical metadata values (stored in French, translated for display by val())
const GENDERS = ["Féminin", "Masculin", "Neutre"];
const PITCHES = ["Très grave", "Grave", "Moyen-grave", "Moyen", "Moyen-aigu", "Aigu"];
const USE_CASES = ["Narration", "Podcast", "Publicité", "Formation", "Assistant", "Jeu vidéo", "Méditation", "Service client"];
const KIND_KEYS = ["persona", "studio", "clone", "design"];
const KIND_RANK = { clone: 0, design: 0, persona: 1, studio: 2 };
const byRank = (a, b) => (b.favorite - a.favorite) || (KIND_RANK[a.kind] - KIND_RANK[b.kind]);

const TEMPLATES = [
  { glyph: "☺",
    en: { title: "Helpful assistant", desc: "A calm, helpful personal assistant.", blocks: [
      ["1", "amical", "Good morning! I checked your calendar: two meetings this morning, then a free slot at two p.m. <short pause> Want me to book a table for lunch?"]] },
    fr: { title: "Assistant bienveillant", desc: "Un assistant personnel posé et serviable.", blocks: [
      ["1", "amical", "Bonjour ! J'ai regardé ton agenda : deux réunions ce matin, puis un créneau libre à quatorze heures. <short pause> Tu veux que je réserve une table pour le déjeuner ?"]] } },
  { glyph: "⚔",
    en: { title: "The Raven Inn", desc: "Two-voice dialogue in a medieval world.", blocks: [
      ["1", "dramatique", "Another traveler soaked to the bone… <short pause> What brings you so far from the roads?"],
      ["2", "neutre", "I was told you know where to find the northern tower."],
      ["1", "chuchote", "Keep your voice down. In here, even the walls listen."]] },
    fr: { title: "La taverne du Corbeau", desc: "Dialogue à deux voix dans un monde médiéval.", blocks: [
      ["1", "dramatique", "Encore un voyageur trempé jusqu'aux os… <short pause> Qu'est-ce qui t'amène si loin des routes ?"],
      ["2", "neutre", "On m'a dit que vous saviez où trouver la tour du nord."],
      ["1", "chuchote", "Parle moins fort. Ici, même les murs écoutent."]] } },
  { glyph: "◉",
    en: { title: "Podcast duo", desc: "Two hosts with great chemistry.", blocks: [
      ["1", "promo", "Welcome to a new episode! Today we're talking about speech synthesis that runs entirely on your own computer."],
      ["2", "amical", "And honestly, what blew my mind is that you can clone a voice from ten seconds of audio."],
      ["1", "podcast", "Ten seconds? <short pause> Okay, we need to talk about this seriously."]] },
    fr: { title: "Duo de podcast", desc: "Deux animateurs complices.", blocks: [
      ["1", "promo", "Bienvenue dans un nouvel épisode ! Aujourd'hui, on parle de synthèse vocale qui tourne en local."],
      ["2", "amical", "Et franchement, ce qui m'a bluffé, c'est qu'on peut cloner une voix avec dix secondes d'audio."],
      ["1", "podcast", "Dix secondes ? <short pause> Bon, il va falloir qu'on en parle sérieusement."]] } },
  { glyph: "❧",
    en: { title: "The storyteller", desc: "Slow narration for bedtime stories.", blocks: [
      ["1", "narration", "Once upon a time, on the shore of a sea no one had ever mapped, stood a lighthouse that lit itself. <long pause> Every night, it guided a ship that never arrived."]] },
    fr: { title: "Le conteur", desc: "Narration lente pour histoires du soir.", blocks: [
      ["1", "narration", "Il était une fois, au bord d'une mer que personne n'avait jamais cartographiée, un phare qui s'allumait tout seul. <long pause> Chaque nuit, il éclairait un bateau qui n'arrivait jamais."]] } },
  { glyph: "✦",
    en: { title: "Radio ad", desc: "A warm, punchy commercial voice.", blocks: [
      ["1", "promo", "This week only, discover the new roastery coffee just around the corner. <short pause> Bold. Smooth. Irresistible."]] },
    fr: { title: "Spot radio", desc: "Voix publicitaire chaleureuse et rythmée.", blocks: [
      ["1", "promo", "Cette semaine seulement, découvrez le nouveau café torréfié à deux pas de chez vous. <short pause> Intense. Doux. Irrésistible."]] } },
  { glyph: "▤",
    en: { title: "Trainer", desc: "Clear instructions, step by step.", blocks: [
      ["1", "neutre", "Step one: open the control panel. <short pause> Step two: select the security tab, then make sure automatic updates are turned on."]] },
    fr: { title: "Formateur", desc: "Consignes claires, étape par étape.", blocks: [
      ["1", "neutre", "Étape un : ouvrez le panneau de configuration. <short pause> Étape deux : sélectionnez l'onglet sécurité, puis vérifiez que la mise à jour automatique est activée."]] } },
  { glyph: "★",
    en: { title: "Quiz host", desc: "TV studio energy and suspense.", blocks: [
      ["1", "energique", "For a thousand points! What is the capital of Australia?"],
      ["2", "neutre", "Um… Sydney?"],
      ["1", "energique", "Oh no! It was Canberra! <short pause> But we still believe in you!"]] },
    fr: { title: "Animateur de quiz", desc: "Plateau télé, énergie et suspense.", blocks: [
      ["1", "energique", "Question à mille points ! Quelle est la capitale de l'Australie ?"],
      ["2", "neutre", "Euh… Sydney ?"],
      ["1", "energique", "Ah non ! C'était Canberra ! <short pause> Mais on y croit encore !"]] } },
  { glyph: "✎",
    en: { title: "Patient teacher", desc: "Encouraging, great for learning.", blocks: [
      ["1", "amical", "Repeat after me, nice and slow. <long pause> Very good! Your pronunciation is really improving. Shall we keep going?"]] },
    fr: { title: "Professeur patient", desc: "Encourageant, idéal pour l'apprentissage.", blocks: [
      ["1", "amical", "Répète après moi, tranquillement. <long pause> Très bien ! Ta prononciation progresse vraiment, on continue ?"]] } },
];
const tpl = (x) => x[UI_LANG] || x.en;

// ------------------------------------------------------------------ state
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Math.random().toString(36).slice(2, 10);

const S = {
  health: null, voices: [], history: [],
  doc: load("av.doc") || emptyDoc(),
  settings: { ...DEFAULTS, ...(load("av.settings") || {}) },
  drawerSlot: null, lastGen: null, busy: false, serverDown: false,
  filters: { q: "", language: "", gender: "", pitch: "", use_case: "", kind: "", fav: false },
};

function emptyDoc() {
  return { title: "", language: UI_LANG === "fr" ? "fr" : "en", started: false, speakers: { 1: null }, blocks: [newBlock("1")] };
}
function newBlock(speaker = "1", text = "", style = null) { return { id: uid(), speaker, text, style, style_text: "" }; }
function load(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }
function save() { localStorage.setItem("av.doc", JSON.stringify(S.doc)); localStorage.setItem("av.settings", JSON.stringify(S.settings)); }

// ------------------------------------------------------------------ API
async function api(path, opts = {}) {
  const init = { ...opts, headers: { "X-UI-Lang": UI_LANG, ...(opts.headers || {}) } };
  if (opts.json !== undefined) { init.method = init.method || "POST"; init.headers["Content-Type"] = "application/json"; init.body = JSON.stringify(opts.json); }
  const r = await fetch(path, init);
  if (!r.ok) {
    let msg = r.statusText;
    try { const j = await r.json(); msg = typeof j.detail === "string" ? j.detail : JSON.stringify(j.detail); } catch {}
    throw new Error(msg);
  }
  return r.headers.get("content-type")?.includes("json") ? r.json() : r;
}
const vpath = (id) => "/api/voices/" + encodeURIComponent(id);

// ------------------------------------------------------------------ UI helpers
function toast(msg, { err = false, action = null, ms = 4200 } = {}) {
  const el = $("#toast");
  el.className = "toast" + (err ? " err" : "");
  el.innerHTML = esc(msg) + (action ? ` <button class="text-btn" id="toastAct">${esc(action.label)}</button>` : "");
  if (action) $("#toastAct").onclick = () => { action.run(); el.classList.add("hidden"); };
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.add("hidden"), ms);
}
function hue(str) { let h = 0; for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; }
function avatar(v) { const h = hue(v?.name || "?"); return `<span class="avatar" style="background:conic-gradient(from ${h}deg, hsl(${h} 70% 62%), hsl(${(h + 70) % 360} 60% 40%), hsl(${h} 70% 62%))"></span>`; }
const slotColor = (slot) => `var(--s${((Number(slot) - 1) % 6) + 1})`;
const voiceById = (id) => S.voices.find((v) => v.id === id);
const vName = (v) => (v ? (UI_LANG === "en" && v.name_en) || v.name : "");
const vDesc = (v) => (v ? (UI_LANG === "en" && v.description_en) || val(v.description) : "");
const fmtTime = (s) => { s = Math.max(0, s || 0); return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`; };
const runLabel = () => `${esc(t("run.generate"))} <kbd>Ctrl ↵</kbd>`;

function closeMenus() {
  const menus = $$(".menu");
  const rerender = menus.some((m) => m.dataset.rerender);
  menus.forEach((m) => m.remove());
  if (rerender) renderEditor();
}
document.addEventListener("click", (e) => { if (!e.target.closest(".menu") && !e.target.closest("[data-menu]")) closeMenus(); });
function openMenu(anchor, html, onReady) {
  closeMenus();
  const m = document.createElement("div");
  m.className = "menu";
  m.innerHTML = html;
  anchor.appendChild(m);
  m.addEventListener("click", (e) => e.stopPropagation());
  onReady?.(m);
  return m;
}

// ------------------------------------------------------------------ engine status
function renderStatus() {
  const st = $("#engineStatus"), h = S.health;
  if (S.serverDown) { st.className = "status error"; $(".txt", st).textContent = t("status.down"); return; }
  if (!h) return;
  if (h.error) { st.className = "status error"; $(".txt", st).textContent = t("status.error", { e: h.error }); }
  else if (h.ready) { st.className = "status ready"; $(".txt", st).textContent = t("status.ready", { dev: h.gpu || h.device.toUpperCase() }); }
  else { st.className = "status loading"; $(".txt", st).textContent = t("status.loading"); }
  $("#modelDevice").textContent = h.ready ? `xtts_v2 · ${h.device}${h.gpu ? " · " + h.gpu : ""}` : h.error ? "xtts_v2 · —" : t("model.loading");
}
async function pollHealth() {
  try {
    const h = await api("/api/health");
    const first = !S.health?.ready && h.ready;
    S.health = h; S.serverDown = false;
    renderStatus();
    $("#runBtn").disabled = !h.ready || S.busy;
    if (first) { fillLangs(); await refreshVoices(); }
    else if (!S.voices.length) { await refreshVoices(); }
    setTimeout(pollHealth, h.ready ? 30000 : 2000);
  } catch {
    S.serverDown = true; renderStatus();
    setTimeout(pollHealth, 3000);
  }
}

function fillLangs() {
  const langs = S.health?.languages?.length ? S.health.languages : Object.keys(LANG_NAMES.en).filter((l) => l !== "multi");
  $("#lang").innerHTML = langs.map((l) => `<option value="${l}">${esc(langName(l))}</option>`).join("");
  if (!langs.includes(S.doc.language)) S.doc.language = langs.includes(UI_LANG) ? UI_LANG : langs[0];
  $("#lang").value = S.doc.language;
}

async function refreshVoices() {
  S.voices = await api("/api/voices");
  renderAll();
}

function defaultVoice(i = 0) {
  const fem = S.voices.filter((v) => v.kind === "studio" && v.gender === "Féminin");
  const mas = S.voices.filter((v) => v.kind === "studio" && v.gender === "Masculin");
  const pref = i % 2 === 0 ? (voiceById("b:Ana Florence") || fem[0]) : (voiceById("b:Damien Black") || mas[0]);
  return (pref || S.voices[i % Math.max(1, S.voices.length)] || {}).id || null;
}

// ------------------------------------------------------------------ global rendering
function renderAll() {
  if (S.voices.length && S.health?.ready) Object.keys(S.doc.speakers).forEach((slot, i) => { if (!voiceById(S.doc.speakers[slot])) S.doc.speakers[slot] = defaultVoice(i); });
  renderHome();
  renderEditor();
  renderSpeakers();
  renderSettings();
  if ($("#view-voices").classList.contains("active")) renderVoicePage();
  if ($("#view-history").classList.contains("active")) loadHistory();
  if (!$("#drawer").classList.contains("hidden")) renderDrawer();
  if (!S.busy) $("#runBtn").innerHTML = runLabel();
  save();
}

function showView(name) {
  $$(".nav-item").forEach((b) => b.classList.toggle("active", b.dataset.view === name));
  $$(".view").forEach((v) => v.classList.toggle("active", v.id === "view-" + name));
  $("#panel").classList.toggle("hidden", name !== "studio");
  if (name === "voices") renderVoicePage();
  if (name === "history") loadHistory();
}
$$(".nav-item").forEach((b) => (b.onclick = () => showView(b.dataset.view)));

$("#uiLang").value = UI_LANG;
$("#uiLang").onchange = (e) => {
  setUiLang(e.target.value);
  if (!S.doc.started) S.doc.language = UI_LANG;
  fillLangs(); renderStatus(); renderAll();
};

// ------------------------------------------------------------------ home
function renderHome() {
  const started = S.doc.started;
  $("#home").classList.toggle("hidden", started);
  $("#editor").classList.toggle("hidden", !started);
  $("#docTitle").value = S.doc.title || "";
  if (started) return;

  $("#tplRail").innerHTML = `<button class="card new" data-new-doc><span class="plus">＋</span>${esc(t("home.newDoc"))}</button>` +
    TEMPLATES.map((x, i) => `<button class="card" data-tpl="${i}"><span class="glyph">${x.glyph}</span><h3>${esc(tpl(x).title)}</h3><p>${esc(tpl(x).desc)}</p></button>`).join("");

  // characters + your own/favorite voices; the 58 studio voices live in the drawer and the Voices page
  const vs = S.voices.filter((v) => v.kind !== "studio" || v.favorite).sort(byRank);
  $("#voiceRail").innerHTML = `<button class="card new" data-open-create><span class="plus">＋</span>${esc(t("home.createVoice"))}</button>` +
    (vs.length ? vs.map((v) => `<div class="card" role="button" tabindex="0" data-use-voice="${esc(v.id)}">${avatar(v)}
        <button class="icon-btn mini-play" data-preview="${esc(v.id)}" title="${esc(t("common.listen"))}">▶</button>
        <h3>${esc(vName(v))}</h3><p>${esc(v.kind === "persona" ? vDesc(v) : voiceSub(v))}</p></div>`).join("")
      : `<div class="card"><p>${esc(t("home.voicesLater"))}</p></div>`);
}
function voiceSub(v) { return [vDesc(v), val(v.gender), val(v.pitch), val(v.use_case)].filter(Boolean).join(" · "); }

function startFromTemplate(x) {
  const d = tpl(x);
  const doc = emptyDoc();
  doc.started = true;
  doc.title = d.title;
  doc.language = UI_LANG === "fr" ? "fr" : "en";
  const slots = [...new Set(d.blocks.map((b) => b[0]))];
  doc.speakers = {};
  slots.forEach((s, i) => (doc.speakers[s] = defaultVoice(i)));
  doc.blocks = d.blocks.map(([sp, style, text]) => newBlock(sp, text, style === "neutre" ? null : style));
  replaceDoc(doc);
  fillLangs();
}
function startWithVoice(id) {
  const doc = emptyDoc();
  doc.started = true;
  doc.language = S.doc.language || doc.language;
  doc.speakers = { 1: id };
  replaceDoc(doc);
  showView("studio");
  setTimeout(() => $(".block textarea")?.focus(), 50);
}
function replaceDoc(doc) {
  const prev = S.doc;
  S.doc = doc;
  fillLangs();
  renderAll();
  if (prev.started && prev.blocks.some((b) => b.text.trim())) {
    toast(t("toast.newDoc"), { action: { label: t("toast.undo"), run: () => { S.doc = prev; fillLangs(); renderAll(); } } });
  }
}

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-tpl],[data-new-doc],[data-use-voice],[data-preview],[data-open-create],[data-close-drawer],[data-close-modal],.rail-nav");
  if (!el) return;
  if (el.matches("[data-preview]")) { e.stopPropagation(); playPreview(el.dataset.preview, el); return; }
  if (el.matches("[data-tpl]")) startFromTemplate(TEMPLATES[+el.dataset.tpl]);
  else if (el.matches("[data-new-doc]")) { const d = emptyDoc(); d.started = true; d.language = S.doc.language; d.speakers = { 1: defaultVoice(0) }; replaceDoc(d); }
  else if (el.matches("[data-use-voice]")) startWithVoice(el.dataset.useVoice);
  else if (el.matches("[data-open-create]")) openCreateVoice();
  else if (el.matches("[data-close-drawer]")) closeDrawer();
  else if (el.matches("[data-close-modal]")) closeModal();
  else if (el.matches(".rail-nav")) $("#" + el.dataset.rail).scrollBy({ left: +el.dataset.dir * 540, behavior: "smooth" });
});

// ------------------------------------------------------------------ block editor
function renderEditor() {
  if (!S.doc.started) return;
  const wrap = $("#blocks");
  wrap.innerHTML = S.doc.blocks.map((b, i) => blockHTML(b, i)).join("");
  $$(".block textarea", wrap).forEach(autosize);
}

function blockHTML(b, i) {
  const v = voiceById(S.doc.speakers[b.speaker]);
  const st = STYLE_KEYS.includes(b.style) ? b.style : null;
  const auto = !st && !b.style_text && v?.kind === "persona" && v.style ? v.style : null;
  const styleLbl = st ? styleText(st)[0] : b.style_text ? t("block.styleCustom") : auto ? t("block.styleAuto", { s: styleText(auto)[0] }) : t("block.style");
  const n = S.doc.blocks.length;
  return `<div class="block" data-id="${b.id}">
    <div class="block-bar">
      <span class="chip" data-menu="speaker" role="button" tabindex="0"><span class="sw" style="background:${slotColor(b.speaker)}"></span>${esc(t("block.speaker", { n: b.speaker }))} · ${esc(vName(v) || "—")} ▾</span>
      <span class="chip ${st || b.style_text ? "on" : ""}" data-menu="style" role="button" tabindex="0">${esc(styleLbl)} ▾</span>
      <span class="chip" data-act="tags" role="button" tabindex="0">‹›&nbsp;${esc(t("block.expression"))}</span>
      <div class="tag-strip hidden"></div>
      <span class="spacer"></span>
      <button class="icon-btn" data-act="play" title="${esc(t("block.play"))}">▷</button>
      <button class="icon-btn" data-act="mic" title="${esc(t("block.mic"))}">🎙</button>
      <button class="icon-btn" data-act="up" title="${esc(t("block.up"))}" ${i === 0 ? "disabled" : ""}>↑</button>
      <button class="icon-btn" data-act="down" title="${esc(t("block.down"))}" ${i === n - 1 ? "disabled" : ""}>↓</button>
      <button class="icon-btn" data-act="del" title="${esc(t("block.del"))}" ${n === 1 ? "disabled" : ""}>✕</button>
    </div>
    <textarea placeholder="${esc(t("block.placeholder"))}" rows="2">${esc(b.text)}</textarea>
    ${b.style_text ? `<div class="style-note">${esc(t("block.note", { s: b.style_text }))}</div>` : ""}
  </div>`;
}

function autosize(ta) { ta.style.height = "auto"; ta.style.height = Math.max(64, ta.scrollHeight) + "px"; }
const blockOf = (el) => S.doc.blocks.find((b) => b.id === el.closest(".block")?.dataset.id);

$("#blocks").addEventListener("input", (e) => {
  if (e.target.tagName !== "TEXTAREA") return;
  const b = blockOf(e.target);
  b.text = e.target.value;
  autosize(e.target);
  const pos = e.target.selectionStart;
  if (e.target.value[pos - 1] === "<") showTags(e.target.closest(".block"), true);
  save();
});

$("#blocks").addEventListener("click", (e) => {
  const el = e.target.closest("[data-menu],[data-act],.tag");
  if (!el) return;
  const blockEl = el.closest(".block");
  const b = blockOf(el);
  const idx = S.doc.blocks.indexOf(b);
  if (el.classList.contains("tag")) return insertTag(blockEl, el.dataset.tag);
  switch (el.dataset.menu || el.dataset.act) {
    case "speaker": return speakerMenu(el, b);
    case "style": return styleMenu(el, b);
    case "tags": return showTags(blockEl);
    case "play": return generate([b]);
    case "mic": return dictate(el, blockEl, b);
    case "up": [S.doc.blocks[idx - 1], S.doc.blocks[idx]] = [S.doc.blocks[idx], S.doc.blocks[idx - 1]]; break;
    case "down": [S.doc.blocks[idx + 1], S.doc.blocks[idx]] = [S.doc.blocks[idx], S.doc.blocks[idx + 1]]; break;
    case "del": S.doc.blocks.splice(idx, 1); break;
  }
  renderEditor(); save();
});

$("#addBlock").onclick = () => {
  const last = S.doc.blocks[S.doc.blocks.length - 1];
  const slots = Object.keys(S.doc.speakers);
  const next = last && slots.length > 1 ? slots[(slots.indexOf(last.speaker) + 1) % slots.length] : (last?.speaker || "1");
  S.doc.blocks.push(newBlock(next));
  renderEditor(); save();
  $$(".block textarea").pop()?.focus();
};

function speakerMenu(anchor, b) {
  const slots = Object.keys(S.doc.speakers);
  openMenu(anchor, slots.map((s) => {
    const v = voiceById(S.doc.speakers[s]);
    return `<button class="item ${s === b.speaker ? "sel" : ""}" data-slot="${s}"><span class="sw" style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${slotColor(s)}"></span>
      ${esc(t("block.speaker", { n: s }))}<small>${esc(vName(v) || t("menu.noVoice"))}</small></button>`;
  }).join("") + `<button class="item" data-slot="new">${esc(t("menu.newSpeaker"))}</button>
     <button class="item" data-slot="voice">${esc(t("menu.changeVoice", { n: b.speaker }))}</button>`, (m) => {
    m.onclick = (e) => {
      const it = e.target.closest("[data-slot]"); if (!it) return;
      closeMenus();
      if (it.dataset.slot === "voice") return openDrawer(b.speaker);
      b.speaker = it.dataset.slot === "new" ? addSpeaker() : it.dataset.slot;
      renderAll();
    };
  });
}

function styleMenu(anchor, b) {
  openMenu(anchor, `<textarea placeholder="${esc(t("style.placeholder"))}">${esc(b.style_text)}</textarea>
    <div class="hint" style="padding:0 4px 6px">${esc(t("style.hint"))}</div>
    <button class="item ${!b.style ? "sel" : ""}" data-style="">${esc(t("style.none"))}</button>` +
    STYLE_KEYS.filter((k) => k !== "neutre").map((k) => `<button class="item ${b.style === k ? "sel" : ""}" data-style="${k}">${esc(styleText(k)[0])}<small>${esc(styleText(k)[1])}</small></button>`).join(""), (m) => {
    const ta = $("textarea", m);
    m.dataset.rerender = "1";
    ta.focus();
    ta.oninput = () => { b.style_text = ta.value.trim(); save(); };
    ta.onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); closeMenus(); } };
    m.onclick = (e) => {
      const it = e.target.closest("[data-style]"); if (!it) return;
      b.style = it.dataset.style || null;
      closeMenus(); save();
    };
  });
}

function showTags(blockEl, fromTyping = false) {
  const strip = $(".tag-strip", blockEl);
  if (!fromTyping && !strip.classList.contains("hidden")) { strip.classList.add("hidden"); return; }
  const sfx = new Set(S.health?.sfx_tags || []);
  const fileName = (x) => x.replace(/[^a-z0-9_-]+/g, "-");
  strip.innerHTML =
    PAUSES.map((x) => `<button class="tag live" data-tag="${x}" title="${esc(t("tag.silence"))}">${x}</button>`).join("") +
    [...sfx].filter((x) => !EXPRESSIONS.includes(x)).map((x) => `<button class="tag live" data-tag="${esc(x)}" title="${esc(t("tag.sound", { f: x }))}">${esc(x)}</button>`).join("") +
    EXPRESSIONS.map((x) => sfx.has(fileName(x))
      ? `<button class="tag live" data-tag="${x}" title="${esc(t("tag.sound", { f: fileName(x) }))}">${x}</button>`
      : `<button class="tag dim" data-tag="${x}" title="${esc(t("tag.missing", { f: fileName(x) }))}">${x}</button>`).join("");
  strip.classList.remove("hidden");
}

function insertTag(blockEl, tag) {
  const ta = $("textarea", blockEl);
  const b = blockOf(blockEl);
  let s = ta.selectionStart ?? ta.value.length, e = ta.selectionEnd ?? s;
  if (ta.value[s - 1] === "<") s -= 1;
  const before = ta.value.slice(0, s), after = ta.value.slice(e);
  const ins = `${before && !/\s$/.test(before) ? " " : ""}<${tag}> `;
  ta.value = before + ins + after;
  b.text = ta.value;
  const p = (before + ins).length;
  ta.focus(); ta.setSelectionRange(p, p);
  autosize(ta); save();
  $(".tag-strip", blockEl).classList.add("hidden");
}

// dictation through the browser's Web Speech API
let recog = null;
function dictate(btn, blockEl, b) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return toast(t("dict.unavailable"), { err: true });
  if (recog) { recog.stop(); return; }
  recog = new SR();
  recog.lang = SPEECH_LOCALE[S.doc.language] || "en-US";
  recog.interimResults = false;
  recog.continuous = true;
  btn.classList.add("chip", "on");
  recog.onresult = (ev) => {
    const ta = $("textarea", blockEl);
    for (let i = ev.resultIndex; i < ev.results.length; i++) {
      if (!ev.results[i].isFinal) continue;
      const txt = ev.results[i][0].transcript.trim();
      ta.value = (ta.value ? ta.value.replace(/\s*$/, " ") : "") + txt;
    }
    b.text = ta.value; autosize(ta); save();
  };
  recog.onerror = (ev) => toast(t("dict.error", { e: ev.error }), { err: true });
  recog.onend = () => { recog = null; btn.classList.remove("chip", "on"); };
  recog.start();
  toast(t("dict.started"));
}

// ------------------------------------------------------------------ speakers (settings panel)
function addSpeaker() {
  const slots = Object.keys(S.doc.speakers).map(Number);
  const next = String(Math.max(0, ...slots) + 1);
  S.doc.speakers[next] = defaultVoice(slots.length);
  return next;
}
function renderSpeakers() {
  $("#speakerCards").innerHTML = Object.entries(S.doc.speakers).map(([slot, id]) => {
    const v = voiceById(id);
    const used = S.doc.blocks.some((b) => b.speaker === slot);
    return `<div class="spk-card" role="button" tabindex="0" data-slot="${slot}">
      <span class="sw" style="background:${slotColor(slot)}"></span><b>${esc(vName(v) || t("spk.choose"))}</b><span class="slot">${esc(t("block.speaker", { n: slot }))}</span>
      <small>${esc(v ? voiceSub(v) : "")}</small>
      ${slot !== "1" ? `<button class="rm" data-rm="${slot}" title="${esc(used ? t("spk.removeUsed") : t("spk.removeTitle"))}">${esc(t("spk.remove"))}</button>` : ""}</div>`;
  }).join("");
}
$("#speakerCards").addEventListener("click", (e) => {
  const rm = e.target.closest("[data-rm]");
  if (rm) {
    const slot = rm.dataset.rm;
    delete S.doc.speakers[slot];
    S.doc.blocks.forEach((b) => { if (b.speaker === slot) b.speaker = "1"; });
    renderAll(); return;
  }
  const card = e.target.closest("[data-slot]");
  if (card) openDrawer(card.dataset.slot);
});
$("#addSpeaker").onclick = () => { const s = addSpeaker(); renderAll(); openDrawer(s); };

// ------------------------------------------------------------------ settings
const SETTING_KEYS = ["temperature", "speed", "top_p", "top_k", "repetition_penalty", "length_penalty", "block_gap"];
function renderSettings() {
  SETTING_KEYS.forEach((k) => { $("#s-" + k).value = S.settings[k]; $("#o-" + k).textContent = S.settings[k]; });
  $("#s-format").value = S.settings.format;
  $("#s-format").querySelector('[value="mp3"]').disabled = S.health ? !S.health.mp3 : false;
}
SETTING_KEYS.forEach((k) => $("#s-" + k).addEventListener("input", (e) => {
  S.settings[k] = k === "top_k" ? parseInt(e.target.value, 10) : parseFloat(e.target.value);
  $("#o-" + k).textContent = S.settings[k]; save();
}));
$("#s-format").onchange = (e) => { S.settings.format = e.target.value; save(); };
$("#btnReset").onclick = () => { S.settings = { ...DEFAULTS }; renderSettings(); save(); toast(t("toast.reset")); };
$("#btnPanel").onclick = () => $("#panel").classList.toggle("collapsed");
$("#lang").onchange = (e) => { S.doc.language = e.target.value; save(); };
$("#docTitle").oninput = (e) => { S.doc.title = e.target.value; save(); };
$("#btnNew").onclick = () => replaceDoc(emptyDoc());

// ------------------------------------------------------------------ generation
async function generate(onlyBlocks = null) {
  if (S.busy || !S.health?.ready) return;
  const blocks = (onlyBlocks || S.doc.blocks).filter((b) => b.text.trim());
  if (!blocks.length) return toast(t("gen.noText"), { err: true });
  const slots = [...new Set(blocks.map((b) => b.speaker))];
  const missing = slots.find((s) => !voiceById(S.doc.speakers[s]));
  if (missing) { openDrawer(missing); return toast(t("gen.noVoice", { n: missing }), { err: true }); }
  const body = requestBody(blocks);
  if (onlyBlocks) body.title = t("gen.blockTitle", { n: S.doc.blocks.indexOf(onlyBlocks[0]) + 1, t: S.doc.title || blocks[0].text.slice(0, 40) });

  S.busy = true;
  const btn = $("#runBtn"); btn.disabled = true; btn.classList.add("busy");
  const t0 = performance.now();
  const tick = setInterval(() => (btn.textContent = t("run.busy", { s: ((performance.now() - t0) / 1000).toFixed(0) })), 250);
  try {
    const res = await api("/api/generate", { json: body });
    S.lastGen = { ...res, blockIds: blocks.map((b) => b.id) };
    await loadPlayer(res.url, res.timeline, S.lastGen.blockIds);
    $("#audio").play().catch(() => {});
    toast(t("gen.ready", { d: res.duration.toFixed(1), r: res.render_seconds }));
  } catch (err) {
    toast(t("gen.failed", { e: err.message }), { err: true, ms: 8000 });
  } finally {
    clearInterval(tick);
    S.busy = false; btn.classList.remove("busy"); btn.disabled = !S.health?.ready;
    btn.innerHTML = runLabel();
  }
}
function requestBody(blocks = S.doc.blocks.filter((b) => b.text.trim())) {
  const used = [...new Set(blocks.map((b) => b.speaker))];
  return {
    title: S.doc.title || null,
    language: S.doc.language,
    speakers: Object.fromEntries(used.map((s) => [s, S.doc.speakers[s]])),
    blocks: blocks.map((b) => ({ speaker: b.speaker, text: b.text, style: b.style, style_text: b.style_text || null })),
    settings: Object.fromEntries(SETTING_KEYS.map((k) => [k, S.settings[k]])),
    format: S.settings.format,
  };
}
$("#runBtn").onclick = () => generate();
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); generate(); }
  if (e.key === "Escape") { closeMenus(); if (!$("#modal").classList.contains("hidden")) closeModal(); else closeDrawer(); }
});

// ------------------------------------------------------------------ player + waveform
const audioEl = $("#audio");
let peaks = [], timeline = [], timelineIds = [];
async function loadPlayer(url, tl = [], ids = []) {
  $("#player").classList.remove("hidden");
  audioEl.src = url;
  $("#dlBtn").href = url;
  timeline = tl; timelineIds = ids;
  try {
    const buf = await (await fetch(url)).arrayBuffer();
    const ctx = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 2, 24000);
    const audio = await ctx.decodeAudioData(buf);
    const data = audio.getChannelData(0);
    const n = 240, step = Math.floor(data.length / n) || 1;
    peaks = Array.from({ length: n }, (_, i) => { let m = 0; for (let j = i * step; j < (i + 1) * step && j < data.length; j++) m = Math.max(m, Math.abs(data[j])); return m; });
    const max = Math.max(...peaks, 0.01); peaks = peaks.map((p) => p / max);
    const dur = audio.duration;
    $("#lanes").innerHTML = tl.map((x) => `<span style="left:${(x.start / dur) * 100}%;width:${((x.end - x.start) / dur) * 100}%;background:${slotColor(x.speaker)}"></span>`).join("");
  } catch { peaks = []; $("#lanes").innerHTML = ""; }
  drawWave();
}
function drawWave() {
  const c = $("#wave"), dpr = window.devicePixelRatio || 1;
  const w = c.clientWidth, h = c.clientHeight;
  if (!w) return;
  c.width = w * dpr; c.height = h * dpr;
  const g = c.getContext("2d"); g.scale(dpr, dpr); g.clearRect(0, 0, w, h);
  const prog = audioEl.duration ? audioEl.currentTime / audioEl.duration : 0;
  const n = peaks.length || 1, bw = w / n;
  const css = getComputedStyle(document.documentElement);
  peaks.forEach((p, i) => {
    const bh = Math.max(2, p * (h - 4));
    g.fillStyle = i / n <= prog ? css.getPropertyValue("--accent").trim() : "#3a3f4b";
    g.fillRect(i * bw + 0.5, (h - bh) / 2, Math.max(1, bw - 1.5), bh);
  });
  $("#timeLbl").textContent = `${fmtTime(audioEl.currentTime)} / ${fmtTime(audioEl.duration)}`;
  const cur = timeline.find((x) => audioEl.currentTime >= x.start && audioEl.currentTime < x.end);
  $$(".block").forEach((el) => el.classList.toggle("playing", Boolean(!audioEl.paused && cur && timelineIds[cur.block] === el.dataset.id)));
}
audioEl.addEventListener("timeupdate", drawWave);
audioEl.addEventListener("play", () => { $("#playBtn").textContent = "❚❚"; anim(); });
audioEl.addEventListener("pause", () => { $("#playBtn").textContent = "▶"; drawWave(); });
audioEl.addEventListener("ended", () => { $("#playBtn").textContent = "▶"; drawWave(); });
function anim() { drawWave(); if (!audioEl.paused) requestAnimationFrame(anim); }
$("#playBtn").onclick = () => (audioEl.paused ? audioEl.play() : audioEl.pause());
$(".wave-wrap").addEventListener("click", (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  if (audioEl.duration) audioEl.currentTime = ((e.clientX - r.left) / r.width) * audioEl.duration;
  drawWave();
});
window.addEventListener("resize", drawWave);

// voice preview
const previewAudio = new Audio();
async function playPreview(id, btn) {
  if (!S.health?.ready) return toast(t("prev.loading"), { err: true });
  const url = `${vpath(id)}/preview?lang=${encodeURIComponent(S.doc.language)}`;
  if (previewAudio.dataset.id === id && !previewAudio.paused) { previewAudio.pause(); return; }
  btn && (btn.textContent = "…");
  try {
    const r = await fetch(url, { headers: { "X-UI-Lang": UI_LANG } });
    if (!r.ok) throw new Error((await r.json()).detail || r.statusText);
    const blob = await r.blob();
    previewAudio.src = URL.createObjectURL(blob);
    previewAudio.dataset.id = id;
    await previewAudio.play();
  } catch (err) { toast(t("prev.failed", { e: err.message }), { err: true }); }
  finally { btn && (btn.textContent = "▶"); }
}

// ------------------------------------------------------------------ voice drawer
function openDrawer(slot) {
  S.drawerSlot = slot;
  $("#drawer").classList.remove("hidden");
  renderDrawer();
  $("#voiceSearch").focus();
}
function closeDrawer() { $("#drawer").classList.add("hidden"); S.drawerSlot = null; }

function filterBar(container, onChange) {
  const langs = ["multi", ...(S.health?.languages || [])];
  const sel = (key, label, options, fmt = (x) => x) => `<select data-f="${key}"><option value="">${esc(label)}</option>${options.map((o) => `<option value="${esc(o)}" ${S.filters[key] === o ? "selected" : ""}>${esc(fmt(o))}</option>`).join("")}</select>`;
  container.innerHTML = sel("language", t("f.allLangs"), langs, langName) + sel("gender", t("f.allGenders"), GENDERS, val) +
    sel("pitch", t("f.allPitches"), PITCHES, val) + sel("use_case", t("f.allUses"), USE_CASES, val) +
    sel("kind", t("f.allKinds"), KIND_KEYS, kindName) +
    `<label><input type="checkbox" data-f="fav" ${S.filters.fav ? "checked" : ""}> ${esc(t("f.favs"))}</label>`;
  container.onchange = (e) => {
    const k = e.target.dataset.f; if (!k) return;
    S.filters[k] = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    onChange();
  };
}
function filteredVoices() {
  const f = S.filters, q = f.q.trim().toLowerCase();
  return S.voices.filter((v) =>
    (!q || `${v.name} ${v.name_en || ""} ${v.description} ${v.description_en || ""} ${v.use_case} ${val(v.use_case)} ${v.gender} ${val(v.gender)}`.toLowerCase().includes(q)) &&
    (!f.language || v.language === f.language || v.language === "multi") &&
    (!f.gender || v.gender === f.gender) && (!f.pitch || v.pitch === f.pitch) &&
    (!f.use_case || v.use_case === f.use_case) && (!f.kind || v.kind === f.kind) && (!f.fav || v.favorite));
}
function renderDrawer() {
  const cur = voiceById(S.doc.speakers[S.drawerSlot]);
  $("#drawerTitle").textContent = t("drawer.title", { n: S.drawerSlot });
  $("#curVoiceName").textContent = vName(cur) || "—";
  $("#curVoicePlay").onclick = () => cur && playPreview(cur.id, $("#curVoicePlay"));
  filterBar($("#drawerFilters"), renderDrawerList);
  renderDrawerList();
}
function renderDrawerList() {
  const list = filteredVoices();
  const groups = new Map();
  const add = (k, v) => (groups.get(k) || groups.set(k, []).get(k)).push(v);
  list.forEach((v) => {
    if (v.favorite) add(t("grp.favs"), v);
    if (v.kind === "persona") add(t("grp.personas"), v);
    else if (v.kind !== "studio") add(t("grp.mine"), v);
    else if (v.use_case) add(val(v.use_case), v);
    else add(v.gender === "Féminin" ? t("grp.studioF") : v.gender === "Masculin" ? t("grp.studioM") : t("grp.studio"), v);
  });
  const selId = S.doc.speakers[S.drawerSlot];
  $("#voiceList").innerHTML = list.length ? [...groups].map(([g, vs]) => `<div class="group-title">${esc(g)} · ${vs.length}</div>` + vs.map((v) => voiceRow(v, v.id === selId)).join("")).join("")
    : `<div class="empty">${esc(t("empty.voices"))}</div>`;
}
function voiceRow(v, sel) {
  return `<div class="v-row ${sel ? "sel" : ""}" data-pick="${esc(v.id)}">${avatar(v)}
    <div><b>${esc(vName(v))}</b>${v.kind !== "studio" ? `<span class="kind">${esc(kindName(v.kind))}</span>` : ""}<small>${esc(voiceSub(v) || "—")}</small></div>
    <div class="acts">
      <button class="icon-btn fav ${v.favorite ? "on" : ""}" data-fav="${esc(v.id)}" title="${esc(t("v.fav"))}">${v.favorite ? "♥" : "♡"}</button>
      <button class="icon-btn" data-edit="${esc(v.id)}" title="${esc(t("v.edit"))}">✎</button>
      <button class="icon-btn" data-preview="${esc(v.id)}" title="${esc(t("common.listen"))}">▶</button>
    </div></div>`;
}
$("#voiceSearch").addEventListener("input", (e) => { S.filters.q = e.target.value; renderDrawerList(); });
$("#voiceList").addEventListener("click", voiceListClick);
function voiceListClick(e) {
  const fav = e.target.closest("[data-fav]"), edit = e.target.closest("[data-edit]"), pick = e.target.closest("[data-pick]");
  if (fav) return toggleFav(fav.dataset.fav);
  if (edit) return openEditVoice(edit.dataset.edit);
  if (e.target.closest("[data-preview]")) return;
  if (pick && S.drawerSlot) { S.doc.speakers[S.drawerSlot] = pick.dataset.pick; renderAll(); }
}
async function toggleFav(id) {
  const v = voiceById(id); if (!v) return;
  await api(vpath(id), { method: "PATCH", json: { favorite: !v.favorite } });
  v.favorite = !v.favorite;
  renderAll();
}

// ------------------------------------------------------------------ Voices page
function renderVoicePage() {
  filterBar($("#pageFilters"), renderVoiceGrid);
  renderVoiceGrid();
}
function renderVoiceGrid() {
  const list = filteredVoices().sort(byRank);
  $("#voiceGrid").innerHTML = list.length ? list.map((v) => `<div class="card">${avatar(v)}
      <h3>${esc(vName(v))}${v.kind !== "studio" ? `<span class="kind">${esc(kindName(v.kind))}</span>` : ""}</h3><p>${esc(voiceSub(v) || "—")}</p>
      <div class="card-acts">
        <button class="icon-btn" data-preview="${esc(v.id)}" title="${esc(t("common.listen"))}">▶</button>
        <button class="icon-btn fav ${v.favorite ? "on" : ""}" data-fav="${esc(v.id)}" title="${esc(t("v.fav"))}">${v.favorite ? "♥" : "♡"}</button>
        <button class="icon-btn" data-edit="${esc(v.id)}" title="${esc(t("v.edit"))}">✎</button>
        <span class="spacer"></span>
        <button class="btn" data-use-voice="${esc(v.id)}">${esc(t("v.use"))}</button>
      </div></div>`).join("") : `<div class="empty">${esc(t("empty.voices"))}</div>`;
}
$("#voiceGrid").addEventListener("click", (e) => {
  const fav = e.target.closest("[data-fav]"), edit = e.target.closest("[data-edit]");
  if (fav) toggleFav(fav.dataset.fav);
  if (edit) openEditVoice(edit.dataset.edit);
});

// ------------------------------------------------------------------ modals
function openModal(title, html) { $("#modalTitle").textContent = title; $("#modalBody").innerHTML = html; $("#modal").classList.remove("hidden"); }
function closeModal() { $("#modal").classList.add("hidden"); $("#modalBody").innerHTML = ""; stopRecording(); }
$("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") closeModal(); });

const opts = (arr, cur, fmt = (x) => x) => `<option value="">—</option>` + arr.map((o) => `<option value="${esc(o)}" ${o === cur ? "selected" : ""}>${esc(fmt(o))}</option>`).join("");
const metaFields = (v = {}) => `<div class="three">
    <label>${esc(t("m.gender"))}<select name="gender">${opts(GENDERS, v.gender, val)}</select></label>
    <label>${esc(t("m.pitch"))}<select name="pitch">${opts(PITCHES, v.pitch, val)}</select></label>
    <label>${esc(t("m.use"))}<select name="use_case">${opts(USE_CASES, v.use_case, val)}</select></label></div>
  <label>${esc(t("m.lang"))}<select name="language">${["multi", ...(S.health?.languages || [])].map((l) => `<option value="${l}" ${l === (v.language || "multi") ? "selected" : ""}>${esc(langName(l))}</option>`).join("")}</select></label>`;

function openEditVoice(id) {
  const v = voiceById(id); if (!v) return;
  openModal(t("edit.title", { n: vName(v) }), `<form class="form" id="editForm">
    <label>${esc(t("m.name"))}<input name="name" value="${esc(vName(v))}" maxlength="60" required></label>
    <label>${esc(t("m.desc"))}<input name="description" value="${esc(vDesc(v))}" maxlength="140"></label>
    ${metaFields(v)}
    <div class="actions">
      ${v.kind === "clone" || v.kind === "design" ? `<button type="button" class="btn danger" id="delVoice">${esc(t("common.delete"))}</button><span class="spacer"></span>` : ""}
      <button type="button" class="btn" data-close-modal>${esc(t("common.cancel"))}</button><button class="btn primary">${esc(t("common.save"))}</button></div></form>`);
  $("#editForm").onsubmit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    try { await api(vpath(id), { method: "PATCH", json: data }); closeModal(); await refreshVoices(); toast(t("toast.voiceUpdated")); }
    catch (err) { toast(err.message, { err: true }); }
  };
  const del = $("#delVoice");
  if (del) del.onclick = async () => {
    if (!del.dataset.armed) { del.dataset.armed = "1"; del.textContent = t("common.confirmDelete"); return; }
    try { await api(vpath(id), { method: "DELETE" }); closeModal(); await refreshVoices(); toast(t("toast.voiceDeleted")); }
    catch (err) { toast(err.message, { err: true }); }
  };
}

function openCreateVoice() {
  if (!S.health?.ready) return toast(t("create.wait"), { err: true });
  openModal(t("create.title"), `<div class="choice-row">
    <button class="choice" id="chDesign"><div class="big">◬</div><h4>${esc(t("create.design"))}</h4><p>${esc(t("create.designDesc"))}</p></button>
    <button class="choice" id="chClone"><div class="big">◎◎</div><h4>${esc(t("create.clone"))}</h4><p>${esc(t("create.cloneDesc"))}</p></button></div>
    <p class="hint" style="margin-top:14px">${esc(t("create.hint"))}</p>`);
  $("#chDesign").onclick = designForm;
  $("#chClone").onclick = cloneForm;
}

function designForm() {
  const bases = S.voices.filter((v) => v.kind !== "design");
  openModal(t("create.design"), `<form class="form" id="designForm">
    <div class="two"><label>${esc(t("m.name"))}<input name="name" maxlength="60" required placeholder="${esc(t("design.namePh"))}"></label>
      <label>${esc(t("design.base"))}<select name="base">${bases.map((v) => `<option value="${esc(v.id)}">${esc(vName(v))}${v.kind === "clone" ? esc(t("design.cloned")) : ""}</option>`).join("")}</select></label></div>
    <label>${esc(t("m.desc"))}<input name="description" maxlength="140" placeholder="${esc(t("design.descPh"))}"></label>
    <div class="two">
      <label class="field"><span>${esc(t("design.pitch"))}</span> <output id="o-ps">0</output><input type="range" name="pitch_shift" min="-6" max="6" step="0.5" value="0"></label>
      <label class="field"><span>${esc(t("design.speed"))}</span> <output id="o-sp">1</output><input type="range" name="speed" min="0.6" max="1.6" step="0.05" value="1"></label></div>
    ${metaFields()}
    <div class="actions"><button type="button" class="btn" id="hearBase">${esc(t("design.hear"))}</button><span class="spacer"></span>
      <button type="button" class="btn" data-close-modal>${esc(t("common.cancel"))}</button><button class="btn primary">${esc(t("design.create"))}</button></div></form>`);
  const f = $("#designForm");
  f.pitch_shift.oninput = () => ($("#o-ps").textContent = f.pitch_shift.value);
  f.speed.oninput = () => ($("#o-sp").textContent = f.speed.value);
  $("#hearBase").onclick = (e) => playPreview(f.base.value, e.currentTarget);
  f.onsubmit = async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    d.pitch_shift = parseFloat(d.pitch_shift); d.speed = parseFloat(d.speed);
    try {
      const v = await api("/api/voices/design", { json: d });
      closeModal(); await refreshVoices(); assignIfDrawer(v.id);
      toast(t("design.created", { n: v.name })); playPreview(v.id);
    } catch (err) { toast(err.message, { err: true }); }
  };
}

let recorder = null, recChunks = [], recStream = null;
function stopRecording() { try { recorder?.state === "recording" && recorder.stop(); } catch {} recStream?.getTracks().forEach((x) => x.stop()); recorder = null; recStream = null; }

function cloneForm() {
  const samples = []; // {name, blob}
  openModal(t("create.clone"), `<form class="form" id="cloneForm">
    <div class="two"><label>${esc(t("m.name"))}<input name="name" maxlength="60" required placeholder="${esc(t("clone.namePh"))}"></label>
      <label>${esc(t("m.desc"))}<input name="description" maxlength="140" placeholder="${esc(t("clone.descPh"))}"></label></div>
    ${metaFields()}
    <div class="drop" id="drop">${esc(t("clone.drop"))}<br>
      <button type="button" class="btn" id="pickFiles" style="margin-top:8px">${esc(t("clone.pick"))}</button>
      <input type="file" id="fileIn" accept="audio/*" multiple hidden>
      <div class="rec-row"><button type="button" class="btn" id="recBtn">${esc(t("clone.rec"))}</button><span id="recInfo" class="hint"></span></div>
      <div class="file-list" id="fileList"></div></div>
    <label class="check"><input type="checkbox" name="consent" required> ${esc(t("clone.consent"))}</label>
    <div class="actions"><button type="button" class="btn" data-close-modal>${esc(t("common.cancel"))}</button><button class="btn primary" id="cloneGo">${esc(t("clone.go"))}</button></div></form>`);

  const list = () => ($("#fileList").innerHTML = samples.map((s, i) => `<div>♪ ${esc(s.name)} <button type="button" class="text-btn" data-rmf="${i}">${esc(t("spk.remove"))}</button></div>`).join(""));
  const addFiles = (files) => { [...files].slice(0, 5 - samples.length).forEach((f) => samples.push({ name: f.name, blob: f })); list(); };
  $("#fileList").onclick = (e) => { const b = e.target.closest("[data-rmf]"); if (b) { samples.splice(+b.dataset.rmf, 1); list(); } };
  $("#pickFiles").onclick = () => $("#fileIn").click();
  $("#fileIn").onchange = (e) => addFiles(e.target.files);
  const drop = $("#drop");
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("over"); };
  drop.ondragleave = () => drop.classList.remove("over");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("over"); addFiles(e.dataTransfer.files); };

  $("#recBtn").onclick = async () => {
    if (recorder) { recorder.stop(); return; }
    try { recStream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch { return toast(t("clone.micDenied"), { err: true }); }
    recChunks = [];
    recorder = new MediaRecorder(recStream);
    const t0 = Date.now();
    const iv = setInterval(() => ($("#recInfo").innerHTML = `<span class="rec-dot" style="display:inline-block"></span> ${esc(t("clone.recInfo", { s: ((Date.now() - t0) / 1000).toFixed(0) }))}`), 300);
    recorder.ondataavailable = (e) => recChunks.push(e.data);
    recorder.onstop = () => {
      clearInterval(iv);
      recStream?.getTracks().forEach((x) => x.stop());
      samples.push({ name: t("clone.recName", { n: samples.length + 1 }), blob: new Blob(recChunks, { type: recorder.mimeType }) });
      recorder = null; $("#recBtn").textContent = t("clone.rec"); $("#recInfo").textContent = ""; list();
    };
    recorder.start();
    $("#recBtn").textContent = t("clone.stop");
  };

  $("#cloneForm").onsubmit = async (e) => {
    e.preventDefault();
    if (!samples.length) return toast(t("clone.needSample"), { err: true });
    const go = $("#cloneGo"); go.disabled = true; go.textContent = t("clone.analyzing");
    try {
      const fd = new FormData(e.target);
      fd.set("consent", "true");
      for (const s of samples) fd.append("files", await toWav(s.blob), s.name.replace(/\.[^.]+$/, "") + ".wav");
      const v = await api("/api/voices/clone", { method: "POST", body: fd });
      closeModal(); await refreshVoices(); assignIfDrawer(v.id);
      toast(t("clone.done", { n: v.name })); playPreview(v.id);
    } catch (err) { toast(t("clone.failed", { e: err.message }), { err: true, ms: 8000 }); go.disabled = false; go.textContent = t("clone.go"); }
  };
}
function assignIfDrawer(id) { if (S.drawerSlot) { S.doc.speakers[S.drawerSlot] = id; renderAll(); } }

// Decode any format the browser can read and re-encode it as 22.05 kHz mono WAV.
async function toWav(blob) {
  const ac = new AudioContext();
  const src = await ac.decodeAudioData(await blob.arrayBuffer());
  ac.close();
  const sr = 22050, len = Math.ceil(src.duration * sr);
  const off = new OfflineAudioContext(1, len, sr);
  const node = off.createBufferSource(); node.buffer = src; node.connect(off.destination); node.start();
  const data = (await off.startRendering()).getChannelData(0);
  const buf = new ArrayBuffer(44 + data.length * 2), v = new DataView(buf);
  const w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF"); v.setUint32(4, 36 + data.length * 2, true); w(8, "WAVE"); w(12, "fmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true);
  v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, data.length * 2, true);
  for (let i = 0; i < data.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, data[i])) * 0x7fff, true);
  return new Blob([buf], { type: "audio/wav" });
}

// "Get code"
$("#btnCode").onclick = () => {
  const body = JSON.stringify(requestBody(), null, 2);
  const origin = location.origin, out = t("code.outfile");
  const snippets = {
    "curl": `curl -X POST ${origin}/api/generate \\\n  -H "Content-Type: application/json" \\\n  -d '${body.replace(/'/g, "'\\''")}'`,
    "PowerShell": `$body = @'\n${body}\n'@\n$r = Invoke-RestMethod -Method Post -Uri "${origin}/api/generate" -ContentType "application/json; charset=utf-8" -Body ([Text.Encoding]::UTF8.GetBytes($body))\nInvoke-WebRequest "${origin}$($r.url)" -OutFile "${out}.wav"`,
    "Python": `import requests\n\nbody = ${body.replace(/\btrue\b/g, "True").replace(/\bfalse\b/g, "False").replace(/\bnull\b/g, "None")}\n\nr = requests.post("${origin}/api/generate", json=body, timeout=600)\nr.raise_for_status()\nres = r.json()\naudio = requests.get("${origin}" + res["url"]).content\nopen("${out}." + res["file"].split(".")[-1], "wb").write(audio)`,
  };
  openModal(t("code.title"), `<div class="tabs">${Object.keys(snippets).map((k, i) => `<button class="${i ? "" : "on"}" data-tab="${k}">${k}</button>`).join("")}
    <span class="spacer"></span><button class="btn" id="copyCode">${esc(t("code.copy"))}</button></div><pre class="code" id="codeBox"></pre>
    <p class="hint">${esc(t("code.hint"))}</p>`);
  let cur = "curl";
  const show = () => { $("#codeBox").textContent = snippets[cur]; $$(".tabs [data-tab]").forEach((b) => b.classList.toggle("on", b.dataset.tab === cur)); };
  $(".tabs").onclick = (e) => { const b = e.target.closest("[data-tab]"); if (b) { cur = b.dataset.tab; show(); } };
  $("#copyCode").onclick = () => navigator.clipboard.writeText(snippets[cur]).then(() => toast(t("code.copied")));
  show();
};

// ------------------------------------------------------------------ history
async function loadHistory() {
  try { S.history = await api("/api/history"); } catch (err) { toast(err.message, { err: true }); }
  const box = $("#historyList");
  if (!S.history.length) { box.innerHTML = `<div class="empty">${esc(t("hist.empty"))}</div>`; return; }
  const locale = UI_LANG === "fr" ? "fr-FR" : "en-US";
  box.innerHTML = S.history.map((h) => {
    const voices = Object.values(h.request?.speakers || {}).map((id) => vName(voiceById(id)) || id.replace(/^[bpc]:/, "")).join(", ");
    return `<div class="h-row" data-h="${h.id}">
      <div><b>${esc(h.title || t("hist.untitled"))}</b>
        <div class="meta">${new Date(h.created * 1000).toLocaleString(locale)} · ${h.duration.toFixed(1)} s · ${esc(langName(h.request?.language) || "")} · ${esc(voices)} · ${esc(t("hist.rendered", { r: h.render_seconds }))}</div></div>
      <div class="acts"><button class="btn" data-reopen="${h.id}">${esc(t("hist.open"))}</button>
        <a class="icon-btn" href="${h.url}" download title="${esc(t("common.download"))}">⤓</a>
        <button class="icon-btn" data-hdel="${h.id}" title="${esc(t("common.delete"))}">✕</button></div>
      <audio controls preload="none" src="${h.url}"></audio></div>`;
  }).join("");
}
$("#historyList").addEventListener("click", async (e) => {
  const re = e.target.closest("[data-reopen]"), del = e.target.closest("[data-hdel]");
  if (re) {
    const h = S.history.find((x) => x.id === re.dataset.reopen); const r = h.request;
    const doc = { title: r.title || h.title, language: r.language, started: true, speakers: { ...r.speakers },
      blocks: r.blocks.map((b) => ({ ...newBlock(b.speaker, b.text, b.style), style_text: b.style_text || "" })) };
    S.settings = { ...S.settings, ...r.settings, format: r.format || "wav" };
    replaceDoc(doc); fillLangs(); showView("studio");
    await loadPlayer(h.url, h.timeline, doc.blocks.map((b) => b.id));
  }
  if (del) {
    if (!del.dataset.armed) { del.dataset.armed = "1"; del.textContent = t("hist.confirm"); del.style.color = "var(--danger)"; return; }
    await api("/api/history/" + del.dataset.hdel, { method: "DELETE" });
    loadHistory();
  }
});

// ------------------------------------------------------------------ startup
applyStatic();
fillLangs();
renderAll();
pollHealth();
