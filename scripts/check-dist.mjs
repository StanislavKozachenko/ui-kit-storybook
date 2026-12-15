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

if (failures.length > 0) {
    console.error(failures.join("\n"));
    process.exit(1);
}

console.log("dist/styles.css checks passed");
