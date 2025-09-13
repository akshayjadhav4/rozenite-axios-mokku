// Network monitoring constants
export const NETWORK_CONFIG = {
  BODY_PREVIEW_MAX_LENGTH: 8192,
  ID_GENERATION_LENGTH: 7,
  MAX_REQUESTS_HISTORY: 200,
  URL_TRUNCATE_LENGTH: 60,
} as const;

// Mock rule constants
export const MOCK_CONFIG = {
  DEFAULT_MOCK_DELAY: 0,
  DEFAULT_MOCK_STATUS: 200,
  DEFAULT_CONTENT_TYPE: "application/json",
  DEFAULT_DELAY: 0,
  DEFAULT_STATUS: 200,
} as const;

// HTTP methods
export const ALLOWED_METHODS = [
  "GET",
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
] as const;

// Plugin configuration
export const PLUGIN_CONFIG = {
  PLUGIN_ID: "@rozenite/axios-mokku",
} as const;

// UI constants
export const UI_CONFIG = {
  MIN_STATUS_CODE: 100,
  MAX_STATUS_CODE: 599,
} as const;
