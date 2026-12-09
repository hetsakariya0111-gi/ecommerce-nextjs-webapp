import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import ProductGrid from "@/components/ProductGrid";
import { getProductFacets, getProducts } from "@/lib/services/product.service";

// Nested category browsing: /categories/electronics and
// /categories/electronics/mobile both resolve here.
export const revalidate = 300;

type CategoryPageProps = {
  params: Promise<{ slug: string[] }>;
};

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  return { title: slug.length > 0 ? slug.join(" / ") : "Category" };
}

export default async function CategoryDetailPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const [category, subCategory] = slug;

  const facets = await getProductFacets();
  const match = facets.categories.find(
    (item) => item.name.toLowerCase() === category?.toLowerCase()
  );
  if (!match) {
    notFound();
  }
  if (
    subCategory &&
    !match.subCategories.some((item) => item.toLowerCase() === subCategory.toLowerCase())
  ) {
    notFound();
  }

  const { products, total } = await getProducts({
    category: match.name,
    subCategory,
    pageSize: 48,
  });

  return (
    <div className="space-y-6">
      <nav className="flex flex-wrap items-center gap-2 text-sm text-neutral-500">
        <Link href="/categories" className="transition-colors hover:text-neutral-900">
          Categories
        </Link>
        <span>/</span>
        <span className="text-neutral-900">{match.name}</span>
        {subCategory ? <span>/</span> : null}
        {subCategory ? <span className="text-neutral-900">{subCategory}</span> : null}
      </nav>

      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
          {subCategory ? `${match.name} · ${subCategory}` : match.name}
        </h1>
        <p className="text-sm text-neutral-600">
          {total} {total === 1 ? "item" : "items"} available.
        </p>
      </header>

      {products.length === 0 ? (
        <p className="rounded-lg border border-dashed border-neutral-300 bg-white p-10 text-center text-sm text-neutral-500">
          Nothing in this category yet.
        </p>
      ) : (
        <ProductGrid products={products} />
      )}
    </div>
  );
}
