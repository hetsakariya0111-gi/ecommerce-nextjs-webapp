import type { Metadata } from "next";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">About the store</h1>
      <p className="text-sm leading-relaxed text-neutral-600">
        UrbanCart is a small demo storefront built to show a realistic e-commerce flow end to end:
        browsing a catalogue, filtering it, saving favourites and checking out.
      </p>
      <p className="text-sm leading-relaxed text-neutral-600">
        It is built with the Next.js App Router, TypeScript and Tailwind CSS on the front end, with
        MongoDB and Mongoose behind a small service layer, and Auth.js handling sign in.
      </p>
      <p className="text-sm leading-relaxed text-neutral-600">
        The catalogue ships with sample data, so the store is fully browsable without any setup
        beyond installing dependencies.
      </p>
    </div>
  );
}
