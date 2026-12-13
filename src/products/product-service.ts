import { DuplicateSkuError, ProductNotFoundError } from "./product-errors.js";
import type { Product, ProductUpdate } from "./product.js";
import * as repository from "./product-repository.js";

export async function listProducts(): Promise<Product[]> {
  return repository.findAll();
}

export async function getProduct(sku: string): Promise<Product> {
  const product = await repository.findBySku(sku);
  if (!product) {
    throw new ProductNotFoundError(sku);
  }
  return product;
}

export async function createProduct(product: Product): Promise<Product> {
  const created = await repository.insert(product);
  if (!created) {
    throw new DuplicateSkuError(product.sku);
  }
  return created;
}

export async function deleteProduct(sku: string): Promise<void> {
  const wasRemoved = await repository.remove(sku);

  if (!wasRemoved) {
    throw new ProductNotFoundError(sku);
  }
}

export async function updateProduct(
  sku: string,
  changes: ProductUpdate,
): Promise<Product> {
  const updated = await repository.update(sku, changes);

  if (!updated) {
    throw new ProductNotFoundError(sku);
  }
  return updated;
}
