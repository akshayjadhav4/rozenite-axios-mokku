import type {
  NetworkRequestEvent,
  NetworkResponseEvent,
  InspectRequestReply,
} from "./network";
import type { MockRule } from "./mock";

/**
 * lifecycle debug messages (e.g., "plugin ready on iOS").
 */
export interface InfoEvent {
  text: string;
}

/**
 * DevTools -> RN message map
 * "mocks:set": { rules } — replace current rules
 * "mocks:add": { rule } — add single rule.
 * "mocks:remove": { id } — delete rule by id.
 * "mocks:list": {} — ask RN to send current persisted rules back to panel.
 * "capture:enable" / "capture:disable" — toggle capturing on RN side.
 * "request:inspect": { requestId } — panel asks for full request/response details for chosen request (on-demand full body).
 * ping — a simple test message; optional.
 */
export type DevToRN = {
  "mocks:set": { rules: MockRule[] };
  "mocks:add": { rule: MockRule };
  "mocks:remove": { id: string };
  "mocks:list": {};
  "capture:enable": {};
  "capture:disable": {};
  "request:inspect": { requestId: string };
  ping: { nonce?: string | number };
};

/**
 * RNToDev messages
 *
 * network:request & network:response - emitted by RN to update the pane
 *
 * request:inspect:reply — RN's reply with full bodies (typed as InspectRequestReply).
 *
 * pong - RN replies to ping. Optional
 */
export type RNToDev = {
  "network:request": NetworkRequestEvent;
  "network:response": NetworkResponseEvent;
  info: InfoEvent;
  "request:inspect:reply": InspectRequestReply;
  pong: { nonce?: string | number; reply?: string };
};

export type PluginEvents = RNToDev & DevToRN;
