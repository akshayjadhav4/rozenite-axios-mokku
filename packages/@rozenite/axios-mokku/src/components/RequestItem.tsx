/**
 * Request item component for displaying network requests
 */

import React from "react";
import type { ExtendedNetworkRequest } from "../types";
import { MethodBadge } from "./MethodBadge";
import { Button } from "./Button";
import { componentStyles, colors, typography, spacing } from "../styles";
import { truncateUrl, formatTimestamp, getStatusColor } from "../utils";

/**
 * Props for RequestItem component
 */
interface RequestItemProps {
  request: ExtendedNetworkRequest;
  onSelect: (request: ExtendedNetworkRequest) => void;
}

/**
 * Request item component for displaying network requests
 */
export const RequestItem: React.FC<RequestItemProps> = React.memo(
  ({ request, onSelect }) => (
    <div
      style={componentStyles.requestItem}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = "0 2px 8px rgba(0, 0, 0, 0.1)";
        e.currentTarget.style.borderColor = colors.border.medium;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = shadows.sm;
        e.currentTarget.style.borderColor = colors.border.light;
      }}
    >
      <div style={{ flex: 1, overflow: "hidden" }}>
        <div style={{ marginBottom: spacing.xs }}>
          <MethodBadge method={request.method} />
          <span
            style={{
              color: colors.gray[600],
              fontSize: typography.fontSize.sm,
              fontWeight: typography.fontWeight.medium,
            }}
          >
            {truncateUrl(request.url)}
          </span>
        </div>
        <div
          style={{ fontSize: typography.fontSize.sm, color: colors.gray[400] }}
        >
          {formatTimestamp(request.ts)}
          {request.durationMs && ` • ${request.durationMs} ms`}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: spacing.lg }}>
        <div
          style={{
            fontSize: typography.fontSize.sm,
            fontWeight: typography.fontWeight.semibold,
            color: getStatusColor(request.status),
            minWidth: "32px",
            textAlign: "center",
          }}
        >
          {request.status ?? "—"}
        </div>
        <Button onClick={() => onSelect(request)} variant="action">
          Mock
        </Button>
      </div>
    </div>
  )
);

RequestItem.displayName = "RequestItem";
