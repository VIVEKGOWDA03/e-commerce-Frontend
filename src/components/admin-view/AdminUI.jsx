import React from "react";
import { Inbox } from "lucide-react";
import { TONES, getOrderStatus, inputClass } from "./adminUtils";

export const PageHeader = ({ title, description, actions }) => (
  <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
        {title}
      </h1>
      {description && (
        <p className="mt-1 text-sm text-neutral-500">{description}</p>
      )}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
  </div>
);

/** White rounded surface used for every block of content. */
export const Panel = ({ title, action, children, className = "", flush = false }) => (
  <section
    className={`rounded-xl border border-neutral-200 bg-white shadow-sm ${className}`}
  >
    {(title || action) && (
      <div className="flex items-center justify-between gap-3 border-b border-neutral-200 px-5 py-4">
        {title && (
          <h2 className="text-base font-semibold text-neutral-900">{title}</h2>
        )}
        {action}
      </div>
    )}
    <div className={flush ? "" : "p-5"}>{children}</div>
  </section>
);

export const StatCard = ({ label, value, hint, icon: Icon, loading }) => (
  <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
    <div className="flex items-start justify-between">
      <p className="text-sm font-medium text-neutral-500">{label}</p>
      {Icon && (
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-yellow-100 text-yellow-700">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      )}
    </div>
    {loading ? (
      <div className="mt-3 h-8 w-24 animate-pulse rounded bg-neutral-200" />
    ) : (
      <p className="mt-2 text-3xl font-bold tracking-tight text-neutral-900">
        {value}
      </p>
    )}
    {hint && <p className="mt-1 text-xs text-neutral-500">{hint}</p>}
  </div>
);

export const EmptyState = ({ icon: Icon = Inbox, title, message, action }) => (
  <div className="flex flex-col items-center justify-center px-4 py-10 text-center sm:px-6 sm:py-14">
    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 text-neutral-500 sm:h-12 sm:w-12">
      <Icon className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
    </span>
    <h3 className="mt-3 text-sm font-semibold text-neutral-900 sm:mt-4 sm:text-base">{title}</h3>
    {message && (
      <p className="mt-1 max-w-sm text-xs text-neutral-500 sm:text-sm">{message}</p>
    )}
    {action && <div className="mt-4 sm:mt-5">{action}</div>}
  </div>
);

export const StatusBadge = ({ status }) => {
  const { label, tone } = getOrderStatus(status);
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${TONES[tone].badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${TONES[tone].dot}`} />
      {label}
    </span>
  );
};

/** Label + control for admin forms. `type` may be input|textarea|select. */
export const AdminField = ({
  id,
  label,
  componenttype = "input",
  options = [],
  hint,
  error,
  ...props
}) => (
  <div>
    <label htmlFor={id} className="mb-1 block text-xs font-medium text-neutral-800 sm:mb-1.5 sm:text-sm">
      {label}
    </label>
    {componenttype === "select" ? (
      <select id={id} className={inputClass} {...props}>
        <option value="">{props.placeholder || `Select ${label.toLowerCase()}`}</option>
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    ) : componenttype === "textarea" ? (
      <textarea
        id={id}
        rows={4}
        className={`${inputClass} h-auto py-2.5`}
        {...props}
      />
    ) : (
      <input id={id} className={inputClass} {...props} />
    )}
    {error ? (
      <p role="alert" className="mt-1.5 text-xs text-red-600">
        {error}
      </p>
    ) : (
      hint && <p className="mt-1.5 text-xs text-neutral-500">{hint}</p>
    )}
  </div>
);

export const TableSkeleton = ({ rows = 5, cols = 5 }) => (
  <div className="divide-y divide-neutral-100">
    {Array.from({ length: rows }).map((_, r) => (
      <div key={r} className="flex items-center gap-4 px-5 py-4">
        {Array.from({ length: cols }).map((__, c) => (
          <div
            key={c}
            className="h-4 flex-1 animate-pulse rounded bg-neutral-200"
          />
        ))}
      </div>
    ))}
  </div>
);
