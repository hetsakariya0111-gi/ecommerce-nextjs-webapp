import Link from "next/link";

import AuthControls from "@/components/AuthControls";
import CartBadge from "@/components/CartBadge";
import NavLink from "@/components/NavLink";
import WishlistBadge from "@/components/WishlistBadge";

const storeName = process.env.NEXT_PUBLIC_STORE_NAME ?? "ShopKart";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4">
        <Link href="/" className="flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.svg" alt={`${storeName} logo`} width={32} height={32} />
          <span className="text-lg font-semibold tracking-tight text-neutral-900">
            {storeName}
          </span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 md:flex">
          <NavLink href="/">Home</NavLink>
          <NavLink href="/products">Products</NavLink>
          <NavLink href="/categories">Categories</NavLink>
          <NavLink href="/contact">Contact</NavLink>
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <div className="hidden sm:block">
            <WishlistBadge />
          </div>
          <CartBadge />
          <AuthControls />
        </div>
      </div>
    </header>
  );
}
