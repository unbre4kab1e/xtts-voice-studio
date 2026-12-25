# Installeur d'Atelier Voix pour Windows (PowerShell 5.1 ou plus).
# Usage : installer.cmd [-Verifier] [-Cpu] [-ModelDir <dossier>] [-AccepterTout]
#   -Verifier      : fait seulement le diagnostic, sans rien modifier
#   -Cpu           : installe torch pour le processeur même si une carte NVIDIA est présente
#   -ModelDir      : utilise un modèle XTTS-v2 déjà présent dans ce dossier
#   -AccepterTout  : répond oui à toutes les questions, y compris la licence du modèle
param(
    [switch]$Verifier,
    [switch]$Cpu,
    [string]$ModelDir = "",
    [switch]$AccepterTout
)
$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Venv = Join-Path $Root ".venv"
$VPy = Join-Path $Venv "Scripts\python.exe"
$LocalModel = Join-Path $Root "models\xtts_v2"
$CoquiModel = Join-Path $env:LOCALAPPDATA "tts\tts_models--multilingual--multi-dataset--xtts_v2"
$ModelFiles = @("config.json", "model.pth", "vocab.json", "speakers_xtts.pth")
$TorchVersion = "2.7.0"

function Etape($t) { Write-Host ""; Write-Host "==> $t" -ForegroundColor Cyan }
function Ok($t) { Write-Host "    OK  $t" -ForegroundColor Green }
function Info($t) { Write-Host "    $t" }
function Avert($t) { Write-Host "    !   $t" -ForegroundColor Yellow }
function Demander($q) {
    if ($AccepterTout) { Info "$q -> oui (-AccepterTout)"; return $true }
    $r = Read-Host "    $q [O/n]"
    return ($r -eq "" -or $r -match '^(o|oui|y|yes)$')
}
function Lancer($exe, [string[]]$arguments, $quoi) {
    & $exe @arguments
    if ($LASTEXITCODE -ne 0) { throw "Échec : $quoi (code $LASTEXITCODE)" }
}
function ModeleComplet($d) {
    if (-not $d -or -not (Test-Path $d)) { return $false }
    foreach ($f in $ModelFiles) { if (-not (Test-Path (Join-Path $d $f))) { return $false } }
    return $true
}
function TrouverPython {
    $cands = New-Object System.Collections.ArrayList
    if (Get-Command py -ErrorAction SilentlyContinue) { foreach ($v in "3.12", "3.11", "3.10") { [void]$cands.Add(@("py", "-$v")) } }
    foreach ($p in @("$env:LOCALAPPDATA\Programs\Python\Python312\python.exe", "$env:LOCALAPPDATA\Programs\Python\Python311\python.exe")) {
        if (Test-Path $p) { [void]$cands.Add(@($p)) }
    }
    if (Get-Command python -ErrorAction SilentlyContinue) { [void]$cands.Add(@("python")) }
    foreach ($c in $cands) {
        try {
            $exe = $c[0]
            $extra = @($c | Select-Object -Skip 1)
            $out = & $exe @extra -c "import sys; print('%d.%d|%s' % (sys.version_info[0], sys.version_info[1], sys.executable))" 2>$null
            if ($LASTEXITCODE -eq 0 -and "$out" -match '^3\.(10|11|12)\|(.+)$') { return $Matches[2].Trim() }
        } catch { }
    }
    return $null
}
function Gpu {
    if (-not (Get-Command nvidia-smi -ErrorAction SilentlyContinue)) { return $null }
    try {
        $g = & nvidia-smi --query-gpu=name,memory.total --format=csv,noheader 2>$null
        if ($LASTEXITCODE -eq 0 -and $g) { return ("$g" -split "`n")[0].Trim() }
    } catch { }
    return $null
}

Write-Host "Atelier Voix : installation" -ForegroundColor White
Write-Host "Dossier : $Root"

# ------------------------------------------------------------------ diagnostic
Etape "Diagnostic de la machine"
$py = TrouverPython
if ($py) { Ok "Python compatible : $py" } else { Avert "Aucun Python 3.10 à 3.12 trouvé" }
$gpu = Gpu
if ($gpu) { Ok "Carte NVIDIA : $gpu" } else { Avert "Pas de carte NVIDIA détectée : la synthèse tournera sur le processeur (beaucoup plus lente)" }
$ramGo = [math]::Round((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory / 1GB, 1)
if ($ramGo -ge 8) { Ok "Mémoire : $ramGo Go" } else { Avert "Mémoire : $ramGo Go (8 Go conseillés ; le modèle peut manquer de place)" }
$drive = (Split-Path -Qualifier $Root).TrimEnd(":")
$libreGo = [math]::Round((Get-PSDrive $drive).Free / 1GB, 1)
if ($libreGo -ge 10) { Ok "Espace libre sur ${drive}: : $libreGo Go" } else { Avert "Espace libre sur ${drive}: : $libreGo Go (environ 10 Go nécessaires)" }
if (Test-Path $VPy) { Ok "Environnement Python déjà créé : .venv" } else { Info "Environnement Python : à créer" }
$modelSrc = $null
if ($ModelDir) {
    if (ModeleComplet $ModelDir) { $modelSrc = (Resolve-Path $ModelDir).Path; Ok "Modèle fourni : $modelSrc" }
    else { throw "Le dossier -ModelDir ne contient pas : $($ModelFiles -join ', ')" }
} elseif (ModeleComplet $LocalModel) { $modelSrc = $LocalModel; Ok "Modèle déjà téléchargé : models\xtts_v2" }
elseif (ModeleComplet $CoquiModel) { Ok "Modèle XTTS-v2 existant trouvé : $CoquiModel" }
else { Info "Modèle XTTS-v2 : à télécharger (environ 1,9 Go)" }
$ffmpeg = Get-Command ffmpeg -ErrorAction SilentlyContinue
if ($ffmpeg) { Ok "ffmpeg : $($ffmpeg.Source)" } else { Info "ffmpeg absent (seul l'export MP3 en dépend)" }
$winget = Get-Command winget -ErrorAction SilentlyContinue

if ($Verifier) { Write-Host ""; Write-Host "Diagnostic terminé (-Verifier : rien n'a été modifié)."; exit 0 }

# ------------------------------------------------------------------ Python
if (-not $py) {
    Etape "Installation de Python 3.12"
    if (-not $winget) { throw "winget est absent. Installe Python 3.12 depuis https://www.python.org/downloads/ puis relance installer.cmd." }
    if (-not (Demander "Installer Python 3.12 (pour ton utilisateur) avec winget ?")) { throw "Python est nécessaire. Installation annulée." }
    Lancer "winget" @("install", "-e", "--id", "Python.Python.3.12", "--scope", "user", "--accept-package-agreements", "--accept-source-agreements") "installation de Python"
    $py = TrouverPython
    if (-not $py) { throw "Python vient d'être installé mais n'est pas encore visible. Ferme cette fenêtre et relance installer.cmd." }
    Ok "Python : $py"
}

# ------------------------------------------------------------------ environnement
Etape "Environnement Python (.venv)"
if (-not (Test-Path $VPy)) { Lancer $py @("-m", "venv", $Venv) "création de .venv"; Ok "Créé" } else { Ok "Déjà présent" }
Lancer $VPy @("-m", "pip", "install", "--upgrade", "pip", "--quiet") "mise à jour de pip"

Etape "PyTorch $TorchVersion"
$useCuda = $gpu -and -not $Cpu
$index = if ($useCuda) { "https://download.pytorch.org/whl/cu118" } else { "https://download.pytorch.org/whl/cpu" }
Info ($(if ($useCuda) { "Version CUDA 11.8 (carte NVIDIA)" } else { "Version processeur" }) + " : téléchargement de plusieurs Go, patience…")
Lancer $VPy @("-m", "pip", "install", "torch==$TorchVersion", "torchaudio==$TorchVersion", "--index-url", $index) "installation de PyTorch"
Ok "PyTorch installé"

Etape "Dépendances (coqui-tts, FastAPI…)"
Lancer $VPy @("-m", "pip", "install", "-r", (Join-Path $Root "requirements.txt")) "installation des dépendances"
Ok "Dépendances installées"

# ------------------------------------------------------------------ modèle
Etape "Modèle XTTS-v2"
if (-not $modelSrc -and (ModeleComplet $CoquiModel)) {
    if (Demander "Réutiliser le modèle déjà présent dans $CoquiModel (pas de téléchargement) ?") { $modelSrc = $CoquiModel }
}
if (-not $modelSrc) {
    Write-Host ""
    Write-Host "    XTTS-v2 est distribué sous la Coqui Public Model License (CPML) :" -ForegroundColor White
    Write-Host "    usage non commercial uniquement. Texte : https://coqui.ai/cpml.txt"
    if (-not (Demander "Acceptes-tu cette licence et veux-tu télécharger le modèle (environ 1,9 Go) ?")) {
        throw "Modèle non téléchargé. Relance installer.cmd quand tu veux, ou utilise -ModelDir."
    }
    New-Item -ItemType Directory -Force $LocalModel | Out-Null
    $code = "import sys`nfrom huggingface_hub import hf_hub_download`nfor f in sys.argv[2:]:`n    print('    ...', f, flush=True)`n    hf_hub_download('coqui/XTTS-v2', f, local_dir=sys.argv[1])"
    $script = Join-Path $env:TEMP "atelier-voix-dl.py"
    Set-Content -Path $script -Value $code -Encoding ASCII
    Lancer $VPy (@($script, $LocalModel) + $ModelFiles) "téléchargement du modèle"
    Remove-Item $script -ErrorAction SilentlyContinue
    if (-not (ModeleComplet $LocalModel)) { throw "Téléchargement incomplet du modèle." }
    $modelSrc = $LocalModel
}
Ok "Modèle : $modelSrc"

# ------------------------------------------------------------------ ffmpeg (optionnel)
if (-not $ffmpeg) {
    Etape "ffmpeg (optionnel, pour l'export MP3)"
    if ($winget -and (Demander "Installer ffmpeg avec winget ?")) {
        & winget install -e --id Gyan.FFmpeg --accept-package-agreements --accept-source-agreements
        if ($LASTEXITCODE -eq 0) { Ok "ffmpeg installé (visible après réouverture de session)" } else { Avert "ffmpeg non installé : l'export MP3 restera désactivé" }
    } else { Info "Ignoré : l'export WAV fonctionne sans ffmpeg" }
}

# ------------------------------------------------------------------ configuration + vérification
Etape "Configuration"
$cfg = @(
    "@rem Généré par install.ps1 : chemins utilisés par demarrer.cmd",
    "if not defined XTTS_PYTHON set ""XTTS_PYTHON=$VPy""",
    "if not defined XTTS_MODEL_DIR set ""XTTS_MODEL_DIR=$modelSrc"""
)
[IO.File]::WriteAllLines((Join-Path $Root "config.local.cmd"), $cfg, (New-Object Text.UTF8Encoding $false))
Ok "config.local.cmd écrit"

Etape "Vérification"
Lancer $VPy @("-c", "import torch, TTS, fastapi, multipart, soundfile; print('    torch', torch.__version__, '| GPU utilisable :', torch.cuda.is_available())") "vérification des imports"
Ok "Tout est importable"

if (Demander "Créer un raccourci « Atelier Voix » sur le Bureau ?") {
    $lnk = Join-Path ([Environment]::GetFolderPath("Desktop")) "Atelier Voix.lnk"
    $sh = New-Object -ComObject WScript.Shell
    $s = $sh.CreateShortcut($lnk)
    $s.TargetPath = Join-Path $Root "demarrer.cmd"
    $s.WorkingDirectory = $Root
    $s.Description = "Studio de synthèse vocale XTTS-v2 local"
    $s.Save()
    Ok "Raccourci créé : $lnk"
}

Write-Host ""
Write-Host "Installation terminée. Lance demarrer.cmd (ou le raccourci) : l'appli s'ouvre sur http://127.0.0.1:7860" -ForegroundColor Green
