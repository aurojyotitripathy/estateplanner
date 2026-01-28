import React, { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import GoogleSignIn from "./GoogleSignIn";

export default function LoginForm({ onSuccess }: { onSuccess?: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login, isLoggingIn } = useAuth();
  const [error, setError] = useState<string | null>(null);

  const validateEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!validateEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      // @ts-ignore
      await login(email, password || undefined);
      onSuccess?.();
    } catch (err: any) {
      setError(err?.message || "Login failed. Please try again.");
    }
  };

  return (
    <form onSubmit={submit} className="bg-white shadow rounded-lg p-6" aria-labelledby="login-heading">
      <h2 id="login-heading" className="text-lg font-semibold mb-4">Sign in to your account</h2>

      <label htmlFor="login-email" className="block text-sm font-medium text-gray-700">Email address</label>
      <div className="mt-1">
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="block w-full rounded-md border-gray-300 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2"
          required
          aria-invalid={!!error}
        />
      </div>

      <div className="mt-4">
        <GoogleSignIn onSuccess={onSuccess} />
        <div className="my-3 text-center text-sm text-gray-500">or</div>
        <label htmlFor="login-password" className="block text-sm font-medium text-gray-700">Password (if set)</label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="block w-full rounded-md border-gray-300 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 mt-1"
        />
        <button
          type="submit"
          disabled={isLoggingIn}
          className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
        >
          {isLoggingIn ? "Signing in…" : "Sign in"}
        </button>
      </div>

      {error && <div className="mt-3 text-sm text-red-600">{error}</div>}
    </form>
  );
}
