import { readFile } from "node:fs/promises";

const css = await readFile(new URL("../dist/styles.css", import.meta.url), "utf8");

const checks = [
    ["body styles", /\bbody\s*\{/, "dist/styles.css must not style the host's body"],
    ["story-only class .space-y-4", /\.space-y-4\b/, "dist/styles.css must not include classes used only in stories"],
    ["story-only class .max-w-sm", /\.max-w-sm\b/, "dist/styles.css must not include classes used only in stories"],
];

const failures = checks
    .filter(([, pattern]) => pattern.test(css))
    .map(([name, , message]) => `${name}: ${message}`);

const { sideEffects } = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));

if (!Array.isArray(sideEffects) || !sideEffects.includes("**/*.css")) {
    failures.push('package.json: sideEffects must list "**/*.css", otherwise webpack drops the styles.css import');
}

if (failures.length > 0) {
    console.error(failures.join("\n"));
    process.exit(1);
}

console.log("package output checks passed");
