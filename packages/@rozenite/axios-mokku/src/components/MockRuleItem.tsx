/**
 * Mock rule item component for displaying mock rules
 */

import React from "react";
import type { MockRule } from "../types";
import { MethodBadge } from "./MethodBadge";
import { Button } from "./Button";
import { componentStyles, colors, typography, spacing } from "../styles";
import { truncateUrl } from "../utils";
import { MOCK_CONFIG } from "../config";

/**
 * Props for MockRuleItem component
 */
interface MockRuleItemProps {
  rule: MockRule;
  onSelect: (rule: MockRule) => void;
  onRemove: (ruleId: string) => void;
  onToggle: (rule: MockRule) => void;
}

/**
 * Mock rule item component for displaying mock rules
 */
export const MockRuleItem: React.FC<MockRuleItemProps> = React.memo(
  ({ rule, onSelect, onRemove, onToggle }) => (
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
          <MethodBadge method={rule.match.method ?? "ANY"} />
          <span
            style={{
              color: colors.gray[700],
              fontSize: typography.fontSize.sm,
              fontWeight: typography.fontWeight.medium,
            }}
          >
            {truncateUrl(rule.match.url)}
          </span>
        </div>
        <div
          style={{ fontSize: typography.fontSize.sm, color: colors.gray[400] }}
        >
          status: {rule.status ?? MOCK_CONFIG.DEFAULT_STATUS} • delay:{" "}
          {rule.delayMs ?? MOCK_CONFIG.DEFAULT_DELAY} ms
        </div>
      </div>
      <div style={{ display: "flex", gap: spacing.sm }}>
        <Button onClick={() => onSelect(rule)} variant="action">
          Edit
        </Button>
        <Button
          onClick={() => onRemove(rule.id)}
          variant="action"
          color={colors.error}
        >
          Remove
        </Button>
        <Button
          onClick={() => onToggle(rule)}
          variant="action"
          color={rule.active ? colors.success : colors.gray[500]}
        >
          {rule.active ? "On" : "Off"}
        </Button>
      </div>
    </div>
  )
);

MockRuleItem.displayName = "MockRuleItem";
