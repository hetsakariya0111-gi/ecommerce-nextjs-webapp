import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import ProductForm from "@/components/admin/ProductForm";
import { getProductById } from "@/lib/services/product.service";

export const dynamic = "force-dynamic";

type EditProductProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: EditProductProps): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);
  return { title: product ? `Edit ${product.name}` : "Edit product" };
}

export default async function EditProductPage({ params }: EditProductProps) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/products"
        className="text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-900"
      >
        ← Back to products
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Edit product</h1>
      <ProductForm product={product} />
    </div>
  );
}
