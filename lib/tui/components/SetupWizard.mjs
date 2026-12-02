// dshyes-tui — /setup wizard: language → theme → model → done.
import React, { useState } from "react";
import { Box, Text, useInput } from "ink";
import { THEME } from "../styles.mjs";
import { THEME_NAMES } from "../themes.mjs";

const STEPS = ["lang", "theme", "model", "shortcuts"];

export function SetupWizard({ currentLang, currentTheme, currentModel, onDone, onClose }) {
  const [step, setStep] = useState(0);
  const [value, setValue] = useState("");
  const [error, setError] = useState(null);
  const [picked, setPicked] = useState({
    lang: currentLang, theme: currentTheme,
    model: currentModel ? `${currentModel.provider}/${currentModel.model}` : "",
  });

  const stepName = STEPS[step];

  const finish = (pickedValue) => {
    onDone?.(pickedValue);
    onClose?.();
  };

  useInput((input, key) => {
    if (key.escape || (key.ctrl && input === "c")) { onClose?.(); return; }
    if (key.return) {
      const trimmed = value.trim();
      if (stepName === "lang") {
        const lang = trimmed.toLowerCase();
        if (lang !== "zh" && lang !== "en") { setError("请输入 zh 或 en"); return; }
        const next = { ...picked, lang };
        setPicked(next);
        setStep(1); setValue(""); setError(null);
        return;
      }
      if (stepName === "theme") {
        const theme = trimmed.toLowerCase();
        if (!THEME_NAMES.includes(theme)) { setError(`可用: ${THEME_NAMES.join(" / ")}`); return; }
        const next = { ...picked, theme };
        setPicked(next);
        setStep(2); setValue(""); setError(null);
        return;
      }
      if (stepName === "model") {
        if (trimmed === "" || trimmed === "skip") {
          const next = { ...picked, model: "" };
          setPicked(next);
          setStep(3); setValue(""); setError(null);
          return;
        }
        const parts = trimmed.split("/");
        if (parts.length === 2 && parts[0] && parts[1]) {
          const next = { ...picked, model: trimmed };
          setPicked(next);
          setStep(3); setValue(""); setError(null);
          return;
        }
        setError("用法：provider/model（留空跳过）");
        return;
      }
      if (stepName === "shortcuts") {
        finish(picked);
        return;
      }
    }
    if (key.backspace) { setValue(v => v.slice(0, -1)); return; }
    if (key.delete) { setValue(v => v.slice(0, -1)); return; }
    if (input && !key.ctrl && !key.meta) { setValue(v => (v + input).slice(0, 120)); }
  });

  const SHORTCUTS_TEXT = [
    "Ctrl+B  侧栏  ·  Ctrl+R  历史搜索  ·  Ctrl+L  清屏\nCtrl+E  外部编辑  ·  Ctrl+C  退出  ·  Enter  发送  ·  Shift+Enter  换行\n↑/↓  历史回溯（Alt 箭头移动光标）· /  @  命令与文件补全\n/vim  切换 vi 模式（NORMAL/INSERT）· Ctrl+R  搜索历史",
  ];

  const prompts = {
    lang: `选择语言 (当前: ${currentLang}，输入 zh 或 en)`,
    theme: `选择主题 (当前: ${currentTheme}，可用: ${THEME_NAMES.join(" / ")})`,
    model: `选择模型 (provider/model，留空跳过) — 当前: ${currentModel ? `${currentModel.provider}/${currentModel.model}` : "(无)"}`,
    shortcuts: "快捷键速查完毕 — 按 Enter 结束配置",
  };

  const progress = `步骤 ${step + 1} / ${STEPS.length}`;

  return React.createElement(
    Box,
    { flexDirection: "column", borderStyle: "single", borderColor: THEME.border, paddingX: 2, paddingY: 1, height: "100%" },
    React.createElement(
      Box,
      { flexDirection: "column", marginBottom: 1 },
      React.createElement(Text, { color: THEME.accent, bold: true }, "⚙ 配置向导"),
      React.createElement(Text, { color: THEME.fgMuted }, `${progress} · Esc 取消`),
    ),
    React.createElement(
      Text,
      { color: THEME.fg },
      prompts[stepName],
    ),
    stepName === "shortcuts"
      ? React.createElement(
          Box,
          { flexDirection: "column", marginTop: 1, borderStyle: "single", borderColor: THEME.borderDim, paddingX: 1 },
          ...SHORTCUTS_TEXT[0].split("\n").map((line, i) =>
            React.createElement(Text, { key: `sk-${i}`, color: THEME.fgDim }, line),
          ),
        )
      : React.createElement(
          Box,
          { marginTop: 1, borderStyle: "single", borderColor: THEME.borderDim, paddingX: 1 },
          React.createElement(Text, { color: THEME.accent }, "❯ "),
          React.createElement(Text, { color: THEME.fg, bold: true }, value),
          React.createElement(Text, { inverse: true }, " "),
        ),
    stepName === "shortcuts"
      ? React.createElement(Text, { color: THEME.fgMuted }, "Enter  确认完成")
      : error
        ? React.createElement(Text, { color: THEME.error }, error)
        : React.createElement(Text, { color: THEME.fgMuted }, "按 Enter 继续"),
    React.createElement(
      Text,
      { color: THEME.fgMuted, marginTop: 1 },
      `  已选: 语言 ${picked.lang}  ·  主题 ${picked.theme}  ·  模型 ${picked.model || "(跳过)"}`,
    ),
  );
}
