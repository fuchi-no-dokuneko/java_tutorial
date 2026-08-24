import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { delay } from "./browser.mjs";

const definitions = [];
const define = (pattern, action) => definitions.push({ pattern, action });
const quoted = '"([^"]*)"';

function command(name, extraEnvironment = {}, wait = true) {
  const value = process.env[name];
  if (!value) return;
  const options = { shell: true, stdio: "inherit", env: { ...process.env, ...extraEnvironment } };
  if (wait) {
    const result = spawnSync(value, options);
    if ((result.status ?? 1) !== 0) throw new Error(`${name} exited with ${result.status}`);
  } else {
    spawn(value, { ...options, detached: true }).unref();
  }
}

define(/^I begin a recorded demo$/, async (state) => {
  command("DEMO_RECORD_START_COMMAND", { DEMO_SUITE: state.suite }, false);
  state.recording = true;
});

define(/^I finish the recorded demo$/, async (state) => {
  command("DEMO_RECORD_STOP_COMMAND", { DEMO_SUITE: state.suite });
  state.recording = false;
});

define(new RegExp(`^I narrate in ${quoted} for at least (\\d+) seconds:$`), async (_state, language, seconds, text) => {
  const started = Date.now();
  command("DEMO_TTS_COMMAND", {
    DEMO_TTS_LANGUAGE: language,
    DEMO_TTS_TEXT: text.trim(),
    DEMO_TTS_MIN_SECONDS: seconds,
  });
  if (!process.env.DEMO_TTS_COMMAND) process.stdout.write(`[${language}] ${text.trim()}\n`);
  const remaining = Number(seconds) * 1000 - (Date.now() - started);
  if (remaining > 0) await delay(remaining);
});

define(/^I wait for (\d+) seconds$/, async (_state, seconds) => delay(Number(seconds) * 1000));

define(new RegExp(`^I open the web application at path ${quoted}$`), async (state, pathname) => {
  await state.browser.open(pathname);
});

define(new RegExp(`^the web page title contains ${quoted}$`), async (state, expected) => {
  const title = await state.browser.evaluate("document.title");
  assert.ok(title.includes(expected), `Expected title to contain ${expected}; got ${title}`);
});

define(new RegExp(`^CSS ${quoted} is visible$`), async (state, selector) => {
  const visible = await state.browser.evaluate(`(() => { const element = document.querySelector(${JSON.stringify(selector)}); if (!element) return false; const style = getComputedStyle(element); const rect = element.getBoundingClientRect(); return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0; })()`);
  assert.equal(visible, true, `CSS is not visible: ${selector}`);
});

define(new RegExp(`^CSS ${quoted} is hidden$`), async (state, selector) => {
  const hidden = await state.browser.evaluate(`(() => { const element = document.querySelector(${JSON.stringify(selector)}); if (!element) return true; const style = getComputedStyle(element); const rect = element.getBoundingClientRect(); return style.display === 'none' || style.visibility === 'hidden' || rect.width === 0 || rect.height === 0; })()`);
  assert.equal(hidden, true, `CSS is still visible: ${selector}`);
});

define(new RegExp(`^CSS ${quoted} contains text ${quoted}$`), async (state, selector, expected) => {
  const text = await state.browser.evaluate(`document.querySelector(${JSON.stringify(selector)})?.textContent || ''`);
  assert.ok(text.includes(expected), `Expected ${selector} to contain ${expected}; got ${text}`);
});

define(new RegExp(`^CSS ${quoted} eventually contains text ${quoted}$`), async (state, selector, expected) => {
  await state.browser.waitFor(`(document.querySelector(${JSON.stringify(selector)})?.textContent || '').includes(${JSON.stringify(expected)})`, `${selector} text ${expected}`);
});

define(new RegExp(`^CSS ${quoted} has value ${quoted}$`), async (state, selector, expected) => {
  assert.equal(await state.browser.evaluate(`document.querySelector(${JSON.stringify(selector)})?.value`), expected);
});

define(new RegExp(`^CSS ${quoted} has attribute ${quoted} equal to ${quoted}$`), async (state, selector, attribute, expected) => {
  assert.equal(await state.browser.evaluate(`document.querySelector(${JSON.stringify(selector)})?.getAttribute(${JSON.stringify(attribute)})`), expected);
});

define(new RegExp(`^CSS ${quoted} has attribute ${quoted} containing ${quoted}$`), async (state, selector, attribute, expected) => {
  const value = await state.browser.evaluate(`document.querySelector(${JSON.stringify(selector)})?.getAttribute(${JSON.stringify(attribute)}) || ''`);
  assert.ok(value.includes(expected), `Expected ${selector}[${attribute}] to contain ${expected}; got ${value}`);
});

define(new RegExp(`^exactly (\\d+) elements match CSS ${quoted}$`), async (state, count, selector) => {
  assert.equal(await state.browser.evaluate(`document.querySelectorAll(${JSON.stringify(selector)}).length`), Number(count));
});

define(new RegExp(`^at least (\\d+) elements match CSS ${quoted}$`), async (state, count, selector) => {
  const actual = await state.browser.evaluate(`document.querySelectorAll(${JSON.stringify(selector)}).length`);
  assert.ok(actual >= Number(count), `Expected at least ${count} matches for ${selector}; got ${actual}`);
});

define(new RegExp(`^I click CSS ${quoted}$`), async (state, selector) => state.browser.click(selector));
define(new RegExp(`^I hover CSS ${quoted}$`), async (state, selector) => state.browser.hover(selector));
define(new RegExp(`^I replace CSS ${quoted} with ${quoted}$`), async (state, selector, value) => state.browser.replace(selector, value));
define(new RegExp(`^I choose value ${quoted} in CSS ${quoted}$`), async (state, value, selector) => state.browser.replace(selector, value));
define(new RegExp(`^I set CSS checkbox ${quoted} to (checked|unchecked)$`), async (state, selector, value) => state.browser.check(selector, value === "checked"));

define(new RegExp(`^CSS checkbox ${quoted} is (checked|unchecked)$`), async (state, selector, value) => {
  assert.equal(await state.browser.evaluate(`Boolean(document.querySelector(${JSON.stringify(selector)})?.checked)`), value === "checked");
});

define(new RegExp(`^I press ${quoted} on CSS ${quoted}$`), async (state, key, selector) => state.browser.press(selector, key));

define(new RegExp(`^JavaScript expression ${quoted} returns true$`), async (state, expression) => {
  assert.equal(await state.browser.evaluate(`Boolean(${expression})`), true, expression);
});

define(new RegExp(`^JavaScript expression ${quoted} eventually returns true$`), async (state, expression) => {
  await state.browser.waitFor(expression, expression);
});

define(/^I execute JavaScript:$/, async (state, source) => state.browser.execute(source));

define(new RegExp(`^I remember JavaScript expression ${quoted} as ${quoted}$`), async (state, expression, name) => {
  state.memory.set(name, await state.browser.evaluate(expression));
});

define(new RegExp(`^JavaScript expression ${quoted} equals remembered value ${quoted}$`), async (state, expression, name) => {
  assert.ok(state.memory.has(name), `No remembered value named ${name}`);
  assert.deepEqual(await state.browser.evaluate(expression), state.memory.get(name));
});

define(new RegExp(`^JavaScript expression ${quoted} does not equal remembered value ${quoted}$`), async (state, expression, name) => {
  assert.ok(state.memory.has(name), `No remembered value named ${name}`);
  assert.notDeepEqual(await state.browser.evaluate(expression), state.memory.get(name));
});

define(/^I reload the web page$/, async (state) => state.browser.reload());

define(new RegExp(`^the current web path ends with ${quoted}$`), async (state, expected) => {
  const pathname = await state.browser.evaluate("location.pathname");
  assert.ok(pathname.endsWith(expected), `Expected ${pathname} to end with ${expected}`);
});

define(new RegExp(`^the current URL hash contains ${quoted}$`), async (state, expected) => {
  const hash = await state.browser.evaluate("location.hash");
  assert.ok(hash.includes(expected), `Expected URL hash to contain ${expected}; got ${hash}`);
});

define(/^the document response status is (\d+)$/, async (state, expected) => {
  assert.equal(Math.round(state.browser.responseStatus), Number(expected));
});

define(/^the unknown route is either a local 404 or the Pages home fallback$/, async (state) => {
  const status = Math.round(state.browser.responseStatus);
  assert.ok(status === 404 || status === 200, `Unexpected route status: ${status}`);
  if (status === 200) {
    const heading = await state.browser.evaluate("document.querySelector('h1')?.textContent || ''");
    assert.ok(heading.includes("Java Tutorial For Developers Switching To Java"), `Unexpected Pages fallback: ${heading}`);
  }
});

define(/^the browser has no page errors$/, async (state) => {
  assert.deepEqual(state.browser.errors, [], `Browser errors: ${state.browser.errors.join(" | ")}`);
});

define(/^the document has unique IDs and accessible controls$/, async (state) => {
  const result = await state.browser.evaluate(`(() => {
    const ids = [...document.querySelectorAll('[id]')].map((element) => element.id);
    const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
    const controls = [...document.querySelectorAll('button,input,select,textarea,[role=button]')];
    const unnamed = controls.filter((element) => {
      const labelledBy = (element.getAttribute('aria-labelledby') || '').split(/\\s+/).filter(Boolean)
        .map((id) => document.getElementById(id)?.textContent || '').join(' ').trim();
      const labels = element.labels ? [...element.labels].map((label) => label.textContent || '').join(' ').trim() : '';
      return !(element.getAttribute('aria-label') || labelledBy || labels || element.title || (element.tagName === 'BUTTON' ? element.textContent : '') || '').trim();
    }).map((element) => element.id || element.tagName);
    return {duplicateIds, unnamed};
  })()`);
  assert.deepEqual(result, { duplicateIds: [], unnamed: [] });
});

define(/^every same-origin link returns a successful response$/, async (state) => {
  const failures = await state.browser.evaluate(`(async () => {
    const urls = [...new Set([...document.links].map((link) => link.href)
      .filter((href) => { const url = new URL(href); return url.origin === location.origin && !url.hash; }))];
    const failures = [];
    for (const url of urls) {
      const response = await fetch(url, {redirect: 'manual'});
      if (response.status < 200 || response.status >= 400) failures.push(url + ':' + response.status);
    }
    return failures;
  })()`);
  assert.deepEqual(failures, []);
});

define(new RegExp(`^CSS canvas ${quoted} has rendered pixels$`), async (state, selector) => {
  const size = await state.browser.evaluate(`(() => { const canvas = document.querySelector(${JSON.stringify(selector)}); return canvas && typeof canvas.toDataURL === 'function' ? canvas.toDataURL('image/png').length : 0; })()`);
  assert.ok(size > 1000, `Canvas ${selector} did not render meaningful pixels: ${size}`);
});

define(new RegExp(`^I set the viewport to (\\d+) by (\\d+)$`), async (state, width, height) => {
  await state.browser.setViewport(Number(width), Number(height));
});

define(/^the page has no horizontal overflow$/, async (state) => {
  assert.equal(await state.browser.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1"), true);
});

define(new RegExp(`^I capture a screenshot named ${quoted}$`), async (state, name) => {
  await state.browser.screenshot(name);
});

export function matchStep(text) {
  const matches = definitions.map((definition) => ({ definition, match: text.match(definition.pattern) })).filter((entry) => entry.match);
  if (matches.length !== 1) throw new Error(`${matches.length ? "Ambiguous" : "Undefined"} step: ${text}`);
  return matches[0];
}
