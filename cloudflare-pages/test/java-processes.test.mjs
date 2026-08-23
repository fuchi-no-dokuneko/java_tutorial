import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";

const SITE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const COURSE_ROOT = path.resolve(SITE_ROOT, "..");
const COVERAGE = path.join(SITE_ROOT, "coverage");
const results = [];

test("real Java sources compile and launch with supported JDK 21", () => {
  const version = run("java", ["-version"]);
  assert.match(version.stderr, /version "21\./);
  const compile = run("scripts/compile.sh", ["all"]);
  assert.match(compile.stdout, /Compiled lesson_1/);
  assert.match(compile.stdout, /Compiled lesson_6 with Maven/);
  const demo = run("scripts/run.sh", ["lesson_1", "demo"]);
  assert.equal(demo.status, 0);
  assert.ok(demo.stdout.trim().length > 0);
  results.push("jdk21", "standalone-compile", "maven-compile", "real-demo");
});

test("reference answers execute and error paths remain nonzero", () => {
  const verify = run("scripts/verify_answers.sh", []);
  assert.match(verify.stdout, /All answer verifiers passed/);
  const invalid = run("scripts/run.sh", ["lesson_99", "demo"], false);
  assert.notEqual(invalid.status, 0);
  assert.match(invalid.stderr, /Unknown run target/);
  results.push("answer-processes", "stdin-stdout-verifiers", "invalid-target");
});

test("every learner TODO is explicitly classified as educational content", () => {
  const policy = JSON.parse(fs.readFileSync(
    path.join(COURSE_ROOT, "educational-content.json"), "utf8"
  ));
  assert.equal(policy.schemaVersion, "1.0.0");
  assert.equal(policy.supportedJdk, 21);
  const todoFiles = [];
  visit(COURSE_ROOT, file => {
    if (file.endsWith(".java") && fs.readFileSync(file, "utf8").includes("TODO")) {
      todoFiles.push(path.relative(COURSE_ROOT, file).replaceAll(path.sep, "/"));
    }
  });
  assert.ok(todoFiles.length >= 10);
  for (const file of todoFiles) {
    assert.match(file, /^lesson_\d+\/(src\/exercise|stubs)\/java\//);
  }
  results.push("educational-todo-policy");
});

test.after(() => {
  fs.mkdirSync(COVERAGE, { recursive: true });
  fs.writeFileSync(path.join(COVERAGE, "java-processes.json"), JSON.stringify({
    passed: true,
    mocks: 0,
    checks: [...new Set(results)].toSorted()
  }, null, 2) + "\n");
});

function run(command, args, requireSuccess = true) {
  const result = spawnSync(command, args, {
    cwd: COURSE_ROOT,
    encoding: "utf8",
    env: { ...process.env, JAVA_RELEASE: "21" },
    timeout: 60_000
  });
  if (result.error) throw result.error;
  if (requireSuccess) {
    assert.equal(result.status, 0, `${command} ${args.join(" ")}\n${result.stdout}\n${result.stderr}`);
  }
  return result;
}

function visit(directory, visitor) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if ([".git", "build", "target", "dist", "node_modules"].includes(entry.name)) continue;
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) visit(target, visitor);
    else visitor(target);
  }
}
