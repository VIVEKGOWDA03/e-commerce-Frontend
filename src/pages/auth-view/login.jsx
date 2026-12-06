import React, { useCallback, useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, CheckCircle2, Loader2, Lock, Mail } from "lucide-react";

import AuthField from "@/components/auth/AuthField";
import SocialButtons from "@/components/auth/SocialButtons";
import CustomToast from "@/components/ui/CustomToast";
import { loginUser } from "@/store/auth-slice";

const REMEMBER_KEY = "rememberedEmail";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const rememberedEmail = localStorage.getItem(REMEMBER_KEY) || "";
  const [formData, setFormData] = useState({
    email: rememberedEmail,
    password: "",
  });
  const [remember, setRemember] = useState(Boolean(rememberedEmail));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState({ isVisible: false, message: "" });

  const justRegistered = Boolean(location.state?.registered);

  const closeToast = useCallback(
    () => setToast((t) => ({ ...t, isVisible: false })),
    []
  );
  const comingSoon = (what) =>
    setToast({ isVisible: true, message: `${what} is coming soon.` });

  const handleChange = (e) => {
    setError("");
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const payload = { ...formData, email: formData.email.trim() };
    setSubmitting(true);
    setError("");

    try {
      const result = await dispatch(loginUser(payload)).unwrap();

      if (!result?.success) {
        setError(result?.message || "Unable to sign in. Please try again.");
        return;
      }

      if (remember) localStorage.setItem(REMEMBER_KEY, payload.email);
      else localStorage.removeItem(REMEMBER_KEY);

      navigate(
        result.user?.role === "admin" ? "/admin/dashboard" : "/shop/home"
      );
    } catch (err) {
      setError(err?.message || "Unable to sign in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl ring-1 ring-black/5 sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
        Welcome back
      </h1>
      <p className="mt-1.5 text-sm text-neutral-600">
        Sign in to your account to continue shopping.
      </p>

      {justRegistered && !error && (
        <div
          role="status"
          className="mt-5 flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 px-3.5 py-3 text-sm text-green-800"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          Account created. Sign in to get started.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}

      <form onSubmit={onSubmit} className="mt-6 space-y-5">
        <AuthField
          id="login-email"
          name="email"
          label="Email address"
          icon={Mail}
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          value={formData.email}
          onChange={handleChange}
          disabled={submitting}
          required
        />

        <AuthField
          id="login-password"
          name="password"
          label="Password"
          icon={Lock}
          type="password"
          placeholder="Enter your password"
          autoComplete="current-password"
          value={formData.password}
          onChange={handleChange}
          disabled={submitting}
          required
          labelAside={
            <button
              type="button"
              onClick={() => comingSoon("Password reset")}
              className="text-sm font-medium text-neutral-700 underline-offset-2 hover:text-neutral-900 hover:underline focus:outline-none focus-visible:underline"
            >
              Forgot password?
            </button>
          }
        />

        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-neutral-700">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-4 w-4 rounded border-neutral-300 accent-neutral-900"
          />
          Remember my email
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-yellow-400 text-[15px] font-semibold text-neutral-900 shadow-sm transition hover:bg-yellow-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-yellow-400/40 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              Signing in…
            </>
          ) : (
            "Sign in"
          )}
        </button>
      </form>

      <SocialButtons onSelect={comingSoon} />

      <p className="mt-6 text-center text-sm text-neutral-600">
        New to Urban Store?{" "}
        <Link
          to="/auth/register"
          className="font-semibold text-neutral-900 underline-offset-2 hover:underline"
        >
          Create an account
        </Link>
      </p>

      <CustomToast
        message={toast.message}
        type="info"
        isVisible={toast.isVisible}
        onClose={closeToast}
      />
    </div>
  );
};

export default Login;
