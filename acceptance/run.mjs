#!/usr/bin/env node

import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { Browser } from "./browser.mjs";
import { matchStep } from "./support.mjs";

const acceptanceDirectory = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(acceptanceDirectory, "..");
const featureFiles = { uat: "uat.feature", "demo-en": "demo-en.feature", "demo-yue": "demo-yue.feature" };

function usage(message) {
  if (message) process.stderr.write(`${message}\n`);
  process.stderr.write("Usage: node acceptance/run.mjs <uat|demo-en|demo-yue> [--dry-run] [--headless] [--base-url URL] [--sonar]\n");
  process.exit(2);
}

const args = process.argv.slice(2);
const suite = args.shift();
if (!featureFiles[suite]) usage("Choose one configured suite.");
let dryRun = false;
let headless = false;
let sonar = false;
let baseUrl = "";
while (args.length) {
  const option = args.shift();
  if (option === "--dry-run") dryRun = true;
  else if (option === "--headless") headless = true;
  else if (option === "--sonar") sonar = true;
  else if (option === "--base-url") baseUrl = args.shift() || usage("--base-url requires a URL.");
  else usage(`Unknown option: ${option}`);
}
if (dryRun && sonar) usage("A dry run cannot be submitted to SonarQube.");
if (suite !== "uat" && sonar) usage("Only UAT reports are submitted to SonarQube.");

const project = JSON.parse(readFileSync(path.join(acceptanceDirectory, "project.json"), "utf8"));
const parsed = parseFeature(readFileSync(path.join(acceptanceDirectory, "features", featureFiles[suite]), "utf8"));
const bound = parsed.scenarios.flatMap((scenario) => [...parsed.background, ...scenario.steps]);
for (const step of bound) matchStep(step.text);
if (dryRun) {
  process.stdout.write(`${project.repository} ${suite}: ${parsed.scenarios.length} scenarios and ${bound.length} steps bound\n`);
  process.exit(0);
}

const reportDirectory = path.join(root, "build", "reports", "acceptance", suite);
rmSync(reportDirectory, { recursive: true, force: true });
mkdirSync(reportDirectory, { recursive: true });
const startedAt = new Date().toISOString();
const browser = new Browser({
  baseUrl: baseUrl || project.baseUrl,
  headless,
  timeoutMs: Number(process.env.ACCEPTANCE_TIMEOUT_SECONDS || project.timeoutSeconds || 45) * 1000,
  reportDirectory,
});
const state = { browser, memory: new Map(), recording: false, suite };
const checks = [];

try {
  for (const scenario of parsed.scenarios) {
    state.memory.clear();
    await browser.setViewport(1440, 1000).catch(() => {});
    const scenarioSteps = [...parsed.background, ...scenario.steps];
    const result = { feature: parsed.name, name: scenario.name, passed: true, durationMs: 0, steps: [] };
    let stopped = false;
    for (const step of scenarioSteps) {
      const stepResult = { keyword: step.keyword, name: step.text, passed: false, status: stopped ? "skipped" : "running", durationMs: 0, error: "" };
      result.steps.push(stepResult);
      if (stopped) continue;
      const started = Date.now();
      try {
        const binding = matchStep(step.text);
        await binding.definition.action(state, ...binding.match.slice(1), step.doc || "");
        stepResult.passed = true;
        stepResult.status = "passed";
      } catch (error) {
        stepResult.status = "failed";
        stepResult.error = error?.stack || String(error);
        result.passed = false;
        stopped = true;
      } finally {
        stepResult.durationMs = Date.now() - started;
        result.durationMs += stepResult.durationMs;
      }
    }
    try {
      await browser.screenshot(`${slug(scenario.name)}.png`);
    } catch (error) {
      if (result.passed) {
        result.passed = false;
        result.steps.push({ keyword: "After", name: "capture scenario screenshot", passed: false, status: "failed", durationMs: 0, error: error?.stack || String(error) });
      }
    }
    checks.push(result);
    process.stdout.write(`${result.passed ? "PASS" : "FAIL"} ${scenario.name}\n`);
  }
} finally {
  if (state.recording && process.env.DEMO_RECORD_STOP_COMMAND) {
    spawnSync(process.env.DEMO_RECORD_STOP_COMMAND, { shell: true, stdio: "inherit", env: { ...process.env, DEMO_SUITE: suite } });
  }
  await browser.close();
}

const checklist = {
  schemaVersion: 1,
  repository: project.repository,
  platform: "web",
  suite,
  commit: commit(),
  startedAt,
  finishedAt: new Date().toISOString(),
  passed: checks.length > 0 && checks.every((check) => check.passed),
  checks,
};
writeFileSync(path.join(reportDirectory, "checklist.json"), `${JSON.stringify(checklist, null, 2)}\n`);
writeFileSync(path.join(reportDirectory, "sonar-test-execution.xml"), sonarXml(checks, `acceptance/features/${featureFiles[suite]}`));
writeFileSync(path.join(reportDirectory, "summary.md"), summary(checklist));

if (sonar) {
  if (!process.env.SONAR_TOKEN) {
    process.stderr.write("SONAR_TOKEN is required for --sonar.\n");
    process.exitCode = 2;
  } else {
    const scanner = process.env.SONAR_SCANNER_BIN || "sonar-scanner";
    const report = path.relative(root, path.join(reportDirectory, "sonar-test-execution.xml"));
    const scan = spawnSync(scanner, [`-Dsonar.testExecutionReportPaths=${report}`], {
      cwd: root,
      stdio: "inherit",
      env: { ...process.env, SONAR_SCANNER_OPTS: `${process.env.SONAR_SCANNER_OPTS || ""} -Djava.net.preferIPv4Stack=true -Djava.net.preferIPv6Addresses=false`.trim() },
    });
    if ((scan.status ?? 1) !== 0) process.exitCode = scan.status ?? 2;
  }
}
if (!checklist.passed) process.exitCode = 1;

function parseFeature(source) {
  const result = { name: "Unnamed feature", background: [], scenarios: [] };
  let destination = null;
  let currentStep = null;
  let docLines = null;
  for (const raw of source.split(/\r?\n/)) {
    const line = raw.trim();
    if (line === '"""') {
      if (docLines == null) docLines = [];
      else {
        if (!currentStep) throw new Error("Doc string has no preceding step.");
        currentStep.doc = docLines.join("\n");
        docLines = null;
      }
      continue;
    }
    if (docLines != null) {
      docLines.push(raw.replace(/^\s{6}/, ""));
      continue;
    }
    const feature = line.match(/^Feature:\s*(.+)$/);
    if (feature) { result.name = feature[1]; continue; }
    if (/^Background:/.test(line)) { destination = result.background; continue; }
    const scenario = line.match(/^Scenario:\s*(.+)$/);
    if (scenario) {
      const value = { name: scenario[1], steps: [] };
      result.scenarios.push(value);
      destination = value.steps;
      continue;
    }
    const step = line.match(/^(Given|When|Then|And|But)\s+(.+)$/);
    if (step) {
      if (!destination) throw new Error(`Step appears outside a scenario or background: ${line}`);
      currentStep = { keyword: step[1], text: step[2], doc: "" };
      destination.push(currentStep);
    }
  }
  if (docLines != null) throw new Error("Unclosed doc string.");
  if (!result.scenarios.length) throw new Error("Feature contains no scenarios.");
  return result;
}

function commit() {
  try { return execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim(); }
  catch { return "unknown"; }
}

function slug(value) {
  return value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || "scenario";
}

function escapeXml(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
}

function sonarXml(checks, file) {
  const cases = checks.map((check) => {
    const failure = check.passed ? "" : `<failure message="UAT checklist failed">${escapeXml(check.steps.filter((step) => !step.passed).map((step) => `${step.keyword} ${step.name}: ${step.error || step.status}`).join("\n"))}</failure>`;
    return `    <testCase name="${escapeXml(check.name)}" duration="${check.durationMs}">${failure}</testCase>`;
  }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<testExecutions version="1">\n  <file path="${escapeXml(file)}">\n${cases}\n  </file>\n</testExecutions>\n`;
}

function summary(checklist) {
  const passed = checklist.checks.filter((check) => check.passed).length;
  return [`# ${checklist.repository} ${checklist.suite} report`, "", `- Passed: **${checklist.passed}**`, `- Scenarios: **${passed}/${checklist.checks.length} passed**`, `- Commit: \`${checklist.commit}\``, `- Started: ${checklist.startedAt}`, `- Finished: ${checklist.finishedAt}`, "", "| Scenario | Passed | Duration |", "| --- | --- | ---: |", ...checklist.checks.map((check) => `| ${check.name.replaceAll("|", "\\|")} | ${check.passed} | ${check.durationMs} ms |`), ""].join("\n");
}
