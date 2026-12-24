import React, { useState } from "react";
import { Box, Text, useInput } from "ink";
import { THEME } from "../styles.mjs";

/**
 * Keyboard model picker (dsh-tui parity — reference: ModelDialog in
 * dsh-tui src/components/dialogs.ts + model-command.ts flow).
 *
 * Two stages, ink-style:
 *  - stage "model": every routable model from session/modelCatalog, grouped
 *    under provider headers, flat ↑↓ navigation; the current selection is
 *    marked. Enter on a model without reasoning.efforts confirms immediately;
 *    Enter on a model WITH efforts descends to stage "effort".
 *  - stage "effort": the model's reasoning efforts (plus a leading "default"
 *    row meaning "server default"); ↑↓ cycles, Enter confirms, Esc returns
 *    to stage "model". Esc on stage "model" closes.
 *
 * Confirming calls onSelect({ provider, model, reasoningEffort }) — the App
 * then runs session/selectModel. group.id === provider id (verified against
 * the live gateway and the web client's choose() mapping).
 */

function truncate(s, n) {
  const t = String(s ?? "");
  return t.length > n ? t.slice(0, n - 1) + "…" : t;
}

export function ModelOverlay({ catalog, current, onSelect, onClose }) {
  const groups = Array.isArray(catalog?.groups) ? catalog.groups : [];
  const choices = [];
  for (const g of groups) {
    for (const m of Array.isArray(g.models) ? g.models : []) {
      choices.push({ provider: g.id, providerName: g.name || g.id, model: m });
    }
  }
  const cur = current?.provider && current?.model ? current : catalog?.default || null;
  const curIdx = choices.findIndex((c) => c.provider === cur?.provider && c.model.id === cur?.model);

  const [stage, setStage] = useState("model"); // "model" | "effort"
  const [sel, setSel] = useState(curIdx >= 0 ? curIdx : 0);
  const [effortSel, setEffortSel] = useState(0);

  const choice = choices[sel];
  const efforts = Array.isArray(choice?.model?.reasoning?.efforts) ? choice.model.reasoning.efforts : [];
  const isCurrent = (c) => c.provider === cur?.provider && c.model.id === cur?.model;

  useInput((input, key) => {
    if (key.escape) {
      if (stage === "effort") setStage("model");
      else onClose?.();
      return;
    }
    if (choices.length === 0) {
      if (key.return) onClose?.();
      return;
    }
    if (stage === "model") {
      if (key.upArrow) setSel((s) => (s - 1 + choices.length) % choices.length);
      else if (key.downArrow) setSel((s) => (s + 1) % choices.length);
      else if (key.return) {
        if (!choice) { onClose?.(); return; }
        if (efforts.length > 0) {
          // Preselect the effort the current route already uses, else the
          // model's defaultEffort (reference: selectModel's same-route rule).
          const activeEffort =
            isCurrent(choice) && cur.reasoningEffort
              ? cur.reasoningEffort
              : choice.model.reasoning?.defaultEffort;
          const idx = efforts.findIndex((e) => e.id === activeEffort);
          setEffortSel(idx >= 0 ? idx : 0);
          setStage("effort");
        } else {
          onSelect?.({
            provider: choice.provider,
            model: choice.model.id,
            reasoningEffort: choice.model.reasoning?.defaultEffort,
          });
        }
      }
      return;
    }
    // stage "effort": row 0 = default (undefined effort), then the efforts.
    const rows = efforts.length + 1;
    if (key.upArrow) setEffortSel((s) => (s - 1 + rows) % rows);
    else if (key.downArrow) setEffortSel((s) => (s + 1) % rows);
    else if (key.return) {
      if (!choice) { onClose?.(); return; }
      const e = effortSel === 0 ? undefined : efforts[effortSel - 1];
      onSelect?.({ provider: choice.provider, model: choice.model.id, reasoningEffort: e?.id });
    }
  });

  const rows = [];
  if (choices.length === 0) {
    rows.push(
      React.createElement(Text, { key: "empty", color: THEME.fgMuted }, "没有可用的模型（provider 未通告任何模型）"),
    );
  } else if (stage === "model") {
    let lastGroup = null;
    choices.forEach((c, idx) => {
      if (c.providerName !== lastGroup) {
        lastGroup = c.providerName;
        rows.push(
          React.createElement(
            Text,
            { key: `g${idx}`, color: THEME.fgDim, bold: true },
            ` ${c.providerName}`,
          ),
        );
      }
      const marker = idx === sel ? "▸ " : isCurrent(c) ? "● " : "  ";
      const nameColor = idx === sel ? THEME.accent : isCurrent(c) ? THEME.green : THEME.fg;
      const suffix = [];
      if (isCurrent(c)) suffix.push("当前");
      const eff = Array.isArray(c.model.reasoning?.efforts) ? c.model.reasoning.efforts : [];
      if (eff.length > 0) suffix.push(`推理×${eff.length}`);
      rows.push(
        React.createElement(
          Text,
          { key: `m${idx}` },
          React.createElement(Text, { color: idx === sel ? THEME.accent : THEME.fgDim }, marker),
          React.createElement(Text, { color: nameColor, bold: idx === sel }, truncate(c.model.name || c.model.id, 48)),
          c.model.description ? React.createElement(Text, { color: THEME.fgDim }, `  ${truncate(c.model.description, 56)}`) : null,
          suffix.length > 0 ? React.createElement(Text, { color: THEME.fgDim }, `  (${suffix.join(" · ")})`) : null,
        ),
      );
    });
  } else {
    const activeEffort = isCurrent(choice) && cur.reasoningEffort ? cur.reasoningEffort : choice.model.reasoning?.defaultEffort;
    const effortRows = [{ id: undefined, name: "默认（服务端决定）" }, ...efforts];
    effortRows.forEach((e, idx) => {
      const marker = idx === effortSel ? "▸ " : e.id === activeEffort ? "● " : "  ";
      rows.push(
        React.createElement(
          Text,
          { key: `e${idx}` },
          React.createElement(Text, { color: idx === effortSel ? THEME.accent : THEME.fgDim }, marker),
          React.createElement(Text, { color: idx === effortSel ? THEME.accent : THEME.fg, bold: idx === effortSel }, e.name || e.id),
          e.description ? React.createElement(Text, { color: THEME.fgDim }, `  ${truncate(e.description, 56)}`) : null,
          e.id === activeEffort && idx !== effortSel ? React.createElement(Text, { color: THEME.green }, "  (当前)") : null,
        ),
      );
    });
  }

  return React.createElement(
    Box,
    { flexDirection: "column", borderStyle: "single", borderColor: THEME.border, paddingX: 1, marginBottom: 1 },
    React.createElement(
      Text,
      { color: THEME.accent, bold: true },
      stage === "model"
        ? `选择模型${cur ? ` · 当前: ${cur.provider}/${cur.model}` : ""}`
        : `推理强度 · ${choice ? `${choice.provider}/${choice.model.id}` : ""}`,
    ),
    ...rows,
    React.createElement(
      Text,
      { color: THEME.fgDim, italic: true },
      stage === "model" ? " ↑↓ 移动 · Enter 选择 · Esc 取消" : " ↑↓ 移动 · Enter 确认 · Esc 返回",
    ),
  );
}
