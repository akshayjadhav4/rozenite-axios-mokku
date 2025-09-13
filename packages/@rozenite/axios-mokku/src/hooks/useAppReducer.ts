/**
 * Hook for app state management with reducer
 */

import { useReducer, useMemo } from "react";
import type {
  AppState,
  AppAction,
  ExtendedNetworkRequest,
  MockRule,
  EditorState,
} from "../types";
import { NETWORK_CONFIG, MOCK_CONFIG } from "../config";

/**
 * Creates initial editor state
 */
const createInitialEditorState = (): EditorState => ({
  url: "",
  method: "GET",
  status: MOCK_CONFIG.DEFAULT_STATUS,
  delay: MOCK_CONFIG.DEFAULT_DELAY,
  body: "",
});

/**
 * App reducer for state management
 */
const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case "SET_ACTIVE_TAB":
      return { ...state, activeTab: action.payload };

    case "SET_CONNECTED":
      return { ...state, connected: action.payload };

    case "SET_CAPTURE_ENABLED":
      return { ...state, captureEnabled: action.payload };

    case "SET_LIVE_REQUESTS":
      return { ...state, liveRequests: action.payload };

    case "UPSERT_REQUEST": {
      const evt = action.payload;
      const existingIndex = state.liveRequests.findIndex(
        (r) => r.requestId === evt.requestId
      );

      if (existingIndex >= 0) {
        const updatedRequests = [...state.liveRequests];
        const existing = { ...updatedRequests[existingIndex] };

        if ("status" in evt) {
          const responseEvt = evt as any;
          existing.status = responseEvt.status ?? existing.status;
          existing.durationMs = responseEvt.durationMs ?? existing.durationMs;
        }

        existing.url = (evt as any).url ?? existing.url;
        existing.method = (evt as any).method ?? existing.method;
        updatedRequests[existingIndex] = existing;

        return { ...state, liveRequests: updatedRequests };
      } else {
        const newRequest: ExtendedNetworkRequest = {
          requestId: evt.requestId,
          url: (evt as any).url ?? "",
          method: (evt as any).method ?? "GET",
          ts: (evt as any).ts ?? Date.now(),
          status: "status" in evt ? (evt as any).status : undefined,
          durationMs: "durationMs" in evt ? (evt as any).durationMs : undefined,
          mocked: (evt as any).mocked ?? false,
        };

        return {
          ...state,
          liveRequests: [newRequest, ...state.liveRequests].slice(
            0,
            NETWORK_CONFIG.MAX_REQUESTS_HISTORY
          ),
        };
      }
    }

    case "SET_MOCK_RULES":
      return { ...state, mockRules: action.payload };

    case "UPDATE_MOCK_RULE": {
      const updatedRule = action.payload;
      const updatedRules = state.mockRules.map((rule) =>
        rule.id === updatedRule.id ? updatedRule : rule
      );
      return { ...state, mockRules: updatedRules };
    }

    case "REMOVE_MOCK_RULE": {
      const ruleId = action.payload;
      const filteredRules = state.mockRules.filter(
        (rule) => rule.id !== ruleId
      );
      const newSelectedItem =
        state.selectedItem?.type === "mock" &&
        state.selectedItem.rule.id === ruleId
          ? null
          : state.selectedItem;

      return {
        ...state,
        mockRules: filteredRules,
        selectedItem: newSelectedItem,
      };
    }

    case "SET_SELECTED_ITEM":
      return { ...state, selectedItem: action.payload };

    case "UPDATE_EDITOR_STATE":
      return {
        ...state,
        editorState: { ...state.editorState, ...action.payload },
      };

    case "RESET_EDITOR":
      return {
        ...state,
        editorState: createInitialEditorState(),
        selectedItem: null,
      };

    default:
      return state;
  }
};

/**
 * Hook for app state management
 */
export const useAppReducer = () => {
  const initialState: AppState = {
    activeTab: "live",
    liveRequests: [],
    mockRules: [],
    connected: false,
    captureEnabled: true,
    editorState: createInitialEditorState(),
    selectedItem: null,
  };

  const [state, dispatch] = useReducer(appReducer, initialState);

  // Memoized computed values
  const visibleLiveRequests = useMemo(
    () => state.liveRequests.filter((req) => !req.mocked),
    [state.liveRequests]
  );

  return {
    state,
    dispatch,
    visibleLiveRequests,
  };
};
