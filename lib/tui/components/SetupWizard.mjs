// dshyes-tui — /setup wizard: language → theme → model → done.
import React, { useState } from "react";
import { Box, Text, useInput } from "ink";
import { THEME } from "../styles.mjs";
import { THEME_NAMES } from "../themes.mjs";

const STEPS = ["lang", "theme", "model"];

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
          finish(picked);
          return;
        }
        const parts = trimmed.split("/");
        if (parts.length === 2 && parts[0] && parts[1]) {
          const next = { ...picked, model: trimmed };
          setPicked(next);
          finish(next);
          return;
        }
        setError("用法：provider/model（留空跳过）");
        return;
      }
    }
    if (key.backspace) { setValue(v => v.slice(0, -1)); return; }
    if (key.delete) { setValue(v => v.slice(0, -1)); return; }
    if (input && !key.ctrl && !key.meta) { setValue(v => (v + input).slice(0, 120)); }
  });

  const prompts = {
    lang: `选择语言 (当前: ${currentLang}，输入 zh 或 en)`,
    theme: `选择主题 (当前: ${currentTheme}，可用: ${THEME_NAMES.join(" / ")})`,
    model: `选择模型 (provider/model，留空跳过) — 当前: ${currentModel ? `${currentModel.provider}/${currentModel.model}` : "(无)"}`,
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
    React.createElement(
      Box,
      { marginTop: 1, borderStyle: "single", borderColor: THEME.borderDim, paddingX: 1 },
      React.createElement(Text, { color: THEME.accent }, "❯ "),
      React.createElement(Text, { color: THEME.fg, bold: true }, value),
      React.createElement(Text, { inverse: true }, " "),
    ),
    error
      ? React.createElement(Text, { color: THEME.error }, error)
      : React.createElement(Text, { color: THEME.fgMuted }, "按 Enter 继续"),
    React.createElement(
      Text,
      { color: THEME.fgMuted, marginTop: 1 },
      `  已选: 语言 ${picked.lang}  ·  主题 ${picked.theme}  ·  模型 ${picked.model || "(跳过)"}`,
    ),
  );
}
