/* eslint-disable @next/next/no-img-element */
import Link from "next/link";

const storeName = process.env.NEXT_PUBLIC_STORE_NAME ?? "ShopKart";

const quickLinks = [
  { href: "/products", label: "Products" },
  { href: "/categories", label: "Categories" },
  { href: "/contact", label: "Contact" },
  { href: "/terms", label: "Terms" },
  { href: "/about", label: "About" },
];

export default function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="flex items-center gap-2">
          <img src="/images/logo.svg" alt="" width={24} height={24} />
          <span className="font-semibold text-neutral-900">{storeName}</span>
        </Link>

        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-neutral-600">
          {quickLinks.map((link) => (
            <Link key={link.href} href={link.href} className="transition-colors hover:text-neutral-900">
              {link.label}
            </Link>
          ))}
        </nav>

        <p className="text-sm text-neutral-500">
          © {new Date().getFullYear()} {storeName}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}