#!/bin/bash
set -euo pipefail

case "${1:-$(uname -m)}" in
	arm64) arch=arm64; upstream=arm64 ;;
	x64|x86_64) arch=x86_64; upstream=amd64 ;;
	*) echo "Unsupported macOS architecture" >&2; exit 1 ;;
esac

mkdir -p ffmpeg/bin .mac-tools
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
for tool in ffmpeg ffprobe; do
	target="ffmpeg/bin/$tool"
	if [[ -x "$target" ]] && lipo -verify_arch "$arch" "$target" 2>/dev/null; then
		continue
	fi
	curl -fL --retry 3 "https://github.com/aandrew-me/ffmpeg-builds/releases/download/v8/${tool}_macos_${upstream}" -o "$tmp/$tool"
	lipo -verify_arch "$arch" "$tmp/$tool"
	chmod 755 "$tmp/$tool"
	mv "$tmp/$tool" "$target"
done

version=2026.12.06
digest=4cc85940e10e5d7f8705d1461dba87fda6d9f703fc3ea3de978349c4492c1417
check_digest() {
	printf '%s  %s\n' "$digest" "$1" | shasum -a 256 --check --status
}
if [[ ! -f .mac-tools/yt-dlp ]] || ! check_digest .mac-tools/yt-dlp; then
	curl -fL --retry 3 "https://github.com/yt-dlp/yt-dlp/releases/download/$version/yt-dlp_macos" -o "$tmp/yt-dlp"
	check_digest "$tmp/yt-dlp"
	mv "$tmp/yt-dlp" .mac-tools/yt-dlp
fi
chmod 755 .mac-tools/yt-dlp
lipo -verify_arch "$arch" .mac-tools/yt-dlp
