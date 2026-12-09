import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import BackButton from "@/components/product/BackButton";
import CollapsibleDetails from "@/components/product/CollapsibleDetails";
import ProductActions from "@/components/product/ProductActions";
import ProductReviews from "@/components/product/ProductReviews";
import RelatedProducts from "@/components/product/RelatedProducts";
import { getProductById, getProductIds } from "@/lib/services/product.service";
import { formatPrice } from "@/lib/utils";

// Product pages are pre-built from the catalogue and refreshed in the
// background; the review section streams in per request.
export const revalidate = 60;

type ProductDetailProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  // Pre-build the ten most prominent products; the rest render on demand and
  // are then cached by ISR.
  const ids = await getProductIds();
  return ids.slice(0, 10).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: ProductDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductById(slug);
  return { title: product?.name ?? "Product not found" };
}

function BlockSkeleton() {
  return <div className="h-40 animate-pulse rounded-lg bg-neutral-100" />;
}

export default async function ProductDetailPage({ params }: ProductDetailProps) {
  const { slug } = await params;
  const product = await getProductById(slug);

  if (!product) {
    notFound();
  }

  const productId = String(product._id ?? product.id);

  return (
    <article className="space-y-10">
      <BackButton />

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-lg border border-neutral-200 bg-white">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          ) : null}
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            {product.brand ? (
              <p className="text-xs uppercase tracking-wide text-neutral-500">{product.brand}</p>
            ) : null}
            <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
              {product.name}
            </h1>
            <p className="text-sm text-neutral-500">
              {product.rating.toFixed(1)} ★ · {product.numReviews} reviews
            </p>
            <p className="text-2xl font-semibold text-neutral-900">{formatPrice(product.price)}</p>
          </div>

          <p className="text-sm leading-relaxed text-neutral-600">{product.description}</p>

          <ProductActions
            productId={productId}
            name={product.name}
            basePrice={product.price}
            image={product.image}
            stock={product.stock}
            variants={product.variants ?? []}
          />

          <div className="border-t border-neutral-200">
            <CollapsibleDetails title="Details" defaultOpen>
              <ul className="space-y-1">
                <li>Category: {product.category || "—"}</li>
                <li>Subcategory: {product.subCategory || "—"}</li>
                <li>In stock: {product.stock}</li>
              </ul>
            </CollapsibleDetails>
            <CollapsibleDetails title="Shipping &amp; returns">
              Cash on delivery. Returns accepted within 7 days of delivery.
            </CollapsibleDetails>
          </div>
        </div>
      </div>

      <Suspense fallback={<BlockSkeleton />}>
        <ProductReviews productId={productId} />
      </Suspense>

      <Suspense fallback={<BlockSkeleton />}>
        <RelatedProducts product={product} />
      </Suspense>
    </article>
  );
}
