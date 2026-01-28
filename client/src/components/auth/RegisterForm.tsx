import React, { useState } from "react";
import { useAuth } from "@/hooks/use-auth";

export default function RegisterForm({ onSuccess }: { onSuccess?: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const { register, isRegistering } = useAuth();
  const [activationLink, setActivationLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const validateEmail = (value: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!validateEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    // password required and must meet strength rules
    const pwdRules = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/;
    if (!password) {
      setError("Password is required.");
      return;
    }
    if (!pwdRules.test(password)) {
      setError("Password must be at least 8 characters and include upper, lower, number, and symbol.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!firstName || !lastName) {
      setError("First name and last name are required.");
      return;
    }

    try {
      // @ts-ignore
      const res = await register({ email, password: password || undefined, firstName, lastName, phone: phone || undefined });
      setActivationLink(res?.activationUrl || null);
      onSuccess?.();
    } catch (err: any) {
      setError(err?.message || "Registration failed. Please try again.");
    }
  };

  return (
    <form onSubmit={submit} className="bg-white shadow rounded-lg p-6" aria-labelledby="register-heading">
      <h2 id="register-heading" className="text-lg font-semibold mb-4">Create your account</h2>

      <label htmlFor="register-email" className="block text-sm font-medium text-gray-700">
        Email address
      </label>
      <div className="mt-1">
        <input
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="block w-full rounded-md border border-gray-300 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2"
          required
          aria-invalid={!!error}
        />
      </div>

      <label htmlFor="register-first" className="block text-sm font-medium text-gray-700 mt-4">First name</label>
      <input id="register-first" name="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="block w-full rounded-md border border-gray-300 shadow-sm sm:text-sm p-2 mt-1" required />

      <label htmlFor="register-last" className="block text-sm font-medium text-gray-700 mt-4">Last name</label>
      <input id="register-last" name="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} className="block w-full rounded-md border border-gray-300 shadow-sm sm:text-sm p-2 mt-1" required />

      <label htmlFor="register-phone" className="block text-sm font-medium text-gray-700 mt-4">Phone (optional)</label>
      <input id="register-phone" name="phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="block w-full rounded-md border border-gray-300 shadow-sm sm:text-sm p-2 mt-1" />

      <p className="text-xs text-gray-500 mt-2">We'll send an activation link to this email. Check your inbox (or MailHog in dev).</p>

      <label htmlFor="register-password" className="block text-sm font-medium text-gray-700 mt-4">Password</label>
      <div className="mt-1">
        <input
          id="register-password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="Choose a strong password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="block w-full rounded-md border border-gray-300 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2"
          aria-invalid={!!error}
          required
        />
      </div>

      <label htmlFor="register-confirm" className="block text-sm font-medium text-gray-700 mt-4">Confirm password</label>
      <div className="mt-1">
        <input
          id="register-confirm"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          placeholder="Confirm password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="block w-full rounded-md border border-gray-300 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2"
          aria-invalid={!!error}
          required
        />
      </div>

      <div className="mt-2 text-xs text-gray-600">Password must be at least 8 characters and include an uppercase letter, a lowercase letter, a number, and a special character.</div>

      <div className="mt-4">
        <button
          type="submit"
          disabled={isRegistering}
          className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
        >
          {isRegistering ? "Sending activation…" : "Register"}
        </button>
      </div>

      {activationLink && (
        <div className="mt-4 text-sm text-green-700 bg-green-50 p-3 rounded">Activation link (dev): <a className="underline" href={activationLink}>{activationLink}</a></div>
      )}

      {error && <div className="mt-3 text-sm text-red-600">{error}</div>}
    </form>
  );
}
