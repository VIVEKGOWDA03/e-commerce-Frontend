import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, CircleAlert, Info, TriangleAlert, X } from "lucide-react";
import { dismissToast, getToasts, subscribe } from "@/lib/toast";

const VARIANTS = {
  success: {
    Icon: CheckCircle2,
    title: "Success",
    icon: "bg-green-100 text-green-600 ring-green-50",
    bar: "bg-green-500",
  },
  error: {
    Icon: CircleAlert,
    title: "Something went wrong",
    icon: "bg-red-100 text-red-600 ring-red-50",
    bar: "bg-red-500",
  },
  warning: {
    Icon: TriangleAlert,
    title: "Heads up",
    icon: "bg-amber-100 text-amber-600 ring-amber-50",
    bar: "bg-amber-500",
  },
  info: {
    Icon: Info,
    title: "Just so you know",
    icon: "bg-blue-100 text-blue-600 ring-blue-50",
    bar: "bg-blue-500",
  },
};

// The popup is portaled to <body>, outside any Radix modal that may be open
// underneath. Radix treats pointer / focus / Escape events outside its modal as
// "dismiss", so keep those events local to the popup.
const keepInsidePopup = (event) => event.stopPropagation();

const Popup = ({ toast }) => {
  const { Icon, ...variant } = VARIANTS[toast.type] || VARIANTS.info;
  const [paused, setPaused] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const remaining = useRef(toast.duration);
  const okRef = useRef(null);

  const close = useCallback(() => {
    setLeaving(true);
    setTimeout(() => dismissToast(toast.id), 180);
  }, [toast.id]);

  // Keyboard users: focus the OK button, then hand focus back afterwards.
  // Skipped when another modal is open underneath: its focus trap would pull
  // focus straight back out of the popup.
  useEffect(() => {
    const otherModalOpen = document.querySelector(
      '[role="dialog"][data-state="open"]'
    );
    if (otherModalOpen) return undefined;

    const previous = document.activeElement;
    okRef.current?.focus({ preventScroll: true });
    return () => {
      if (previous instanceof HTMLElement && document.contains(previous)) {
        previous.focus({ preventScroll: true });
      }
    };
  }, []);

  // Escape closes the popup. Listening on window in the capture phase runs
  // before Radix's own Escape handler, so an open modal underneath stays open.
  useEffect(() => {
    const onEscape = (event) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      close();
    };
    window.addEventListener("keydown", onEscape, true);
    return () => window.removeEventListener("keydown", onEscape, true);
  }, [close]);

  // Auto-close; the countdown pauses while hovered.
  useEffect(() => {
    if (paused || leaving) return undefined;
    const startedAt = Date.now();
    const timer = setTimeout(close, remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current = Math.max(0, remaining.current - (Date.now() - startedAt));
    };
  }, [paused, leaving, close]);

  return (
    <div
      className={`pointer-events-auto fixed inset-0 z-[2147483647] flex items-center justify-center bg-neutral-900/50 p-4 backdrop-blur-[2px] ${
        leaving ? "app-popup-backdrop-out" : "app-popup-backdrop-in"
      }`}
      onPointerDown={(e) => {
        keepInsidePopup(e);
        if (e.target === e.currentTarget) close(); // click on the dim backdrop
      }}
      onFocus={keepInsidePopup}
    >
      <div
        role={toast.type === "error" ? "alertdialog" : "dialog"}
        aria-modal="true"
        aria-labelledby={`popup-title-${toast.id}`}
        aria-describedby={`popup-message-${toast.id}`}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className={`relative w-full max-w-sm overflow-hidden rounded-2xl bg-white text-center shadow-2xl ${
          leaving ? "app-popup-out" : "app-popup-in"
        }`}
      >
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="px-6 pb-6 pt-8">
          <span
            className={`app-popup-icon mx-auto flex h-16 w-16 items-center justify-center rounded-full ring-8 ${variant.icon}`}
          >
            <Icon className="h-8 w-8" aria-hidden="true" />
          </span>

          <h2
            id={`popup-title-${toast.id}`}
            className="mt-5 text-lg font-semibold text-neutral-900"
          >
            {toast.title || variant.title}
          </h2>
          <p
            id={`popup-message-${toast.id}`}
            className="mt-1.5 break-words text-sm leading-relaxed text-neutral-600"
          >
            {toast.message}
          </p>

          <button
            ref={okRef}
            type="button"
            onClick={close}
            className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-xl bg-yellow-400 text-sm font-semibold text-neutral-900 shadow-sm transition hover:bg-yellow-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-yellow-400/40"
          >
            OK
          </button>
        </div>

        <div className="h-1 bg-neutral-100" aria-hidden="true">
          <div
            className={`app-popup-progress h-full ${variant.bar}`}
            style={{
              animationDuration: `${toast.duration}ms`,
              animationPlayState: paused || leaving ? "paused" : "running",
            }}
          />
        </div>
      </div>
    </div>
  );
};

/**
 * The single popup host. Mount it ONCE at the app root (main.jsx); open
 * popups from anywhere with `showToast` from "@/lib/toast".
 */
const CustomToast = () => {
  const toasts = useSyncExternalStore(subscribe, getToasts, getToasts);
  const current = toasts[toasts.length - 1];

  return createPortal(
    <div aria-live="assertive">
      {current && <Popup key={current.id} toast={current} />}
    </div>,
    document.body
  );
};

export default CustomToast;
