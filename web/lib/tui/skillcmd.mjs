/**
 * Manual `/skill:<name> [instructions]` parsing and model-visible rendering
 * (dsh-tui parity — reference: dsh-tui src/chat/skill-invocation.ts).
 *
 * Difference from the reference: dshyes is a remote gateway client, and the
 * `skills/list` RPC exposes metadata only (no body). The caller reads the
 * SKILL.md body from disk via the catalog's `path` field and passes
 * { name, content } here. The resource-base line the reference renders is
 * omitted because the remote catalog never provides one.
 *
 * Pure module: no imports, no side effects — unit-testable in isolation.
 */

/** Prefix that marks an editor submission as a manual skill invocation. */
export const SKILL_COMMAND_PREFIX = "/skill:";

/**
 * Split a `/skill:<name> [instructions]` submission into its name and
 * trailing instructions. The name runs up to the first space; instructions
 * are trimmed and empty when nothing follows the name.
 * @param {string} text - trimmed submission that starts with SKILL_COMMAND_PREFIX.
 * @returns {{ name: string, instructions: string }}
 */
export function parseSkillCommand(text) {
  const rest = text.slice(SKILL_COMMAND_PREFIX.length);
  const spaceIndex = rest.indexOf(" ");
  if (spaceIndex === -1) return { name: rest, instructions: "" };
  return { name: rest.slice(0, spaceIndex), instructions: rest.slice(spaceIndex + 1).trim() };
}

/**
 * Render a manually invoked skill into the model-visible user-message text.
 * The `<skill>` block carries the body; the trimmed instructions follow the
 * block as the user's request for this turn (reference: renderSkillInvocation).
 * @param {{ name: string, content: string }} skill - name + on-disk SKILL.md body.
 * @param {string} instructions - trimmed text typed after `/skill:<name>`.
 * @returns {string} the user-message text delivered to the agent.
 */
export function renderSkillInvocation(skill, instructions) {
  const block = [`<skill name="${skill.name}">`, skill.content, "</skill>"].join("\n");
  return !instructions ? block : `${block}\n\n${instructions}`;
}
