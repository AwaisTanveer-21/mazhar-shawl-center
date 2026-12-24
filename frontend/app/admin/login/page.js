
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAdmin } from "../../../context/AdminContext";

export default function AdminLoginPage() {
  const router = useRouter();
  const { login } = useAdmin();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      await login(email.trim(), password);
      router.replace("/admin/dashboard");
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="theme-bg flex min-h-screen items-center justify-center px-4 py-12">
      <div className="theme-card w-full max-w-md overflow-hidden">
        <div className="bg-[#172033] px-8 py-9 text-center text-white">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-[#d6b77d] text-3xl font-bold text-[#d6b77d]">
            M
          </div>

          <h1 className="text-3xl font-bold text-white">
            Mazhar Shawl Center
          </h1>

          <p className="mt-2 text-sm tracking-widest text-[#d6b77d] uppercase">
            Admin Portal
          </p>
        </div>

        <div className="p-7 sm:p-9">
          <h2 className="text-2xl font-semibold">Welcome Back</h2>

          <p className="theme-muted mt-2 text-sm">
            Sign in to manage your store.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium"
              >
                Admin Email
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email"
                required
                autoComplete="username"
                className="theme-input"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="theme-input pr-16"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="theme-muted absolute top-1/2 right-3 -translate-y-1/2 text-xs font-medium"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-[#172033] px-4 py-3.5 font-semibold text-white transition hover:bg-[#263752] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Signing in..." : "Sign In to Dashboard"}
            </button>
          </form>

          <div className="theme-border mt-7 border-t pt-5 text-center">
            <p className="theme-muted text-xs">
              Authorized administrators only.
            </p>

            <p className="mt-3 text-xs font-medium text-[#b28c4e]">
              Mazhar Shawl Center
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
