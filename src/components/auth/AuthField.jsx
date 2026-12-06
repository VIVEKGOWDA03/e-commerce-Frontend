import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

/**
 * Labelled input with a leading icon. When type="password" a show/hide
 * toggle is added automatically.
 */
const AuthField = ({
  id,
  label,
  icon: Icon,
  type = "text",
  hint,
  labelAside,
  ...inputProps
}) => {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-medium text-neutral-800">
          {label}
        </label>
        {labelAside}
      </div>

      <div className="relative">
        {Icon && (
          <Icon
            className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400"
            aria-hidden="true"
          />
        )}
        <input
          id={id}
          type={isPassword && visible ? "text" : type}
          className={`h-12 w-full rounded-lg border border-neutral-300 bg-white text-[15px] text-neutral-900 placeholder:text-neutral-400 transition focus:border-neutral-900 focus:outline-none focus:ring-4 focus:ring-yellow-400/30 disabled:cursor-not-allowed disabled:bg-neutral-100 ${
            Icon ? "pl-11" : "pl-3.5"
          } ${isPassword ? "pr-12" : "pr-3.5"}`}
          {...inputProps}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
          >
            {visible ? (
              <EyeOff className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Eye className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {hint && <p className="mt-1.5 text-xs text-neutral-500">{hint}</p>}
    </div>
  );
};

export default AuthField;
