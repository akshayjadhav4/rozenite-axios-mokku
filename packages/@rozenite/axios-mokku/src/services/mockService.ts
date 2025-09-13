/**
 * Mock service for managing mock rules and responses
 */

import type { AxiosInstance } from "axios";
import type {
  MockRule,
  NetworkRequestEvent,
  NetworkResponseEvent,
  FlightInfo,
  LogEntry,
} from "../types";
import { findMatchingRule, createRuleId } from "../utils";
import { MOCK_CONFIG } from "../config";

/**
 * Mock service class for handling mock rule management and response generation
 */
export class MockService {
  private rules: MockRule[] = [];
  private inFlightRequests = new Map<string, FlightInfo>();
  private requestLog = new Map<string, LogEntry>();
  private enabled = true;

  constructor(private api: AxiosInstance | null | undefined) {}

  /**
   * Sets the enabled state
   */
  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  /**
   * Gets the current enabled state
   */
  isEnabled(): boolean {
    return this.enabled;
  }

  /**
   * Gets all mock rules
   */
  getRules(): MockRule[] {
    return [...this.rules];
  }

  /**
   * Sets all mock rules
   */
  setRules(rules: MockRule[]): void {
    this.rules = rules.map((rule) => ({
      ...rule,
      id: rule.id ?? createRuleId(),
    }));
  }

  /**
   * Adds or updates a mock rule
   */
  addOrUpdateRule(rule: MockRule): MockRule {
    const now = Date.now();
    const newRule: MockRule = {
      ...rule,
      id: rule.id ?? createRuleId(),
      active: rule.active ?? true,
      createdAt: rule.createdAt ?? now,
      updatedAt: now,
    };

    const existingIndex = this.rules.findIndex((r) => r.id === newRule.id);

    if (existingIndex >= 0) {
      const existing = this.rules[existingIndex];
      const merged: MockRule = {
        ...existing,
        ...newRule,
        id: existing.id, // Preserve original ID
        createdAt: existing.createdAt, // Preserve creation time
        updatedAt: now,
      };
      this.rules[existingIndex] = merged;
      return merged;
    } else {
      this.rules.push(newRule);
      return newRule;
    }
  }

  /**
   * Removes a mock rule by ID
   */
  removeRule(ruleId: string): boolean {
    const initialLength = this.rules.length;
    this.rules = this.rules.filter((rule) => rule.id !== ruleId);
    return this.rules.length < initialLength;
  }

  /**
   * Finds a matching rule for a request
   */
  findMatchingRule(url: string, method: string): MockRule | undefined {
    return findMatchingRule(this.rules, url, method);
  }

  /**
   * Creates a mocked response for a request
   */
  async createMockedResponse(
    rule: MockRule,
    config: any,
    requestId: string,
    url: string,
    method: string,
    startTs: number
  ): Promise<any> {
    // Apply delay if specified
    const delayMs = rule.delayMs ?? MOCK_CONFIG.DEFAULT_MOCK_DELAY;
    if (delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }

    const bodyString = rule.body ?? "";
    const headers = rule.headers ?? {
      "content-type": MOCK_CONFIG.DEFAULT_CONTENT_TYPE,
    };

    // Parse JSON body if content type indicates JSON
    let data: any = bodyString;
    if (
      headers["content-type"]?.includes("application/json") &&
      typeof bodyString === "string" &&
      bodyString.length > 0
    ) {
      try {
        data = JSON.parse(bodyString);
      } catch {
        data = bodyString;
      }
    }

    const mockedResponse = {
      data,
      status: rule.status ?? MOCK_CONFIG.DEFAULT_MOCK_STATUS,
      statusText: String(rule.status ?? MOCK_CONFIG.DEFAULT_MOCK_STATUS),
      headers,
      config,
      request: { mocked: true, requestId },
    };

    // Store request/response in log
    this.storeRequestLog(requestId, {
      request: { requestId, url, method, ts: startTs },
      response: {
        requestId,
        url,
        method,
        status: mockedResponse.status,
        ts: Date.now(),
        durationMs: Date.now() - startTs,
        headers: mockedResponse.headers as any,
        body:
          typeof mockedResponse.data === "string"
            ? mockedResponse.data
            : JSON.stringify(mockedResponse.data),
        mocked: true,
      },
      fullResponseBody: JSON.stringify(mockedResponse.data),
    });

    // Handle axios validation
    const statusNum = Number(mockedResponse.status);
    const validateStatus =
      typeof config.validateStatus === "function"
        ? config.validateStatus
        : (status: number) => status >= 200 && status < 300;

    if (validateStatus(statusNum)) {
      return mockedResponse;
    } else {
      const error = Object.assign(
        new Error(`Request failed with status code ${statusNum}`),
        {
          isAxiosError: true,
          config,
          request: { mocked: true, requestId },
          response: mockedResponse,
        }
      );
      throw error;
    }
  }

  /**
   * Stores a request in the in-flight tracking
   */
  storeInFlightRequest(requestId: string, flightInfo: FlightInfo): void {
    this.inFlightRequests.set(requestId, flightInfo);
  }

  /**
   * Gets and removes an in-flight request
   */
  getAndRemoveInFlightRequest(requestId: string): FlightInfo | undefined {
    const flight = this.inFlightRequests.get(requestId);
    this.inFlightRequests.delete(requestId);
    return flight;
  }

  /**
   * Stores request/response log entry
   */
  storeRequestLog(requestId: string, entry: LogEntry): void {
    this.requestLog.set(requestId, entry);
  }

  /**
   * Gets a request log entry
   */
  getRequestLog(requestId: string): LogEntry | undefined {
    return this.requestLog.get(requestId);
  }

  /**
   * Clears all data
   */
  clear(): void {
    this.rules = [];
    this.inFlightRequests.clear();
    this.requestLog.clear();
  }

  /**
   * Gets the count of active rules
   */
  getActiveRulesCount(): number {
    return this.rules.filter((rule) => rule.active).length;
  }
}
