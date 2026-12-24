import { test } from "node:test";
import assert from "node:assert/strict";

const { SKILL_COMMAND_PREFIX, parseSkillCommand, renderSkillInvocation } = await import("../lib/tui/skillcmd.mjs");

test("SKILL_COMMAND_PREFIX matches the dsh-tui wire form", () => {
  assert.equal(SKILL_COMMAND_PREFIX, "/skill:");
});

test("parseSkillCommand: name + trailing instructions", () => {
  assert.deepEqual(parseSkillCommand("/skill:office create a doc"), {
    name: "office",
    instructions: "create a doc",
  });
});

test("parseSkillCommand: bare name → empty instructions", () => {
  assert.deepEqual(parseSkillCommand("/skill:genui"), { name: "genui", instructions: "" });
});

test("parseSkillCommand: empty name (prefix alone) → listing trigger", () => {
  assert.deepEqual(parseSkillCommand("/skill:"), { name: "", instructions: "" });
});

test("parseSkillCommand: inner spaces preserved, ends trimmed", () => {
  assert.deepEqual(parseSkillCommand("/skill:office   many   spaces   "), {
    name: "office",
    instructions: "many   spaces",
  });
});

test("renderSkillInvocation: block only, exact dsh-tui shape", () => {
  const out = renderSkillInvocation({ name: "office", content: "BODY" }, "");
  assert.equal(out, '<skill name="office">\nBODY\n</skill>');
});

test("renderSkillInvocation: instructions follow the block after a blank line", () => {
  const out = renderSkillInvocation({ name: "genui", content: "B" }, "make a card");
  assert.equal(out, '<skill name="genui">\nB\n</skill>\n\nmake a card');
});

test("renderSkillInvocation: multi-line body preserved verbatim", () => {
  const body = "line1\nline2\nline3";
  const out = renderSkillInvocation({ name: "x", content: body }, "");
  assert.equal(out, `<skill name="x">\n${body}\n</skill>`);
});

test("renderSkillInvocation: instructions are used as-is (already trimmed by parse)", () => {
  const parsed = parseSkillCommand("/skill:deep-research focus on citations");
  const out = renderSkillInvocation({ name: parsed.name, content: "C" }, parsed.instructions);
  assert.ok(out.endsWith("</skill>\n\nfocus on citations"));
});
