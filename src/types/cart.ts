// Shared cart shapes. The store keeps the light version; the server adds the
// slug and live stock so the UI can link back and cap quantities.
export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
}

export interface CartLine extends CartItem {
  slug: string;
  stock: number;
}
