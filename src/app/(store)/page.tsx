import Link from "next/link";

import ProductGrid from "@/components/ProductGrid";
import {
  getFeaturedProducts,
  getNewArrivals,
  getProductFacets,
} from "@/lib/services/product.service";

// The homepage changes only when the catalogue does, so it rebuilds in the
// background at most once a minute.
export const revalidate = 60;

const storeName = process.env.NEXT_PUBLIC_STORE_NAME ?? "ShopKart";

export default async function HomePage() {
  const [featured, newArrivals, facets] = await Promise.all([
    getFeaturedProducts(8),
    getNewArrivals(8),
    getProductFacets(),
  ]);

  return (
    <div className="space-y-14">
      <section className="grid items-center gap-8 rounded-xl border border-neutral-200 bg-white p-8 sm:grid-cols-2 sm:p-12">
        <div className="space-y-5">
          <span className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
            {storeName}
          </span>
          <h1 className="text-3xl font-semibold leading-tight tracking-tight text-neutral-900 sm:text-4xl">
            Everyday essentials, delivered.
          </h1>
          <p className="max-w-md text-neutral-600">
            A curated catalogue of electronics, fashion, home and more — with fast search, a
            persistent cart and a wishlist that remembers what you liked.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/products"
              className="rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
            >
              Shop all products
            </Link>
            <Link
              href="/categories"
              className="rounded-md border border-neutral-300 px-5 py-2.5 text-sm font-medium text-neutral-800 transition-colors hover:bg-neutral-100"
            >
              Browse categories
            </Link>
          </div>
        </div>

        <div className="hidden place-items-center rounded-lg bg-neutral-50 p-12 text-6xl font-semibold text-neutral-300 sm:grid">
          {storeName.slice(0, 2).toUpperCase()}
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex items-end justify-between">
          <h2 className="text-xl font-semibold tracking-tight text-neutral-900">
            Featured products
          </h2>
          <Link
            href="/products"
            className="text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-900"
          >
            View all
          </Link>
        </div>
        <ProductGrid products={featured} />
      </section>

      <section className="space-y-5">
        <h2 className="text-xl font-semibold tracking-tight text-neutral-900">
          Shop by category
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {facets.categories.map((category) => (
            <Link
              key={category.name}
              href={`/products?category=${encodeURIComponent(category.name)}`}
              className="rounded-lg border border-neutral-200 bg-white p-5 transition-shadow hover:shadow-sm"
            >
              <h3 className="text-base font-medium text-neutral-900">{category.name}</h3>
              <p className="mt-1 text-sm text-neutral-500">
                {category.subCategories.length} subcategories
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex items-end justify-between">
          <h2 className="text-xl font-semibold tracking-tight text-neutral-900">New arrivals</h2>
          <Link
            href="/products?sort=newest"
            className="text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-900"
          >
            View all
          </Link>
        </div>
        <ProductGrid products={newArrivals} />
      </section>
    </div>
  );
}
