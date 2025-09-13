export let useAxiosMokkuDevTools: typeof import("./src/hooks/useAxiosMokkuDevTools").useAxiosMokkuDevTools;

const isWeb =
  typeof window !== "undefined" && window.navigator.product !== "ReactNative";
const isDev = process.env.NODE_ENV !== "production";
const isServer = typeof window === "undefined";

if (isDev && !isWeb && !isServer) {
  useAxiosMokkuDevTools =
    require("./src/hooks/useAxiosMokkuDevTools").useAxiosMokkuDevTools;
} else {
  useAxiosMokkuDevTools = () => ({
    enabled: false,
    enable: () => {},
    disable: () => {},
    restore: () => {},
    rulesCount: 0,
  });
}
