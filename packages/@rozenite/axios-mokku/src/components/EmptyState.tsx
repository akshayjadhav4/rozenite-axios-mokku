/**
 * Empty state component for displaying when there's no data
 */

import React from "react";
import type { EmptyStateProps } from "../types";
import { colors, typography, spacing } from "../styles";

/**
 * Empty state component
 */
export const EmptyState: React.FC<EmptyStateProps> = React.memo(
  ({ message }) => (
    <div
      style={{
        color: colors.gray[500],
        padding: spacing.xl,
        textAlign: "center",
        fontSize: typography.fontSize.sm,
      }}
    >
      {message}
    </div>
  )
);

EmptyState.displayName = "EmptyState";
