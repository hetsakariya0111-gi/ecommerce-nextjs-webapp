import ProductGrid from "@/components/ProductGrid";
import { getRelatedProducts } from "@/lib/services/product.service";
import type { Product } from "@/types/product";

// Rendered behind Suspense on the product page so the main details paint first.
export default async function RelatedProducts({ product }: { product: Product }) {
  const related = await getRelatedProducts(product, 4);
  if (related.length === 0) {
    return null;
  }

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold tracking-tight text-neutral-900">You may also like</h2>
      <ProductGrid products={related} />
    </section>
  );
}
