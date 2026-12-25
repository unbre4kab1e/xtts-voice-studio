/* Atelier Voix: UI translations (English / French). */
"use strict";

const I18N = {
  en: {
    "nav.studio": "Studio", "nav.voices": "Voices", "nav.history": "History", "ui.language": "Interface language",
    "status.loading": "Loading model…", "status.ready": "Ready · {dev}", "status.error": "Error: {e}", "status.down": "Server unreachable",
    "model.loading": "loading…",
    "top.untitled": "Untitled", "top.code": "Get code", "top.new": "New dialogue", "top.panel": "Show / hide settings",
    "home.h1": "Give your text a voice.", "home.lede": "XTTS-v2 runs on your machine: nothing leaves your computer.",
    "home.templates": "Dialogue templates", "home.voices": "Explore voices", "home.newDoc": "New dialogue",
    "home.createVoice": "Create a voice", "home.voicesLater": "Voices will appear once the model is loaded.",
    "editor.addBlock": "＋ Add block", "player.play": "Play / pause", "common.download": "Download",
    "run.lang": "Speech language", "run.generate": "Generate", "run.busy": "Generating… {s} s",
    "voices.title": "Voices", "voices.new": "＋ New voice", "history.title": "History",
    "panel.title": "Settings", "panel.reset": "Reset", "panel.resetTitle": "Restore default settings",
    "panel.modelDesc": "Multilingual synthesis (17 languages), studio voices, cloning from a short sample, multi-speaker dialogue.",
    "panel.model": "Model", "set.temperature": "Temperature", "set.speed": "Speed", "set.advanced": "Advanced",
    "set.top_p": "Top P", "set.top_k": "Top K", "set.repetition_penalty": "Repetition penalty",
    "set.length_penalty": "Length penalty", "set.block_gap": "Gap between blocks (s)", "set.format": "Format",
    "panel.speakers": "Speakers", "panel.add": "＋ Add",
    "drawer.title": "Voice for speaker {n}", "drawer.current": "Current voice", "common.listen": "Listen",
    "drawer.search": "Search voices…",
    "block.speaker": "Speaker {n}", "block.style": "Style", "block.styleCustom": "Custom style", "block.styleAuto": "{s} (character)",
    "block.expression": "+ Expression", "block.play": "Render this block only", "block.mic": "Dictate (browser speech recognition)",
    "block.up": "Move up", "block.down": "Move down", "block.del": "Delete block",
    "block.placeholder": "Type the text to speak… Type “<” to insert a pause or an expression.",
    "block.note": "Direction: {s}",
    "menu.noVoice": "no voice", "menu.newSpeaker": "＋ New speaker", "menu.changeVoice": "Change voice for speaker {n}…",
    "style.placeholder": "Describe the delivery: tone, mood, pace… (e.g. slow and deep)",
    "style.hint": "Recognized words: slow, fast, whisper, deep, high, energetic, sad, loud, soft.",
    "style.none": "No preset",
    "tag.silence": "Silence", "tag.sound": "Sound: data/sfx/{f}",
    "tag.missing": "XTTS can't make this sound: add data/sfx/{f}.wav to insert it",
    "dict.unavailable": "Dictation isn't available in this browser.", "dict.error": "Dictation: {e}",
    "dict.started": "Dictating… click 🎙 again to stop.",
    "spk.choose": "Choose a voice", "spk.remove": "remove", "spk.removeUsed": "Its blocks will move to speaker 1", "spk.removeTitle": "Remove",
    "toast.reset": "Default settings restored.", "toast.newDoc": "New dialogue created.", "toast.undo": "Go back",
    "gen.noText": "Write some text first.", "gen.noVoice": "Pick a voice for speaker {n}.", "gen.blockTitle": "Block {n} — {t}",
    "gen.ready": "Audio ready: {d} s, rendered in {r} s.", "gen.failed": "Generation failed: {e}",
    "prev.loading": "The model is still loading.", "prev.failed": "Preview failed: {e}",
    "f.allLangs": "All languages", "f.allGenders": "All genders", "f.allPitches": "All pitches", "f.allUses": "All use cases",
    "f.allKinds": "All types", "f.favs": "Favorites",
    "grp.favs": "Favorites", "grp.personas": "Characters", "grp.mine": "My voices", "grp.studioF": "Studio · female voices",
    "grp.studioM": "Studio · male voices", "grp.studio": "Studio", "empty.voices": "No matching voices.",
    "v.fav": "Favorite", "v.edit": "Edit", "v.use": "Use",
    "m.gender": "Gender", "m.pitch": "Pitch", "m.use": "Use case", "m.lang": "Main language", "m.name": "Name", "m.desc": "Description",
    "edit.title": "Edit “{n}”", "common.delete": "Delete", "common.confirmDelete": "Confirm delete", "common.cancel": "Cancel",
    "common.save": "Save", "toast.voiceUpdated": "Voice updated.", "toast.voiceDeleted": "Voice deleted.",
    "create.wait": "Wait for the model to load.", "create.title": "Create a voice", "create.design": "Voice design",
    "create.designDesc": "Start from an existing voice and tune its pitch, pace and profile (age, use, tone).",
    "create.clone": "Voice cloning", "create.cloneDesc": "Clone a voice from a short recording: upload a file or record yourself.",
    "create.hint": "XTTS-v2 can't create a timbre from a description alone: design always starts from a base voice.",
    "design.namePh": "e.g. The old lighthouse keeper", "design.base": "Base voice", "design.cloned": " (cloned)",
    "design.descPh": "Age, timbre, accent, pace…", "design.pitch": "Pitch (semitones)", "design.speed": "Pace",
    "design.hear": "▶ Hear base voice", "design.create": "Create voice", "design.created": "Voice “{n}” created.",
    "clone.namePh": "e.g. My voice", "clone.descPh": "e.g. calm, slightly deep",
    "clone.drop": "Drop 1–5 audio files here (6–30 s of clean speech, no music)", "clone.pick": "Choose files",
    "clone.rec": "● Record from mic", "clone.stop": "■ Stop", "clone.recInfo": "{s} s — click to stop", "clone.recName": "recording-{n}.webm",
    "clone.consent": "I confirm this is my own voice, or that the person recorded gave me explicit permission to clone it.",
    "clone.go": "Clone voice", "clone.analyzing": "Analyzing voice…", "clone.needSample": "Add at least one sample.",
    "clone.micDenied": "Microphone access denied.", "clone.done": "Voice “{n}” cloned.", "clone.failed": "Cloning failed: {e}",
    "code.title": "Get code", "code.copy": "Copy", "code.hint": "The API runs on your machine (127.0.0.1); no key needed.",
    "code.copied": "Code copied.", "code.outfile": "output",
    "hist.empty": "No renders yet.", "hist.untitled": "Untitled", "hist.rendered": "rendered in {r} s", "hist.open": "Open", "hist.confirm": "Confirm?",
  },
  fr: {
    "nav.studio": "Studio", "nav.voices": "Voix", "nav.history": "Historique", "ui.language": "Langue de l'interface",
    "status.loading": "Chargement du modèle…", "status.ready": "Prêt · {dev}", "status.error": "Erreur : {e}", "status.down": "Serveur injoignable",
    "model.loading": "chargement…",
    "top.untitled": "Sans titre", "top.code": "Obtenir le code", "top.new": "Nouveau dialogue", "top.panel": "Afficher / masquer les réglages",
    "home.h1": "Donne une voix à ton texte.", "home.lede": "XTTS-v2 tourne sur ta machine : rien ne quitte ton ordinateur.",
    "home.templates": "Modèles de dialogue", "home.voices": "Explorer les voix", "home.newDoc": "Nouveau dialogue",
    "home.createVoice": "Créer une voix", "home.voicesLater": "Les voix apparaîtront quand le modèle sera chargé.",
    "editor.addBlock": "＋ Ajouter un bloc", "player.play": "Lecture / pause", "common.download": "Télécharger",
    "run.lang": "Langue de lecture", "run.generate": "Générer", "run.busy": "Génération… {s} s",
    "voices.title": "Voix", "voices.new": "＋ Nouvelle voix", "history.title": "Historique",
    "panel.title": "Réglages", "panel.reset": "Réinitialiser", "panel.resetTitle": "Rétablir les réglages par défaut",
    "panel.modelDesc": "Synthèse multilingue (17 langues), voix studio, clonage à partir d'un court échantillon, dialogues à plusieurs intervenants.",
    "panel.model": "Modèle", "set.temperature": "Température", "set.speed": "Vitesse", "set.advanced": "Avancé",
    "set.top_p": "Top P", "set.top_k": "Top K", "set.repetition_penalty": "Pénalité de répétition",
    "set.length_penalty": "Pénalité de longueur", "set.block_gap": "Silence entre blocs (s)", "set.format": "Format",
    "panel.speakers": "Intervenants", "panel.add": "＋ Ajouter",
    "drawer.title": "Voix de l'intervenant {n}", "drawer.current": "Voix actuelle", "common.listen": "Écouter",
    "drawer.search": "Rechercher une voix…",
    "block.speaker": "Intervenant {n}", "block.style": "Style", "block.styleCustom": "Style perso", "block.styleAuto": "{s} (personnage)",
    "block.expression": "+ Expression", "block.play": "Générer ce bloc seul", "block.mic": "Dicter (reconnaissance vocale du navigateur)",
    "block.up": "Monter", "block.down": "Descendre", "block.del": "Supprimer le bloc",
    "block.placeholder": "Écris le texte à dire… Tape « < » pour insérer une pause ou une expression.",
    "block.note": "Consigne : {s}",
    "menu.noVoice": "aucune voix", "menu.newSpeaker": "＋ Nouvel intervenant", "menu.changeVoice": "Changer la voix de l'intervenant {n}…",
    "style.placeholder": "Décris le style : ton, humeur, rythme… (ex. lent et grave)",
    "style.hint": "Mots reconnus : lent, rapide, chuchoté, grave, aigu, énergique, triste, fort, doux.",
    "style.none": "Aucun préréglage",
    "tag.silence": "Silence", "tag.sound": "Son : data/sfx/{f}",
    "tag.missing": "XTTS ne produit pas ce son : ajoute data/sfx/{f}.wav pour l'insérer",
    "dict.unavailable": "La dictée n'est pas disponible dans ce navigateur.", "dict.error": "Dictée : {e}",
    "dict.started": "Dictée en cours… clique à nouveau sur 🎙 pour arrêter.",
    "spk.choose": "Choisir une voix", "spk.remove": "retirer", "spk.removeUsed": "Les blocs passeront à l'intervenant 1", "spk.removeTitle": "Retirer",
    "toast.reset": "Réglages par défaut rétablis.", "toast.newDoc": "Nouveau dialogue créé.", "toast.undo": "Revenir au précédent",
    "gen.noText": "Écris d'abord un texte.", "gen.noVoice": "Choisis une voix pour l'intervenant {n}.", "gen.blockTitle": "Bloc {n} — {t}",
    "gen.ready": "Audio prêt : {d} s, rendu en {r} s.", "gen.failed": "Échec de la génération : {e}",
    "prev.loading": "Le modèle est encore en chargement.", "prev.failed": "Aperçu impossible : {e}",
    "f.allLangs": "Toutes langues", "f.allGenders": "Tous genres", "f.allPitches": "Toutes hauteurs", "f.allUses": "Tous usages",
    "f.allKinds": "Tous types", "f.favs": "Favoris",
    "grp.favs": "Favoris", "grp.personas": "Personnages", "grp.mine": "Mes voix", "grp.studioF": "Studio · voix féminines",
    "grp.studioM": "Studio · voix masculines", "grp.studio": "Studio", "empty.voices": "Aucune voix ne correspond.",
    "v.fav": "Favori", "v.edit": "Modifier", "v.use": "Utiliser",
    "m.gender": "Genre", "m.pitch": "Hauteur", "m.use": "Usage", "m.lang": "Langue principale", "m.name": "Nom", "m.desc": "Description",
    "edit.title": "Modifier « {n} »", "common.delete": "Supprimer", "common.confirmDelete": "Confirmer la suppression", "common.cancel": "Annuler",
    "common.save": "Enregistrer", "toast.voiceUpdated": "Voix mise à jour.", "toast.voiceDeleted": "Voix supprimée.",
    "create.wait": "Attends que le modèle soit chargé.", "create.title": "Créer une voix", "create.design": "Conception de voix",
    "create.designDesc": "Pars d'une voix existante et règle sa hauteur, son débit et sa fiche (âge, usage, ton).",
    "create.clone": "Réplication de voix", "create.cloneDesc": "Clone une voix à partir d'un court enregistrement : importe un fichier ou enregistre-toi.",
    "create.hint": "XTTS-v2 ne sait pas créer un timbre à partir d'une description seule : la conception part toujours d'une voix de base.",
    "design.namePh": "Ex. Le vieux gardien", "design.base": "Voix de base", "design.cloned": " (clonée)",
    "design.descPh": "Âge, timbre, accent, rythme…", "design.pitch": "Hauteur (demi-tons)", "design.speed": "Débit",
    "design.hear": "▶ Écouter la base", "design.create": "Créer la voix", "design.created": "Voix « {n} » créée.",
    "clone.namePh": "Ex. Ma voix", "clone.descPh": "Ex. posée, légèrement grave",
    "clone.drop": "Glisse ici 1 à 5 fichiers audio (6 à 30 s de parole claire, sans musique)", "clone.pick": "Choisir des fichiers",
    "clone.rec": "● Enregistrer au micro", "clone.stop": "■ Arrêter", "clone.recInfo": "{s} s — clique pour arrêter", "clone.recName": "enregistrement-{n}.webm",
    "clone.consent": "Je confirme que cette voix est la mienne, ou que la personne enregistrée m'a donné son accord explicite pour la cloner.",
    "clone.go": "Cloner la voix", "clone.analyzing": "Analyse de la voix…", "clone.needSample": "Ajoute au moins un échantillon.",
    "clone.micDenied": "Accès au micro refusé.", "clone.done": "Voix « {n} » clonée.", "clone.failed": "Clonage impossible : {e}",
    "code.title": "Obtenir le code", "code.copy": "Copier", "code.hint": "L'API tourne sur ta machine (127.0.0.1) ; aucune clé n'est nécessaire.",
    "code.copied": "Code copié.", "code.outfile": "sortie",
    "hist.empty": "Aucune génération pour l'instant.", "hist.untitled": "Sans titre", "hist.rendered": "rendu {r} s", "hist.open": "Ouvrir", "hist.confirm": "Confirmer ?",
  },
};

// Les métadonnées des voix sont stockées avec des valeurs françaises canoniques ; on les traduit à l'affichage.
const VALUES_EN = {
  "Féminin": "Female", "Masculin": "Male", "Neutre": "Neutral",
  "Très grave": "Very low", "Grave": "Low", "Moyen-grave": "Medium-low", "Moyen": "Medium", "Moyen-aigu": "Medium-high", "Aigu": "High",
  "Narration": "Narration", "Podcast": "Podcast", "Publicité": "Advertising", "Formation": "Training", "Assistant": "Assistant",
  "Jeu vidéo": "Video game", "Méditation": "Meditation", "Service client": "Customer service",
  "Voix studio XTTS-v2": "XTTS-v2 studio voice",
};

const LANG_NAMES = {
  en: { fr: "French", en: "English", es: "Spanish", de: "German", it: "Italian", pt: "Portuguese", pl: "Polish", tr: "Turkish", ru: "Russian", nl: "Dutch", cs: "Czech", ar: "Arabic", "zh-cn": "Chinese", hu: "Hungarian", ko: "Korean", ja: "Japanese", hi: "Hindi", multi: "Multilingual" },
  fr: { fr: "Français", en: "Anglais", es: "Espagnol", de: "Allemand", it: "Italien", pt: "Portugais", pl: "Polonais", tr: "Turc", ru: "Russe", nl: "Néerlandais", cs: "Tchèque", ar: "Arabe", "zh-cn": "Chinois", hu: "Hongrois", ko: "Coréen", ja: "Japonais", hi: "Hindi", multi: "Multilingue" },
};

const KIND_NAMES = {
  en: { persona: "Character", studio: "Studio", clone: "Cloned", design: "Designed" },
  fr: { persona: "Personnage", studio: "Studio", clone: "Clonée", design: "Conçue" },
};

const STYLE_TEXT = {
  en: { neutre: ["Neutral", "Natural reading"], chuchote: ["Whisper", "Low, breathy voice"], amical: ["Friendly", "Warm, slight smile"],
        narration: ["Narration", "Calm, deeper, broad pace"], promo: ["Promo", "Energetic, brisk pace"], podcast: ["Podcast", "Calm and measured"],
        dramatique: ["Dramatic", "Slow, intense, deeper"], energique: ["Energetic", "Fast, higher, upbeat"] },
  fr: { neutre: ["Neutre", "Lecture naturelle"], chuchote: ["Chuchoté", "Voix basse et soufflée"], amical: ["Amical", "Chaleureux, léger sourire"],
        narration: ["Narration", "Posé, plus grave, rythme ample"], promo: ["Promo", "Énergique, rythme soutenu"], podcast: ["Podcast", "Calme et mesuré"],
        dramatique: ["Dramatique", "Lent, intense, plus grave"], energique: ["Énergique", "Rapide, plus aigu, enjoué"] },
};

let UI_LANG = (() => {
  try { const s = localStorage.getItem("av.ui"); if (s === "en" || s === "fr") return s; } catch {}
  return (navigator.language || "en").toLowerCase().startsWith("fr") ? "fr" : "en";
})();

function t(key, params = {}) {
  const s = (I18N[UI_LANG] && I18N[UI_LANG][key]) ?? I18N.en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => (params[k] ?? ""));
}
const val = (v) => (UI_LANG === "en" && v && VALUES_EN[v]) || v || "";
const langName = (code) => LANG_NAMES[UI_LANG][code] || code;
const kindName = (k) => KIND_NAMES[UI_LANG][k] || k;
const styleText = (key) => STYLE_TEXT[UI_LANG][key] || [key, ""];

function applyStatic(root = document) {
  document.documentElement.lang = UI_LANG;
  root.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
  root.querySelectorAll("[data-i18n-title]").forEach((el) => (el.title = t(el.dataset.i18nTitle)));
  root.querySelectorAll("[data-i18n-ph]").forEach((el) => (el.placeholder = t(el.dataset.i18nPh)));
}
function setUiLang(lang) {
  UI_LANG = lang === "fr" ? "fr" : "en";
  try { localStorage.setItem("av.ui", UI_LANG); } catch {}
  applyStatic();
}
