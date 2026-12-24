/**
 * Local minimal defineTool — replicates the dsh-tools contract for the
 * subset this plugin uses (simple JSON-schema parameter specs, object
 * outputs, presenters) so the plugin has NO dependency on
 * `@deepseek-ai/dsh-tools` (unresolvable from plugin node_modules).
 *
 * Supported parameter spec:
 *   {}                                            → no arguments
 *   { key: { type: string|number|boolean|array|object,
 *           items?, required?: true, description? } }
 * Supported output schemas: raw JSON schema objects (object/array/
 * properties/items/additionalProperties) — passed through unchanged.
 *   `{ type: "json" }`                            → annotation-only schema ({})
 */

/** Compile a parameters spec into a raw JSON-schema object. */
export function parametersToSchema(spec) {
  const properties = {};
  const required = [];
  for (const [key, def] of Object.entries(spec ?? {})) {
    if (!def || typeof def !== "object" || Array.isArray(def)) {
      throw new Error(`parameters.${key} must be a schema object`);
    }
    if (Object.hasOwn(def, "required") && def.required !== true) {
      throw new Error(`parameters.${key}.required must be true when present`);
    }
    const node = {};
    if (def.type !== undefined) node.type = def.type;
    if (def.description !== undefined) node.description = def.description;
    if (def.items !== undefined) node.items = def.items;
    if (def.enum !== undefined) node.enum = def.enum;
    properties[key] = node;
    if (def.required === true) required.push(key);
  }
  const schema = { type: "object", properties };
  if (required.length > 0) schema.required = required;
  return schema;
}

/** Recursively convert `{ type: "json" }` markers (top-level or nested in
 *  properties/items) into annotation-only schemas ({}), which the host's
 *  assertSupportedJsonSchema accepts. All other nodes are kept as-is. */
function outputSchema(spec) {
  if (spec == null || typeof spec !== "object" || Array.isArray(spec)) {
    return {};
  }
  if (spec.type === "json") {
    return {};
  }
  const out = { ...spec };
  if (out.properties && typeof out.properties === "object") {
    const props = {};
    for (const [key, val] of Object.entries(out.properties)) {
      props[key] = outputSchema(val);
    }
    out.properties = props;
  }
  if (out.items !== undefined) {
    out.items = outputSchema(out.items);
  }
  // JSON booleans (true/false) pass through untouched — the host validator
  // (assertSupportedJsonSchema) requires additionalProperties to be a boolean;
  // only the schema-object form gets the {type:"json"} marker conversion.
  // (2026-12-08: `false` used to fall into outputSchema() and come back as
  // `{}`, which made every maptools registration throw JsonSchemaError.)
  if (out.additionalProperties !== undefined && typeof out.additionalProperties !== "boolean") {
    out.additionalProperties = outputSchema(out.additionalProperties);
  }
  return out;
}

/** Minimal recursive value check against a raw JSON-schema object. */
function checkValue(schema, value, path, violations) {
  if (schema == null || typeof schema !== "object" || Array.isArray(schema)) {
    if (schema !== undefined) violations.push(`${path}: invalid schema`);
    return;
  }
  if (schema.type === "object") {
    if (value === null || typeof value !== "object" || Array.isArray(value)) {
      violations.push(`${path}: expected object`);
      return;
    }
    for (const key of schema.required ?? []) {
      if (!Object.hasOwn(value, key)) violations.push(`${path}.${key}: missing required`);
    }
    const props = schema.properties ?? {};
    for (const [prop, propSchema] of Object.entries(props)) {
      if (Object.hasOwn(value, prop)) checkValue(propSchema, value[prop], `${path}.${prop}`, violations);
    }
    return;
  }
  if (schema.type === "array") {
    if (!Array.isArray(value)) {
      violations.push(`${path}: expected array`);
      return;
    }
    const items = schema.items;
    if (items !== undefined && value.length > 0) {
      for (let i = 0; i < value.length; i++) checkValue(items, value[i], `${path}[${i}]`, violations);
    }
    return;
  }
  if (schema.type === "string") {
    if (typeof value !== "string") violations.push(`${path}: expected string`);
    return;
  }
  if (schema.type === "number" || schema.type === "integer") {
    if (typeof value !== "number" || Number.isNaN(value)) violations.push(`${path}: expected number`);
    return;
  }
  if (schema.type === "boolean") {
    if (typeof value !== "boolean") violations.push(`${path}: expected boolean`);
    return;
  }
  if (schema.type === "null") {
    if (value !== null) violations.push(`${path}: expected null`);
    return;
  }
  // type omitted (e.g. annotation-only output schema): anything is fine
}

function validateArgs(schema, args) {
  const violations = [];
  if (!args || typeof args !== "object" || Array.isArray(args)) {
    return ["arguments must be an object"];
  }
  checkValue(schema, args, "", violations);
  return violations;
}

/**
 * Register-ready tool definition. Mirrors the contract used by
 * @deepseek-ai/dsh-tools (subset) so the plugin needs no external dep.
 */
export function defineTool(options) {
  const userExecute = options.execute;
  const userRender = options.output?.render;
  const userPresentationMeta = options.output?.presentationMeta;
  const userPresentCall = options.presentCall;
  const userPresentResult = options.presentResult;
  if (options.timeoutMs !== undefined && (!Number.isFinite(options.timeoutMs) || options.timeoutMs <= 0)) {
    throw new Error(`defineTool(${options.name}): timeoutMs must be a positive finite number`);
  }
  const parameters = parametersToSchema(options.parameters ?? {});
  const output = outputSchema(options.output?.schema ?? {});
  const validate = (args) => validateArgs(parameters, args);
  const tool = {
    name: options.name,
    description: options.description,
    parameters,
    output: {
      schema: output,
      render: (args, value) => (userRender ? userRender(args, value) : []),
      ...(userPresentationMeta !== undefined ? { presentationMeta: (args, value) => userPresentationMeta(args, value) } : {}),
    },
    ...(options.deferLoading === true ? { deferLoading: options.deferLoading } : {}),
    ...(typeof options.isConcurrencySafe === 'function' ? { isConcurrencySafe: options.isConcurrencySafe } : {}),
    ...(options.timeoutMs !== undefined ? { timeoutMs: options.timeoutMs } : {}),
    async execute(args, exec) {
      const violations = validate(args);
      if (violations.length > 0) {
        throw new Error(`Tool arguments invalid: ${violations.join("; ")}`);
      }
      return userExecute(args, exec);
    },
  };
  if (userPresentCall) tool.presentCall = (args) => (validate(args).length > 0 ? undefined : userPresentCall(args));
  if (userPresentResult) tool.presentResult = (args, result) => (validate(args).length > 0 ? undefined : userPresentResult(args, result));
  return tool;
}
