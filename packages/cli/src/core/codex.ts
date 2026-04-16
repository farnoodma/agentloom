import { isObject } from "./fs.js";

const MANAGED_INSTRUCTION_KEYS = new Set([
  "developerInstructions",
  "developer_instructions",
  "modelInstructionsFile",
  "model_instructions_file",
]);

const LEGACY_CODEX_ALIASES: Record<string, string> = {
  approvalPolicy: "approval_policy",
  reasoningEffort: "model_reasoning_effort",
  reasoningSummary: "model_reasoning_summary",
  sandboxMode: "sandbox_mode",
  verbosity: "model_verbosity",
  webSearch: "web_search",
};

export function normalizeCodexConfigForToml(
  providerConfig: Record<string, unknown>,
): Record<string, unknown> {
  const normalized = normalizeCodexValueForToml(providerConfig);
  if (!isObject(normalized)) {
    return {};
  }

  for (const key of MANAGED_INSTRUCTION_KEYS) {
    delete normalized[key];
  }

  return normalized;
}

export function cloneCodexProviderConfig(
  providerConfig: Record<string, unknown>,
): Record<string, unknown> {
  const cloned = cloneCodexValue(providerConfig);
  if (!isObject(cloned)) {
    return {};
  }

  return cloned;
}

export function stripManagedCodexInstructionKeys(
  providerConfig: Record<string, unknown>,
): Record<string, unknown> {
  const cleaned = cloneCodexProviderConfig(providerConfig);

  for (const key of MANAGED_INSTRUCTION_KEYS) {
    delete cleaned[key];
  }

  return cleaned;
}

function normalizeCodexValueForToml(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((entry) => normalizeCodexValueForToml(entry));
  }

  if (!isObject(value)) {
    return value;
  }

  return Object.fromEntries(
    Object.entries(value).map(([key, entry]) => [
      toSnakeCase(key),
      normalizeCodexValueForToml(entry),
    ]),
  );
}

function cloneCodexValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((entry) => cloneCodexValue(entry));
  }

  if (!isObject(value)) {
    return value;
  }

  return Object.fromEntries(
    Object.entries(value).map(([key, entry]) => [key, cloneCodexValue(entry)]),
  );
}

function toSnakeCase(key: string): string {
  if (Object.prototype.hasOwnProperty.call(LEGACY_CODEX_ALIASES, key)) {
    return LEGACY_CODEX_ALIASES[key];
  }

  if (!/[A-Z]/.test(key)) {
    return key;
  }

  return key
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1_$2")
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .toLowerCase();
}
