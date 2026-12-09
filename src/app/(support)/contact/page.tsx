"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export default function ContactPage() {
  const router = useRouter();
  const [sent, setSent] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(true);
    router.push("/");
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Contact us</h1>
        <p className="text-sm text-neutral-600">
          Questions about an order or a product? Send us a note and we will reply by email.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-neutral-200 bg-white p-6">
        <div className="space-y-1">
          <label htmlFor="name" className="text-sm font-medium text-neutral-900">
            Name
          </label>
          <input
            id="name"
            name="name"
            required
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="email" className="text-sm font-medium text-neutral-900">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="message" className="text-sm font-medium text-neutral-900">
            Message
          </label>
          <textarea
            id="message"
            name="message"
            rows={5}
            required
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900"
          />
        </div>

        <button
          type="submit"
          className="w-full rounded-md bg-neutral-900 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
        >
          Send message
        </button>

        {sent ? <p className="text-sm text-neutral-500">Thanks! Redirecting home…</p> : null}
      </form>
    </div>
  );
}
