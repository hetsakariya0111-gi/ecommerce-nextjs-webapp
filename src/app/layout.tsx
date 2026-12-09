import type { Metadata } from "next";
import type { ReactNode } from "react";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import CartSync from "@/components/CartSync";
import SessionProviderWrapper from "@/components/SessionProviderWrapper";

import "./globals.css";

const storeName = process.env.NEXT_PUBLIC_STORE_NAME ?? "ShopKart";

export const metadata: Metadata = {
  title: {
    default: `${storeName} - Everyday essentials, delivered`,
    template: `%s | ${storeName}`,
  },
  description:
    "A production-ready e-commerce storefront built with the Next.js App Router, TypeScript, Tailwind CSS, MongoDB and Auth.js.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <SessionProviderWrapper>
          <CartSync />
          <Navbar />
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
          <Footer />
        </SessionProviderWrapper>
      </body>
    </html>
  );
}