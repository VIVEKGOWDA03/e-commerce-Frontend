import React from "react";
import { FcGoogle } from "react-icons/fc";
import { FaApple } from "react-icons/fa";

const buttonClass =
  "flex h-11 items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-white text-sm font-medium text-neutral-800 transition hover:bg-neutral-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-yellow-400/30";

// UI only for now: social sign-in needs backend OAuth support.
const SocialButtons = ({ onSelect, dividerText = "or continue with" }) => (
  <div>
    <div className="my-6 flex items-center gap-3" role="separator">
      <span className="h-px flex-1 bg-neutral-200" />
      <span className="text-xs uppercase tracking-wide text-neutral-500">
        {dividerText}
      </span>
      <span className="h-px flex-1 bg-neutral-200" />
    </div>

    <div className="grid grid-cols-2 gap-3">
      <button
        type="button"
        className={buttonClass}
        onClick={() => onSelect("Google")}
      >
        <FcGoogle className="h-5 w-5" aria-hidden="true" />
        Google
      </button>
      <button
        type="button"
        className={buttonClass}
        onClick={() => onSelect("Apple")}
      >
        <FaApple className="h-5 w-5" aria-hidden="true" />
        Apple
      </button>
    </div>
  </div>
);

export default SocialButtons;
