import { createStore } from "./createStore";

export type UiState = {
  loading: boolean;
  error: string | null;
  toast: { message: string; type?: "success" | "error" | "info" } | null;
  modal: { id: string; payload?: unknown } | null;
};

const initialState: UiState = {
  loading: false,
  error: null,
  toast: null,
  modal: null,
};

export const uiStore = createStore<UiState>(initialState);

export const uiActions = {
  setLoading(loading: boolean) {
    uiStore.setState({ loading });
  },
  setError(error: string | null) {
    uiStore.setState({ error });
  },
  showToast(message: string, type?: NonNullable<UiState["toast"]>["type"]) {
    uiStore.setState({ toast: { message, type } });
  },
  clearToast() {
    uiStore.setState({ toast: null });
  },
  openModal(id: string, payload?: unknown) {
    uiStore.setState({ modal: { id, payload } });
  },
  closeModal() {
    uiStore.setState({ modal: null });
  },
};
