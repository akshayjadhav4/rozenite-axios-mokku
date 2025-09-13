import React from "react";
import type { ButtonProps } from "../types";
import { colors, typography, borderRadius, spacing } from "../styles";

export const Button: React.FC<ButtonProps> = React.memo(
  ({ children, onClick, variant = "ghost", color, disabled = false }) => {
    const getButtonStyles = (): React.CSSProperties => {
      const base: React.CSSProperties = {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.medium,
        border: "none",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1,
        borderRadius: borderRadius.md,
        padding:
          variant === "primary"
            ? `${spacing.sm} ${spacing.lg}`
            : `${spacing.xs} ${spacing.md}`,
        transition: "all 0.15s ease",
        minHeight: "32px",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        textDecoration: "none",
      };

      switch (variant) {
        case "primary":
          return {
            ...base,
            color: "white",
            background: color || colors.primary[600],
            boxShadow: "0 1px 2px rgba(0, 0, 0, 0.05)",
            border: `1px solid ${color || colors.primary[600]}`,
          };
        case "secondary":
          return {
            ...base,
            border: `1px solid ${colors.border.medium}`,
            background: colors.background.primary,
            color: color || colors.gray[700],
            boxShadow: "0 1px 2px rgba(0, 0, 0, 0.05)",
          };
        case "action":
          return {
            ...base,
            color: "white",
            background: color || colors.primary[500],
            boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
            border: `1px solid ${color || colors.primary[500]}`,
            fontWeight: typography.fontWeight.semibold,
            fontSize: typography.fontSize.sm,
            minHeight: "36px",
            padding: `${spacing.sm} ${spacing.lg}`,
          };
        default:
          return {
            ...base,
            background: "transparent",
            color: color || colors.gray[600],
            border: "1px solid transparent",
          };
      }
    };

    const getHoverStyles = (): React.CSSProperties => {
      if (disabled) return {};

      switch (variant) {
        case "primary":
          return {
            background: color || colors.primary[700],
            borderColor: color || colors.primary[700],
            boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
          };
        case "secondary":
          return {
            background: colors.gray[50],
            borderColor: colors.border.dark,
          };
        case "action":
          return {
            background: color || colors.primary[600],
            borderColor: color || colors.primary[600],
            boxShadow: "0 4px 8px rgba(0, 0, 0, 0.15)",
            transform: "translateY(-1px)",
          };
        default:
          return {
            background: colors.gray[50],
            color: color || colors.gray[800],
          };
      }
    };

    return (
      <button
        onClick={onClick}
        disabled={disabled}
        style={getButtonStyles()}
        onMouseEnter={(e) => {
          if (!disabled) {
            Object.assign(e.currentTarget.style, getHoverStyles());
          }
        }}
        onMouseLeave={(e) => {
          if (!disabled) {
            Object.assign(e.currentTarget.style, getButtonStyles());
          }
        }}
        onMouseDown={(e) => {
          if (!disabled) {
            e.currentTarget.style.transform = "translateY(1px)";
            e.currentTarget.style.boxShadow = "0 1px 2px rgba(0, 0, 0, 0.1)";
          }
        }}
        onMouseUp={(e) => {
          if (!disabled) {
            Object.assign(e.currentTarget.style, getHoverStyles());
          }
        }}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
