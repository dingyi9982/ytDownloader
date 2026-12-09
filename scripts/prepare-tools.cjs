const { execFileSync } = require("node:child_process");
const { Arch } = require("builder-util");

module.exports = async (context) => {
	context.packager.config.extraMetadata = {
		...context.packager.config.extraMetadata,
		gitRevision: require("../src/git-revision")(context.packager.projectDir),
	};
	if (context.electronPlatformName === "darwin") {
		execFileSync("bash", ["mac.sh", Arch[context.arch]], {
			cwd: context.packager.projectDir,
			stdio: "inherit",
		});
	} else if (context.electronPlatformName === "win32") {
		await require("./prepare-windows.cjs")(context.packager.projectDir, Arch[context.arch]);
	}
};
