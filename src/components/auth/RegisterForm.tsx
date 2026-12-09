"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useState, type FormEvent } from "react";

import { safeRedirectPath } from "@/lib/utils";

export default function RegisterForm({ callbackUrl }: { callbackUrl?: string }) {
  const router = useRouter();
  const [fields, setFields] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  function update(key: "name" | "email" | "password", value: string) {
    setFields((previous) => ({ ...previous, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });

      if (response.status === 409) {
        setError("That email is already registered.");
        return;
      }
      if (!response.ok) {
        setError("Could not create your account. Check the details and try again.");
        return;
      }

      const result = await signIn("credentials", {
        email: fields.email,
        password: fields.password,
        redirect: false,
      });

      if (result?.error) {
        router.push("/login");
        return;
      }

      router.push(safeRedirectPath(callbackUrl, "/dashboard"));
      router.refresh();
    } catch {
      setError("Could not create your account. Check the details and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-5 rounded-lg border border-neutral-200 bg-white p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <label htmlFor="name" className="text-sm font-medium text-neutral-900">
            Name
          </label>
          <input
            id="name"
            value={fields.name}
            onChange={(event) => update("name", event.target.value)}
            required
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "register-error" : undefined}
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="email" className="text-sm font-medium text-neutral-900">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={fields.email}
            onChange={(event) => update("email", event.target.value)}
            required
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "register-error" : undefined}
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="password" className="text-sm font-medium text-neutral-900">
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            value={fields.password}
            onChange={(event) => update("password", event.target.value)}
            required
            minLength={6}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "register-error" : undefined}
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900"
          />
        </div>

        {error ? (
          <p id="register-error" role="alert" className="text-sm text-red-600">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-md bg-neutral-900 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:bg-neutral-300"
        >
          {pending ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="text-center text-sm text-neutral-600">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-neutral-900 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
