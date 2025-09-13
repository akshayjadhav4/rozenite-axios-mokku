/**
 * DevTools service for handling communication with the DevTools panel
 */

import type { PluginEvents, MockRule, InspectRequestReply } from "../types";
import { MockService } from "./mockService";

/**
 * DevTools service class for handling DevTools communication
 */
export class DevToolsService {
  constructor(
    private client: any,
    private mockService: MockService,
    private sendEvent: (name: keyof PluginEvents, payload: any) => void
  ) {}

  /**
   * Sets up message handlers
   */
  setupMessageHandlers(): (() => void)[] {
    if (!this.client) return [];

    const subscriptions = [
      this.client.onMessage("mocks:add", (data: any) => {
        if (data?.rule) {
          const rule = this.mockService.addOrUpdateRule(data.rule);
          this.sendEvent("info", {
            text: `mokku: ${rule.id ? "updated" : "added"} rule for ${
              rule.match.url
            } ${rule.match.method ?? "(any)"}`,
          });
        }
      }),

      this.client.onMessage("mocks:set", (data: any) => {
        const rules = data?.rules ?? [];
        this.mockService.setRules(rules);
        this.sendEvent("info", { text: `mokku: set ${rules.length} rules` });
      }),

      this.client.onMessage("mocks:remove", (data: any) => {
        if (data?.id) {
          const removed = this.mockService.removeRule(data.id);
          if (removed) {
            this.sendEvent("info", { text: `mokku: removed rule ${data.id}` });
          }
        }
      }),

      this.client.onMessage("mocks:list", () => {
        this.sendEvent("request:inspect:reply", {
          requestId: "__rules",
          response: { body: JSON.stringify(this.mockService.getRules()) },
        });
      }),

      this.client.onMessage("request:inspect", (data: any) => {
        const reqId = data?.requestId;
        if (!reqId) return;

        const entry = this.mockService.getRequestLog(reqId);
        if (!entry) return;

        const reply: InspectRequestReply = {
          requestId: reqId,
          request: {
            url: entry.request?.url,
            method: entry.request?.method,
            headers: entry.request?.headers,
            body: entry.fullRequestBody ?? null,
          },
          response: {
            url: entry.response?.url,
            method: entry.response?.method,
            status: entry.response?.status,
            headers: entry.response?.headers,
            body: entry.fullResponseBody ?? null,
          },
        };

        this.sendEvent("request:inspect:reply", reply);
      }),

      this.client.onMessage("capture:disable", () => {
        this.mockService.setEnabled(false);
      }),

      this.client.onMessage("capture:enable", () => {
        this.mockService.setEnabled(true);
      }),

      this.client.onMessage("ping", (data: any) => {
        this.sendEvent("pong", {
          nonce: data?.nonce,
          reply: "mokku is ready",
        });
      }),
    ];

    return subscriptions;
  }

  /**
   * Sends a message to the DevTools panel
   */
  sendMessage(name: keyof PluginEvents, payload: any): void {
    if (!this.client) return;

    try {
      this.client.send(name as any, payload as any);
    } catch (error) {
      console.warn("mokku: send failed", (error as Error).message);
    }
  }

  /**
   * Refreshes rules by requesting them from the DevTools panel
   */
  refreshRules(): void {
    this.sendMessage("mocks:list", {});
  }

  /**
   * Toggles capture state
   */
  toggleCapture(enabled: boolean): void {
    this.sendMessage(enabled ? "capture:enable" : "capture:disable", {});
  }

  /**
   * Adds a new mock rule
   */
  addMockRule(rule: MockRule): void {
    this.sendMessage("mocks:add", { rule });
  }

  /**
   * Removes a mock rule
   */
  removeMockRule(ruleId: string): void {
    this.sendMessage("mocks:remove", { id: ruleId });
  }

  /**
   * Sets all mock rules
   */
  setMockRules(rules: MockRule[]): void {
    this.sendMessage("mocks:set", { rules });
  }

  /**
   * Inspects a specific request
   */
  inspectRequest(requestId: string): void {
    this.sendMessage("request:inspect", { requestId });
  }

  /**
   * Sends an info message
   */
  sendInfo(text: string): void {
    this.sendMessage("info", { text });
  }
}
