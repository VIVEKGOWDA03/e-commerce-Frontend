// Shared helpers + style tokens for the admin area.
// (The shadcn theme tokens such as bg-background are not defined in this
// project's Tailwind config, so admin screens use explicit classes.)

export const formatCurrency = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

export const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const shortOrderId = (id = "") => `#${String(id).slice(-8).toUpperCase()}`;

// ids match the values stored by the backend (note: "deliverd" is the
// existing stored spelling, only the label is corrected).
export const ORDER_STATUSES = [
  { id: "pending", label: "Pending", tone: "amber" },
  { id: "confirmed", label: "Confirmed", tone: "blue" },
  { id: "inProcess", label: "In process", tone: "cyan" },
  { id: "inShipping", label: "In shipping", tone: "violet" },
  { id: "deliverd", label: "Delivered", tone: "green" },
  { id: "rejected", label: "Rejected", tone: "red" },
];

export const getOrderStatus = (id) =>
  ORDER_STATUSES.find((s) => s.id === id) || {
    id,
    label: id || "Unknown",
    tone: "gray",
  };

export const TONES = {
  amber: { badge: "bg-amber-50 text-amber-700 ring-amber-600/20", dot: "bg-amber-500" },
  blue: { badge: "bg-blue-50 text-blue-700 ring-blue-600/20", dot: "bg-blue-500" },
  cyan: { badge: "bg-cyan-50 text-cyan-700 ring-cyan-600/20", dot: "bg-cyan-500" },
  indigo: { badge: "bg-indigo-50 text-indigo-700 ring-indigo-600/20", dot: "bg-indigo-500" },
  violet: { badge: "bg-violet-50 text-violet-700 ring-violet-600/20", dot: "bg-violet-500" },
  green: { badge: "bg-green-50 text-green-700 ring-green-600/20", dot: "bg-green-500" },
  red: { badge: "bg-red-50 text-red-700 ring-red-600/20", dot: "bg-red-500" },
  gray: { badge: "bg-neutral-100 text-neutral-700 ring-neutral-500/20", dot: "bg-neutral-400" },
};

const focusRing =
  "focus:outline-none focus-visible:ring-4 focus-visible:ring-yellow-400/40";

export const btn = {
  primary: `inline-flex items-center justify-center gap-2 rounded-lg bg-yellow-400 px-4 h-9 text-sm sm:h-10 font-semibold text-neutral-900 shadow-sm transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`,
  secondary: `inline-flex items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-white px-4 h-9 text-sm sm:h-10 font-medium text-neutral-800 transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`,
  danger: `inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 h-9 text-sm sm:h-10 font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`,
  icon: `inline-flex h-9 w-9 items-center justify-center rounded-lg text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 ${focusRing}`,
};

export const inputClass =
  "h-9 w-full rounded-lg border border-neutral-300 bg-white px-3 text-base text-neutral-900 sm:h-10 sm:text-sm placeholder:text-neutral-400 transition focus:border-neutral-900 focus:outline-none focus:ring-4 focus:ring-yellow-400/30 disabled:cursor-not-allowed disabled:bg-neutral-100";
