import React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Loader2, X } from "lucide-react";
import { btn } from "./adminUtils";

const overlayClass = "fixed inset-0 z-50 bg-neutral-900/50";

const CloseButton = () => (
  <Dialog.Close
    className={`${btn.icon} shrink-0`}
    aria-label="Close"
  >
    <X className="h-5 w-5" aria-hidden="true" />
  </Dialog.Close>
);

/** Centered modal with a header, scrollable body and optional footer. */
export const AdminModal = ({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  maxWidth = "max-w-2xl",
}) => (
  <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Portal>
      <Dialog.Overlay className={overlayClass} />
      <Dialog.Content
        className={`fixed left-1/2 top-1/2 z-50 flex max-h-[90dvh] w-[calc(100%-2rem)] ${maxWidth} -translate-x-1/2 -translate-y-1/2 flex-col rounded-2xl bg-white shadow-2xl focus:outline-none`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-neutral-200 px-4 py-4 sm:px-6">
          <div className="min-w-0">
            <Dialog.Title className="truncate text-base font-semibold text-neutral-900 sm:text-lg">
              {title}
            </Dialog.Title>
            {description ? (
              <Dialog.Description className="mt-0.5 text-xs text-neutral-500 sm:text-sm">
                {description}
              </Dialog.Description>
            ) : (
              <Dialog.Description className="sr-only">{title}</Dialog.Description>
            )}
          </div>
          <CloseButton />
        </div>
        <div className="overflow-y-auto px-4 py-5 sm:px-6">{children}</div>
        {footer && (
          <div className="flex flex-col-reverse gap-2 border-t border-neutral-200 px-4 py-4 sm:flex-row sm:justify-end sm:gap-3 sm:px-6">
            {footer}
          </div>
        )}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
);

/** Slide-in panel from the left or right edge. */
export const AdminDrawer = ({
  open,
  onOpenChange,
  title,
  description,
  children,
  side = "right",
  width = "max-w-lg",
  className = "bg-white",
  hideHeader = false,
}) => (
  <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Portal>
      <Dialog.Overlay className={overlayClass} />
      <Dialog.Content
        className={`fixed inset-y-0 z-50 flex w-full ${width} flex-col shadow-2xl focus:outline-none ${
          side === "left" ? "left-0" : "right-0"
        } ${className}`}
      >
        {hideHeader ? (
          <>
            <Dialog.Title className="sr-only">{title}</Dialog.Title>
            <Dialog.Description className="sr-only">
              {description || title}
            </Dialog.Description>
          </>
        ) : (
          <div className="flex items-start justify-between gap-4 border-b border-neutral-200 px-4 py-4 sm:px-6">
            <div>
              <Dialog.Title className="text-base font-semibold text-neutral-900 sm:text-lg">
                {title}
              </Dialog.Title>
              <Dialog.Description className="mt-0.5 text-sm text-neutral-500">
                {description || ""}
              </Dialog.Description>
            </div>
            <CloseButton />
          </div>
        )}
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
);

/** Replacement for window.confirm. */
export const ConfirmDialog = ({
  open,
  onOpenChange,
  title,
  message,
  confirmLabel = "Delete",
  loading = false,
  onConfirm,
}) => (
  <AdminModal
    open={open}
    onOpenChange={(next) => !loading && onOpenChange(next)}
    title={title}
    maxWidth="max-w-md"
    footer={
      <>
        <button
          type="button"
          className={btn.secondary}
          onClick={() => onOpenChange(false)}
          disabled={loading}
        >
          Cancel
        </button>
        <button
          type="button"
          className={btn.danger}
          onClick={onConfirm}
          disabled={loading}
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {confirmLabel}
        </button>
      </>
    }
  >
    <p className="text-sm leading-relaxed text-neutral-600">{message}</p>
  </AdminModal>
);
