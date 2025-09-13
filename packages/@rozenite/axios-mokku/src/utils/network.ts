import type { HttpMethod } from "../types";
import { NETWORK_CONFIG } from "../config";

/**
 * Creates a unique request ID
 */
export const createRequestId = (): string =>
  `r_${Math.random()
    .toString(36)
    .slice(2, 2 + NETWORK_CONFIG.ID_GENERATION_LENGTH)}`;

/**
 * Creates a preview of the response body with truncation
 */
export const previewBody = (
  body: unknown,
  maxLength = NETWORK_CONFIG.BODY_PREVIEW_MAX_LENGTH
): string | null => {
  if (body == null) return null;

  let bodyStr: string;

  if (typeof body === "string") {
    bodyStr = body;
  } else {
    try {
      bodyStr = JSON.stringify(body);
    } catch {
      bodyStr = String(body);
    }
  }

  return bodyStr.length <= maxLength
    ? bodyStr
    : `${bodyStr.slice(0, maxLength)}\n\n[TRUNCATED]`;
};

/**
 * Normalizes URL with base URL
 */
export const normalizeUrl = (url: string, baseURL?: string): string => {
  if (!url) return "";
  return baseURL ? new URL(url, baseURL).toString() : url;
};

/**
 * Gets content type from headers
 */
export const getContentType = (headers: Record<string, any>): string => {
  return (headers["content-type"] || headers["Content-Type"] || "")
    .toString()
    .toLowerCase();
};

/**
 * Safely parses JSON
 */
export const parseJsonSafely = (str: string): any => {
  try {
    return JSON.parse(str);
  } catch {
    return str;
  }
};

/**
 * Truncates URL for display
 */
export const truncateUrl = (
  url: string,
  maxLength = NETWORK_CONFIG.URL_TRUNCATE_LENGTH
): string => {
  return url.length > maxLength ? `${url.slice(0, maxLength - 3)}...` : url;
};

/**
 * Formats timestamp for display
 */
export const formatTimestamp = (ts?: number): string => {
  return ts ? new Date(ts).toLocaleTimeString() : "";
};

/**
 * Gets status color for UI display
 */
export const getStatusColor = (status?: number | null): string => {
  if (!status) return "#6b7280"; // gray-500
  if (status >= 200 && status < 300) return "#10b981"; // emerald-500 (success)
  if (status >= 300 && status < 400) return "#f59e0b"; // amber-500 (redirect)
  if (status >= 400 && status < 500) return "#f97316"; // orange-500 (client error)
  if (status >= 500) return "#ef4444"; // red-500 (server error)
  return "#6b7280"; // gray-500 (default)
};
