import React, { useCallback, useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Loader2, Lock, Mail, User } from "lucide-react";

import AuthField from "@/components/auth/AuthField";
import SocialButtons from "@/components/auth/SocialButtons";
import CustomToast from "@/components/ui/CustomToast";
import { registerUser } from "@/store/auth-slice";

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    userName: "",
    email: "",
    password: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState({ isVisible: false, message: "" });

  const closeToast = useCallback(
    () => setToast((t) => ({ ...t, isVisible: false })),
    []
  );
  const comingSoon = (what) =>
    setToast({ isVisible: true, message: `${what} sign up is coming soon.` });

  const handleChange = (e) => {
    setError("");
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const payload = {
      userName: formData.userName.trim(),
      email: formData.email.trim(),
      password: formData.password,
    };
    setSubmitting(true);
    setError("");

    try {
      const result = await dispatch(registerUser(payload)).unwrap();

      if (!result?.success) {
        setError(result?.message || "Registration failed. Please try again.");
        return;
      }
      navigate("/auth/login", { state: { registered: true } });
    } catch (err) {
      setError(err?.message || "Registration failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl ring-1 ring-black/5 sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
        Create your account
      </h1>
      <p className="mt-1.5 text-sm text-neutral-600">
        Join Urban Store for faster checkout and order tracking.
      </p>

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
          id="register-name"
          name="userName"
          label="Full name"
          icon={User}
          placeholder="Your name"
          autoComplete="name"
          value={formData.userName}
          onChange={handleChange}
          disabled={submitting}
          required
        />

        <AuthField
          id="register-email"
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
          id="register-password"
          name="password"
          label="Password"
          icon={Lock}
          type="password"
          placeholder="Create a password"
          autoComplete="new-password"
          hint="Use at least 8 characters."
          minLength={8}
          value={formData.password}
          onChange={handleChange}
          disabled={submitting}
          required
        />

        <button
          type="submit"
          disabled={submitting}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-yellow-400 text-[15px] font-semibold text-neutral-900 shadow-sm transition hover:bg-yellow-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-yellow-400/40 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              Creating account…
            </>
          ) : (
            "Create account"
          )}
        </button>

        <p className="text-center text-xs text-neutral-500">
          By creating an account you agree to our Terms and Privacy Policy.
        </p>
      </form>

      <SocialButtons onSelect={comingSoon} dividerText="or sign up with" />

      <p className="mt-6 text-center text-sm text-neutral-600">
        Already have an account?{" "}
        <Link
          to="/auth/login"
          className="font-semibold text-neutral-900 underline-offset-2 hover:underline"
        >
          Sign in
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

export default Register;
