import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const DEFAULT_SITE_ROOT = path.resolve(path.dirname(__filename), "..");
let SITE_ROOT = DEFAULT_SITE_ROOT;
let COURSE_ROOT = path.resolve(SITE_ROOT, "..");
let OUT = path.join(SITE_ROOT, "dist");
let LESSONS = [];
let DOCS = [];

const CONTROL_WORDS = new Set([
  "if",
  "for",
  "while",
  "switch",
  "catch",
  "return",
  "throw",
  "new",
  "case",
  "else",
  "try",
  "do"
]);

function main() {
  const options = {
    siteRoot: path.resolve(process.env.TUTORIAL_SITE_ROOT ?? DEFAULT_SITE_ROOT),
    courseRoot: process.env.TUTORIAL_COURSE_ROOT
      ? path.resolve(process.env.TUTORIAL_COURSE_ROOT)
      : undefined,
    catalogPath: process.env.TUTORIAL_CATALOG
      ? path.resolve(process.env.TUTORIAL_CATALOG)
      : undefined,
    verifyOnly: process.argv.includes("--verify")
  };
  if (process.argv.includes("--check")) {
    checkSite(options);
    console.log("Generated site is byte-identical to the checked-in output.");
    return;
  }
  buildSite(options);
}

function buildSite(options = {}) {
  SITE_ROOT = path.resolve(options.siteRoot ?? DEFAULT_SITE_ROOT);
  COURSE_ROOT = path.resolve(options.courseRoot ?? path.resolve(SITE_ROOT, ".."));
  OUT = path.resolve(options.out ?? path.join(SITE_ROOT, "dist"));
  const catalogPath = path.resolve(
    options.catalogPath ?? path.join(SITE_ROOT, "tutorial-catalog.json")
  );
  ({ lessons: LESSONS, docs: DOCS } = readCatalog(catalogPath));
  cleanOutput();
  writeStaticAssets();

  const javaFiles = listJavaFiles(COURSE_ROOT);
  const functions = javaFiles.flatMap(extractFunctions).sort(compareFunctions);

  writePage("index.html", "Java Tutorial Course", renderHome(functions), "home");
  writePage("lessons/index.html", "Lessons", renderLessonsIndex(functions), "lessons");
  for (const lesson of LESSONS) {
    writePage(`lessons/${lesson.id}/index.html`, lesson.title, renderLesson(lesson, functions), "lessons");
  }

  writePage("docs/index.html", "Course Docs", renderDocsIndex(), "docs");
  for (const [title, relPath] of DOCS) {
    writePage(`docs/${slugify(title)}/index.html`, title, renderMarkdownDoc(title, relPath), "docs");
  }

  writePage("functions/index.html", "Function Index", renderFunctionIndex(functions), "functions");
  for (const fn of functions) {
    writePage(`functions/${fn.slug}/index.html`, `${fn.className}.${fn.name}`, renderFunctionPage(fn, functions), "functions");
  }

  writeJson("function-inventory.json", functions.map(fn => ({
    slug: fn.slug,
    name: fn.name,
    className: fn.className,
    kind: fn.kind,
    lesson: fn.lesson,
    role: fn.role,
    relativePath: fn.relativePath,
    line: fn.line,
    url: `/functions/${fn.slug}/`
  })));

  verifyFunctionPages(functions);
  console.log(`Built ${functions.length} function pages into ${path.relative(COURSE_ROOT, OUT)}`);

  if (options.verifyOnly) {
    console.log("Verified every detected Java function has a generated page with required tutorial sections.");
  }
  return { functions, out: OUT };
}

function checkSite(options = {}) {
  const expected = path.resolve(
    options.out ?? path.join(options.siteRoot ?? DEFAULT_SITE_ROOT, "dist")
  );
  if (!fs.existsSync(expected)) {
    throw new Error(`Generated site drift: missing ${expected}`);
  }
  const temporary = fs.mkdtempSync(path.join(path.dirname(expected), ".dist-check-"));
  try {
    buildSite({ ...options, out: temporary, verifyOnly: true });
    const expectedFiles = directorySnapshot(expected);
    const actualFiles = directorySnapshot(temporary);
    if (expectedFiles.size !== actualFiles.size) {
      throw new Error("Generated site drift: file count changed");
    }
    for (const [relativePath, content] of expectedFiles) {
      const actual = actualFiles.get(relativePath);
      if (!actual || !content.equals(actual)) {
        throw new Error(`Generated site drift: ${relativePath}`);
      }
    }
  } finally {
    fs.rmSync(temporary, { recursive: true, force: true });
  }
}

function readCatalog(catalogPath) {
  let value;
  try {
    value = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
  } catch (error) {
    throw new Error(`Malformed tutorial catalog: ${error.message}`);
  }
  if (!value || typeof value !== "object" || Array.isArray(value)
      || value.schemaVersion !== "1.0.0"
      || !Array.isArray(value.lessons) || !Array.isArray(value.docs)) {
    throw new Error("Malformed tutorial catalog: expected schemaVersion, lessons, and docs");
  }
  const lessons = value.lessons.map((lesson, index) => validateLesson(lesson, index));
  const docs = value.docs.map((doc, index) => validateDoc(doc, index));
  requireUnique(lessons.map(lesson => lesson.id), "lesson id");
  requireUnique(docs.map(doc => doc.path), "doc path");
  lessons.sort((a, b) => a.order - b.order || compareText(a.id, b.id));
  docs.sort((a, b) => a.order - b.order || compareText(a.title, b.title));
  return {
    lessons,
    docs: docs.map(doc => [doc.title, doc.path])
  };
}

function validateLesson(value, index) {
  const fields = ["id", "title", "summary", "command", "exerciseCommand", "verifyCommand"];
  if (!value || typeof value !== "object" || Array.isArray(value)
      || !Number.isSafeInteger(value.order) || value.order < 0
      || !/^lesson_\d+$/.test(value.id ?? "")
      || fields.some(field => typeof value[field] !== "string" || !value[field].trim())) {
    throw new Error(`Malformed tutorial catalog: lesson ${index}`);
  }
  return { ...value };
}

function validateDoc(value, index) {
  if (!value || typeof value !== "object" || Array.isArray(value)
      || !Number.isSafeInteger(value.order) || value.order < 0
      || typeof value.title !== "string" || !value.title.trim()
      || typeof value.path !== "string" || !/^docs\/[A-Za-z0-9._/-]+\.md$/.test(value.path)) {
    throw new Error(`Malformed tutorial catalog: doc ${index}`);
  }
  return { ...value };
}

function requireUnique(values, field) {
  if (new Set(values).size !== values.length) {
    throw new Error(`Malformed tutorial catalog: duplicate ${field}`);
  }
}

function compareFunctions(first, second) {
  return compareText(first.relativePath, second.relativePath)
    || first.line - second.line
    || compareText(first.className, second.className)
    || compareText(first.name, second.name)
    || compareText(first.kind, second.kind);
}

function compareText(first, second) {
  return Buffer.compare(
    Buffer.from(first.normalize("NFC"), "utf8"),
    Buffer.from(second.normalize("NFC"), "utf8")
  );
}

function directorySnapshot(root) {
  const result = new Map();
  walk(root, file => {
    result.set(path.relative(root, file).replaceAll(path.sep, "/"), fs.readFileSync(file));
  });
  return result;
}

function cleanOutput() {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
}

function writeStaticAssets() {
  const css = `
:root {
  color-scheme: light;
  --bg: #fbfcfd;
  --ink: #172026;
  --muted: #53616b;
  --line: #d8e0e7;
  --panel: #ffffff;
  --soft: #eef6f4;
  --accent: #0b6e69;
  --accent-2: #8a4b12;
  --code: #101820;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  color: var(--ink);
  background: var(--bg);
  line-height: 1.55;
}
a { color: var(--accent-2); }
header {
  border-bottom: 1px solid var(--line);
  background: linear-gradient(180deg, #eef7f5 0%, #fbfcfd 100%);
}
.topbar, main, footer {
  max-width: 1180px;
  margin: 0 auto;
  padding-left: 24px;
  padding-right: 24px;
}
.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding-top: 18px;
  padding-bottom: 18px;
}
.brand {
  font-weight: 750;
  color: var(--ink);
  text-decoration: none;
}
nav {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
nav a {
  color: var(--muted);
  text-decoration: none;
  font-size: 0.95rem;
}
nav a.active {
  color: var(--accent);
  font-weight: 700;
}
.hero {
  padding-top: 42px;
  padding-bottom: 36px;
}
h1 {
  max-width: 920px;
  margin: 0 0 12px;
  font-size: clamp(2rem, 4vw, 3.45rem);
  line-height: 1.05;
  letter-spacing: 0;
}
h2 {
  margin: 34px 0 12px;
  font-size: 1.45rem;
  letter-spacing: 0;
}
h3 {
  margin: 24px 0 8px;
  font-size: 1.08rem;
  letter-spacing: 0;
}
p { max-width: 82ch; }
.lead {
  color: var(--muted);
  font-size: 1.08rem;
}
main {
  padding-top: 28px;
  padding-bottom: 56px;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 14px;
}
.panel, .list-item {
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--panel);
  padding: 16px;
}
.list {
  display: grid;
  gap: 10px;
}
.meta {
  color: var(--muted);
  font-size: 0.92rem;
}
.pillrow {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 10px 0 0;
}
.pill {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--line);
  border-radius: 999px;
  padding: 3px 9px;
  background: var(--soft);
  color: var(--accent);
  font-size: 0.85rem;
}
pre, code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
pre {
  overflow-x: auto;
  border-radius: 8px;
  padding: 14px;
  color: #f6f8fa;
  background: var(--code);
}
code {
  font-size: 0.92em;
}
table {
  width: 100%;
  border-collapse: collapse;
  margin: 12px 0 20px;
}
th, td {
  border: 1px solid var(--line);
  padding: 9px;
  text-align: left;
  vertical-align: top;
}
th { background: #eef2f5; }
.toc {
  padding: 14px 16px;
  border-left: 4px solid var(--accent);
  background: var(--soft);
}
.source-note {
  word-break: break-word;
}
footer {
  color: var(--muted);
  border-top: 1px solid var(--line);
  padding-top: 20px;
  padding-bottom: 28px;
}
@media (max-width: 720px) {
  .topbar {
    align-items: flex-start;
    flex-direction: column;
  }
  .hero {
    padding-top: 28px;
  }
}
`;

  writeFile("assets/site.css", css.trimStart());
  writeFile("_headers", [
    "/*",
    "  X-Content-Type-Options: nosniff",
    "  Referrer-Policy: strict-origin-when-cross-origin",
    "  Cache-Control: public, max-age=300",
    "",
    "/assets/*",
    "  Cache-Control: public, max-age=31536000, immutable",
    ""
  ].join("\n"));
}

function renderHome(functions) {
  const lessonCards = LESSONS.map(lesson => {
    const lessonFunctions = functions.filter(fn => fn.lesson === lesson.id);
    return `
      <section class="panel">
        <h3><a href="lessons/${lesson.id}/">${escapeHtml(lesson.title)}</a></h3>
        <p>${escapeHtml(lesson.summary)}</p>
        <p class="meta">${lessonFunctions.length} generated function pages</p>
        <div class="pillrow">
          <span class="pill">workbook</span>
          <span class="pill">instructor notes</span>
          <span class="pill">edge cases</span>
        </div>
      </section>`;
  }).join("\n");

  return `
    <section class="hero">
      <h1>Java Tutorial For Developers Switching To Java</h1>
      <p class="lead">A Cloudflare Pages-ready course website with two-hour learner workbooks, full lesson guidance, and one generated page for every Java function in the tutorial repository.</p>
    </section>

    <section class="grid">
      ${lessonCards}
    </section>

    <h2>Use The Course</h2>
    <div class="grid">
      <section class="panel">
        <h3>Run The Java Labs</h3>
        <pre><code>scripts/test.sh
scripts/verify_answers.sh</code></pre>
      </section>
      <section class="panel">
        <h3>Deploy The Website</h3>
        <pre><code>cd cloudflare-pages
npm run build</code></pre>
        <p class="meta">Cloudflare Pages output directory: <code>dist</code>.</p>
      </section>
      <section class="panel">
        <h3>Function Coverage</h3>
        <p>The build detected <strong>${functions.length}</strong> Java functions, methods, constructors, compact record constructors, and interface methods.</p>
        <p><a href="functions/">Open the function index</a>.</p>
      </section>
    </div>

    <h2>Course Docs</h2>
    ${renderDocList()}
  `;
}

function renderLessonsIndex(functions) {
  return `
    <h1>Lessons</h1>
    <p class="lead">Each lesson page combines learner instructions, instructor notes, commands, edge-case guidance, and all related function pages.</p>
    <div class="list">
      ${LESSONS.map(lesson => {
        const count = functions.filter(fn => fn.lesson === lesson.id).length;
        return `
          <article class="list-item">
            <h2><a href="${lesson.id}/">${escapeHtml(lesson.title)}</a></h2>
            <p>${escapeHtml(lesson.summary)}</p>
            <p class="meta">${count} function pages generated for this lesson.</p>
          </article>`;
      }).join("\n")}
    </div>
  `;
}

function renderLesson(lesson, functions) {
  const lessonFunctions = functions.filter(fn => fn.lesson === lesson.id);
  const readme = readMarkdownIfExists(`${lesson.id}/README.md`);
  const workbook = readMarkdownIfExists(`${lesson.id}/workbook.md`);
  const notes = readMarkdownIfExists(`${lesson.id}/instructor_notes.md`);

  return `
    <h1>${escapeHtml(lesson.title)}</h1>
    <p class="lead">${escapeHtml(lesson.summary)}</p>
    <div class="grid">
      <section class="panel">
        <h3>Run</h3>
        <pre><code>${escapeHtml(lesson.command)}
${escapeHtml(lesson.exerciseCommand)}
scripts/apply_answers.sh ${escapeHtml(lesson.id)}
${escapeHtml(lesson.verifyCommand)}
scripts/reset_exercises.sh ${escapeHtml(lesson.id)}</code></pre>
      </section>
      <section class="panel">
        <h3>Function Pages</h3>
        <p>${lessonFunctions.length} pages generated for Java functions in this lesson.</p>
        <p><a href="../../functions/#${lesson.id}">View related functions</a></p>
      </section>
    </div>

    <h2>Lesson README</h2>
    ${markdownToHtml(readme)}

    <h2>Learner Workbook</h2>
    ${markdownToHtml(workbook)}

    <h2>Instructor Notes</h2>
    ${markdownToHtml(notes)}

    <h2 id="functions">Functions In This Lesson</h2>
    ${renderFunctionList(lessonFunctions, "../../")}
  `;
}

function renderDocsIndex() {
  return `
    <h1>Course Docs</h1>
    <p class="lead">Setup, delivery, assessment, and edge-case guidance for running the Java course.</p>
    ${renderDocList()}
  `;
}

function renderDocList() {
  return `
    <div class="list">
      ${DOCS.map(([title]) => `
        <article class="list-item">
          <h3><a href="/docs/${slugify(title)}/">${escapeHtml(title)}</a></h3>
        </article>`).join("\n")}
    </div>
  `;
}

function renderMarkdownDoc(title, relPath) {
  return `
    <h1>${escapeHtml(title)}</h1>
    ${markdownToHtml(readMarkdownIfExists(relPath))}
  `;
}

function renderFunctionIndex(functions) {
  return `
    <h1>Function Index</h1>
    <p class="lead">Every detected Java function has a generated guidance page. Use this when a learner asks "what does this method do?" or when you need a per-function teaching note.</p>
    <div class="toc">
      ${LESSONS.map(lesson => `<a href="#${lesson.id}">${escapeHtml(lesson.title)}</a>`).join(" | ")}
    </div>
    ${LESSONS.map(lesson => {
      const lessonFunctions = functions.filter(fn => fn.lesson === lesson.id);
      return `
        <h2 id="${lesson.id}">${escapeHtml(lesson.title)}</h2>
        ${renderFunctionList(lessonFunctions, "../")}`;
    }).join("\n")}
  `;
}

function renderFunctionList(functions, rootPrefix = "") {
  if (functions.length === 0) {
    return "<p>No functions detected.</p>";
  }
  return `
    <div class="list">
      ${functions.map(fn => `
        <article class="list-item">
          <h3><a href="${rootPrefix}functions/${fn.slug}/">${escapeHtml(fn.className)}.${escapeHtml(fn.name)}</a></h3>
          <p class="meta source-note">${escapeHtml(fn.relativePath)}:${fn.line} | ${escapeHtml(fn.kind)} | ${escapeHtml(fn.role)}</p>
          <pre><code>${escapeHtml(fn.signature)}</code></pre>
        </article>`).join("\n")}
    </div>
  `;
}

function renderFunctionPage(fn, functions) {
  const related = functions
    .filter(other => other.lesson === fn.lesson && other.slug !== fn.slug && other.className === fn.className)
    .slice(0, 12);
  const details = signatureDetails(fn);

  return `
    <h1>${escapeHtml(fn.className)}.${escapeHtml(fn.name)}</h1>
    <p class="lead">${escapeHtml(functionPurpose(fn))}</p>

    <div class="grid">
      <section class="panel">
        <h3>Location</h3>
        <p class="source-note"><code>${escapeHtml(fn.relativePath)}:${fn.line}</code></p>
        <p class="meta">Lesson: <a href="../../lessons/${fn.lesson}/">${escapeHtml(fn.lesson)}</a></p>
        <p class="meta">Role: ${escapeHtml(fn.role)} | Kind: ${escapeHtml(fn.kind)}</p>
      </section>
      <section class="panel">
        <h3>Run Context</h3>
        <pre><code>${escapeHtml(commandsForFunction(fn).join("\n"))}</code></pre>
      </section>
    </div>

    <h2>Signature</h2>
    <pre><code>${escapeHtml(fn.signature)}</code></pre>
    ${renderSignatureTable(details)}

    <h2>Tutorial Comment</h2>
    <p>${escapeHtml(tutorialComment(fn, details))}</p>

    <h2>Concept This Function Teaches</h2>
    ${conceptGuidance(fn)}

    <h2>Walkthrough</h2>
    ${walkthroughGuidance(fn, details)}

    <h2>How To Study This Function</h2>
    ${studyGuidance(fn)}

    <h2>Implementation Checklist</h2>
    ${implementationChecklist(fn, details)}

    <h2>Edge-Case Prompts</h2>
    ${edgeCaseGuidance(fn)}

    <h2>Source Comments And TODOs</h2>
    ${sourceCommentHtml(fn)}

    <h2>Common Mistakes</h2>
    ${commonMistakes(fn)}

    <h2>Source Excerpt</h2>
    <pre><code>${escapeHtml(fn.sourceExcerpt)}</code></pre>

    <h2>Related Functions In ${escapeHtml(fn.className)}</h2>
    ${related.length ? renderFunctionList(related, "../../") : "<p>No other functions in this class were detected.</p>"}
  `;
}

function signatureDetails(fn) {
  const normalized = fn.signature
    .replace(/\s*\{\s*$/, "")
    .replace(/\s*;\s*$/, "")
    .replace(/\s+/g, " ")
    .trim();
  const open = normalized.indexOf("(");
  const close = normalized.lastIndexOf(")");
  const before = open >= 0 ? normalized.slice(0, open).trim() : normalized;
  const paramsText = open >= 0 && close >= open ? normalized.slice(open + 1, close).trim() : "";
  const isConstructor = fn.kind.includes("constructor");
  const methodName = before.match(/([A-Za-z_]\w*)$/)?.[1] ?? fn.name;
  const prefix = before.slice(0, Math.max(0, before.length - methodName.length)).trim();
  const prefixParts = prefix.split(/\s+/).filter(Boolean);
  const modifiers = [];
  const returnParts = [];
  const modifierWords = new Set(["public", "private", "protected", "static", "final", "abstract", "default", "synchronized", "native", "strictfp"]);
  for (const part of prefixParts) {
    if (modifierWords.has(part)) {
      modifiers.push(part);
    } else {
      returnParts.push(part);
    }
  }
  const returnType = isConstructor ? "constructs " + fn.className : (returnParts.join(" ") || "unknown");
  const params = splitParams(paramsText).map(param => {
    const clean = param.trim();
    if (!clean) {
      return null;
    }
    const parts = clean.split(/\s+/);
    return {
      name: parts.at(-1) ?? clean,
      type: parts.slice(0, -1).join(" ") || "value",
      raw: clean
    };
  }).filter(Boolean);

  return {
    normalized,
    methodName,
    returnType,
    modifiers,
    params
  };
}

function splitParams(paramsText) {
  if (!paramsText) {
    return [];
  }
  const params = [];
  let current = "";
  let depth = 0;
  for (const char of paramsText) {
    if (char === "<") depth++;
    if (char === ">") depth--;
    if (char === "," && depth === 0) {
      params.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  if (current.trim()) {
    params.push(current);
  }
  return params;
}

function renderSignatureTable(details) {
  const params = details.params.length
    ? details.params.map(param => `<tr><td><code>${escapeHtml(param.name)}</code></td><td><code>${escapeHtml(param.type)}</code></td><td>${escapeHtml(parameterNote(param.name, param.type))}</td></tr>`).join("\n")
    : `<tr><td colspan="3">No parameters. Focus on object state, constants, or values created inside the function.</td></tr>`;

  return `
    <table>
      <tbody>
        <tr><th>Return / Result</th><td colspan="2"><code>${escapeHtml(details.returnType)}</code></td></tr>
        <tr><th>Modifiers</th><td colspan="2">${details.modifiers.length ? details.modifiers.map(item => `<code>${escapeHtml(item)}</code>`).join(" ") : "package/default behavior"}</td></tr>
      </tbody>
    </table>
    <table>
      <thead><tr><th>Parameter</th><th>Type</th><th>What To Check</th></tr></thead>
      <tbody>${params}</tbody>
    </table>`;
}

function parameterNote(name, type) {
  const text = `${name} ${type}`.toLowerCase();
  if (text.includes("list") || text.includes("map") || text.includes("set")) {
    return "Check empty input, duplicates, ordering, and whether the function mutates the collection.";
  }
  if (text.includes("int") || text.includes("long") || text.includes("double")) {
    return "Check boundary values, invalid negatives when relevant, rounding, and overflow risk.";
  }
  if (text.includes("string")) {
    return "Check blank text, casing, exact matching, and whether whitespace should be preserved.";
  }
  if (text.includes("channel") || text.includes("operator")) {
    return "Check delegation order and whether the wrapper changes input, output, or side effects.";
  }
  if (text.includes("image") || text.includes("rgb") || text.includes("gray")) {
    return "Check valid byte range, coordinate bounds, and clamping behavior.";
  }
  if (text.includes("request") || text.includes("response") || text.includes("controller")) {
    return "Check missing values, invalid input, HTTP status behavior, and JSON field names.";
  }
  return "Check what values are legal and whether null-like absence is possible.";
}

function tutorialComment(fn, details) {
  if (fn.role === "exercise") {
    return `${fn.className}.${fn.name} is learner-editable. Its page should be read as a mini tutorial: understand the signature, implement only this contract, then use the verifier to prove edge cases.`;
  }
  if (fn.role === "answer") {
    return `${fn.className}.${fn.name} is the reference implementation. Compare it with your own solution after you have attempted the exercise; focus on behavior, validation, and tradeoffs.`;
  }
  if (fn.role === "stub") {
    return `${fn.className}.${fn.name} is a reset stub. It intentionally keeps the project runnable while leaving meaningful behavior for the learner to implement.`;
  }
  if (fn.role === "test") {
    return `${fn.className}.${fn.name} is executable tutorial guidance. Read the test name and assertions as the behavior Spring Boot must provide.`;
  }
  if (fn.className === "AnswerVerifier") {
    return `${fn.className}.${fn.name} is part of the executable specification. Each assertion describes a behavior the tutorial expects learners to understand.`;
  }
  if (details.params.length === 0 && details.returnType === "void") {
    return `${fn.className}.${fn.name} is mostly about sequencing side effects. Read it by following each statement in order and connecting it to the lesson command output.`;
  }
  return `${fn.className}.${fn.name} demonstrates how Java expresses a small contract with explicit input types and a declared result. Read the parameters first, then trace how the body enforces or transforms them.`;
}

function conceptGuidance(fn) {
  const lower = `${fn.className}.${fn.name} ${fn.relativePath}`.toLowerCase();
  const concepts = [];
  if (fn.kind.includes("constructor")) {
    concepts.push("Construction: what state is accepted, initialized, copied, or rejected before an object can exist.");
  }
  if (lower.includes("record") || fn.kind.includes("compact")) {
    concepts.push("Record validation: compact constructors let a value type protect invariants while keeping concise data syntax.");
  }
  if (lower.includes("price") || lower.includes("subtotal") || lower.includes("discount") || lower.includes("tax") || lower.includes("shipping")) {
    concepts.push("Domain arithmetic: small money calculations require explicit rounding, validation, and boundary rules.");
  }
  if (lower.includes("decorator") || lower.includes("channel") || lower.includes("process") || lower.includes("prefix") || lower.includes("audit")) {
    concepts.push("Decoration: behavior can be added by wrapping an object that keeps the same interface.");
  }
  if (lower.includes("thread") || lower.includes("parallel") || lower.includes("future") || lower.includes("executor")) {
    concepts.push("Concurrency: split independent work into tasks, collect results deliberately, and avoid accidental shared mutable state.");
  }
  if (lower.includes("map") || lower.includes("count") || lower.includes("top") || lower.includes("merge")) {
    concepts.push("Collection processing: define how empty inputs, duplicate keys, ordering, and ties behave.");
  }
  if (lower.includes("image") || lower.includes("pixel") || lower.includes("gray") || lower.includes("sobel") || lower.includes("kernel") || lower.includes("clamp")) {
    concepts.push("Image preprocessing: numeric helper functions must make range, rounding, and boundary behavior explicit.");
  }
  if (lower.includes("spring") || lower.includes("controller") || lower.includes("request") || lower.includes("response") || lower.includes("greeting") || lower.includes("hello")) {
    concepts.push("Spring Boot web flow: annotations map HTTP requests to Java methods, while services keep business rules testable without the server.");
  }
  if (lower.includes("configuration") || lower.includes("properties")) {
    concepts.push("Externalized configuration: values from properties files become typed Java values that can be validated and tested.");
  }
  if (lower.includes("exception") || lower.includes("error")) {
    concepts.push("HTTP error translation: service exceptions should become predictable status codes and response bodies at the edge of the app.");
  }
  if (fn.name === "main") {
    concepts.push("Entry point reading: `main` shows the lesson flow and is the best place to connect source code to terminal output.");
  }
  if (concepts.length === 0) {
    concepts.push("Local contract design: this function has a narrow responsibility that should be understood before modifying neighboring code.");
  }
  return `<ul>${concepts.map(item => `<li>${escapeHtml(item)}</li>`).join("\n")}</ul>`;
}

function walkthroughGuidance(fn, details) {
  const steps = [];
  steps.push(`Start with the result: this function returns or produces <code>${escapeHtml(details.returnType)}</code>.`);
  if (details.params.length) {
    steps.push(`Identify the inputs: ${details.params.map(param => `<code>${escapeHtml(param.name)}</code>`).join(", ")}.`);
  } else {
    steps.push("There are no explicit parameters, so focus on object fields, constants, constructed values, or side effects.");
  }
  if (fn.kind.includes("constructor")) {
    steps.push("Read validation and assignments before anything else; constructor code defines which object states are legal.");
  } else if (fn.role === "exercise") {
    steps.push("Read the TODO comment in the source excerpt, then implement the smallest behavior that satisfies the stated contract.");
  } else if (fn.className === "AnswerVerifier") {
    steps.push("Read each assertion label as a requirement. The verifier is executable documentation for the lesson.");
  } else {
    steps.push("Trace the body from top to bottom and mark every branch, delegation call, loop, or return value transformation.");
  }
  steps.push("Run the command shown in Run Context and connect the output back to this function.");
  return `<ol>${steps.map(item => `<li>${item}</li>`).join("\n")}</ol>`;
}

function implementationChecklist(fn, details) {
  const items = [
    "Keep the method name, parameters, return type, and package unchanged.",
    "Add validation only where the lesson contract requires it.",
    "Prefer a clear loop over a clever stream until the behavior is obvious.",
    "Run the lesson exercise after each small change."
  ];
  if (details.params.some(param => /List|Map|Set/.test(param.type))) {
    items.push("Decide whether output order matters and document the tie-break rule in code or tests.");
    items.push("Do not mutate input collections unless the function contract explicitly says to.");
  }
  if (fn.lesson === "lesson_2") {
    items.push("For decorators, decide whether the wrapper changes the message before delegation, the result after delegation, or both.");
  }
  if (fn.lesson === "lesson_3") {
    items.push("For parallel code, return independent results from tasks and merge them outside the worker body when possible.");
  }
  if (fn.lesson === "lesson_4") {
    items.push("For pixel math, clamp output to the expected numeric range and be explicit about rounding.");
  }
  if (fn.lesson === "lesson_6") {
    items.push("For Spring Boot code, keep routing in controllers and reusable behavior in services.");
    items.push("Check the HTTP status and JSON body, not only the Java return value.");
  }
  if (fn.role === "answer") {
    items.push("Compare this answer to your version by behavior first, then by style.");
  }
  return `<ul>${items.map(item => `<li>${escapeHtml(item)}</li>`).join("\n")}</ul>`;
}

function sourceCommentHtml(fn) {
  const comments = fn.sourceExcerpt
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line.startsWith("//"))
    .map(line => line.replace(/^\/\/\s?/, ""));
  if (comments.length === 0) {
    return "<p>No explicit source comment is attached to this function. Use the generated tutorial sections on this page as the teaching note.</p>";
  }
  return `<ul>${comments.map(comment => `<li>${escapeHtml(comment)}</li>`).join("\n")}</ul>`;
}

function commonMistakes(fn) {
  const lower = `${fn.className}.${fn.name} ${fn.relativePath}`.toLowerCase();
  const mistakes = [];
  if (fn.kind.includes("constructor")) {
    mistakes.push("Accepting invalid state because validation was skipped or placed after dependent work.");
  }
  if (lower.includes("optional")) {
    mistakes.push("Returning null instead of an empty Optional.");
  }
  if (lower.includes("discount") || lower.includes("tax") || lower.includes("shipping")) {
    mistakes.push("Forgetting boundary values such as 0 percent, 100 percent, exact thresholds, or invalid negatives.");
  }
  if (lower.includes("decorator") || lower.includes("channel") || lower.includes("process")) {
    mistakes.push("Returning the delegated result immediately instead of returning a new wrapper.");
    mistakes.push("Putting a side effect on the wrong side of delegation.");
  }
  if (lower.includes("parallel") || lower.includes("thread") || lower.includes("future")) {
    mistakes.push("Mutating a shared HashMap from several tasks.");
    mistakes.push("Swallowing InterruptedException instead of restoring the interrupt flag.");
  }
  if (lower.includes("image") || lower.includes("gray") || lower.includes("sobel") || lower.includes("clamp") || lower.includes("sample")) {
    mistakes.push("Confusing x/y coordinates with row/column array indexes.");
    mistakes.push("Forgetting to clamp values into the displayable byte range.");
  }
  if (lower.includes("spring") || lower.includes("controller") || lower.includes("request") || lower.includes("response") || lower.includes("greeting") || lower.includes("hello")) {
    mistakes.push("Putting reusable business rules directly in a controller method instead of a service.");
    mistakes.push("Testing only the Java method and forgetting the HTTP status or JSON shape.");
  }
  if (lower.includes("configuration") || lower.includes("properties")) {
    mistakes.push("Hard-coding values that should come from configuration.");
  }
  if (mistakes.length === 0) {
    mistakes.push("Changing neighboring code before understanding this function's narrow contract.");
    mistakes.push("Testing only the happy path and missing empty or invalid input.");
  }
  return `<ul>${mistakes.map(item => `<li>${escapeHtml(item)}</li>`).join("\n")}</ul>`;
}

function functionPurpose(fn) {
  if (fn.role === "exercise") {
    return "Learner-editable function. Read the TODO, preserve the signature, implement behavior, and compare with the answer verifier.";
  }
  if (fn.role === "answer") {
    return "Reference answer implementation. Use it to compare behavior and tradeoffs after trying the exercise.";
  }
  if (fn.role === "stub") {
    return "Reset copy for learner exercises. This keeps the course runnable before answers are filled in.";
  }
  if (fn.role === "test") {
    return "Executable test requirement. Use it to connect tutorial expectations to verified Spring Boot behavior.";
  }
  if (fn.className === "AnswerVerifier") {
    return "Assertion-based verifier for answer behavior and edge cases.";
  }
  if (fn.name === "main") {
    return "Program entry point for running a lesson demo, exercise, or verifier.";
  }
  if (fn.kind.includes("constructor")) {
    return "Constructor or compact record constructor. Study what state is accepted, rejected, or initialized.";
  }
  return "Java function generated from the tutorial source. Study its inputs, output, side effects, and role in the lesson.";
}

function studyGuidance(fn) {
  const items = [
    "Read the full signature before reading the body. Identify parameter types, return type, exceptions, and whether the method is static.",
    "Predict one normal input and one boundary input before running code.",
    "Trace callers from the lesson page or source file so the function is not studied in isolation.",
    "Preserve public signatures when editing exercises; scripts and verifiers depend on those contracts."
  ];

  if (fn.role === "exercise") {
    items.push("Run the exercise before and after implementing this function so you can see the placeholder behavior change.");
    items.push("Apply answers only after you have a concrete attempt or a precise question.");
  }
  if (fn.className === "AnswerVerifier") {
    items.push("Treat each assertion as a specification line. If it fails, read the label before changing code.");
  }
  if (fn.lesson === "lesson_3") {
    items.push("For concurrency functions, check whether shared mutable state is necessary. Prefer independent results plus deterministic merging.");
  }
  if (fn.lesson === "lesson_4") {
    items.push("For image functions, write down the numeric range first. Most bugs come from invalid bounds, rounding, or coordinate confusion.");
  }
  if (fn.lesson === "lesson_6") {
    items.push("For Spring Boot functions, identify whether the code is startup, routing, service logic, configuration, or test verification.");
    items.push("When a function is attached to an HTTP route, call the route once and compare the response body to the Java return type.");
  }

  return `<ul>${items.map(item => `<li>${escapeHtml(item)}</li>`).join("\n")}</ul>`;
}

function edgeCaseGuidance(fn) {
  const lower = `${fn.className}.${fn.name}`.toLowerCase();
  const prompts = [];
  if (lower.includes("discount") || lower.includes("tax") || lower.includes("shipping") || lower.includes("subtotal")) {
    prompts.push("Try empty input, zero values, maximum percentages, invalid negative values, and exact threshold boundaries.");
  }
  if (lower.includes("top") || lower.includes("sort") || lower.includes("merge") || lower.includes("count")) {
    prompts.push("Try empty collections, ties, duplicate keys, case differences, and deterministic ordering.");
  }
  if (lower.includes("decorator") || lower.includes("prefix") || lower.includes("audit") || lower.includes("block") || lower.includes("trunc")) {
    prompts.push("Move this wrapper earlier or later in the stack and predict which message or side effect changes.");
  }
  if (lower.includes("thread") || lower.includes("parallel") || lower.includes("future")) {
    prompts.push("Check empty work lists, task failures, result ordering, and shared-state mutation.");
  }
  if (lower.includes("clamp") || lower.includes("luma") || lower.includes("sobel") || lower.includes("gray") || lower.includes("sample") || lower.includes("image")) {
    prompts.push("Try values below range, above range, exact boundaries, corner pixels, and ragged image arrays.");
  }
  if (lower.includes("hello") || lower.includes("greeting") || lower.includes("controller") || lower.includes("request") || lower.includes("response")) {
    prompts.push("Try missing query parameters, blank strings, URL-encoded punctuation, invalid punctuation, long names, JSON bodies, and repeated calls.");
  }
  if (prompts.length === 0) {
    prompts.push("Try null-like absence where applicable, empty input, invalid values, and repeated calls.");
  }
  return `<ul>${prompts.map(item => `<li>${escapeHtml(item)}</li>`).join("\n")}</ul>`;
}

function commandsForFunction(fn) {
  const lesson = LESSONS.find(item => item.id === fn.lesson);
  if (!lesson) {
    return ["scripts/test.sh"];
  }
  const commands = [lesson.command, lesson.exerciseCommand];
  if (fn.role === "exercise" || fn.role === "answer" || fn.className === "AnswerVerifier") {
    commands.push(`scripts/apply_answers.sh ${lesson.id}`);
    commands.push(lesson.verifyCommand);
    commands.push(`scripts/reset_exercises.sh ${lesson.id}`);
  }
  return commands;
}

function listJavaFiles(root) {
  const lessons = fs.readdirSync(root, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && /^lesson_\d+$/.test(entry.name))
    .map(entry => path.join(root, entry.name))
    .sort(compareText);

  const files = [];
  for (const lessonDir of lessons) {
    walk(lessonDir, file => {
      if (file.endsWith(".java")) {
        files.push(file);
      }
    });
  }
  return files.sort(compareText);
}

function walk(dir, visitor) {
  const entries = fs.readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => compareText(a.name, b.name));
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath, visitor);
    } else {
      visitor(fullPath);
    }
  }
}

function extractFunctions(filePath) {
  const source = fs.readFileSync(filePath, "utf8");
  const lines = source.split(/\r?\n/);
  const relativePath = path.relative(COURSE_ROOT, filePath).replaceAll(path.sep, "/");
  const lesson = relativePath.split("/")[0];
  const role = roleFromPath(relativePath);
  const packageName = matchFirst(source, /package\s+([^;]+);/) ?? "";
  const typeMatch = source.match(/\b(class|record|interface|enum)\s+([A-Za-z_]\w*)/);
  const classKind = typeMatch ? typeMatch[1] : "class";
  const className = typeMatch ? typeMatch[2] : path.basename(filePath, ".java");

  const functions = [];
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("//") || trimmed.startsWith("*") || trimmed.startsWith("@")) {
      continue;
    }

    const compact = parseCompactConstructor(trimmed, className);
    if (compact) {
      const excerpt = extractBlock(lines, index);
      functions.push(makeFunction({
        filePath,
        relativePath,
        lesson,
        role,
        packageName,
        className,
        name: className,
        kind: "compact constructor",
        signature: compact.signature,
        line: index + 1,
        sourceExcerpt: excerpt
      }));
      continue;
    }

    if (!trimmed.includes("(") || CONTROL_WORDS.has(trimmed.split(/\s|\(/)[0])) {
      continue;
    }

    const declaration = collectDeclaration(lines, index);
    if (!declaration) {
      continue;
    }

    const parsed = parseMethodDeclaration(declaration.text, className, classKind);
    if (!parsed) {
      continue;
    }

    const excerpt = declaration.text.endsWith(";")
      ? lines.slice(index, declaration.endIndex + 1).join("\n")
      : extractBlock(lines, index);

    functions.push(makeFunction({
      filePath,
      relativePath,
      lesson,
      role,
      packageName,
      className,
      name: parsed.name,
      kind: parsed.kind,
      signature: declaration.text,
      line: index + 1,
      sourceExcerpt: excerpt
    }));
  }

  return functions;
}

function parseCompactConstructor(trimmed, className) {
  const regex = new RegExp(`^(?:public|private|protected)?\\s*${escapeRegExp(className)}\\s*\\{$`);
  if (!regex.test(trimmed)) {
    return null;
  }
  return { signature: trimmed };
}

function collectDeclaration(lines, startIndex) {
  const parts = [];
  let parenBalance = 0;
  for (let index = startIndex; index < Math.min(lines.length, startIndex + 8); index++) {
    const stripped = lines[index].trim();
    if (!stripped || stripped.startsWith("//") || stripped.startsWith("@")) {
      continue;
    }
    parts.push(stripped);
    parenBalance += countChar(stripped, "(") - countChar(stripped, ")");
    const joined = parts.join(" ").replace(/\s+/g, " ").trim();
    if (parenBalance <= 0 && (joined.endsWith("{") || joined.endsWith(";"))) {
      return { text: joined, endIndex: index };
    }
  }
  return null;
}

function parseMethodDeclaration(declaration, className, classKind) {
  if (/\b(class|record|interface|enum)\b/.test(declaration)) {
    return null;
  }
  if (declaration.includes("->")) {
    return null;
  }
  if (declaration.includes("=")) {
    return null;
  }

  const firstToken = declaration.split(/\s+/)[0];
  const startsLikeDeclaration = /^(public|private|protected|static|final|abstract|default|synchronized|<)/.test(firstToken);
  if (classKind !== "interface" && !startsLikeDeclaration) {
    return null;
  }
  if (classKind === "interface" && !startsLikeDeclaration && !declaration.endsWith(";")) {
    return null;
  }

  const constructorRegex = new RegExp(`^(?:(?:public|private|protected)\\s+)?${escapeRegExp(className)}\\s*\\((.*)\\)\\s*(?:throws\\s+.*?)?\\s*\\{$`);
  if (constructorRegex.test(declaration)) {
    return { name: className, kind: "constructor" };
  }

  const methodRegex = /^(?:(?:public|private|protected)\s+)?(?:(?:static|final|abstract|default|synchronized)\s+)*(?:<[^>]+>\s+)?(.+?)\s+([A-Za-z_]\w*)\s*\((.*)\)\s*(?:throws\s+.*?)?\s*[;{]$/;
  const match = declaration.match(methodRegex);
  if (!match) {
    return null;
  }
  const returnType = match[1].trim();
  const name = match[2];
  if (!returnType || CONTROL_WORDS.has(name) || CONTROL_WORDS.has(returnType)) {
    return null;
  }
  return { name, kind: declaration.endsWith(";") ? "interface method" : "method" };
}

function extractBlock(lines, startIndex) {
  let braceBalance = 0;
  let started = false;
  const block = [];
  for (let index = startIndex; index < lines.length; index++) {
    const line = lines[index];
    block.push(line);
    for (const char of line) {
      if (char === "{") {
        braceBalance++;
        started = true;
      } else if (char === "}") {
        braceBalance--;
      }
    }
    if (started && braceBalance <= 0) {
      break;
    }
  }
  return block.join("\n");
}

function makeFunction(data) {
  const base = `${data.lesson}-${data.relativePath.replace(/\.java$/, "")}-${data.name}-${data.line}`;
  return {
    ...data,
    slug: slugify(base)
  };
}

function roleFromPath(relativePath) {
  if (relativePath.includes("/answers/")) return "answer";
  if (relativePath.includes("/stubs/")) return "stub";
  if (relativePath.includes("/src/exercise/")) return "exercise";
  if (relativePath.includes("/src/demo/")) return "demo";
  if (relativePath.includes("/src/test/")) return "test";
  if (relativePath.includes("/playground/")) return "playground";
  return "source";
}

function readMarkdownIfExists(relPath) {
  const file = path.join(COURSE_ROOT, relPath);
  if (!fs.existsSync(file)) {
    return "";
  }
  return fs.readFileSync(file, "utf8");
}

function markdownToHtml(markdown) {
  const lines = markdown.split(/\r?\n/);
  const html = [];
  let paragraph = [];
  let list = [];
  let inCode = false;
  let code = [];
  let table = [];

  const flushParagraph = () => {
    if (paragraph.length) {
      html.push(`<p>${inlineMarkdown(paragraph.join(" "))}</p>`);
      paragraph = [];
    }
  };
  const flushList = () => {
    if (list.length) {
      html.push(`<ul>${list.map(item => `<li>${inlineMarkdown(item)}</li>`).join("")}</ul>`);
      list = [];
    }
  };
  const flushTable = () => {
    if (table.length) {
      html.push(renderTable(table));
      table = [];
    }
  };

  for (const line of lines) {
    if (line.startsWith("```")) {
      if (inCode) {
        html.push(`<pre><code>${escapeHtml(code.join("\n"))}</code></pre>`);
        inCode = false;
        code = [];
      } else {
        flushParagraph();
        flushList();
        flushTable();
        inCode = true;
      }
      continue;
    }

    if (inCode) {
      code.push(line);
      continue;
    }

    if (!line.trim()) {
      flushParagraph();
      flushList();
      flushTable();
      continue;
    }

    if (/^#{1,6}\s+/.test(line)) {
      flushParagraph();
      flushList();
      flushTable();
      const level = Math.min(3, line.match(/^#+/)[0].length + 1);
      html.push(`<h${level}>${inlineMarkdown(line.replace(/^#{1,6}\s+/, ""))}</h${level}>`);
      continue;
    }

    if (/^\s*-\s+/.test(line)) {
      flushParagraph();
      flushTable();
      list.push(line.replace(/^\s*-\s+/, ""));
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      flushParagraph();
      flushTable();
      list.push(line.replace(/^\s*\d+\.\s+/, ""));
      continue;
    }

    if (line.includes("|") && line.trim().startsWith("|")) {
      flushParagraph();
      flushList();
      table.push(line);
      continue;
    }

    paragraph.push(line.trim());
  }

  flushParagraph();
  flushList();
  flushTable();
  if (inCode) {
    html.push(`<pre><code>${escapeHtml(code.join("\n"))}</code></pre>`);
  }
  return html.join("\n");
}

function renderTable(rows) {
  const cleanRows = rows
    .map(row => row.trim())
    .filter(row => !/^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(row));
  if (cleanRows.length === 0) {
    return "";
  }
  const cells = cleanRows.map(row => row.replace(/^\|/, "").replace(/\|$/, "").split("|").map(cell => cell.trim()));
  const [head, ...body] = cells;
  return `
    <table>
      <thead><tr>${head.map(cell => `<th>${inlineMarkdown(cell)}</th>`).join("")}</tr></thead>
      <tbody>${body.map(row => `<tr>${row.map(cell => `<td>${inlineMarkdown(cell)}</td>`).join("")}</tr>`).join("")}</tbody>
    </table>`;
}

function inlineMarkdown(text) {
  let value = escapeHtml(text);
  value = value.replace(/`([^`]+)`/g, "<code>$1</code>");
  value = value.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  value = value.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_match, label, href) => `<a href="${escapeHtml(href)}">${label}</a>`);
  return value;
}

function pageShell(title, body, active) {
  const nav = [
    ["home", "/", "Home"],
    ["lessons", "/lessons/", "Lessons"],
    ["functions", "/functions/", "Functions"],
    ["docs", "/docs/", "Docs"]
  ].map(([key, href, label]) => `<a class="${active === key ? "active" : ""}" href="${href}">${label}</a>`).join("\n");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)} | Java Tutorial</title>
  <link rel="stylesheet" href="/assets/site.css">
</head>
<body>
  <header>
    <div class="topbar">
      <a class="brand" href="/">Java Tutorial</a>
      <nav aria-label="Primary">
        ${nav}
      </nav>
    </div>
  </header>
  <main>
    ${body}
  </main>
  <footer>
    <p>Static Cloudflare Pages course site generated from the Java tutorial repository.</p>
  </footer>
</body>
</html>
`;
}

function writePage(relPath, title, body, active) {
  writeFile(relPath, pageShell(title, body, active));
}

function writeJson(relPath, value) {
  writeFile(relPath, `${JSON.stringify(value, null, 2)}\n`);
}

function writeFile(relPath, content) {
  const target = path.join(OUT, relPath);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
}

function verifyFunctionPages(functions) {
  const requiredSections = [
    "Tutorial Comment",
    "Concept This Function Teaches",
    "Walkthrough",
    "Implementation Checklist",
    "Edge-Case Prompts",
    "Source Comments And TODOs",
    "Common Mistakes",
    "Source Excerpt"
  ];
  const missing = functions.filter(fn => !fs.existsSync(path.join(OUT, "functions", fn.slug, "index.html")));
  if (missing.length > 0) {
    throw new Error(`Missing generated function pages:\n${missing.map(fn => fn.slug).join("\n")}`);
  }
  const incomplete = [];
  for (const fn of functions) {
    const file = path.join(OUT, "functions", fn.slug, "index.html");
    const html = fs.readFileSync(file, "utf8");
    const missingSections = requiredSections.filter(section => !html.includes(section));
    if (missingSections.length > 0) {
      incomplete.push(`${fn.slug}: ${missingSections.join(", ")}`);
    }
  }
  if (incomplete.length > 0) {
    throw new Error(`Generated function pages missing tutorial sections:\n${incomplete.join("\n")}`);
  }
}

function matchFirst(text, regex) {
  const match = text.match(regex);
  return match ? match[1] : null;
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 180);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function countChar(value, char) {
  return [...value].filter(item => item === char).length;
}

export {
  buildSite,
  checkSite,
  compareFunctions,
  compareText,
  readCatalog
};

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
