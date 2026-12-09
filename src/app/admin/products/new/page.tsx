import type { Metadata } from "next";
import Link from "next/link";

import ProductForm from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "New product" };

export default function NewProductPage() {
  return (
    <div className="space-y-6">
      <Link
        href="/admin/products"
        className="text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-900"
      >
        ← Back to products
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Add a product</h1>
      <ProductForm />
    </div>
  );
}
