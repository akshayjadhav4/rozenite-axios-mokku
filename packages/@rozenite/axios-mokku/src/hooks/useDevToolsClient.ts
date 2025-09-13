/**
 * Hook for DevTools client communication
 */

import { useCallback } from "react";
import type { AppAction } from "../types";

/**
 * Hook for DevTools client operations
 */
export const useDevToolsClient = (
  client: any,
  dispatch: React.Dispatch<AppAction>
) => {
  const refreshRules = useCallback(() => {
    if (!client) return;
    try {
      client.send("mocks:list", {});
    } catch (error) {
      console.warn("Failed to refresh rules:", error);
    }
  }, [client]);

  const toggleCapture = useCallback(
    (enabled: boolean) => {
      if (!client) return;
      try {
        client.send(enabled ? "capture:enable" : "capture:disable", {});
        dispatch({ type: "SET_CAPTURE_ENABLED", payload: enabled });
      } catch (error) {
        console.warn("Failed to toggle capture:", error);
      }
    },
    [client, dispatch]
  );

  const addMockRule = useCallback(
    (rule: any) => {
      if (!client) return;
      try {
        client.send("mocks:add", { rule });
      } catch (error) {
        console.warn("Failed to add mock rule:", error);
      }
    },
    [client]
  );

  const removeMockRule = useCallback(
    (ruleId: string) => {
      if (!client) return;
      try {
        client.send("mocks:remove", { id: ruleId });
      } catch (error) {
        console.warn("Failed to remove mock rule:", error);
      }
    },
    [client]
  );

  const inspectRequest = useCallback(
    (requestId: string) => {
      if (!client) return;
      try {
        client.send("request:inspect", { requestId });
      } catch (error) {
        console.warn("Failed to inspect request:", error);
      }
    },
    [client]
  );

  return {
    refreshRules,
    toggleCapture,
    addMockRule,
    removeMockRule,
    inspectRequest,
  };
};
