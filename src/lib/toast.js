// Tiny global store for the app's popup notifications.
//
//   import { showToast } from "@/lib/toast";
//   showToast.success("Product added to cart");
//   showToast.error("Could not save", { title: "Oops" });
//
// It can be called from anywhere (components, thunks, helpers). The popups are
// rendered once at the app root by <CustomToast /> (see main.jsx), so no page
// or component ever renders a popup itself. Only one popup is shown at a time:
// a new one replaces the current one.

const DEFAULT_DURATION = { error: 6000, warning: 4500, success: 2800, info: 3200 };
const TYPES = ["success", "error", "warning", "info"];

let toasts = [];
let nextId = 1;
const listeners = new Set();

const emit = () => listeners.forEach((listener) => listener());

export function showToast(message, type = "info", options = {}) {
  if (!message) return null;
  const safeType = TYPES.includes(type) ? type : "info";
  const text = String(message);

  const toast = {
    id: nextId++,
    message: text,
    type: safeType,
    title: options.title,
    duration: options.duration ?? DEFAULT_DURATION[safeType],
  };

  toasts = [toast]; // newest popup replaces the current one
  emit();
  return toast.id;
}

TYPES.forEach((type) => {
  showToast[type] = (message, options) => showToast(message, type, options);
});

export function dismissToast(id) {
  toasts = toasts.filter((t) => t.id !== id);
  emit();
}

export const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const getToasts = () => toasts;
