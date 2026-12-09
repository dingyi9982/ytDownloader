// CommonJS helper shared by the build hook and Electron's main process.
const { execFileSync } = require("node:child_process");

module.exports = function gitRevision(cwd) {
	const options = { cwd, encoding: "utf8", windowsHide: true };
	const commit = execFileSync("git", ["rev-parse", "--short=8", "HEAD"], options).trim();
	const changes = execFileSync("git", ["status", "--porcelain", "--untracked-files=normal"], options);
	return changes.trim() ? commit + "-dirty" : commit;
};
