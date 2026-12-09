"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

import type { ProductFacets } from "@/lib/services/product.service";

const fieldClass =
  "w-full rounded-md border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900";

const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
  { value: "newest", label: "Newest" },
];

// The sidebar reads the current query string so it always reflects the list,
// and submits a fresh one - the server does the actual filtering.
export default function ProductFilters({ facets }: { facets: ProductFacets }) {
  const router = useRouter();
  const params = useSearchParams();
  const [category, setCategory] = useState(params.get("category") ?? "");

  const subCategories =
    facets.categories.find((item) => item.name.toLowerCase() === category.toLowerCase())
      ?.subCategories ?? [];

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next = new URLSearchParams();

    // Filter fields are copied across only when they have a value, which keeps
    // the url readable.
    for (const key of ["search", "category", "subCategory", "brand", "minPrice", "maxPrice"]) {
      const value = String(data.get(key) ?? "").trim();
      if (value) {
        next.set(key, value);
      }
    }

    const sort = String(data.get("sort") ?? "");
    if (sort && sort !== "featured") {
      next.set("sort", sort);
    }

    const query = next.toString();
    router.push(query ? `/products?${query}` : "/products");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-lg border border-neutral-200 bg-white p-5">
      <div className="space-y-1">
        <label htmlFor="filter-search" className="text-xs font-medium uppercase tracking-wide text-neutral-500">
          Search
        </label>
        <input
          id="filter-search"
          name="search"
          type="search"
          defaultValue={params.get("search") ?? ""}
          placeholder="Name, brand or description"
          className={fieldClass}
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="filter-category" className="text-xs font-medium uppercase tracking-wide text-neutral-500">
          Category
        </label>
        <select
          id="filter-category"
          name="category"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className={fieldClass}
        >
          <option value="">All categories</option>
          {facets.categories.map((item) => (
            <option key={item.name} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1">
        <label htmlFor="filter-subcategory" className="text-xs font-medium uppercase tracking-wide text-neutral-500">
          Subcategory
        </label>
        <select
          id="filter-subcategory"
          name="subCategory"
          defaultValue={params.get("subCategory") ?? ""}
          disabled={subCategories.length === 0}
          className={`${fieldClass} disabled:bg-neutral-50 disabled:text-neutral-400`}
        >
          <option value="">All subcategories</option>
          {subCategories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1">
        <label htmlFor="filter-brand" className="text-xs font-medium uppercase tracking-wide text-neutral-500">
          Brand
        </label>
        <select
          id="filter-brand"
          name="brand"
          defaultValue={params.get("brand") ?? ""}
          className={fieldClass}
        >
          <option value="">All brands</option>
          {facets.brands.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1">
        <span className="text-xs font-medium uppercase tracking-wide text-neutral-500">Price</span>
        <div className="flex items-center gap-2">
          <input
            name="minPrice"
            type="number"
            min="0"
            step="1"
            defaultValue={params.get("minPrice") ?? ""}
            placeholder="Min"
            aria-label="Minimum price"
            className={fieldClass}
          />
          <span className="text-neutral-400">–</span>
          <input
            name="maxPrice"
            type="number"
            min="0"
            step="1"
            defaultValue={params.get("maxPrice") ?? ""}
            placeholder="Max"
            aria-label="Maximum price"
            className={fieldClass}
          />
        </div>
      </div>

      <div className="space-y-1">
        <label htmlFor="filter-sort" className="text-xs font-medium uppercase tracking-wide text-neutral-500">
          Sort by
        </label>
        <select
          id="filter-sort"
          name="sort"
          defaultValue={params.get("sort") ?? "featured"}
          className={fieldClass}
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-3 pt-1">
        <button
          type="submit"
          className="flex-1 rounded-md bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
        >
          Apply
        </button>
        <Link
          href="/products"
          className="rounded-md border border-neutral-300 px-4 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100"
        >
          Clear
        </Link>
      </div>
    </form>
  );
}
