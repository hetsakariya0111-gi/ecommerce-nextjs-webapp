"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { updateProfileAction } from "@/actions/profile.actions";

const fieldClass =
  "w-full rounded-md border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900";

export default function ProfileForm({ name, image }: { name: string; image: string }) {
  const router = useRouter();
  const [values, setValues] = useState({ name, image });
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    startTransition(async () => {
      const result = await updateProfileAction(values);
      setMessage(result.message);
      if (result.success) {
        router.refresh();
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-neutral-200 bg-white p-6">
      <div className="space-y-1">
        <label htmlFor="profile-name" className="text-sm font-medium text-neutral-900">
          Name
        </label>
        <input
          id="profile-name"
          value={values.name}
          onChange={(event) => setValues((previous) => ({ ...previous, name: event.target.value }))}
          className={fieldClass}
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="profile-image" className="text-sm font-medium text-neutral-900">
          Avatar URL
        </label>
        <input
          id="profile-image"
          value={values.image}
          onChange={(event) => setValues((previous) => ({ ...previous, image: event.target.value }))}
          placeholder="https://…"
          className={fieldClass}
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:bg-neutral-300"
        >
          {pending ? "Saving…" : "Save changes"}
        </button>
        {message ? <p className="text-sm text-neutral-600">{message}</p> : null}
      </div>
    </form>
  );
}
