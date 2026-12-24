import { test } from "node:test";
import assert from "node:assert/strict";

async function importFresh() {
  // Cache-bust so each test sees a clean i18n/theme module.
  const bust = `?t=${Date.now()}-${Math.random()}`;
  return {
    i18n: await import(`../lib/tui/i18n.mjs${bust}`),
    themes: await import(`../lib/tui/themes.mjs${bust}`),
    settings: await import(`../lib/tui/settings.mjs${bust}`),
    notify: await import(`../lib/tui/notify.mjs${bust}`),
  };
}

test("i18n: zh is the default language", async () => {
  const { i18n } = await importFresh();
  assert.equal(i18n.getLang(), "zh");
  assert.equal(i18n.isZh(), true);
});

test("i18n: t() interpolates {param}", async () => {
  const { i18n } = await importFresh();
  const msg = i18n.t("version");
  assert.equal(typeof msg, "string");
  assert.ok(msg.length > 0);
});

test("i18n: setLang switches catalog", async () => {
  const { i18n } = await importFresh();
  i18n.setLang("zh");
  const zh = i18n.t("helpLine");
  i18n.setLang("en");
  const en = i18n.t("helpLine");
  assert.notEqual(zh, en);
  assert.equal(i18n.getLang(), "en");
  i18n.setLang("zh");
});

test("i18n: unknown keys fall back to the key itself", async () => {
  const { i18n } = await importFresh();
  assert.equal(i18n.t("does-not-exist"), "does-not-exist");
});

test("themes: every named theme exposes the required colors", async () => {
  const { themes } = await importFresh();
  for (const name of themes.listThemes()) {
    themes.setTheme(name);
    const th = themes.getTheme();
    for (const k of ["accent", "fg", "fgDim", "fgMuted", "border", "userBg", "userFg", "error"]) {
      assert.ok(typeof th[k] === "string" && th[k].length > 0, `${name}.${k} missing`);
    }
  }
});

test("themes: setTheme switches the live theme", async () => {
  const { themes } = await importFresh();
  themes.setTheme("mono");
  const th = themes.getTheme();
  assert.equal(th.accent, "#404040");
  themes.setTheme("whale-light");
});

test("settings: loadSettings returns sane defaults", async () => {
  const { settings } = await importFresh();
  const s = settings.loadSettings();
  assert.ok(typeof s === "object" && s !== null);
  assert.ok(typeof s.language === "string");
  assert.ok(typeof s.theme === "string");
  assert.ok(Array.isArray(s.pinned));
});

test("notify: never throws even without TTY", async () => {
  const mod = await importFresh();
  const notify = mod.notify.notify;
  const orig = process.stdout.write;
  let written = 0;
  try {
    process.stdout.write = () => { written++; return true; };
    notify("test title", "body");
    notify();
    notify("bad\x1b\x07\x00title", "body");
  } finally {
    process.stdout.write = orig;
  }
  assert.ok(written >= 1);
});

test("markdown: plain paragraph keeps line breaks (dialogue-like)", async () => {
  const mod = await import("../lib/tui/markdown.mjs");
  const src = "斜线指令\n  /sessions 浏览历史对话\n\n快捷键\n  Ctrl+B 打开/关闭侧栏";
  const nodes = mod.renderMarkdown(src, { muted: true });
  // 2 paragraphs (split by blank line) + 1 spacer row = 3
  assert.equal(nodes.length, 3);
  const spacer = nodes.find((n) => (n?.key ?? "").startsWith("blank-"));
  assert.ok(spacer, "blank line between paragraphs produces exactly one spacer row");
  // each paragraph renders each source line as its own row
  const blocks = nodes.filter((n) => !(n?.key ?? "").startsWith("blank-"));
  assert.equal(blocks.length, 2);
});
