import type { Metadata } from "next";

import Pagination from "@/components/products/Pagination";
import ProductFilters from "@/components/products/ProductFilters";
import ProductGrid from "@/components/ProductGrid";
import { getProductFacets, getProducts } from "@/lib/services/product.service";
import type { ProductSort } from "@/types/product";

export const metadata: Metadata = {
  title: "Products",
  description: "Browse the full catalogue.",
};

const SORTS: ProductSort[] = ["featured", "price-asc", "price-desc", "rating", "newest"];

// Filter fields carried in the query string.
const FILTER_KEYS = ["search", "category", "subCategory", "brand", "minPrice", "maxPrice", "sort"];

type SearchParams = Record<string, string | string[] | undefined>;

type ProductsPageProps = {
  searchParams: Promise<SearchParams>;
};

function read(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

function toNumber(value: string): number | undefined {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

// Filtering happens in the database, so this page renders on demand from the
// query string rather than being pre-built.
export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;

  const search = read(params.search);
  const category = read(params.category);
  const subCategory = read(params.subCategory);
  const brand = read(params.brand);
  const sortParam = read(params.sort);
  const sort = SORTS.includes(sortParam as ProductSort) ? (sortParam as ProductSort) : "featured";
  const page = Math.max(1, Number.parseInt(read(params.page) || "1", 10) || 1);

  const [result, facets] = await Promise.all([
    getProducts({
      search: search || undefined,
      category: category || undefined,
      subCategory: subCategory || undefined,
      brand: brand || undefined,
      minPrice: toNumber(read(params.minPrice)),
      maxPrice: toNumber(read(params.maxPrice)),
      sort,
      page,
    }),
    getProductFacets(),
  ]);

  // Rebuild the query string without the page number so pagination preserves
  // whichever filters are active.
  const base = new URLSearchParams();
  for (const key of FILTER_KEYS) {
    const value = read(params[key]);
    if (value && !(key === "sort" && value === "featured")) {
      base.set(key, value);
    }
  }

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">All products</h1>
        <p className="text-sm text-neutral-600">
          {result.total} {result.total === 1 ? "item" : "items"} in the catalogue.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <ProductFilters facets={facets} />
        </aside>

        <div className="space-y-6">
          <ProductGrid products={result.products} />
          <Pagination page={result.page} totalPages={result.totalPages} baseQuery={base.toString()} />
        </div>
      </div>
    </div>
  );
}
