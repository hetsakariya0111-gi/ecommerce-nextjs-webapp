import type { Metadata } from "next";
import Link from "next/link";

import ProductRowActions from "@/components/admin/ProductRowActions";
import { getAdminProducts, getProductFacets } from "@/lib/services/product.service";
import { cn, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Admin products" };

type AdminProductsProps = {
  searchParams: Promise<{ q?: string; category?: string; page?: string }>;
};

function buildHref(params: { q?: string; category?: string; page?: number }): string {
  const search = new URLSearchParams();
  if (params.q) {
    search.set("q", params.q);
  }
  if (params.category) {
    search.set("category", params.category);
  }
  if (params.page && params.page > 1) {
    search.set("page", String(params.page));
  }
  const query = search.toString();
  return query ? `/admin/products?${query}` : "/admin/products";
}

export default async function AdminProductsPage({ searchParams }: AdminProductsProps) {
  const params = await searchParams;
  const search = params.q?.trim() ?? "";
  const category = params.category?.trim() ?? "";
  const requestedPage = Number.parseInt(params.page ?? "1", 10);
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const [{ products, total, totalPages }, facets] = await Promise.all([
    getAdminProducts({ search, category, page, pageSize: 20 }),
    getProductFacets(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Products</h1>
        <Link
          href="/admin/products/new"
          className="rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
        >
          Add product
        </Link>
      </div>

      <form className="flex flex-wrap gap-2" action="/admin/products">
        <input
          name="q"
          defaultValue={search}
          placeholder="Search by name, brand or category"
          className="w-full max-w-sm rounded-md border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900"
        />
        <select
          name="category"
          defaultValue={category}
          aria-label="Filter by category"
          className="rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
        >
          <option value="">All categories</option>
          {facets.categories.map((entry) => (
            <option key={entry.name} value={entry.name}>
              {entry.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-800 transition-colors hover:bg-neutral-100"
        >
          Filter
        </button>
      </form>

      <p className="text-sm text-neutral-500">{total} products</p>

      {products.length === 0 ? (
        <p className="rounded-lg border border-dashed border-neutral-300 bg-white p-10 text-center text-sm text-neutral-500">
          No products found.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-neutral-50 text-left text-xs uppercase tracking-wide text-neutral-500">
              <tr>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 text-right font-medium">Price</th>
                <th className="px-4 py-3 text-right font-medium">Stock</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {products.map((product) => (
                <tr key={String(product.id)}>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="font-medium text-neutral-900 hover:underline"
                    >
                      {product.name}
                    </Link>
                    {product.isFeatured ? (
                      <span className="ml-2 rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-700">
                        Featured
                      </span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-neutral-600">
                    {product.category || "—"}
                    {product.subCategory ? ` / ${product.subCategory}` : ""}
                  </td>
                  <td className="px-4 py-3 text-right text-neutral-900">
                    {formatPrice(product.price)}
                  </td>
                  <td
                    className={cn(
                      "px-4 py-3 text-right",
                      product.stock <= 5 ? "font-medium text-red-600" : "text-neutral-600"
                    )}
                  >
                    {product.stock}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-xs font-medium",
                        product.isActive
                          ? "bg-green-50 text-green-700"
                          : "bg-neutral-100 text-neutral-600"
                      )}
                    >
                      {product.isActive ? "Visible" : "Hidden"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-3">
                      <Link
                        href={`/admin/products/${product.id}/edit`}
                        className="text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-900"
                      >
                        Edit
                      </Link>
                      <ProductRowActions id={String(product.id)} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 ? (
        <nav className="flex items-center justify-center gap-2" aria-label="Pagination">
          {page > 1 ? (
            <Link
              href={buildHref({ q: search || undefined, category: category || undefined, page: page - 1 })}
              className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm text-neutral-700 transition-colors hover:bg-neutral-100"
            >
              Previous
            </Link>
          ) : (
            <span className="rounded-md border border-neutral-200 px-3 py-1.5 text-sm text-neutral-300">
              Previous
            </span>
          )}
          <span className="text-sm text-neutral-500">
            Page {page} of {totalPages}
          </span>
          {page < totalPages ? (
            <Link
              href={buildHref({ q: search || undefined, category: category || undefined, page: page + 1 })}
              className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm text-neutral-700 transition-colors hover:bg-neutral-100"
            >
              Next
            </Link>
          ) : (
            <span className="rounded-md border border-neutral-200 px-3 py-1.5 text-sm text-neutral-300">
              Next
            </span>
          )}
        </nav>
      ) : null}
    </div>
  );
}
