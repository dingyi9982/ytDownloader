param([string]$Arch = (node -p "process.arch"))

$ErrorActionPreference = "Stop"
node "$PSScriptRoot/scripts/prepare-windows.cjs" $Arch
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

# Provide the same tools to a development launch from this PowerShell session.
$toolsDir = Join-Path $PSScriptRoot ".win-tools/$Arch"
$env:YTDOWNLOADER_YTDLP_PATH = Join-Path $toolsDir "yt-dlp.exe"
$env:YTDOWNLOADER_FFMPEG_PATH = Join-Path $toolsDir "ffmpeg/bin/ffmpeg.exe"
