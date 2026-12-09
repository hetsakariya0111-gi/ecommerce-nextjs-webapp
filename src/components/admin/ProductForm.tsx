"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { createProductAction, updateProductAction } from "@/actions/product.actions";
import { createProductSchema, type CreateProductInput } from "@/lib/validations/product.schema";
import type { Product } from "@/types/product";

const fieldClass =
  "w-full rounded-md border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900";

interface ProductFormProps {
  // When present the form edits that product instead of creating a new one.
  product?: Product;
}

// Empty optional number inputs are handed to Zod as undefined so "no value"
// is not mistaken for a zero.
function numberField(value: string): number | undefined {
  return value === "" ? undefined : Number(value);
}

export default function ProductForm({ product }: ProductFormProps) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateProductInput>({
    resolver: zodResolver(createProductSchema),
    defaultValues: {
      name: product?.name ?? "",
      slug: product?.slug ?? "",
      description: product?.description ?? "",
      price: product?.price ?? 0,
      stock: product?.stock ?? 0,
      category: product?.category ?? "",
      subCategory: product?.subCategory ?? "",
      brand: product?.brand ?? "",
      image: product?.image ?? "",
      isFeatured: product?.isFeatured ?? false,
      isActive: product?.isActive ?? true,
    },
  });

  function onSubmit(values: CreateProductInput) {
    setMessage("");
    startTransition(async () => {
      const result = product
        ? await updateProductAction(String(product.id), values)
        : await createProductAction(values);

      setMessage(result.message);
      if (result.success) {
        if (product) {
          router.refresh();
        } else {
          router.push("/admin/products");
        }
      }
    });
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="grid gap-4 rounded-lg border border-neutral-200 bg-white p-6 sm:grid-cols-2"
    >
      <div className="space-y-1 sm:col-span-2">
        <label htmlFor="name" className="text-sm font-medium text-neutral-900">
          Name
        </label>
        <input
          id="name"
          aria-describedby={errors.name ? "product-name-error" : undefined}
          {...register("name")}
          className={fieldClass}
        />
        {errors.name ? (
          <p id="product-name-error" role="alert" className="text-sm text-red-600">
            {errors.name.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-1 sm:col-span-2">
        <label htmlFor="description" className="text-sm font-medium text-neutral-900">
          Description
        </label>
        <textarea id="description" rows={3} {...register("description")} className={fieldClass} />
      </div>

      <div className="space-y-1">
        <label htmlFor="price" className="text-sm font-medium text-neutral-900">
          Price
        </label>
        <input
          id="price"
          type="number"
          step="0.01"
          aria-describedby={errors.price ? "product-price-error" : undefined}
          {...register("price", { setValueAs: numberField })}
          className={fieldClass}
        />
        {errors.price ? (
          <p id="product-price-error" role="alert" className="text-sm text-red-600">
            {errors.price.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-1">
        <label htmlFor="stock" className="text-sm font-medium text-neutral-900">
          Stock
        </label>
        <input
          id="stock"
          type="number"
          aria-describedby={errors.stock ? "product-stock-error" : undefined}
          {...register("stock", { setValueAs: numberField })}
          className={fieldClass}
        />
        {errors.stock ? (
          <p id="product-stock-error" role="alert" className="text-sm text-red-600">
            {errors.stock.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-1">
        <label htmlFor="category" className="text-sm font-medium text-neutral-900">
          Category
        </label>
        <input id="category" {...register("category")} className={fieldClass} />
      </div>

      <div className="space-y-1">
        <label htmlFor="subCategory" className="text-sm font-medium text-neutral-900">
          Sub-category
        </label>
        <input id="subCategory" {...register("subCategory")} className={fieldClass} />
      </div>

      <div className="space-y-1">
        <label htmlFor="brand" className="text-sm font-medium text-neutral-900">
          Brand
        </label>
        <input id="brand" {...register("brand")} className={fieldClass} />
      </div>

      <div className="space-y-1">
        <label htmlFor="slug" className="text-sm font-medium text-neutral-900">
          Slug
        </label>
        <input id="slug" {...register("slug")} placeholder="auto from name" className={fieldClass} />
      </div>

      <div className="space-y-1 sm:col-span-2">
        <label htmlFor="image" className="text-sm font-medium text-neutral-900">
          Image URL
        </label>
        <input id="image" {...register("image")} placeholder="https://…" className={fieldClass} />
      </div>

      <label className="flex items-center gap-2 text-sm text-neutral-700">
        <input type="checkbox" {...register("isFeatured")} className="h-4 w-4" />
        Feature on the home page
      </label>

      <label className="flex items-center gap-2 text-sm text-neutral-700">
        <input type="checkbox" {...register("isActive")} className="h-4 w-4" />
        Visible in the store
      </label>

      {message ? (
        <p role="alert" className="text-sm text-neutral-600 sm:col-span-2">
          {message}
        </p>
      ) : null}

      <div className="flex items-center gap-3 sm:col-span-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:bg-neutral-300"
        >
          {pending ? "Saving…" : product ? "Save changes" : "Add product"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/products")}
          className="rounded-md border border-neutral-300 px-5 py-2.5 text-sm font-medium text-neutral-800 transition-colors hover:bg-neutral-100"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
