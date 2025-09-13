import type { HttpMethod } from "./network";

/**
 * @id unique identifier for the rule.
 * @active whether the rule is active.
 * @match criteria to match requests. Currently supports url (substring match) and method.
 * @status status code returned for mocks (e.g., 200, 404).
 * @headers response headers to return with the mock (e.g., content-type).
 * @body the mocked response body as string (JSON or plain text).
 * @delayMs artificial delay to simulate latency.
 */
export interface MockRule {
  id: string;
  active: boolean;
  match: { url: string; method?: HttpMethod };
  status: number;
  headers?: Record<string, string>;
  body?: string;
  delayMs?: number;
  createdAt?: number;
  updatedAt?: number;
}

/**
 * Mock rule creation/update payload
 */
export interface MockRulePayload {
  id?: string;
  active?: boolean;
  match: { url: string; method?: HttpMethod };
  status?: number;
  headers?: Record<string, string>;
  body?: string;
  delayMs?: number;
}

/**
 * Mock rule matching criteria
 */
export interface MockMatchCriteria {
  url: string;
  method?: HttpMethod;
}

/**
 * Mock response configuration
 */
export interface MockResponseConfig {
  status: number;
  headers: Record<string, string>;
  body: string;
  delayMs: number;
}
