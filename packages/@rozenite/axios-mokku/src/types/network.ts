/**
 * NetworkRequestEvent emitted when a request starts. Minimal metadata so UI can show an in-progress row immediately
 *
 * @requestId Unique ID generated at request start. Used to match request ↔ response.
 * @url Full URL (or base+path). UI shows it; matching rules will compare against it.
 * @method HTTP method (GET/POST/PUT etc.). Used for display and matching.
 * @ts Start timestamp in ms (Date.now()). Used to compute durations and ordering.
 * @headers Optional request headers. Sensitive — capture only if enabled.
 * @mocked Whether this request was mocked (matched a mock rule that returned a mock response).
 */
export interface NetworkRequestEvent {
  requestId: string;
  url: string;
  method: string;
  ts: number;
  // optional metadata
  headers?: Record<string, string | string[]>;
  mocked?: boolean;
}

/**
 * NetworkResponseEvent emitted when a request finishes or errors. Carries status, timing, optional body preview, error text.
 * @requestId Same ID as request — required to correlate.
 * @url Full URL (or base+path). UI shows it; matching rules will compare against it.
 * @method HTTP method (GET/POST/PUT etc.). Used for display and matching.
 * @status HTTP status code, or null if request failed to complete.
 * @ts Response arrival timestamp in ms.
 * @durationMs ts - request.ts (if request.ts was known) display of timing.
 * @sizeBytes Approximate response body size (optional). Useful to show large responses or apply truncation logic.
 * @headers Response headers (optional, redact Authorization/Cookies).
 * @body Optional response body preview (if captureBody was enabled).
 * @error Error text if request failed (network error, timeout, CORS, etc).
 * @mocked Whether this response was mocked (matched a mock rule that returned a mock response).
 */
export interface NetworkResponseEvent {
  requestId: string;
  url: string;
  method: string;
  status: number | null;
  ts: number;
  durationMs?: number;
  sizeBytes?: number;
  headers?: Record<string, string | string[]>;
  body?: string | null;
  error?: string | null;
  mocked?: boolean;
}

/**
 * Extended network request with additional UI state
 */
export interface ExtendedNetworkRequest extends NetworkRequestEvent {
  status?: number | null;
  durationMs?: number | null;
  mocked?: boolean;
}

/**
 * Shape of RN -> DevTools reply to a request:inspect call.
 * This contains optional richer fields so panel can show and edit bodies.
 *
 * - request.url / request.method: the original request information if available.
 * - request.body: raw request body (string) if captured.
 * - response.status: HTTP status (or null).
 * - response.body: FULL response body string (not truncated) when available — sent only on-demand.
 * - response.headers: optional headers map.
 */
export interface InspectRequestReply {
  requestId: string;
  request?: {
    url?: string;
    method?: string;
    headers?: Record<string, string | string[]>;
    body?: string | null;
  };
  response?: {
    url?: string;
    method?: string;
    status?: number | null;
    headers?: Record<string, string | string[]>;
    body?: string | null; // full body string (may be large) — only sent on-demand
  };
}

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

/**
 * Flight information for tracking in-flight requests
 */
export interface FlightInfo {
  startTs: number;
  config?: any;
}

/**
 * Log entry for storing request/response pairs
 */
export interface LogEntry {
  request?: NetworkRequestEvent;
  response?: NetworkResponseEvent;
  fullRequestBody?: string | null;
  fullResponseBody?: string | null;
}
