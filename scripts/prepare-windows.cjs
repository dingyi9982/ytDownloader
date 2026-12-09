const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { execFileSync } = require("node:child_process");

const assets = {
	x64: ["yt-dlp.exe", "ac8abef21e2c2a6a341cff7969b05497aad40390b22beb5ab1bd1cdcf8792df5", "ffmpeg_win64", "ee2dbdf33ea7bb1f52b1b83b89c2171c52514234de62e5fcd0f81c137072e5b2"],
	arm64: ["yt-dlp_arm64.exe", "c573b573e0a12d6889ab9c39a96377026cfb31b50503499f9793cca69c0f6c82", "ffmpeg_win_arm64", "a543574e60b89bac0a6df22acca691eb2683a89a13630a6ae73e19df8f89ec4d"],
};

function verified(file, hash) {
	return fs.existsSync(file) && createHash("sha256").update(fs.readFileSync(file)).digest("hex") === hash;
}

function download(url, file, hash, tmp) {
	if (verified(file, hash)) return;
	const partial = path.join(tmp, path.basename(file));
	execFileSync(process.platform === "win32" ? "curl.exe" : "curl", ["-fsSL", "--retry", "3", url, "-o", partial], { stdio: "inherit" });
	if (!verified(partial, hash)) throw new Error("Checksum mismatch: " + url);
	fs.renameSync(partial, file);
}

module.exports = function prepareWindows(root, arch) {
	if (!assets[arch]) throw new Error("Unsupported Windows architecture: " + arch);
	const [exe, exeHash, archive, archiveHash] = assets[arch];
	const dir = path.join(root, ".win-tools", arch);
	fs.mkdirSync(dir, { recursive: true });
	const tmp = fs.mkdtempSync(path.join(dir, "prepare-"));
	try {
		download("https://github.com/yt-dlp/yt-dlp/releases/download/2026.12.06/" + exe, path.join(dir, "yt-dlp.exe"), exeHash, tmp);
		const zip = path.join(dir, archive + ".zip");
		download("https://github.com/aandrew-me/ffmpeg-builds/releases/download/v8/" + archive + ".zip", zip, archiveHash, tmp);
		execFileSync("tar", ["-xf", zip, "-C", tmp]);
		const extracted = fs.readdirSync(tmp).map(name => path.join(tmp, name)).find(folder =>
			["ffmpeg.exe", "ffprobe.exe"].every(name => fs.existsSync(path.join(folder, "bin", name))));
		if (!extracted) throw new Error("Windows archive missing FFmpeg or FFprobe");
		fs.cpSync(extracted, path.join(dir, "ffmpeg"), { recursive: true });
	} finally {
		fs.rmSync(tmp, { recursive: true, force: true });
	}
};

if (require.main === module) module.exports(path.resolve(__dirname, ".."), process.argv[2] || process.arch);
