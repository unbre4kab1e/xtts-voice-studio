# Atelier Voix

[English](README.md) · **Français**

Studio de synthèse vocale **100 % local** pour **XTTS-v2** : dialogues à plusieurs voix,
clonage de voix, personnages prêts à l'emploi, styles, pauses, historique et API locale.
Rien ne quitte ta machine : tout tourne sur `127.0.0.1`.

## Installer (Windows 10/11)

1. Télécharge le dépôt (bouton **Code → Download ZIP**, ou `git clone`).
2. Double-clique sur `installer.cmd`. Il :
   - vérifie la machine (Python, carte NVIDIA, mémoire, espace disque, modèle, ffmpeg) ;
   - installe Python 3.12 avec winget s'il manque, après te l'avoir demandé ;
   - crée un environnement `.venv` dans le dossier ;
   - installe PyTorch 2.7.0 (version CUDA 11.8 si une carte NVIDIA est présente, sinon version processeur) et les dépendances de `requirements.txt` ;
   - réutilise un modèle XTTS-v2 déjà présent, ou le télécharge (1,9 Go) après acceptation de la licence CPML ;
   - propose ffmpeg (pour l'export MP3) et un raccourci sur le Bureau.
3. Lance `demarrer.cmd` ou le raccourci.

Options : `installer.cmd -Verifier` (diagnostic seul), `-Cpu`, `-ModelDir "C:\...\xtts_v2"`, `-AccepterTout`.

Prévoir environ 10 Go d'espace libre et 8 Go de RAM. Les pilotes NVIDIA ne sont pas installés par le script.
Pour désinstaller, supprime le dossier (et le raccourci).

Linux / macOS : voir l'installation manuelle dans le [README anglais](README.md#manual-install-linux--macos--windows).

## Lancer

Double-clique sur `demarrer.cmd` : le navigateur s'ouvre sur http://127.0.0.1:7860.
Le modèle met environ 1 min 30 à se charger sur le GPU ; la pastille en bas à gauche
passe au vert quand il est prêt.

- Python utilisé, par ordre de priorité : `XTTS_PYTHON`, puis `config.local.cmd` (écrit par l'installeur), puis `.venv`, puis `%LOCALAPPDATA%\tts\venv`.
- Modèle, par ordre de priorité : `XTTS_MODEL_DIR`, puis `config.local.cmd`, puis `models\xtts_v2`, puis `%LOCALAPPDATA%\tts\tts_models--multilingual--multi-dataset--xtts_v2`.
- Port : `PORT` (7860 par défaut).

## Fonctions

| Fonction | Détail |
|---|---|
| Dialogues par blocs | Un intervenant par bloc, nombre d'intervenants illimité, blocs réordonnables, Ctrl+Entrée pour générer |
| Styles | 8 préréglages et des mots-clés (lent, rapide, chuchoté, grave, aigu…) traduits en débit, hauteur, température et volume. XTTS ne lit pas de consigne en texte libre. |
| Balises | `<short pause>`, `<long pause>` et `<breath>` deviennent des silences. Les autres balises (`<laugh>`…) insèrent `data/sfx/<balise>.wav` si ce fichier existe, et sont ignorées sinon. |
| Réglages | Température, vitesse, top-p, top-k, pénalités, silence entre les blocs, export WAV/MP3 |
| Personnages | 10 personnages définis dans `server/personas.json` (voix studio + hauteur + débit + style par défaut + phrase d'aperçu). Ajoute les tiens, puis redémarre le serveur. |
| Bibliothèque | 58 voix studio XTTS et tes voix ; filtres par langue, genre, hauteur, usage et type ; favoris ; fiches modifiables |
| Création de voix | Réplication : clonage depuis 1 à 5 fichiers ou un enregistrement au micro, avec une case de consentement. Conception : une voix de base avec hauteur et débit réglés (XTTS ne crée pas de timbre à partir d'une description). |
| Dictée | API Web Speech du navigateur (dans Chrome, l'audio de la dictée passe par les serveurs de Google) |
| Obtenir le code | Exemples curl, PowerShell et Python pour l'API locale `/api/generate` |
| Historique | Rendus conservés dans `data/outputs`, que tu peux réouvrir dans le studio |
| Langues de l'interface | Anglais et français, au choix en bas à gauche (`web/i18n.js`) |

## API

`POST /api/generate`
```json
{"language":"fr","speakers":{"1":"b:Ana Florence"},
 "blocks":[{"speaker":"1","text":"Bonjour <short pause> !","style":"amical"}],
 "settings":{"temperature":0.75,"speed":1},"format":"wav"}
```
Autres routes : `GET /api/health`, `GET /api/voices`, `POST /api/voices/clone` (multipart),
`POST /api/voices/design`, `PATCH|DELETE /api/voices/{id}`, `GET /api/voices/{id}/preview`,
`GET|DELETE /api/history`.

## Usage responsable

Ne clone que ta propre voix, ou celle d'une personne qui t'a donné son accord explicite.

## Licence

Code sous licence MIT. Le modèle XTTS-v2, téléchargé par l'installeur, n'est pas inclus :
il est distribué par Coqui sous la [Coqui Public Model License](https://coqui.ai/cpml.txt) (usage non commercial).
