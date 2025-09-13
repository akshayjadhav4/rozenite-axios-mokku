import { useCallback, useEffect, useRef, useState, useMemo } from "react";
import type { AxiosInstance } from "axios";
import { useRozeniteDevToolsClient } from "@rozenite/plugin-bridge";
import type { PluginEvents, MockRule } from "../types";
import { MockService, NetworkService, DevToolsService } from "../services";
import { PLUGIN_CONFIG } from "../config";

interface MokkuDevToolsReturn {
  enabled: boolean;
  enable: () => void;
  disable: () => void;
  restore: () => void;
  rulesCount: number;
}

export function useAxiosMokkuDevTools(
  api: AxiosInstance | null | undefined
): MokkuDevToolsReturn {
  const client = useRozeniteDevToolsClient<PluginEvents>({
    pluginId: PLUGIN_CONFIG.PLUGIN_ID,
  });

  // State management
  const [enabled, setEnabled] = useState<boolean>(true);
  const enabledRef = useRef(enabled);

  // Services
  const mockServiceRef = useRef<MockService | null>(null);
  const networkServiceRef = useRef<NetworkService | null>(null);
  const devToolsServiceRef = useRef<DevToolsService | null>(null);

  // Sync enabled state with ref
  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  // Memoized values
  const rulesCount = useMemo(
    () => mockServiceRef.current?.getActiveRulesCount() ?? 0,
    [mockServiceRef.current?.getActiveRulesCount()]
  );

  // Safe send function with error handling
  const safeSend = useCallback(
    (name: keyof PluginEvents, payload: any) => {
      if (!client || !enabledRef.current) return;

      try {
        client.send(name as any, payload as any);
      } catch (error) {
        console.warn("mokku: send failed", (error as Error).message);
      }
    },
    [client]
  );

  // Initialize services
  useEffect(() => {
    if (!api || !client) return;

    // Create services
    const mockService = new MockService(api);
    const networkService = new NetworkService(api, mockService, safeSend);
    const devToolsService = new DevToolsService(client, mockService, safeSend);

    // Store references
    mockServiceRef.current = mockService;
    networkServiceRef.current = networkService;
    devToolsServiceRef.current = devToolsService;

    // Install network interceptors
    networkService.installInterceptors();

    // Setup DevTools message handlers
    const subscriptions = devToolsService.setupMessageHandlers();

    return () => {
      // Cleanup
      subscriptions.forEach((subscription) => {
        if (typeof subscription === "function") {
          subscription();
        }
      });
      networkService.removeInterceptors();
      mockService.clear();
    };
  }, [api, client, safeSend]);

  // Control functions
  const enable = useCallback(() => {
    setEnabled(true);
    mockServiceRef.current?.setEnabled(true);
  }, []);

  const disable = useCallback(() => {
    setEnabled(false);
    mockServiceRef.current?.setEnabled(false);
  }, []);

  const restore = useCallback(() => {
    setEnabled(false);
    mockServiceRef.current?.clear();
  }, []);

  return {
    enabled,
    enable,
    disable,
    restore,
    rulesCount,
  };
}
