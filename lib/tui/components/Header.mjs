import React from "react";
import { Box, Text } from "ink";
import { BRAND, THEME } from "../styles.mjs";

export function Header({ model, cwd, sessionTitle }) {
  return React.createElement(
    Box,
    { flexDirection: "row", paddingX: 1, borderBottomStyle: "single", borderBottomColor: THEME.border, marginBottom: 1 },
    React.createElement(Text, { color: THEME.accent, bold: true }, `${BRAND.whale} dshyes-tui`),
    React.createElement(Text, { color: THEME.fgMuted }, "  ·  "),
    React.createElement(Text, { color: THEME.fgDim }, cwd || "~"),
    React.createElement(Text, { color: THEME.fgMuted }, "  ·  "),
    React.createElement(Text, { color: THEME.fg }, sessionTitle || "新会话"),
    React.createElement(Text, { color: THEME.fgMuted }, "  ·  "),
    React.createElement(Text, { color: THEME.fgDim }, model || "—"),
  );
}
