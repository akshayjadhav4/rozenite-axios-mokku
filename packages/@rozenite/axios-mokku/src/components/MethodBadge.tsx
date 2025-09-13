/**
 * Method badge component for displaying HTTP methods
 */

import React from "react";
import type { MethodBadgeProps } from "../types";
import { colors, typography, borderRadius, spacing } from "../styles";

/**
 * Method badge component for displaying HTTP methods
 */
export const MethodBadge: React.FC<MethodBadgeProps> = React.memo(
  ({ method }) => {
    const getMethodStyles = (method: string) => {
      const upperMethod = method.toUpperCase();
      let methodColor: string;
      let backgroundColor: string;
      let textColor: string;

      switch (upperMethod) {
        case "GET":
          methodColor = colors.http.get;
          backgroundColor = "#ecfdf5"; // emerald-50
          textColor = "#065f46"; // emerald-800
          break;
        case "POST":
          methodColor = colors.http.post;
          backgroundColor = "#eff6ff"; // blue-50
          textColor = "#1e40af"; // blue-800
          break;
        case "PUT":
          methodColor = colors.http.put;
          backgroundColor = "#fffbeb"; // amber-50
          textColor = "#92400e"; // amber-800
          break;
        case "PATCH":
          methodColor = colors.http.patch;
          backgroundColor = "#f5f3ff"; // violet-50
          textColor = "#5b21b6"; // violet-800
          break;
        case "DELETE":
          methodColor = colors.http.delete;
          backgroundColor = "#fef2f2"; // red-50
          textColor = "#991b1b"; // red-800
          break;
        default:
          methodColor = colors.gray[500];
          backgroundColor = colors.gray[100];
          textColor = colors.gray[700];
      }

      return {
        methodColor,
        backgroundColor,
        textColor,
      };
    };

    const { methodColor, backgroundColor, textColor } = getMethodStyles(method);

    return (
      <span
        style={{
          fontSize: typography.fontSize.xs,
          color: textColor,
          fontWeight: typography.fontWeight.semibold,
          marginRight: spacing.md,
          background: backgroundColor,
          padding: `${spacing.xs} ${spacing.sm}`,
          borderRadius: borderRadius.sm,
          display: "inline-block",
          border: `1px solid ${methodColor}`,
          minWidth: "44px",
          textAlign: "center",
          letterSpacing: "0.025em",
        }}
      >
        {method.toUpperCase()}
      </span>
    );
  }
);

MethodBadge.displayName = "MethodBadge";
