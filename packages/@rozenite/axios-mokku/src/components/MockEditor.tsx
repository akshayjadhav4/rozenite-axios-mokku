/**
 * Mock editor component for creating and editing mock rules
 */

import React from "react";
import type { EditorState, HttpMethod } from "../types";
import { Button } from "./Button";
import { componentStyles, colors, typography, spacing } from "../styles";
import { ALLOWED_METHODS, UI_CONFIG } from "../config";

/**
 * Props for MockEditor component
 */
interface MockEditorProps {
  editorState: EditorState;
  onEditorChange: (field: keyof EditorState, value: any) => void;
  onSave: () => void;
  onCancel: () => void;
}

/**
 * Mock editor component for creating and editing mock rules
 */
export const MockEditor: React.FC<MockEditorProps> = React.memo(
  ({ editorState, onEditorChange, onSave, onCancel }) => (
    <>
      <div style={componentStyles.editorHeader}>
        <div
          style={{
            fontSize: typography.fontSize.lg,
            fontWeight: typography.fontWeight.semibold,
          }}
        >
          Create Mock
        </div>
        <div style={{ display: "flex", gap: spacing.md }}>
          <Button onClick={onCancel} color={colors.gray[500]}>
            Cancel
          </Button>
          <Button onClick={onSave} variant="primary">
            Save
          </Button>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: spacing["2xl"],
        }}
      >
        {/* URL */}
        <div style={componentStyles.formField}>
          <label
            style={{
              fontSize: typography.fontSize.sm,
              color: colors.gray[500],
              fontWeight: typography.fontWeight.medium,
            }}
          >
            URL Pattern
          </label>
          <input
            value={editorState.url}
            onChange={(e) => onEditorChange("url", e.target.value)}
            placeholder="https://api.example.com/users or re:\/api\/users\/\d+"
            style={componentStyles.input}
          />
          <div
            style={{
              fontSize: typography.fontSize.xs,
              color: colors.gray[400],
            }}
          >
            Use "re:" prefix for regex patterns
          </div>
        </div>

        {/* Method, Status, Delay */}
        <div style={{ display: "flex", gap: spacing.xl }}>
          <div style={{ ...componentStyles.formField, flex: 1 }}>
            <label
              style={{
                fontSize: typography.fontSize.sm,
                color: colors.gray[500],
                fontWeight: typography.fontWeight.medium,
              }}
            >
              Method
            </label>
            <select
              value={editorState.method}
              onChange={(e) =>
                onEditorChange("method", e.target.value as HttpMethod)
              }
              style={componentStyles.input}
            >
              {ALLOWED_METHODS.map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>
          </div>

          <div style={{ ...componentStyles.formField, width: 120 }}>
            <label
              style={{
                fontSize: typography.fontSize.sm,
                color: colors.gray[500],
                fontWeight: typography.fontWeight.medium,
              }}
            >
              Status Code
            </label>
            <input
              type="number"
              value={editorState.status}
              onChange={(e) =>
                onEditorChange("status", Number(e.target.value) || 200)
              }
              min={UI_CONFIG.MIN_STATUS_CODE}
              max={UI_CONFIG.MAX_STATUS_CODE}
              style={componentStyles.input}
            />
          </div>

          <div style={{ ...componentStyles.formField, width: 120 }}>
            <label
              style={{
                fontSize: typography.fontSize.sm,
                color: colors.gray[500],
                fontWeight: typography.fontWeight.medium,
              }}
            >
              Delay (ms)
            </label>
            <input
              type="number"
              value={editorState.delay}
              onChange={(e) =>
                onEditorChange("delay", Number(e.target.value) || 0)
              }
              min="0"
              style={componentStyles.input}
            />
          </div>
        </div>

        {/* Response Body */}
        <div style={componentStyles.formField}>
          <label
            style={{
              fontSize: typography.fontSize.sm,
              color: colors.gray[500],
              fontWeight: typography.fontWeight.medium,
            }}
          >
            Response Body
          </label>
          <textarea
            value={editorState.body}
            onChange={(e) => onEditorChange("body", e.target.value)}
            placeholder='{"message": "Hello, world!", "data": []}'
            style={componentStyles.textarea}
          />
          <div
            style={{
              fontSize: typography.fontSize.xs,
              color: colors.gray[400],
            }}
          >
            Raw response body (JSON, XML, text, etc.)
          </div>
        </div>
      </div>
    </>
  )
);

MockEditor.displayName = "MockEditor";
