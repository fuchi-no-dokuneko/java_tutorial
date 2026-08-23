import assert from "node:assert/strict";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const SITE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(SITE_ROOT, "dist");
const chromium = process.env.CHROMIUM_BIN ?? "/snap/bin/chromium";
const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "java-tutorial-browser-"));
const port = await freePort();
const debugPort = await freePort();
const origin = `http://127.0.0.1:${port}`;
let server;
let browser;

try {
  server = spawn(process.execPath, [
    "scripts/serve-dist.mjs", "--host", "127.0.0.1", "--port", String(port)
  ], { cwd: SITE_ROOT, stdio: ["ignore", "pipe", "pipe"] });
  await waitForHttp(`${origin}/`);

  browser = spawn(chromium, [
    "--headless=new",
    "--no-sandbox",
    "--disable-gpu",
    "--disable-dev-shm-usage",
    "--no-first-run",
    "--no-default-browser-check",
    "--no-proxy-server",
    "--remote-debugging-address=127.0.0.1",
    `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${temporary}`,
    "about:blank"
  ], { stdio: ["ignore", "pipe", "pipe"] });
  await waitForDevTools(debugPort);
  const targetResponse = await fetch(
    `http://127.0.0.1:${debugPort}/json/new?${encodeURIComponent(`${origin}/`)}`,
    { method: "PUT" }
  );
  assert.equal(targetResponse.status, 200);
  const target = await targetResponse.json();
  const cdp = await connectCdp(target.webSocketDebuggerUrl);
  await cdp.call("Page.enable");
  await cdp.call("Runtime.enable");
  await cdp.call("Page.navigate", { url: `${origin}/` });
  await waitReady(cdp);

  const home = await evaluate(cdp, `({
    title: document.title,
    navLinks: [...document.querySelectorAll('nav a')].map(a => a.href),
    main: Boolean(document.querySelector('main')),
    negativeTabindex: document.querySelectorAll('a[tabindex="-1"]').length
  })`);
  assert.match(home.title, /^Java Tutorial Course/);
  assert.equal(home.main, true);
  assert.ok(home.navLinks.length >= 4);
  assert.equal(home.negativeTabindex, 0);

  await evaluate(cdp, "document.body.focus(); true");
  await cdp.call("Input.dispatchKeyEvent", { type: "keyDown", key: "Tab", code: "Tab" });
  await cdp.call("Input.dispatchKeyEvent", { type: "keyUp", key: "Tab", code: "Tab" });
  const focused = await evaluate(cdp, "({tag: document.activeElement.tagName, href: document.activeElement.href || ''})");
  assert.equal(focused.tag, "A");
  assert.ok(focused.href.startsWith(origin));

  const keyPages = ["/lessons/", "/lessons/lesson_1/", "/functions/", "/docs/"];
  for (const page of keyPages) {
    await cdp.call("Page.navigate", { url: `${origin}${page}` });
    await waitReady(cdp);
    const state = await evaluate(cdp, "({title: document.title, main: Boolean(document.querySelector('main')), links: document.links.length})");
    assert.equal(state.main, true);
    assert.ok(state.title.length > 0);
    assert.ok(state.links > 0);
  }

  const links = internalLinks();
  const failures = [];
  for (const link of links) {
    const response = await fetch(`${origin}${link}`, { redirect: "manual" });
    if (response.status !== 200) failures.push(`${link}:${response.status}`);
  }
  assert.deepEqual(failures, []);
  fs.mkdirSync(path.join(SITE_ROOT, "coverage"), { recursive: true });
  fs.writeFileSync(path.join(SITE_ROOT, "coverage", "browser-navigation.json"), JSON.stringify({
    passed: true,
    mocks: 0,
    chromium,
    internalLinks: links.length,
    keyboardFocusedAnchor: true,
    keyPages: keyPages.length
  }, null, 2) + "\n");
  cdp.close();
  console.log(`Chromium navigation passed: ${links.length} links and ${keyPages.length} key pages.`);
} finally {
  if (browser) browser.kill("SIGTERM");
  if (server) server.kill("SIGTERM");
  fs.rmSync(temporary, { recursive: true, force: true });
}

function internalLinks() {
  const links = new Set(["/"]);
  visit(DIST, file => {
    if (!file.endsWith(".html")) return;
    const html = fs.readFileSync(file, "utf8");
    const relative = path.relative(DIST, file).replaceAll(path.sep, "/");
    const pagePath = `/${relative.replace(/index\.html$/, "")}`;
    const base = new URL(pagePath, origin);
    for (const match of html.matchAll(/href="([^"]+)"/g)) {
      const target = new URL(match[1], base);
      if (target.origin === origin) links.add(`${target.pathname}${target.search}`);
    }
  });
  return [...links].toSorted();
}

async function connectCdp(url) {
  const socket = new WebSocket(url);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  let nextId = 1;
  const pending = new Map();
  socket.addEventListener("message", event => {
    const message = JSON.parse(event.data);
    if (!message.id || !pending.has(message.id)) return;
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message));
    else resolve(message.result);
  });
  return {
    call(method, params = {}) {
      const id = nextId++;
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        socket.send(JSON.stringify({ id, method, params }));
      });
    },
    close() { socket.close(); }
  };
}

async function evaluate(cdp, expression) {
  const result = await cdp.call("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true
  });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  return result.result.value;
}

async function waitReady(cdp) {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (await evaluate(cdp, "document.readyState") === "complete") return;
    await delay(25);
  }
  throw new Error("Chromium page did not become ready");
}

async function waitForHttp(url) {
  for (let attempt = 0; attempt < 100; attempt++) {
    try {
      if ((await fetch(url)).status === 200) return;
    } catch {}
    await delay(25);
  }
  throw new Error("IPv4 localhost server did not start");
}

async function waitForDevTools(port) {
  for (let attempt = 0; attempt < 600; attempt++) {
    try {
      if ((await fetch(`http://127.0.0.1:${port}/json/version`)).status === 200) return;
    } catch {}
    await delay(50);
  }
  throw new Error("Chromium DevTools endpoint did not start");
}

async function freePort() {
  const listener = net.createServer();
  await new Promise((resolve, reject) => {
    listener.once("error", reject);
    listener.listen(0, "127.0.0.1", resolve);
  });
  const address = listener.address();
  await new Promise(resolve => listener.close(resolve));
  return address.port;
}

function visit(directory, visitor) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) visit(target, visitor);
    else visitor(target);
  }
}

function delay(milliseconds) {
  return new Promise(resolve => setTimeout(resolve, milliseconds));
}
