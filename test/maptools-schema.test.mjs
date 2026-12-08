/**
 * Regression for the 2026-12-08 JsonSchemaError incident:
 * DSH's tool registry (assertSupportedJsonSchema, dsh-tools
 * shared-*.js checkObjectSchemaTail) requires every `additionalProperties`
 * to be a JSON boolean. The local defineTool's output-schema pass used to
 * run `false` through the {type:"json"} marker converter and return `{}`,
 * so registerRouteTools threw at plugin apply and took the map routes and
 * the archive half down with it.
 *
 * These tests pin the contract without importing DSH internals: walk the
 * final tool definitions and assert the boolean rule the host enforces.
 */
import test from "node:test";
import assert from "node:assert/strict";

import { defineTool } from "../lib/homeassistant/define-tool.js";
import { registerRouteTools } from "../lib/maptools/tools/routes.js";
import { registerGeocodeTools } from "../lib/maptools/tools/geocode.js";
import { registerPoiTool } from "../lib/maptools/tools/poi.js";

/** Collect `additionalProperties` nodes that are not JSON booleans. */
function nonBooleanAdditionalProperties(node, path, out) {
  if (node == null || typeof node !== "object" || Array.isArray(node)) return out;
  if (Object.hasOwn(node, "additionalProperties") && typeof node.additionalProperties !== "boolean") {
    out.push(`${path}.additionalProperties`);
  }
  if (node.properties && typeof node.properties === "object") {
    for (const [key, val] of Object.entries(node.properties)) {
      nonBooleanAdditionalProperties(val, `${path}.properties.${key}`, out);
    }
  }
  if (node.items !== undefined) nonBooleanAdditionalProperties(node.items, `${path}.items`, out);
  if (Array.isArray(node.oneOf)) {
    node.oneOf.forEach((sub, i) => nonBooleanAdditionalProperties(sub, `${path}.oneOf[${i}]`, out));
  }
  return out;
}

test("defineTool keeps boolean additionalProperties through the output-schema pass", () => {
  const schema = {
    type: "object",
    additionalProperties: false,
    properties: {
      list: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          properties: {
            inner: { type: "array", items: { type: "object", additionalProperties: false } },
          },
        },
      },
    },
  };
  const tool = defineTool({
    name: "t",
    description: "d",
    parameters: {},
    output: { schema },
    execute: () => ({}),
  });
  assert.deepEqual(nonBooleanAdditionalProperties(tool.output.schema, "schema", []), []);
  assert.equal(tool.output.schema.additionalProperties, false);
  assert.equal(tool.output.schema.properties.list.items.additionalProperties, false);
  assert.equal(tool.output.schema.properties.list.items.properties.inner.items.additionalProperties, false);
});

test("defineTool still converts {type:\"json\"} markers and keeps additionalProperties:true", () => {
  const tool = defineTool({
    name: "t",
    description: "d",
    parameters: {},
    output: { schema: { type: "object", additionalProperties: true, properties: { free: { type: "json" } } } },
    execute: () => ({}),
  });
  assert.equal(tool.output.schema.additionalProperties, true);
  assert.deepEqual(tool.output.schema.properties.free, {});
});

test("every maptools tool definition satisfies the host boolean rule", () => {
  const captured = [];
  const ctx = { tools: { register: (def) => { captured.push(def); return () => {}; } } };
  // Registration only builds definitions; clients are never invoked.
  const clients = {
    amap: {},
    osrm: {},
    nominatim: {},
    photon: {},
    resolve: async () => ({}),
    resolveCity: async () => "",
  };
  const disposers = [];
  registerRouteTools(ctx, clients, disposers);
  registerGeocodeTools(ctx, clients, disposers);
  registerPoiTool(ctx, clients, disposers);
  assert.ok(captured.length >= 7, `expected at least 7 tools, captured ${captured.length}`);
  for (const def of captured) {
    assert.deepEqual(
      nonBooleanAdditionalProperties(def.output?.schema ?? {}, `${def.name}.output`, []),
      [],
      `${def.name}: output schema has non-boolean additionalProperties`,
    );
    assert.deepEqual(
      nonBooleanAdditionalProperties(def.parameters ?? {}, `${def.name}.parameters`, []),
      [],
      `${def.name}: parameters schema has non-boolean additionalProperties`,
    );
  }
});
