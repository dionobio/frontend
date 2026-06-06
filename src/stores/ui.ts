import { create } from "zustand";

export type ToastType = "success" | "error" | "info";

export interface Toast {
  id: number;
  type: ToastType;
  message: string;
}

interface UiState {
  toasts: Toast[];
  pushToast: (type: ToastType, message: string) => void;
  removeToast: (id: number) => void;
}

let counter = 0;

export const useUiStore = create<UiState>((set) => ({
  toasts: [],
  pushToast: (type, message) => {
    const id = ++counter;
    set((s) => ({ toasts: [...s.toasts, { id, type, message }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 4000);
  },
  removeToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export const toast = {
  success: (m: string) => useUiStore.getState().pushToast("success", m),
  error: (m: string) => useUiStore.getState().pushToast("error", m),
  info: (m: string) => useUiStore.getState().pushToast("info", m),
};
