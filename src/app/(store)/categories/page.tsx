import type { Metadata } from "next";
import Link from "next/link";

import { getProductFacets } from "@/lib/services/product.service";

// Category names change rarely, so a longer window is fine here.
export const revalidate = 300;

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const facets = await getProductFacets();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Categories</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {facets.categories.map((category) => (
          <div
            key={category.name}
            className="rounded-lg border border-neutral-200 bg-white p-6 transition-shadow hover:shadow-sm"
          >
            <Link
              href={`/categories/${encodeURIComponent(category.name)}`}
              className="text-base font-medium text-neutral-900 hover:underline"
            >
              {category.name}
            </Link>

            {category.subCategories.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {category.subCategories.map((subCategory) => (
                  <Link
                    key={subCategory}
                    href={`/categories/${encodeURIComponent(
                      category.name
                    )}/${encodeURIComponent(subCategory)}`}
                    className="rounded-full border border-neutral-300 px-2.5 py-1 text-xs text-neutral-600 transition-colors hover:border-neutral-400 hover:text-neutral-900"
                  >
                    {subCategory}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
