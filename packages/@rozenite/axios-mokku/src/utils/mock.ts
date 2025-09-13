import type { MockRule, HttpMethod } from "../types";
import { ALLOWED_METHODS, MOCK_CONFIG } from "../config";

/**
 * Creates a unique rule ID
 */
export const createRuleId = (): string => {
  const now = Date.now();
  return `rule-${now.toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
};

/**
 * Normalizes HTTP method to valid type
 */
export const normalizeMethod = (method?: string): HttpMethod => {
  if (!method) return "GET";
  const upperMethod = method.toUpperCase();
  return ALLOWED_METHODS.includes(upperMethod as HttpMethod)
    ? (upperMethod as HttpMethod)
    : "GET";
};

/**
 * Finds a matching mock rule for a request
 */
export const findMatchingRule = (
  rules: MockRule[],
  url: string,
  method: string
): MockRule | undefined => {
  const lowUrl = url.toLowerCase();
  const upMethod = method.toUpperCase();

  return rules.find((rule) => {
    if (!rule?.active) return false;

    // Method matching
    if (rule.match.method && rule.match.method.toUpperCase() !== upMethod) {
      return false;
    }

    const pattern = rule.match.url;
    if (!pattern) return false;

    // Regex pattern matching
    if (pattern.startsWith("re:")) {
      try {
        const regex = new RegExp(pattern.slice(3));
        return regex.test(url);
      } catch {
        return false;
      }
    }

    // Simple substring matching
    return lowUrl.includes(pattern.toLowerCase());
  });
};

/**
 * Finds rule with same matching criteria
 */
export const findSameRuleIndex = (
  rules: MockRule[],
  rule: MockRule
): number => {
  const matchUrl = (rule.match?.url ?? "").toLowerCase();
  const matchMethod = rule.match?.method?.toUpperCase();

  return rules.findIndex((r) => {
    if (!r) return false;
    const rUrl = (r.match?.url ?? "").toLowerCase();
    const rMethod = r.match?.method?.toUpperCase();
    return rUrl === matchUrl && rMethod === matchMethod;
  });
};

/**
 * Creates a mock rule with default values
 */
export const createMockRule = (payload: Partial<MockRule>): MockRule => {
  const now = Date.now();
  return {
    id: payload.id ?? createRuleId(),
    active: payload.active ?? true,
    match: payload.match ?? { url: "" },
    status: payload.status ?? MOCK_CONFIG.DEFAULT_MOCK_STATUS,
    headers: payload.headers ?? {
      "content-type": MOCK_CONFIG.DEFAULT_CONTENT_TYPE,
    },
    body: payload.body ?? "",
    delayMs: payload.delayMs ?? MOCK_CONFIG.DEFAULT_MOCK_DELAY,
    createdAt: payload.createdAt ?? now,
    updatedAt: now,
  };
};

/**
 * Validates a mock rule
 */
export const validateMockRule = (rule: Partial<MockRule>): string[] => {
  const errors: string[] = [];

  if (!rule.match?.url?.trim()) {
    errors.push("URL is required");
  }

  if (rule.status && (rule.status < 100 || rule.status > 599)) {
    errors.push("Status code must be between 100 and 599");
  }

  if (rule.delayMs && rule.delayMs < 0) {
    errors.push("Delay must be non-negative");
  }

  return errors;
};
