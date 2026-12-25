/* Atelier Voix — interface du studio (sans dépendance). */
"use strict";

// ------------------------------------------------------------------ constantes
const DEFAULTS = { temperature: 0.75, speed: 1, top_p: 0.85, top_k: 50, repetition_penalty: 5, length_penalty: 1, block_gap: 0.35, format: "wav" };
const STYLES = [
  { key: "neutre", label: "Neutre", desc: "Lecture naturelle" },
  { key: "chuchote", label: "Chuchoté", desc: "Voix basse et soufflée" },
  { key: "amical", label: "Amical", desc: "Chaleureux, léger sourire" },
  { key: "narration", label: "Narration", desc: "Posé, plus grave, rythme ample" },
  { key: "promo", label: "Promo", desc: "Énergique, rythme soutenu" },
  { key: "podcast", label: "Podcast", desc: "Calme et mesuré" },
  { key: "dramatique", label: "Dramatique", desc: "Lent, intense, plus grave" },
  { key: "energique", label: "Énergique", desc: "Rapide, plus aigu, enjoué" },
];
const PAUSES = ["short pause", "long pause", "breath"];
const EXPRESSIONS = ["laugh", "chuckle", "giggle", "sigh", "gasp", "cough", "sneeze", "yawn", "cry", "sob", "groan", "cheer", "scream", "sniff", "phew", "tsk", "hmm", "throat-clearing"];
const LANGS = { fr: "Français", en: "Anglais", es: "Espagnol", de: "Allemand", it: "Italien", pt: "Portugais", pl: "Polonais", tr: "Turc", ru: "Russe", nl: "Néerlandais", cs: "Tchèque", ar: "Arabe", "zh-cn": "Chinois", hu: "Hongrois", ko: "Coréen", ja: "Japonais", hi: "Hindi", multi: "Multilingue" };
const SPEECH_LOCALE = { fr: "fr-FR", en: "en-US", es: "es-ES", de: "de-DE", it: "it-IT", pt: "pt-PT", pl: "pl-PL", tr: "tr-TR", ru: "ru-RU", nl: "nl-NL", cs: "cs-CZ", ar: "ar-MA", "zh-cn": "zh-CN", hu: "hu-HU", ko: "ko-KR", ja: "ja-JP", hi: "hi-IN" };
const GENDERS = ["Féminin", "Masculin", "Neutre"];
const PITCHES = ["Très grave", "Grave", "Moyen-grave", "Moyen", "Moyen-aigu", "Aigu"];
const USE_CASES = ["Narration", "Podcast", "Publicité", "Formation", "Assistant", "Jeu vidéo", "Méditation", "Service client"];
const KINDS = { persona: "Personnage", studio: "Studio", clone: "Clonée", design: "Conçue" };
const KIND_RANK = { clone: 0, design: 0, persona: 1, studio: 2 };
const byRank = (a, b) => (b.favorite - a.favorite) || (KIND_RANK[a.kind] - KIND_RANK[b.kind]);

const TEMPLATES = [
  { glyph: "☺", title: "Assistant bienveillant", desc: "Un assistant personnel posé et serviable.", blocks: [
    ["1", "amical", "Bonjour ! J'ai regardé ton agenda : deux réunions ce matin, puis un créneau libre à quatorze heures. <short pause> Tu veux que je réserve une table pour le déjeuner ?"]] },
  { glyph: "⚔", title: "La taverne du Corbeau", desc: "Dialogue à deux voix dans un monde médiéval.", blocks: [
    ["1", "dramatique", "Encore un voyageur trempé jusqu'aux os… <short pause> Qu'est-ce qui t'amène si loin des routes ?"],
    ["2", "neutre", "On m'a dit que vous saviez où trouver la tour du nord."],
    ["1", "chuchote", "Parle moins fort. Ici, même les murs écoutent."]] },
  { glyph: "◉", title: "Duo de podcast", desc: "Deux animateurs complices.", blocks: [
    ["1", "promo", "Bienvenue dans un nouvel épisode ! Aujourd'hui, on parle de synthèse vocale qui tourne en local."],
    ["2", "amical", "Et franchement, ce qui m'a bluffé, c'est qu'on peut cloner une voix avec dix secondes d'audio."],
    ["1", "podcast", "Dix secondes ? <short pause> Bon, il va falloir qu'on en parle sérieusement."]] },
  { glyph: "❧", title: "Le conteur", desc: "Narration lente pour histoires du soir.", blocks: [
    ["1", "narration", "Il était une fois, au bord d'une mer que personne n'avait jamais cartographiée, un phare qui s'allumait tout seul. <long pause> Chaque nuit, il éclairait un bateau qui n'arrivait jamais."]] },
  { glyph: "✦", title: "Spot radio", desc: "Voix publicitaire chaleureuse et rythmée.", blocks: [
    ["1", "promo", "Cette semaine seulement, découvrez le nouveau café torréfié à deux pas de chez vous. <short pause> Intense. Doux. Irrésistible."]] },
  { glyph: "▤", title: "Formateur", desc: "Consignes claires, étape par étape.", blocks: [
    ["1", "neutre", "Étape un : ouvrez le panneau de configuration. <short pause> Étape deux : sélectionnez l'onglet sécurité, puis vérifiez que la mise à jour automatique est activée."]] },
  { glyph: "★", title: "Animateur de quiz", desc: "Plateau télé, énergie et suspense.", blocks: [
    ["1", "energique", "Question à mille points ! Quelle est la capitale de l'Australie ?"],
    ["2", "neutre", "Euh… Sydney ?"],
    ["1", "energique", "Ah non ! C'était Canberra ! <short pause> Mais on y croit encore !"]] },
  { glyph: "✎", title: "Professeur patient", desc: "Encourageant, idéal pour l'apprentissage.", blocks: [
    ["1", "amical", "Répète après moi, tranquillement. <long pause> Très bien ! Ta prononciation progresse vraiment, on continue ?"]] },
];

// ------------------------------------------------------------------ état
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Math.random().toString(36).slice(2, 10);

const S = {
  health: null, voices: [], history: [],
  doc: load("av.doc") || emptyDoc(),
  settings: { ...DEFAULTS, ...(load("av.settings") || {}) },
  drawerSlot: null, lastGen: null, busy: false,
  filters: { q: "", language: "", gender: "", pitch: "", use_case: "", kind: "", fav: false },
};

function emptyDoc() {
  return { title: "", language: "fr", started: false, speakers: { 1: null }, blocks: [newBlock("1")] };
}
function newBlock(speaker = "1", text = "", style = null) { return { id: uid(), speaker, text, style, style_text: "" }; }
function load(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }
function save() { localStorage.setItem("av.doc", JSON.stringify(S.doc)); localStorage.setItem("av.settings", JSON.stringify(S.settings)); }

// ------------------------------------------------------------------ API
async function api(path, opts = {}) {
  const init = { ...opts };
  if (opts.json !== undefined) { init.method = init.method || "POST"; init.headers = { "Content-Type": "application/json" }; init.body = JSON.stringify(opts.json); }
  const r = await fetch(path, init);
  if (!r.ok) {
    let msg = r.statusText;
    try { const j = await r.json(); msg = typeof j.detail === "string" ? j.detail : JSON.stringify(j.detail); } catch {}
    throw new Error(msg);
  }
  return r.headers.get("content-type")?.includes("json") ? r.json() : r;
}
const vpath = (id) => "/api/voices/" + encodeURIComponent(id);

// ------------------------------------------------------------------ utilitaires UI
function toast(msg, { err = false, action = null, ms = 4200 } = {}) {
  const t = $("#toast");
  t.className = "toast" + (err ? " err" : "");
  t.innerHTML = esc(msg) + (action ? ` <button class="text-btn" id="toastAct">${esc(action.label)}</button>` : "");
  if (action) $("#toastAct").onclick = () => { action.run(); t.classList.add("hidden"); };
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.add("hidden"), ms);
}
function hue(str) { let h = 0; for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; }
function avatar(v) { const h = hue(v?.name || "?"); return `<span class="avatar" style="background:conic-gradient(from ${h}deg, hsl(${h} 70% 62%), hsl(${(h + 70) % 360} 60% 40%), hsl(${h} 70% 62%))"></span>`; }
const slotColor = (slot) => `var(--s${((Number(slot) - 1) % 6) + 1})`;
const voiceById = (id) => S.voices.find((v) => v.id === id);
const fmtTime = (s) => { s = Math.max(0, s || 0); return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`; };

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

// ------------------------------------------------------------------ moteur / statut
async function pollHealth() {
  try {
    const h = await api("/api/health");
    const first = !S.health?.ready && h.ready;
    S.health = h;
    const st = $("#engineStatus");
    if (h.error) { st.className = "status error"; $(".txt", st).textContent = "Erreur : " + h.error; }
    else if (h.ready) { st.className = "status ready"; $(".txt", st).textContent = `Prêt · ${h.gpu || h.device.toUpperCase()}`; }
    else { st.className = "status loading"; $(".txt", st).textContent = "Chargement du modèle…"; }
    $("#modelDevice").textContent = h.ready ? `xtts_v2 · ${h.device}${h.gpu ? " · " + h.gpu : ""}` : "chargement…";
    $("#runBtn").disabled = !h.ready || S.busy;
    if (first) { fillLangs(); await refreshVoices(); }
    setTimeout(pollHealth, h.ready ? 30000 : 2000);
  } catch {
    const st = $("#engineStatus");
    st.className = "status error"; $(".txt", st).textContent = "Serveur injoignable";
    setTimeout(pollHealth, 3000);
  }
}

function fillLangs() {
  const langs = S.health?.languages?.length ? S.health.languages : Object.keys(LANGS).filter((l) => l !== "multi");
  $("#lang").innerHTML = langs.map((l) => `<option value="${l}">${LANGS[l] || l}</option>`).join("");
  if (!langs.includes(S.doc.language)) S.doc.language = langs.includes("fr") ? "fr" : langs[0];
  $("#lang").value = S.doc.language;
}

async function refreshVoices() {
  S.voices = await api("/api/voices");
  // voix par défaut pour les intervenants sans voix
  Object.keys(S.doc.speakers).forEach((slot, i) => {
    if (!voiceById(S.doc.speakers[slot])) S.doc.speakers[slot] = defaultVoice(i);
  });
  renderAll();
}

function defaultVoice(i = 0) {
  const fem = S.voices.filter((v) => v.gender === "Féminin");
  const mas = S.voices.filter((v) => v.gender === "Masculin");
  const pref = i % 2 === 0 ? (voiceById("b:Ana Florence") || fem[0]) : (voiceById("b:Damien Black") || mas[0]);
  return (pref || S.voices[i % Math.max(1, S.voices.length)] || {}).id || null;
}

// ------------------------------------------------------------------ rendu général
function renderAll() {
  if (S.voices.length) Object.keys(S.doc.speakers).forEach((slot, i) => { if (!voiceById(S.doc.speakers[slot])) S.doc.speakers[slot] = defaultVoice(i); });
  renderHome();
  renderEditor();
  renderSpeakers();
  renderSettings();
  if ($("#view-voices").classList.contains("active")) renderVoicePage();
  if (!$("#drawer").classList.contains("hidden")) renderDrawer();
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

// ------------------------------------------------------------------ accueil
function renderHome() {
  const started = S.doc.started;
  $("#home").classList.toggle("hidden", started);
  $("#editor").classList.toggle("hidden", !started);
  $("#docTitle").value = S.doc.title || "";
  if (started) return;

  $("#tplRail").innerHTML = `<button class="card new" data-new-doc><span class="plus">＋</span>Nouveau dialogue</button>` +
    TEMPLATES.map((t, i) => `<button class="card" data-tpl="${i}"><span class="glyph">${t.glyph}</span><h3>${esc(t.title)}</h3><p>${esc(t.desc)}</p></button>`).join("");

  // personnages + voix perso et favorites ; les 58 voix studio restent dans le tiroir et la page Voix
  const vs = S.voices.filter((v) => v.kind !== "studio" || v.favorite).sort(byRank);
  $("#voiceRail").innerHTML = `<button class="card new" data-open-create><span class="plus">＋</span>Créer une voix</button>` +
    (vs.length ? vs.map((v) => `<div class="card" role="button" tabindex="0" data-use-voice="${esc(v.id)}">${avatar(v)}
        <button class="icon-btn mini-play" data-preview="${esc(v.id)}" title="Écouter">▶</button>
        <h3>${esc(v.name)}</h3><p>${esc(v.kind === "persona" ? v.description : voiceSub(v))}</p></div>`).join("")
      : `<div class="card"><p>Les voix apparaîtront quand le modèle sera chargé.</p></div>`);
}
function voiceSub(v) { return [v.description, v.gender, v.pitch, v.use_case].filter(Boolean).join(" · "); }

function startFromTemplate(t) {
  const doc = emptyDoc();
  doc.started = true;
  doc.title = t.title;
  doc.language = S.doc.language || "fr";
  const slots = [...new Set(t.blocks.map((b) => b[0]))];
  doc.speakers = {};
  slots.forEach((s, i) => (doc.speakers[s] = defaultVoice(i)));
  doc.blocks = t.blocks.map(([sp, style, text]) => newBlock(sp, text, style === "neutre" ? null : style));
  replaceDoc(doc);
}
function startWithVoice(id) {
  const doc = emptyDoc();
  doc.started = true;
  doc.language = S.doc.language || "fr";
  doc.speakers = { 1: id };
  replaceDoc(doc);
  showView("studio");
  setTimeout(() => $(".block textarea")?.focus(), 50);
}
function replaceDoc(doc) {
  const prev = S.doc;
  S.doc = doc;
  renderAll();
  if (prev.started && prev.blocks.some((b) => b.text.trim())) {
    toast("Nouveau dialogue créé.", { action: { label: "Revenir au précédent", run: () => { S.doc = prev; renderAll(); } } });
  }
}

document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-tpl],[data-new-doc],[data-use-voice],[data-preview],[data-open-create],[data-close-drawer],[data-close-modal],.rail-nav");
  if (!t) return;
  if (t.matches("[data-preview]")) { e.stopPropagation(); playPreview(t.dataset.preview, t); return; }
  if (t.matches("[data-tpl]")) startFromTemplate(TEMPLATES[+t.dataset.tpl]);
  else if (t.matches("[data-new-doc]")) { const d = emptyDoc(); d.started = true; d.language = S.doc.language; d.speakers = { 1: defaultVoice(0) }; replaceDoc(d); }
  else if (t.matches("[data-use-voice]")) startWithVoice(t.dataset.useVoice);
  else if (t.matches("[data-open-create]")) openCreateVoice();
  else if (t.matches("[data-close-drawer]")) closeDrawer();
  else if (t.matches("[data-close-modal]")) closeModal();
  else if (t.matches(".rail-nav")) $("#" + t.dataset.rail).scrollBy({ left: +t.dataset.dir * 540, behavior: "smooth" });
});

// ------------------------------------------------------------------ éditeur de blocs
function renderEditor() {
  if (!S.doc.started) return;
  const wrap = $("#blocks");
  wrap.innerHTML = S.doc.blocks.map((b, i) => blockHTML(b, i)).join("");
  $$(".block textarea", wrap).forEach(autosize);
}

function blockHTML(b, i) {
  const v = voiceById(S.doc.speakers[b.speaker]);
  const st = STYLES.find((s) => s.key === b.style);
  const auto = !st && !b.style_text && v?.kind === "persona" ? STYLES.find((s) => s.key === v.style) : null;
  const styleLbl = st ? st.label : b.style_text ? "Style perso" : auto ? `${auto.label} (personnage)` : "Style";
  const n = S.doc.blocks.length;
  return `<div class="block" data-id="${b.id}">
    <div class="block-bar">
      <span class="chip" data-menu="speaker" role="button" tabindex="0"><span class="sw" style="background:${slotColor(b.speaker)}"></span>Intervenant ${esc(b.speaker)} · ${esc(v?.name || "—")} ▾</span>
      <span class="chip ${st || b.style_text ? "on" : ""}" data-menu="style" role="button" tabindex="0">${esc(styleLbl)} ▾</span>
      <span class="chip" data-act="tags" role="button" tabindex="0">‹›&nbsp;+ Expression</span>
      <div class="tag-strip hidden"></div>
      <span class="spacer"></span>
      <button class="icon-btn" data-act="play" title="Générer ce bloc seul">▷</button>
      <button class="icon-btn" data-act="mic" title="Dicter (reconnaissance vocale du navigateur)">🎙</button>
      <button class="icon-btn" data-act="up" title="Monter" ${i === 0 ? "disabled" : ""}>↑</button>
      <button class="icon-btn" data-act="down" title="Descendre" ${i === n - 1 ? "disabled" : ""}>↓</button>
      <button class="icon-btn" data-act="del" title="Supprimer le bloc" ${n === 1 ? "disabled" : ""}>✕</button>
    </div>
    <textarea placeholder="Écris le texte à dire… Tape « < » pour insérer une pause ou une expression." rows="2">${esc(b.text)}</textarea>
    ${b.style_text ? `<div class="style-note">Consigne : ${esc(b.style_text)}</div>` : ""}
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
      Intervenant ${s}<small>${esc(v?.name || "aucune voix")}</small></button>`;
  }).join("") + `<button class="item" data-slot="new">＋ Nouvel intervenant</button>
     <button class="item" data-slot="voice">Changer la voix de l'intervenant ${esc(b.speaker)}…</button>`, (m) => {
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
  openMenu(anchor, `<textarea placeholder="Décris le style : ton, humeur, rythme… (ex. lent et grave)">${esc(b.style_text)}</textarea>
    <div class="hint" style="padding:0 4px 6px">Mots reconnus : lent, rapide, chuchoté, grave, aigu, énergique, triste, fort, doux.</div>
    <button class="item ${!b.style ? "sel" : ""}" data-style="">Aucun préréglage</button>` +
    STYLES.filter((s) => s.key !== "neutre").map((s) => `<button class="item ${b.style === s.key ? "sel" : ""}" data-style="${s.key}">${s.label}<small>${s.desc}</small></button>`).join(""), (m) => {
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
  const fileName = (t) => t.replace(/[^a-z0-9_-]+/g, "-");
  strip.innerHTML =
    PAUSES.map((t) => `<button class="tag live" data-tag="${t}" title="Silence">${t}</button>`).join("") +
    [...sfx].filter((t) => !EXPRESSIONS.includes(t)).map((t) => `<button class="tag live" data-tag="${esc(t)}" title="Son : data/sfx/${esc(t)}">${esc(t)}</button>`).join("") +
    EXPRESSIONS.map((t) => sfx.has(fileName(t))
      ? `<button class="tag live" data-tag="${t}" title="Son : data/sfx/${fileName(t)}">${t}</button>`
      : `<button class="tag dim" data-tag="${t}" title="XTTS ne produit pas ce son : ajoute data/sfx/${fileName(t)}.wav pour l'insérer">${t}</button>`).join("");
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

// dictée via l'API Web Speech du navigateur
let recog = null;
function dictate(btn, blockEl, b) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return toast("La dictée n'est pas disponible dans ce navigateur.", { err: true });
  if (recog) { recog.stop(); return; }
  recog = new SR();
  recog.lang = SPEECH_LOCALE[S.doc.language] || "fr-FR";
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
  recog.onerror = (ev) => toast("Dictée : " + ev.error, { err: true });
  recog.onend = () => { recog = null; btn.classList.remove("chip", "on"); };
  recog.start();
  toast("Dictée en cours… clique à nouveau sur 🎙 pour arrêter.");
}

// ------------------------------------------------------------------ intervenants (panneau)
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
      <span class="sw" style="background:${slotColor(slot)}"></span><b>${esc(v?.name || "Choisir une voix")}</b><span class="slot">Intervenant ${slot}</span>
      <small>${esc(v ? voiceSub(v) : "")}</small>
      ${slot !== "1" ? `<button class="rm" data-rm="${slot}" title="${used ? "Les blocs passeront à l'intervenant 1" : "Retirer"}">retirer</button>` : ""}</div>`;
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

// ------------------------------------------------------------------ réglages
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
$("#btnReset").onclick = () => { S.settings = { ...DEFAULTS }; renderSettings(); save(); toast("Réglages par défaut rétablis."); };
$("#btnPanel").onclick = () => $("#panel").classList.toggle("collapsed");
$("#lang").onchange = (e) => { S.doc.language = e.target.value; save(); };
$("#docTitle").oninput = (e) => { S.doc.title = e.target.value; save(); };
$("#btnNew").onclick = () => replaceDoc(emptyDoc());

// ------------------------------------------------------------------ génération
async function generate(onlyBlocks = null) {
  if (S.busy || !S.health?.ready) return;
  const blocks = (onlyBlocks || S.doc.blocks).filter((b) => b.text.trim());
  if (!blocks.length) return toast("Écris d'abord un texte.", { err: true });
  const slots = [...new Set(blocks.map((b) => b.speaker))];
  const missing = slots.find((s) => !voiceById(S.doc.speakers[s]));
  if (missing) { openDrawer(missing); return toast(`Choisis une voix pour l'intervenant ${missing}.`, { err: true }); }
  const body = requestBody(blocks);
  if (onlyBlocks) body.title = `Bloc ${S.doc.blocks.indexOf(onlyBlocks[0]) + 1} — ${S.doc.title || blocks[0].text.slice(0, 40)}`;

  S.busy = true;
  const btn = $("#runBtn"); btn.disabled = true; btn.classList.add("busy");
  const t0 = performance.now();
  const tick = setInterval(() => (btn.textContent = `Génération… ${((performance.now() - t0) / 1000).toFixed(0)} s`), 250);
  try {
    const res = await api("/api/generate", { json: body });
    S.lastGen = { ...res, blockIds: blocks.map((b) => b.id) };
    await loadPlayer(res.url, res.timeline, S.lastGen.blockIds);
    $("#audio").play().catch(() => {});
    toast(`Audio prêt : ${res.duration.toFixed(1)} s, rendu en ${res.render_seconds} s.`);
  } catch (err) {
    toast("Échec de la génération : " + err.message, { err: true, ms: 8000 });
  } finally {
    clearInterval(tick);
    S.busy = false; btn.classList.remove("busy"); btn.disabled = !S.health?.ready;
    btn.innerHTML = "Générer <kbd>Ctrl ↵</kbd>";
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

// ------------------------------------------------------------------ lecteur + forme d'onde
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
    $("#lanes").innerHTML = tl.map((t) => `<span style="left:${(t.start / dur) * 100}%;width:${((t.end - t.start) / dur) * 100}%;background:${slotColor(t.speaker)}"></span>`).join("");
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
  const cur = timeline.find((t) => audioEl.currentTime >= t.start && audioEl.currentTime < t.end);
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

// aperçu d'une voix
const previewAudio = new Audio();
async function playPreview(id, btn) {
  if (!S.health?.ready) return toast("Le modèle est encore en chargement.", { err: true });
  const url = `${vpath(id)}/preview?lang=${encodeURIComponent(S.doc.language)}`;
  if (previewAudio.dataset.id === id && !previewAudio.paused) { previewAudio.pause(); return; }
  btn && (btn.textContent = "…");
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error((await r.json()).detail || r.statusText);
    const blob = await r.blob();
    previewAudio.src = URL.createObjectURL(blob);
    previewAudio.dataset.id = id;
    await previewAudio.play();
  } catch (err) { toast("Aperçu impossible : " + err.message, { err: true }); }
  finally { btn && (btn.textContent = "▶"); }
}

// ------------------------------------------------------------------ tiroir des voix
function openDrawer(slot) {
  S.drawerSlot = slot;
  $("#drawer").classList.remove("hidden");
  $("#drawerTitle").textContent = `Voix de l'intervenant ${slot}`;
  renderDrawer();
  $("#voiceSearch").focus();
}
function closeDrawer() { $("#drawer").classList.add("hidden"); S.drawerSlot = null; }

function filterBar(container, onChange) {
  const langs = ["multi", ...(S.health?.languages || [])];
  const sel = (key, label, opts, fmt = (x) => x) => `<select data-f="${key}"><option value="">${label}</option>${opts.map((o) => `<option value="${esc(o)}" ${S.filters[key] === o ? "selected" : ""}>${esc(fmt(o))}</option>`).join("")}</select>`;
  container.innerHTML = sel("language", "Toutes langues", langs, (l) => LANGS[l] || l) + sel("gender", "Tous genres", GENDERS) +
    sel("pitch", "Toutes hauteurs", PITCHES) + sel("use_case", "Tous usages", USE_CASES) +
    sel("kind", "Tous types", Object.keys(KINDS), (k) => KINDS[k]) +
    `<label><input type="checkbox" data-f="fav" ${S.filters.fav ? "checked" : ""}> Favoris</label>`;
  container.onchange = (e) => {
    const k = e.target.dataset.f; if (!k) return;
    S.filters[k] = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    onChange();
  };
}
function filteredVoices() {
  const f = S.filters, q = f.q.trim().toLowerCase();
  return S.voices.filter((v) =>
    (!q || `${v.name} ${v.description} ${v.use_case} ${v.gender}`.toLowerCase().includes(q)) &&
    (!f.language || v.language === f.language || v.language === "multi") &&
    (!f.gender || v.gender === f.gender) && (!f.pitch || v.pitch === f.pitch) &&
    (!f.use_case || v.use_case === f.use_case) && (!f.kind || v.kind === f.kind) && (!f.fav || v.favorite));
}
function renderDrawer() {
  const cur = voiceById(S.doc.speakers[S.drawerSlot]);
  $("#curVoiceName").textContent = cur?.name || "—";
  $("#curVoicePlay").onclick = () => cur && playPreview(cur.id, $("#curVoicePlay"));
  filterBar($("#drawerFilters"), renderDrawerList);
  renderDrawerList();
}
function renderDrawerList() {
  const list = filteredVoices();
  const groups = new Map();
  const add = (k, v) => (groups.get(k) || groups.set(k, []).get(k)).push(v);
  list.forEach((v) => {
    if (v.favorite) add("Favoris", v);
    if (v.kind === "persona") add("Personnages", v);
    else if (v.kind !== "studio") add("Mes voix", v);
    else if (v.use_case) add(v.use_case, v);
    else add(v.gender === "Féminin" ? "Studio · voix féminines" : v.gender === "Masculin" ? "Studio · voix masculines" : "Studio", v);
  });
  const selId = S.doc.speakers[S.drawerSlot];
  $("#voiceList").innerHTML = list.length ? [...groups].map(([g, vs]) => `<div class="group-title">${esc(g)} · ${vs.length}</div>` + vs.map((v) => voiceRow(v, v.id === selId)).join("")).join("")
    : `<div class="empty">Aucune voix ne correspond.</div>`;
}
function voiceRow(v, sel) {
  return `<div class="v-row ${sel ? "sel" : ""}" data-pick="${esc(v.id)}">${avatar(v)}
    <div><b>${esc(v.name)}</b>${v.kind !== "studio" ? `<span class="kind">${KINDS[v.kind]}</span>` : ""}<small>${esc(voiceSub(v) || "—")}</small></div>
    <div class="acts">
      <button class="icon-btn fav ${v.favorite ? "on" : ""}" data-fav="${esc(v.id)}" title="Favori">${v.favorite ? "♥" : "♡"}</button>
      <button class="icon-btn" data-edit="${esc(v.id)}" title="Modifier">✎</button>
      <button class="icon-btn" data-preview="${esc(v.id)}" title="Écouter">▶</button>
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

// ------------------------------------------------------------------ page Voix
function renderVoicePage() {
  filterBar($("#pageFilters"), renderVoiceGrid);
  renderVoiceGrid();
}
function renderVoiceGrid() {
  const list = filteredVoices().sort(byRank);
  $("#voiceGrid").innerHTML = list.length ? list.map((v) => `<div class="card">${avatar(v)}
      <h3>${esc(v.name)}${v.kind !== "studio" ? `<span class="kind">${KINDS[v.kind]}</span>` : ""}</h3><p>${esc(voiceSub(v) || "—")}</p>
      <div class="card-acts">
        <button class="icon-btn" data-preview="${esc(v.id)}" title="Écouter">▶</button>
        <button class="icon-btn fav ${v.favorite ? "on" : ""}" data-fav="${esc(v.id)}" title="Favori">${v.favorite ? "♥" : "♡"}</button>
        <button class="icon-btn" data-edit="${esc(v.id)}" title="Modifier">✎</button>
        <span class="spacer"></span>
        <button class="btn" data-use-voice="${esc(v.id)}">Utiliser</button>
      </div></div>`).join("") : `<div class="empty">Aucune voix ne correspond.</div>`;
}
$("#voiceGrid").addEventListener("click", (e) => {
  const fav = e.target.closest("[data-fav]"), edit = e.target.closest("[data-edit]");
  if (fav) toggleFav(fav.dataset.fav);
  if (edit) openEditVoice(edit.dataset.edit);
});

// ------------------------------------------------------------------ modales
function openModal(title, html) { $("#modalTitle").textContent = title; $("#modalBody").innerHTML = html; $("#modal").classList.remove("hidden"); }
function closeModal() { $("#modal").classList.add("hidden"); $("#modalBody").innerHTML = ""; stopRecording(); }
$("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") closeModal(); });

const opts = (arr, cur, fmt = (x) => x) => `<option value="">—</option>` + arr.map((o) => `<option value="${esc(o)}" ${o === cur ? "selected" : ""}>${esc(fmt(o))}</option>`).join("");
const metaFields = (v = {}) => `<div class="three">
    <label>Genre<select name="gender">${opts(GENDERS, v.gender)}</select></label>
    <label>Hauteur<select name="pitch">${opts(PITCHES, v.pitch)}</select></label>
    <label>Usage<select name="use_case">${opts(USE_CASES, v.use_case)}</select></label></div>
  <label>Langue principale<select name="language">${["multi", ...(S.health?.languages || [])].map((l) => `<option value="${l}" ${l === (v.language || "multi") ? "selected" : ""}>${LANGS[l] || l}</option>`).join("")}</select></label>`;

function openEditVoice(id) {
  const v = voiceById(id); if (!v) return;
  openModal(`Modifier « ${v.name} »`, `<form class="form" id="editForm">
    <label>Nom<input name="name" value="${esc(v.name)}" maxlength="60" required></label>
    <label>Description<input name="description" value="${esc(v.description)}" maxlength="140"></label>
    ${metaFields(v)}
    <div class="actions">
      ${v.kind === "clone" || v.kind === "design" ? `<button type="button" class="btn danger" id="delVoice">Supprimer</button><span class="spacer"></span>` : ""}
      <button type="button" class="btn" data-close-modal>Annuler</button><button class="btn primary">Enregistrer</button></div></form>`);
  $("#editForm").onsubmit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    try { await api(vpath(id), { method: "PATCH", json: data }); closeModal(); await refreshVoices(); toast("Voix mise à jour."); }
    catch (err) { toast(err.message, { err: true }); }
  };
  const del = $("#delVoice");
  if (del) del.onclick = async () => {
    if (!del.dataset.armed) { del.dataset.armed = "1"; del.textContent = "Confirmer la suppression"; return; }
    try { await api(vpath(id), { method: "DELETE" }); closeModal(); await refreshVoices(); toast("Voix supprimée."); }
    catch (err) { toast(err.message, { err: true }); }
  };
}

function openCreateVoice() {
  if (!S.health?.ready) return toast("Attends que le modèle soit chargé.", { err: true });
  openModal("Créer une voix", `<div class="choice-row">
    <button class="choice" id="chDesign"><div class="big">◬</div><h4>Conception de voix</h4><p>Pars d'une voix existante et règle sa hauteur, son débit et sa fiche (âge, usage, ton).</p></button>
    <button class="choice" id="chClone"><div class="big">◎◎</div><h4>Réplication de voix</h4><p>Clone une voix à partir d'un court enregistrement : importe un fichier ou enregistre-toi.</p></button></div>
    <p class="hint" style="margin-top:14px">XTTS-v2 ne sait pas créer un timbre à partir d'une description seule : la conception part toujours d'une voix de base.</p>`);
  $("#chDesign").onclick = designForm;
  $("#chClone").onclick = cloneForm;
}

function designForm() {
  const bases = S.voices.filter((v) => v.kind !== "design");
  openModal("Conception de voix", `<form class="form" id="designForm">
    <div class="two"><label>Nom<input name="name" maxlength="60" required placeholder="Ex. Le vieux gardien"></label>
      <label>Voix de base<select name="base">${bases.map((v) => `<option value="${esc(v.id)}">${esc(v.name)}${v.kind === "clone" ? " (clonée)" : ""}</option>`).join("")}</select></label></div>
    <label>Description<input name="description" maxlength="140" placeholder="Âge, timbre, accent, rythme…"></label>
    <div class="two">
      <label class="field">Hauteur (demi-tons) <output id="o-ps">0</output><input type="range" name="pitch_shift" min="-6" max="6" step="0.5" value="0"></label>
      <label class="field">Débit <output id="o-sp">1</output><input type="range" name="speed" min="0.6" max="1.6" step="0.05" value="1"></label></div>
    ${metaFields()}
    <div class="actions"><button type="button" class="btn" id="hearBase">▶ Écouter la base</button><span class="spacer"></span>
      <button type="button" class="btn" data-close-modal>Annuler</button><button class="btn primary">Créer la voix</button></div></form>`);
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
      toast(`Voix « ${v.name} » créée.`); playPreview(v.id);
    } catch (err) { toast(err.message, { err: true }); }
  };
}

let recorder = null, recChunks = [], recStream = null;
function stopRecording() { try { recorder?.state === "recording" && recorder.stop(); } catch {} recStream?.getTracks().forEach((t) => t.stop()); recorder = null; recStream = null; }

function cloneForm() {
  const samples = []; // {name, blob}
  openModal("Réplication de voix", `<form class="form" id="cloneForm">
    <div class="two"><label>Nom<input name="name" maxlength="60" required placeholder="Ex. Ma voix"></label>
      <label>Description<input name="description" maxlength="140" placeholder="Ex. posée, légèrement grave"></label></div>
    ${metaFields()}
    <div class="drop" id="drop">Glisse ici 1 à 5 fichiers audio (6 à 30 s de parole claire, sans musique)<br>
      <button type="button" class="btn" id="pickFiles" style="margin-top:8px">Choisir des fichiers</button>
      <input type="file" id="fileIn" accept="audio/*" multiple hidden>
      <div class="rec-row"><button type="button" class="btn" id="recBtn">● Enregistrer au micro</button><span id="recInfo" class="hint"></span></div>
      <div class="file-list" id="fileList"></div></div>
    <label class="check"><input type="checkbox" name="consent" required> Je confirme que cette voix est la mienne, ou que la personne enregistrée m'a donné son accord explicite pour la cloner.</label>
    <div class="actions"><button type="button" class="btn" data-close-modal>Annuler</button><button class="btn primary" id="cloneGo">Cloner la voix</button></div></form>`);

  const list = () => ($("#fileList").innerHTML = samples.map((s, i) => `<div>♪ ${esc(s.name)} <button type="button" class="text-btn" data-rmf="${i}">retirer</button></div>`).join(""));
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
    catch { return toast("Accès au micro refusé.", { err: true }); }
    recChunks = [];
    recorder = new MediaRecorder(recStream);
    const t0 = Date.now();
    const iv = setInterval(() => ($("#recInfo").innerHTML = `<span class="rec-dot" style="display:inline-block"></span> ${((Date.now() - t0) / 1000).toFixed(0)} s — clique pour arrêter`), 300);
    recorder.ondataavailable = (e) => recChunks.push(e.data);
    recorder.onstop = () => {
      clearInterval(iv);
      recStream?.getTracks().forEach((t) => t.stop());
      samples.push({ name: `enregistrement-${samples.length + 1}.webm`, blob: new Blob(recChunks, { type: recorder.mimeType }) });
      recorder = null; $("#recBtn").textContent = "● Enregistrer au micro"; $("#recInfo").textContent = ""; list();
    };
    recorder.start();
    $("#recBtn").textContent = "■ Arrêter";
  };

  $("#cloneForm").onsubmit = async (e) => {
    e.preventDefault();
    if (!samples.length) return toast("Ajoute au moins un échantillon.", { err: true });
    const go = $("#cloneGo"); go.disabled = true; go.textContent = "Analyse de la voix…";
    try {
      const fd = new FormData(e.target);
      fd.set("consent", "true");
      for (const s of samples) fd.append("files", await toWav(s.blob), s.name.replace(/\.[^.]+$/, "") + ".wav");
      const v = await api("/api/voices/clone", { method: "POST", body: fd });
      closeModal(); await refreshVoices(); assignIfDrawer(v.id);
      toast(`Voix « ${v.name} » clonée.`); playPreview(v.id);
    } catch (err) { toast("Clonage impossible : " + err.message, { err: true, ms: 8000 }); go.disabled = false; go.textContent = "Cloner la voix"; }
  };
}
function assignIfDrawer(id) { if (S.drawerSlot) { S.doc.speakers[S.drawerSlot] = id; renderAll(); } }

// Décode n'importe quel format lu par le navigateur et le réencode en WAV mono 22,05 kHz.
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

// « Obtenir le code »
$("#btnCode").onclick = () => {
  const body = JSON.stringify(requestBody(), null, 2);
  const origin = location.origin;
  const snippets = {
    "curl": `curl -X POST ${origin}/api/generate \\\n  -H "Content-Type: application/json" \\\n  -d '${body.replace(/'/g, "'\\''")}'`,
    "PowerShell": `$body = @'\n${body}\n'@\n$r = Invoke-RestMethod -Method Post -Uri "${origin}/api/generate" -ContentType "application/json; charset=utf-8" -Body ([Text.Encoding]::UTF8.GetBytes($body))\nInvoke-WebRequest "${origin}$($r.url)" -OutFile "sortie.wav"`,
    "Python": `import requests\n\nbody = ${body.replace(/\btrue\b/g, "True").replace(/\bfalse\b/g, "False").replace(/\bnull\b/g, "None")}\n\nr = requests.post("${origin}/api/generate", json=body, timeout=600)\nr.raise_for_status()\nres = r.json()\naudio = requests.get("${origin}" + res["url"]).content\nopen("sortie." + res["file"].split(".")[-1], "wb").write(audio)`,
  };
  openModal("Obtenir le code", `<div class="tabs">${Object.keys(snippets).map((k, i) => `<button class="${i ? "" : "on"}" data-tab="${k}">${k}</button>`).join("")}
    <span class="spacer"></span><button class="btn" id="copyCode">Copier</button></div><pre class="code" id="codeBox"></pre>
    <p class="hint">L'API tourne sur ta machine (127.0.0.1) ; aucune clé n'est nécessaire.</p>`);
  let cur = "curl";
  const show = () => { $("#codeBox").textContent = snippets[cur]; $$(".tabs [data-tab]").forEach((b) => b.classList.toggle("on", b.dataset.tab === cur)); };
  $(".tabs").onclick = (e) => { const b = e.target.closest("[data-tab]"); if (b) { cur = b.dataset.tab; show(); } };
  $("#copyCode").onclick = () => navigator.clipboard.writeText(snippets[cur]).then(() => toast("Code copié."));
  show();
};

// ------------------------------------------------------------------ historique
async function loadHistory() {
  try { S.history = await api("/api/history"); } catch (err) { toast(err.message, { err: true }); }
  const box = $("#historyList");
  if (!S.history.length) { box.innerHTML = `<div class="empty">Aucune génération pour l'instant.</div>`; return; }
  box.innerHTML = S.history.map((h) => {
    const voices = Object.values(h.request?.speakers || {}).map((id) => voiceById(id)?.name || id.replace(/^b:/, "")).join(", ");
    return `<div class="h-row" data-h="${h.id}">
      <div><b>${esc(h.title || "Sans titre")}</b>
        <div class="meta">${new Date(h.created * 1000).toLocaleString("fr-FR")} · ${h.duration.toFixed(1)} s · ${esc(LANGS[h.request?.language] || "")} · ${esc(voices)} · rendu ${h.render_seconds} s</div></div>
      <div class="acts"><button class="btn" data-reopen="${h.id}">Ouvrir</button>
        <a class="icon-btn" href="${h.url}" download title="Télécharger">⤓</a>
        <button class="icon-btn" data-hdel="${h.id}" title="Supprimer">✕</button></div>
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
    replaceDoc(doc); showView("studio");
    await loadPlayer(h.url, h.timeline, doc.blocks.map((b) => b.id));
  }
  if (del) {
    if (!del.dataset.armed) { del.dataset.armed = "1"; del.textContent = "Confirmer ?"; del.style.color = "var(--danger)"; return; }
    await api("/api/history/" + del.dataset.hdel, { method: "DELETE" });
    loadHistory();
  }
});

// ------------------------------------------------------------------ démarrage
fillLangs();
renderAll();
pollHealth();
