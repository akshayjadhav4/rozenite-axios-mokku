import type { CSSProperties } from "react";

/**
 * Color palette
 */
export const colors = {
  // Primary colors
  primary: {
    50: "#eff6ff",
    100: "#dbeafe",
    500: "#3b82f6",
    600: "#2563eb",
    700: "#1d4ed8",
  },

  // Gray scale
  gray: {
    50: "#f9fafb",
    100: "#f3f4f6",
    200: "#e5e7eb",
    300: "#d1d5db",
    400: "#9ca3af",
    500: "#6b7280",
    600: "#4b5563",
    700: "#374151",
    800: "#1f2937",
    900: "#111827",
  },

  // Status colors
  success: "#10b981",
  error: "#ef4444",
  warning: "#f59e0b",

  // HTTP method colors
  http: {
    get: "#10b981",
    post: "#3b82f6",
    put: "#f59e0b",
    patch: "#8b5cf6",
    delete: "#ef4444",
  },

  // Background colors
  background: {
    primary: "#ffffff",
    secondary: "#f8fafc",
    tertiary: "#f1f5f9",
  },

  // Border colors
  border: {
    light: "#e6eef6",
    medium: "#eef2f7",
    dark: "#d1d5db",
  },
} as const;

/**
 * Typography
 */
export const typography = {
  fontFamily: "Inter, system-ui, sans-serif",
  fontSize: {
    xs: 11,
    sm: 12,
    base: 13,
    md: 14,
    lg: 16,
    xl: 18,
  },
  fontWeight: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
} as const;

/**
 * Spacing
 */
export const spacing = {
  xs: 4,
  sm: 6,
  md: 8,
  lg: 10,
  xl: 12,
  "2xl": 16,
  "3xl": 18,
  "4xl": 24,
} as const;

/**
 * Border radius
 */
export const borderRadius = {
  sm: 4,
  md: 6,
  lg: 8,
  xl: 12,
  full: 9999, // for pill-shaped elements
} as const;

/**
 * Shadows
 */
export const shadows = {
  sm: "0 1px 2px rgba(10,10,10,0.04)",
  md: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
  lg: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
} as const;

/**
 * Component styles
 */
export const componentStyles = {
  container: {
    display: "flex",
    height: "100%",
    fontFamily: typography.fontFamily,
    fontSize: typography.fontSize.base,
  } as CSSProperties,

  leftPane: {
    width: "34%",
    borderRight: `1px solid ${colors.border.light}`,
    background: colors.background.secondary,
    display: "flex",
    flexDirection: "column",
  } as CSSProperties,

  rightPane: {
    flex: 1,
    padding: spacing["3xl"],
    background: colors.background.primary,
  } as CSSProperties,

  header: {
    padding: spacing.lg,
    display: "flex",
    alignItems: "center",
    gap: spacing.md,
  } as CSSProperties,

  title: {
    fontWeight: typography.fontWeight.semibold,
  } as CSSProperties,

  tabContainer: {
    display: "flex",
    borderTop: `1px solid ${colors.border.medium}`,
    borderBottom: `1px solid ${colors.border.medium}`,
  } as CSSProperties,

  listContainer: {
    flex: 1,
    overflowY: "auto",
    padding: spacing.lg,
  } as CSSProperties,

  requestItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: spacing.lg,
    background: colors.background.primary,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
    boxShadow: shadows.sm,
    border: `1px solid ${colors.border.light}`,
    transition: "all 0.15s ease",
  } as CSSProperties,

  editorHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.xl,
  } as CSSProperties,

  formField: {
    display: "flex",
    flexDirection: "column",
    gap: spacing.sm,
  } as CSSProperties,

  input: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    border: `1px solid ${colors.border.light}`,
    fontSize: typography.fontSize.base,
  } as CSSProperties,

  textarea: {
    minHeight: 220,
    borderRadius: borderRadius.md,
    border: `1px solid ${colors.border.light}`,
    padding: spacing.lg,
    fontFamily: "monospace",
    fontSize: typography.fontSize.base,
    resize: "vertical",
  } as CSSProperties,
} as const;
