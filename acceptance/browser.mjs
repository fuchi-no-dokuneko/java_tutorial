import { spawn } from "node:child_process";
import { resolve4 } from "node:dns/promises";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";

const delay = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

function chromiumPath() {
  const candidates = [
    process.env.CHROMIUM_BIN,
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
    "/home/vmadmin/.cache/ms-playwright/chromium-1228/chrome-linux64/chrome",
    "/snap/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/chromium",
    "/usr/bin/google-chrome",
  ].filter(Boolean);
  const selected = candidates.find((candidate) => existsSync(candidate));
  if (!selected) throw new Error("Chromium is unavailable. Set CHROMIUM_BIN before real UAT.");
  return selected;
}

async function freePort() {
  const listener = net.createServer();
  await new Promise((resolve, reject) => {
    listener.once("error", reject);
    listener.listen(0, "127.0.0.1", resolve);
  });
  const port = listener.address().port;
  await new Promise((resolve) => listener.close(resolve));
  return port;
}

async function connectCdp(url, onEvent) {
  const socket = new WebSocket(url);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  let nextId = 1;
  const pending = new Map();
  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (!message.id) {
      onEvent(message);
      return;
    }
    const request = pending.get(message.id);
    if (!request) return;
    pending.delete(message.id);
    if (message.error) request.reject(new Error(message.error.message));
    else request.resolve(message.result);
  });
  return {
    call(method, params = {}) {
      const id = nextId++;
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        socket.send(JSON.stringify({ id, method, params }));
      });
    },
    close() { socket.close(); },
  };
}

export class Browser {
  constructor({ baseUrl, headless, timeoutMs, reportDirectory }) {
    this.baseUrl = new URL(baseUrl);
    this.headless = headless;
    this.timeoutMs = timeoutMs;
    this.reportDirectory = reportDirectory;
    this.errors = [];
    this.responseStatus = 0;
  }

  async start() {
    if (this.cdp) return;
    const debugPort = await freePort();
    this.profile = mkdtempSync(path.join(os.tmpdir(), "gui-uat-chromium-"));
    const mappings = ["MAP localhost 127.0.0.1"];
    const host = this.baseUrl.hostname;
    if (host !== "localhost" && !/^\d+(?:\.\d+){3}$/.test(host)) {
      const addresses = await resolve4(host);
      if (!addresses.length) throw new Error(`No IPv4 address found for ${host}`);
      mappings.push(`MAP ${host} ${addresses[0]}`);
    }
    const args = [
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--disable-ipv6",
      "--enable-unsafe-swiftshader",
      "--no-first-run",
      "--no-default-browser-check",
      "--window-size=1440,1000",
      "--remote-debugging-address=127.0.0.1",
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${this.profile}`,
      `--host-resolver-rules=${mappings.join(", ")}`,
      "about:blank",
    ];
    if (this.headless) args.unshift("--headless=new");
    this.process = spawn(chromiumPath(), args, { stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    this.process.stderr.on("data", (chunk) => { stderr += chunk; });
    const endpoint = `http://127.0.0.1:${debugPort}`;
    let version;
    for (let attempt = 0; attempt < 300; attempt++) {
      if (this.process.exitCode != null) throw new Error(`Chromium exited during startup: ${stderr.slice(-1000)}`);
      try {
        const response = await fetch(`${endpoint}/json/version`);
        if (response.ok) {
          version = await response.json();
          break;
        }
      } catch {}
      await delay(50);
    }
    if (!version) throw new Error("Chromium DevTools endpoint did not start.");
    const targetResponse = await fetch(`${endpoint}/json/new?${encodeURIComponent("about:blank")}`, { method: "PUT" });
    if (!targetResponse.ok) throw new Error(`Could not create Chromium target: ${targetResponse.status}`);
    const target = await targetResponse.json();
    this.cdp = await connectCdp(target.webSocketDebuggerUrl, (event) => this.onEvent(event));
    await Promise.all([
      this.cdp.call("Page.enable"),
      this.cdp.call("Runtime.enable"),
      this.cdp.call("Network.enable"),
      this.cdp.call("Log.enable"),
    ]);
  }

  onEvent(event) {
    if (event.method === "Runtime.exceptionThrown") {
      this.errors.push(event.params.exceptionDetails?.exception?.description || event.params.exceptionDetails?.text || "Runtime exception");
    }
    if (event.method === "Runtime.consoleAPICalled" && event.params.type === "error") {
      this.errors.push(event.params.args.map((entry) => entry.value ?? entry.description ?? "").join(" "));
    }
    if (event.method === "Log.entryAdded" && event.params.entry.level === "error") {
      const text = event.params.entry.text || "";
      const source = `${text} ${event.params.entry.url || ""}`;
      if (!/fonts\.googleapis|google-analytics|favicon\.(?:ico|png)|GL Driver Message|GroupMarkerNotSet/i.test(source)) this.errors.push(text);
    }
    if (event.method === "Network.responseReceived" && event.params.type === "Document") {
      this.responseStatus = event.params.response.status;
    }
  }

  async evaluate(expression) {
    await this.start();
    const result = await this.cdp.call("Runtime.evaluate", {
      expression: `(async () => (${expression}))()`,
      awaitPromise: true,
      returnByValue: true,
      userGesture: true,
    });
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text || "Browser evaluation failed");
    }
    return result.result.value;
  }

  async execute(source) {
    return this.evaluate(`(async () => { ${source}\n; return true; })()`);
  }

  async open(pathname) {
    await this.start();
    this.errors = [];
    this.responseStatus = 0;
    const target = new URL(pathname, this.baseUrl);
    await this.cdp.call("Page.navigate", { url: target.href });
    await this.waitFor(`location.origin === ${JSON.stringify(target.origin)} && location.pathname === ${JSON.stringify(target.pathname)} && location.search === ${JSON.stringify(target.search)} && document.readyState === 'complete'`, "document ready");
    return target.href;
  }

  async reload() {
    await this.cdp.call("Page.reload", { ignoreCache: false });
    await this.waitFor("document.readyState === 'complete'", "document reload");
  }

  async waitFor(expression, description = expression) {
    const deadline = Date.now() + this.timeoutMs;
    let lastError;
    while (Date.now() < deadline) {
      try {
        if (await this.evaluate(`Boolean(${expression})`)) return;
      } catch (error) {
        lastError = error;
      }
      await delay(100);
    }
    throw new Error(`Timed out waiting for ${description}${lastError ? `: ${lastError.message}` : ""}`);
  }

  async click(selector) {
    await this.waitFor(`document.querySelector(${JSON.stringify(selector)})`, `CSS ${selector}`);
    const before = await this.evaluate("location.href");
    const target = await this.evaluate(`document.querySelector(${JSON.stringify(selector)})?.href || ''`);
    await this.execute(`const element = document.querySelector(${JSON.stringify(selector)}); element.scrollIntoView({block:'center'}); if (typeof element.click === 'function') element.click(); else element.dispatchEvent(new MouseEvent('click', {bubbles:true, cancelable:true, view:window}));`);
    await delay(75);
    if (target && target !== before) {
      await this.waitFor(`location.href === ${JSON.stringify(target)} && document.readyState === 'complete'`, "navigation after click");
    }
  }

  async hover(selector) {
    const bounds = await this.evaluate(`(() => { const element = document.querySelector(${JSON.stringify(selector)}); if (!element) return null; const rect = element.getBoundingClientRect(); return {x: rect.left + rect.width / 2, y: rect.top + rect.height / 2}; })()`);
    if (!bounds) throw new Error(`CSS not found: ${selector}`);
    await this.cdp.call("Input.dispatchMouseEvent", { type: "mouseMoved", x: bounds.x, y: bounds.y });
  }

  async replace(selector, value) {
    await this.execute(`
      const element = document.querySelector(${JSON.stringify(selector)});
      if (!element) throw new Error('CSS not found: ${selector.replaceAll("'", "\\'")}');
      const prototype = element instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype
        : element instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(prototype, 'value').set;
      setter.call(element, ${JSON.stringify(value)});
      element.dispatchEvent(new Event('input', {bubbles: true}));
      element.dispatchEvent(new Event('change', {bubbles: true}));
    `);
  }

  async check(selector, checked) {
    await this.execute(`
      const element = document.querySelector(${JSON.stringify(selector)});
      if (!element) throw new Error('CSS not found');
      if (element.checked !== ${Boolean(checked)}) element.click();
    `);
  }

  async press(selector, key) {
    await this.execute(`
      const element = document.querySelector(${JSON.stringify(selector)});
      if (!element) throw new Error('CSS not found');
      element.focus();
      const keyCode = ${key === "Enter" ? 13 : 32};
      const options = {key: ${JSON.stringify(key)}, code: ${JSON.stringify(key)}, bubbles: true, cancelable: true};
      for (const type of ['keydown', 'keypress', 'keyup']) {
        const event = new KeyboardEvent(type, options);
        Object.defineProperties(event, {keyCode: {value: keyCode}, which: {value: keyCode}});
        element.dispatchEvent(event);
      }
    `);
  }

  async setViewport(width, height) {
    await this.start();
    await this.cdp.call("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
    await delay(250);
  }

  async screenshot(name) {
    const result = await this.cdp.call("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, fromSurface: true });
    const file = path.join(this.reportDirectory, name);
    writeFileSync(file, Buffer.from(result.data, "base64"));
    return file;
  }

  async close() {
    try { this.cdp?.close(); } catch {}
    if (this.process && this.process.exitCode == null) this.process.kill("SIGTERM");
    if (this.process) await Promise.race([new Promise((resolve) => this.process.once("exit", resolve)), delay(1000)]);
    if (this.process && this.process.exitCode == null) this.process.kill("SIGKILL");
    if (this.profile) rmSync(this.profile, { recursive: true, force: true });
    this.cdp = null;
  }
}

export { delay };
