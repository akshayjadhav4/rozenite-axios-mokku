import type { HttpMethod } from "./network";
import type { MockRule } from "./mock";
import type { ExtendedNetworkRequest } from "./network";

/**
 * Tab types for the DevTools interface
 */
export type TabType = "live" | "mocks";

/**
 * Editor state for mock rule creation/editing
 */
export interface EditorState {
  url: string;
  method: HttpMethod;
  status: number;
  delay: number;
  body: string;
}

/**
 * Selected item in the UI
 */
export type SelectedItem =
  | {
      type: "live";
      req: ExtendedNetworkRequest;
    }
  | {
      type: "mock";
      rule: MockRule;
    }
  | null;

/**
 * Main application state
 */
export interface AppState {
  activeTab: TabType;
  liveRequests: ExtendedNetworkRequest[];
  mockRules: MockRule[];
  connected: boolean;
  captureEnabled: boolean;
  editorState: EditorState;
  selectedItem: SelectedItem;
}

/**
 * Action types for the app reducer
 */
export type AppAction =
  | { type: "SET_ACTIVE_TAB"; payload: TabType }
  | { type: "SET_CONNECTED"; payload: boolean }
  | { type: "SET_CAPTURE_ENABLED"; payload: boolean }
  | { type: "SET_LIVE_REQUESTS"; payload: ExtendedNetworkRequest[] }
  | {
      type: "UPSERT_REQUEST";
      payload: ExtendedNetworkRequest;
    }
  | { type: "SET_MOCK_RULES"; payload: MockRule[] }
  | { type: "UPDATE_MOCK_RULE"; payload: MockRule }
  | { type: "REMOVE_MOCK_RULE"; payload: string }
  | { type: "SET_SELECTED_ITEM"; payload: SelectedItem }
  | { type: "UPDATE_EDITOR_STATE"; payload: Partial<EditorState> }
  | { type: "RESET_EDITOR" };

/**
 * Button variant types
 */
export type ButtonVariant = "primary" | "secondary" | "ghost" | "action";

/**
 * Button component props
 */
export interface ButtonProps {
  children: React.ReactNode;
  onClick: () => void;
  variant?: ButtonVariant;
  color?: string;
  disabled?: boolean;
}

/**
 * Method badge component props
 */
export interface MethodBadgeProps {
  method: string;
}

/**
 * Empty state component props
 */
export interface EmptyStateProps {
  message: string;
}
