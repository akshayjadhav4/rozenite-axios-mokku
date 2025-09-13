import React, { useCallback, useEffect } from "react";
import { useRozeniteDevToolsClient } from "@rozenite/plugin-bridge";
import type {
  PluginEvents,
  ExtendedNetworkRequest,
  MockRule,
  InspectRequestReply,
} from "../types";
import { useAppReducer, useDevToolsClient } from "../hooks";
import {
  Button,
  EmptyState,
  RequestItem,
  MockRuleItem,
  MockEditor,
} from "../components";
import { componentStyles, colors, typography, spacing } from "../styles";
import { normalizeMethod } from "../utils";
import { MOCK_CONFIG, PLUGIN_CONFIG } from "../config";

export const NetworkPanel: React.FC = () => {
  const client = useRozeniteDevToolsClient<PluginEvents>({
    pluginId: PLUGIN_CONFIG.PLUGIN_ID,
  });
  const { state, dispatch, visibleLiveRequests } = useAppReducer();
  const {
    refreshRules,
    toggleCapture,
    addMockRule,
    removeMockRule,
    inspectRequest,
  } = useDevToolsClient(client, dispatch);

  // DevTools message handlers
  useEffect(() => {
    if (!client) return;

    dispatch({ type: "SET_CONNECTED", payload: true });

    const subscriptions = [
      client.onMessage("network:request", (data: any) => {
        if (data) dispatch({ type: "UPSERT_REQUEST", payload: data });
      }),

      client.onMessage("network:response", (data: any) => {
        if (data) dispatch({ type: "UPSERT_REQUEST", payload: data });
      }),

      client.onMessage("info", () => {
        // Optional: Handle info messages
      }),

      client.onMessage("request:inspect:reply", (data: any) => {
        if (!data) return;

        try {
          // Handle rules dump
          if (data.requestId === "__rules") {
            const body = data.response?.body;
            if (typeof body === "string") {
              try {
                const parsed = JSON.parse(body);
                dispatch({
                  type: "SET_MOCK_RULES",
                  payload: Array.isArray(parsed) ? parsed : [],
                });
              } catch {
                dispatch({ type: "SET_MOCK_RULES", payload: [] });
              }
            }
            return;
          }

          // Handle individual request inspection
          const reply = data as InspectRequestReply;
          const { requestId, request, response } = reply;

          // Update request status if available
          if (response?.status && typeof response.status === "number") {
            const updatedRequests = state.liveRequests.map((req) =>
              req.requestId === requestId
                ? { ...req, status: response.status }
                : req
            );
            dispatch({ type: "SET_LIVE_REQUESTS", payload: updatedRequests });
          }

          // Update editor if this request is selected
          if (
            state.selectedItem?.type === "live" &&
            state.selectedItem.req.requestId === requestId
          ) {
            const editorUpdates: Partial<typeof state.editorState> = {};

            if (request?.url && typeof request.url === "string") {
              editorUpdates.url = request.url;
            }
            if (request?.method && typeof request.method === "string") {
              editorUpdates.method = normalizeMethod(request.method);
            }
            if (response?.status && typeof response.status === "number") {
              editorUpdates.status = response.status;
            }
            if (
              response?.body &&
              typeof response.body === "string" &&
              response.body.length > 0
            ) {
              editorUpdates.body = response.body;
            }

            if (Object.keys(editorUpdates).length > 0) {
              dispatch({ type: "UPDATE_EDITOR_STATE", payload: editorUpdates });
            }
          }
        } catch (error) {
          console.warn("Error processing inspect reply:", error);
        }
      }),
    ];

    return () => {
      subscriptions.forEach((sub) => sub.remove());
      dispatch({ type: "SET_CONNECTED", payload: false });
    };
  }, [client, state.liveRequests, state.selectedItem, dispatch]);

  // Load initial rules
  useEffect(() => {
    if (client) {
      refreshRules();
    }
  }, [client, refreshRules]);

  // Event handlers
  const handleTabChange = useCallback(
    (tab: "live" | "mocks") => {
      dispatch({ type: "SET_ACTIVE_TAB", payload: tab });
    },
    [dispatch]
  );

  const handleRequestSelect = useCallback(
    (req: ExtendedNetworkRequest) => {
      dispatch({
        type: "SET_SELECTED_ITEM",
        payload: { type: "live", req },
      });
      dispatch({
        type: "UPDATE_EDITOR_STATE",
        payload: {
          url: req.url,
          method: normalizeMethod(req.method),
          status: req.status ?? MOCK_CONFIG.DEFAULT_STATUS,
          delay: MOCK_CONFIG.DEFAULT_DELAY,
          body: "",
        },
      });
      dispatch({ type: "SET_ACTIVE_TAB", payload: "live" });

      // Request full details
      inspectRequest(req.requestId);
    },
    [dispatch, inspectRequest]
  );

  const handleRuleSelect = useCallback(
    (rule: MockRule) => {
      dispatch({
        type: "SET_SELECTED_ITEM",
        payload: { type: "mock", rule },
      });
      dispatch({
        type: "UPDATE_EDITOR_STATE",
        payload: {
          url: rule.match.url,
          method: normalizeMethod(rule.match.method),
          status: rule.status ?? MOCK_CONFIG.DEFAULT_STATUS,
          delay: rule.delayMs ?? MOCK_CONFIG.DEFAULT_DELAY,
          body: rule.body ?? "",
        },
      });
      dispatch({ type: "SET_ACTIVE_TAB", payload: "mocks" });
    },
    [dispatch]
  );

  const handleSave = useCallback(() => {
    if (!client) return;

    const { url, method, status, delay, body } = state.editorState;

    if (!url.trim()) {
      console.warn("URL is required");
      return;
    }

    const rule: MockRule = {
      // Preserve the ID if we're editing an existing rule
      id:
        state.selectedItem?.type === "mock"
          ? state.selectedItem.rule.id
          : (undefined as any),
      active: true,
      match: { url: url.trim(), method },
      status: Number.isFinite(status) ? status : MOCK_CONFIG.DEFAULT_STATUS,
      headers: { "content-type": "application/json" },
      body: body.trim(),
      delayMs: Number.isFinite(delay) ? delay : MOCK_CONFIG.DEFAULT_DELAY,
      createdAt:
        state.selectedItem?.type === "mock"
          ? state.selectedItem.rule.createdAt
          : Date.now(),
      updatedAt: Date.now(),
    };

    addMockRule(rule);
    refreshRules();
    dispatch({ type: "RESET_EDITOR" });
  }, [client, state.editorState, addMockRule, refreshRules, dispatch]);

  const handleRemoveRule = useCallback(
    (ruleId: string) => {
      removeMockRule(ruleId);
      refreshRules();
      dispatch({ type: "REMOVE_MOCK_RULE", payload: ruleId });
    },
    [removeMockRule, refreshRules, dispatch]
  );

  const handleToggleRule = useCallback(
    (rule: MockRule) => {
      const updatedRule: MockRule = {
        ...rule,
        active: !rule.active,
        updatedAt: Date.now(),
      };

      addMockRule(updatedRule);
      dispatch({ type: "UPDATE_MOCK_RULE", payload: updatedRule });
    },
    [addMockRule, dispatch]
  );

  const handleEditorChange = useCallback(
    (field: keyof typeof state.editorState, value: any) => {
      dispatch({
        type: "UPDATE_EDITOR_STATE",
        payload: { [field]: value },
      });
    },
    [dispatch]
  );

  return (
    <div style={componentStyles.container}>
      {/* Left Pane */}
      <div style={componentStyles.leftPane}>
        {/* Header */}
        <div style={componentStyles.header}>
          <div style={componentStyles.title}>@rozenite/axios-mokku</div>
          <div style={{ flex: 1 }} />
          <Button onClick={refreshRules}>Refresh rules</Button>
          <Button
            onClick={() => toggleCapture(!state.captureEnabled)}
            variant={state.captureEnabled ? "primary" : "secondary"}
            color={state.captureEnabled ? colors.success : undefined}
          >
            Capture
          </Button>
        </div>

        {/* Tabs */}
        <div style={componentStyles.tabContainer}>
          {(["live", "mocks"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => handleTabChange(tab)}
              style={{
                flex: 1,
                padding: spacing.lg,
                background:
                  state.activeTab === tab
                    ? colors.background.primary
                    : "transparent",
                border: "none",
                cursor: "pointer",
                fontWeight:
                  state.activeTab === tab
                    ? typography.fontWeight.semibold
                    : typography.fontWeight.medium,
                fontSize: typography.fontSize.base,
              }}
            >
              {tab === "live" ? "Network Requests" : "Mock Requests"}
            </button>
          ))}
        </div>

        {/* List */}
        <div style={componentStyles.listContainer}>
          {state.activeTab === "live" && (
            <>
              {visibleLiveRequests.length === 0 ? (
                <EmptyState message="No requests yet" />
              ) : (
                visibleLiveRequests.map((req) => (
                  <RequestItem
                    key={req.requestId}
                    request={req}
                    onSelect={handleRequestSelect}
                  />
                ))
              )}
            </>
          )}

          {state.activeTab === "mocks" && (
            <>
              {state.mockRules.length === 0 ? (
                <EmptyState message="No saved mocks" />
              ) : (
                state.mockRules.map((rule) => (
                  <MockRuleItem
                    key={rule.id}
                    rule={rule}
                    onSelect={handleRuleSelect}
                    onRemove={handleRemoveRule}
                    onToggle={handleToggleRule}
                  />
                ))
              )}
            </>
          )}
        </div>
      </div>

      {/* Right Pane - Editor */}
      <div style={componentStyles.rightPane}>
        {state.selectedItem ? (
          <MockEditor
            editorState={state.editorState}
            onEditorChange={handleEditorChange}
            onSave={handleSave}
            onCancel={() => dispatch({ type: "RESET_EDITOR" })}
          />
        ) : (
          <div
            style={{
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: colors.gray[500],
              flexDirection: "column",
              gap: spacing.md,
            }}
          >
            <div
              style={{
                fontSize: typography.fontSize.lg,
                fontWeight: typography.fontWeight.medium,
              }}
            >
              No Selection
            </div>
            <div style={{ fontSize: typography.fontSize.base }}>
              Select a request to create a mock or edit an existing mock rule
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
