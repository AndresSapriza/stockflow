import type { Product, ProductUpdate } from "./product.js";

const products: Product[] = [
  { sku: "SKU001", name: "Coffee 500g", priceCents: 45000 },
  { sku: "SKU002", name: "Milk 1L", priceCents: 4500 },
];

export function findAll(): Product[] {
  return products;
}

export function findBySku(sku: string): Product | undefined {
  return products.find((p) => p.sku === sku);
}

export function insert(product: Product): void {
  products.push(product);
}

export function remove(sku: string): boolean {
  const index = products.findIndex((p) => p.sku === sku);
  if (index === -1) {
    return false;
  }

  products.splice(index, 1);
  return true;
}

export function update(
  sku: string,
  changes: ProductUpdate,
): Product | undefined {
  const index = products.findIndex((p) => p.sku === sku);
  const current = products[index];
  if (!current) {
    return undefined;
  }
  const updated = { ...current, ...changes };
  products[index] = updated;
  return updated;
}
