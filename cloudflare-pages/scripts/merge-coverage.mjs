import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const siteRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const coverage = path.join(siteRoot, "coverage");
const read = name => JSON.parse(fs.readFileSync(path.join(coverage, name), "utf8"));
const generator = read("generator.json");
const java = read("java-processes.json");
const browser = read("browser-navigation.json");
const report = {
  schemaVersion: "tutorial-verification-1.0.0",
  passed: generator.passed && java.passed && browser.passed,
  mocks: generator.mocks + java.mocks + browser.mocks,
  generator,
  java,
  browser
};
fs.writeFileSync(path.join(coverage, "summary.json"), JSON.stringify(report, null, 2) + "\n");
if (!report.passed || report.mocks !== 0) process.exit(1);
console.log(`Merged verification passed at ${generator.linePercent}% generator line coverage with no mocks.`);
