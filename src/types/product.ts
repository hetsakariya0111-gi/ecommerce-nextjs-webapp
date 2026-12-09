export interface ProductVariant {
  id: string;
  name: string;
  priceModifier?: number;
  stock: number;
}

export interface Product {
  id: number | string;
  _id?: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  // Thumbnail used on cards; mirrors images[0] when present.
  image: string;
  rating: number;
  numReviews: number;
  isFeatured: boolean;
  isActive: boolean;
  variants?: ProductVariant[];
  createdAt?: string;
}

export type ProductSort = "featured" | "price-asc" | "price-desc" | "rating" | "newest";

export interface ProductFilters {
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: ProductSort;
  page?: number;
  pageSize?: number;
}

export interface PaginatedProducts {
  products: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
