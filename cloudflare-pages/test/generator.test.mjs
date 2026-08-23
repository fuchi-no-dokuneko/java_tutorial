import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  buildSite,
  checkSite,
  compareText,
  readCatalog
} from "../scripts/build-site.mjs";

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
const SITE_ROOT = path.resolve(TEST_DIR, "..");
const COURSE_ROOT = path.resolve(SITE_ROOT, "..");

test("shuffled real fixture trees produce byte-identical ordered output", () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "java-tutorial-generator-"));
  try {
    const first = path.join(temporary, "first");
    const second = path.join(temporary, "second");
    createFixture(first, false);
    createFixture(second, true);
    const firstOutput = path.join(temporary, "first-output");
    const secondOutput = path.join(temporary, "second-output");
    buildSite(fixtureOptions(first, firstOutput));
    buildSite(fixtureOptions(second, secondOutput));

    assert.deepEqual(snapshot(firstOutput), snapshot(secondOutput));
    const inventory = JSON.parse(fs.readFileSync(
      path.join(firstOutput, "function-inventory.json"), "utf8"
    ));
    assert.equal(inventory.length, 4);
    assert.equal(new Set(inventory.map(item => item.slug)).size, inventory.length);
    assert.deepEqual(
      inventory.map(item => item.relativePath),
      inventory.map(item => item.relativePath).toSorted(compareText)
    );
    assert.match(fs.readFileSync(path.join(firstOutput, "index.html"), "utf8"), /Unicode Ω lesson/);
    assert.match(fs.readFileSync(path.join(firstOutput, "docs", "guide", "index.html"), "utf8"), /Fixture guide/);
  } finally {
    fs.rmSync(temporary, { recursive: true, force: true });
  }
});

test("catalog validation rejects malformed and duplicate metadata", () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "java-tutorial-catalog-"));
  try {
    const malformed = path.join(temporary, "malformed.json");
    fs.writeFileSync(malformed, "{broken");
    assert.throws(() => readCatalog(malformed), /Malformed tutorial catalog/);

    const duplicate = path.join(temporary, "duplicate.json");
    const catalog = fixtureCatalog();
    catalog.lessons.push({ ...catalog.lessons[0], order: 3 });
    fs.writeFileSync(duplicate, JSON.stringify(catalog));
    assert.throws(() => readCatalog(duplicate), /duplicate lesson id/);

    const wrongSchema = path.join(temporary, "wrong-schema.json");
    fs.writeFileSync(wrongSchema, JSON.stringify({ schemaVersion: "2", lessons: [], docs: [] }));
    assert.throws(() => readCatalog(wrongSchema), /expected schemaVersion/);
  } finally {
    fs.rmSync(temporary, { recursive: true, force: true });
  }
});

test("check mode detects generated drift and accepts a clean build", () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "java-tutorial-drift-"));
  try {
    createFixture(temporary, false);
    const options = fixtureOptions(temporary, path.join(temporary, "site", "dist"));
    buildSite(options);
    assert.doesNotThrow(() => checkSite(options));
    fs.appendFileSync(path.join(options.out, "index.html"), "drift");
    assert.throws(() => checkSite(options), /Generated site drift: index.html/);
  } finally {
    fs.rmSync(temporary, { recursive: true, force: true });
  }
});

test("real repository generation creates parseable complete pages", () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "java-tutorial-real-"));
  try {
    const result = buildSite({
      siteRoot: SITE_ROOT,
      courseRoot: COURSE_ROOT,
      catalogPath: path.join(SITE_ROOT, "tutorial-catalog.json"),
      out: temporary,
      verifyOnly: true
    });
    assert.ok(result.functions.length >= 350);
    const inventory = JSON.parse(fs.readFileSync(
      path.join(temporary, "function-inventory.json"), "utf8"
    ));
    assert.equal(inventory.length, result.functions.length);
    for (const item of inventory) {
      const page = fs.readFileSync(path.join(
        temporary, item.url.replace(/^\//, ""), "index.html"
      ), "utf8");
      assert.match(page, /<main>/);
      assert.match(page, /Implementation Checklist/);
      assert.match(page, /Source Excerpt/);
    }
  } finally {
    fs.rmSync(temporary, { recursive: true, force: true });
  }
});

function createFixture(root, reverse) {
  const site = path.join(root, "site");
  const entries = [
    ["site/tutorial-catalog.json", JSON.stringify(fixtureCatalog(), null, 2)],
    ["docs/guide.md", "# Fixture guide\n\nUse **real** generated pages."],
    ["lesson_1/README.md", "# First"],
    ["lesson_1/workbook.md", "- Work one"],
    ["lesson_1/instructor_notes.md", "Notes one"],
    ["lesson_1/src/demo/java/example/Zeta.java", `package example;
public class Zeta {
  public int same(int value) {
    return value;
  }
}`],
    ["lesson_1/src/demo/java/example/Alpha.java", `package example;
public class Alpha {
  public int same(int value) {
    return value + 1;
  }
}`],
    ["lesson_2/README.md", "# Second"],
    ["lesson_2/workbook.md", "1. Work two"],
    ["lesson_2/instructor_notes.md", "Notes two"],
    ["lesson_2/src/demo/java/example/Omega.java", `package example;
public class Omega {
  public static void main(String[] args) {
    System.out.println("Ω");
  }

  public String label() {
    return "Ω";
  }
}`]
  ];
  for (const [relative, content] of reverse ? entries.toReversed() : entries) {
    const target = path.join(root, relative);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, `${content}\n`);
  }
  fs.mkdirSync(site, { recursive: true });
}

function fixtureCatalog() {
  return {
    schemaVersion: "1.0.0",
    lessons: [
      { order: 2, id: "lesson_2", title: "Unicode Ω lesson", summary: "Second", command: "run 2", exerciseCommand: "exercise 2", verifyCommand: "verify 2" },
      { order: 1, id: "lesson_1", title: "First lesson", summary: "First", command: "run 1", exerciseCommand: "exercise 1", verifyCommand: "verify 1" }
    ],
    docs: [
      { order: 1, title: "Guide", path: "docs/guide.md" }
    ]
  };
}

function fixtureOptions(root, out) {
  return {
    siteRoot: path.join(root, "site"),
    courseRoot: root,
    catalogPath: path.join(root, "site", "tutorial-catalog.json"),
    out,
    verifyOnly: true
  };
}

function snapshot(root) {
  const result = {};
  visit(root, file => {
    result[path.relative(root, file).replaceAll(path.sep, "/")] = fs.readFileSync(file, "base64");
  });
  return result;
}

function visit(directory, visitor) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true }).toSorted((a, b) => compareText(a.name, b.name))) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) visit(target, visitor);
    else visitor(target);
  }
}
