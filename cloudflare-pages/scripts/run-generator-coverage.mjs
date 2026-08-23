import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const siteRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const result = spawnSync(process.execPath, [
  "--test",
  "--experimental-test-coverage",
  "--test-coverage-lines=95",
  "--test-coverage-include=scripts/build-site.mjs",
  "test/generator.test.mjs"
], { cwd: siteRoot, encoding: "utf8", timeout: 60_000 });

process.stdout.write(result.stdout ?? "");
process.stderr.write(result.stderr ?? "");
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);

const line = (result.stdout ?? "").split(/\r?\n/)
  .find(value => value.includes("build-site.mjs") && value.includes("|"));
const percentages = line?.match(/\|\s*([0-9.]+)\s*\|\s*([0-9.]+)\s*\|\s*([0-9.]+)\s*\|/);
if (!percentages) throw new Error("Unable to parse Node generator coverage report");
const report = {
  passed: Number(percentages[1]) >= 95,
  mocks: 0,
  linePercent: Number(percentages[1]),
  branchPercent: Number(percentages[2]),
  functionPercent: Number(percentages[3])
};
fs.mkdirSync(path.join(siteRoot, "coverage"), { recursive: true });
fs.writeFileSync(
  path.join(siteRoot, "coverage", "generator.json"),
  JSON.stringify(report, null, 2) + "\n"
);
