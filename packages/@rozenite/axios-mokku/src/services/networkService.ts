/**
 * Network service for handling network interception and monitoring
 */

import type { AxiosInstance } from "axios";
import type {
  NetworkRequestEvent,
  NetworkResponseEvent,
  PluginEvents,
} from "../types";
import { createRequestId, normalizeUrl, previewBody } from "../utils";
import { MockService } from "./mockService";

/**
 * Network service class for handling network interception
 */
export class NetworkService {
  private requestInterceptorId: number | null = null;
  private responseInterceptorId: number | null = null;

  constructor(
    private api: AxiosInstance | null | undefined,
    private mockService: MockService,
    private sendEvent: (name: keyof PluginEvents, payload: any) => void
  ) {}

  /**
   * Installs network interceptors
   */
  installInterceptors(): void {
    if (!this.api) return;

    this.installRequestInterceptor();
    this.installResponseInterceptor();
  }

  /**
   * Removes network interceptors
   */
  removeInterceptors(): void {
    if (!this.api) return;

    if (this.requestInterceptorId !== null) {
      try {
        this.api.interceptors.request.eject(this.requestInterceptorId);
        this.requestInterceptorId = null;
      } catch (error) {
        console.warn(
          "mokku: failed to eject request interceptor",
          (error as Error).message
        );
      }
    }

    if (this.responseInterceptorId !== null) {
      try {
        this.api.interceptors.response.eject(this.responseInterceptorId);
        this.responseInterceptorId = null;
      } catch (error) {
        console.warn(
          "mokku: failed to eject response interceptor",
          (error as Error).message
        );
      }
    }
  }

  /**
   * Installs request interceptor
   */
  private installRequestInterceptor(): void {
    if (!this.api) return;

    try {
      this.requestInterceptorId = this.api.interceptors.request.use(
        (config) => {
          const startTs = Date.now();
          const requestId = createRequestId();

          // Attach request ID to config
          (config as any).__mokku_requestId = requestId;
          this.mockService.storeInFlightRequest(requestId, { startTs, config });

          const url = normalizeUrl(config.url ?? "", config.baseURL);
          const method = (config.method ?? "GET").toUpperCase();

          const reqEvt: NetworkRequestEvent = {
            requestId,
            url,
            method,
            ts: startTs,
          };

          // Check for matching mock rule
          const rule = this.mockService.findMatchingRule(url, method);
          if (rule) {
            // Send mocked request event
            if (this.mockService.isEnabled()) {
              this.sendEvent("network:request", { ...reqEvt, mocked: true });
            }

            // Replace adapter with mock
            config.adapter = () =>
              this.mockService.createMockedResponse(
                rule,
                config,
                requestId,
                url,
                method,
                startTs
              );
          } else {
            // Send real request event
            if (this.mockService.isEnabled()) {
              this.sendEvent("network:request", reqEvt);
            }
          }

          return config;
        }
      );
    } catch (error) {
      console.warn(
        "mokku: failed to install request interceptor",
        (error as Error).message
      );
    }
  }

  /**
   * Installs response interceptor
   */
  private installResponseInterceptor(): void {
    if (!this.api) return;

    try {
      this.responseInterceptorId = this.api.interceptors.response.use(
        this.handleResponse.bind(this),
        this.handleError.bind(this)
      );
    } catch (error) {
      console.warn(
        "mokku: failed to install response interceptor",
        (error as Error).message
      );
    }
  }

  /**
   * Handles successful responses
   */
  private handleResponse(response: any): any {
    const requestId = (response.config as any).__mokku_requestId;
    const flight = requestId
      ? this.mockService.getAndRemoveInFlightRequest(requestId)
      : null;

    if (requestId && flight) {
      const now = Date.now();
      const durationMs = now - flight.startTs;

      const respEvt: NetworkResponseEvent = {
        requestId,
        url: response.config.url ?? "",
        method: (response.config.method ?? "GET").toUpperCase(),
        status: response.status,
        ts: now,
        durationMs,
        headers: response.headers as any,
        body: previewBody(
          typeof response.data === "string"
            ? response.data
            : JSON.stringify(response.data)
        ),
        mocked: false,
      };

      // Update log entry
      const existingEntry = this.mockService.getRequestLog(requestId);
      this.mockService.storeRequestLog(requestId, {
        ...existingEntry,
        response: respEvt,
        fullResponseBody:
          typeof response.data === "string"
            ? response.data
            : JSON.stringify(response.data),
      });

      if (this.mockService.isEnabled()) {
        this.sendEvent("network:response", respEvt);
      }
    }

    return response;
  }

  /**
   * Handles response errors
   */
  private handleError(error: any): Promise<never> {
    const config = error.config || {};
    const requestId = config.__mokku_requestId;
    const flight = requestId
      ? this.mockService.getAndRemoveInFlightRequest(requestId)
      : null;

    if (requestId && flight) {
      const now = Date.now();
      const durationMs = now - flight.startTs;

      const respEvt: NetworkResponseEvent = {
        requestId,
        url: config.url ?? "",
        method: (config.method ?? "GET").toUpperCase(),
        status: null,
        ts: now,
        durationMs,
        headers: {},
        body: null,
        error: error.message ?? "Request failed",
        mocked: false,
      };

      // Update log entry
      const existingEntry = this.mockService.getRequestLog(requestId);
      this.mockService.storeRequestLog(requestId, {
        ...existingEntry,
        response: respEvt,
      });

      if (this.mockService.isEnabled()) {
        this.sendEvent("network:response", respEvt);
      }
    }

    return Promise.reject(error);
  }
}
