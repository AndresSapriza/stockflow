import { DuplicateSkuError, ProductNotFoundError } from "./product-errors.js";
import type { Product, ProductUpdate } from "./product.js";
import * as repository from "./product-repository.js";

export function listProducts(): Product[] {
  return repository.findAll();
}

export function getProduct(sku: string): Product {
  const product = repository.findBySku(sku);
  if (!product) {
    throw new ProductNotFoundError(sku);
  }
  return product;
}

export function createProduct(product: Product): Product {
  if (repository.findBySku(product.sku)) {
    throw new DuplicateSkuError(product.sku);
  }
  repository.insert(product);
  return product;
}

export function deleteProduct(sku: string): void {
  const wasRemoved = repository.remove(sku);

  if (!wasRemoved) {
    throw new ProductNotFoundError(sku);
  }
}

export function updateProduct(sku: string, changes: ProductUpdate): Product {
  const updated = repository.update(sku, changes);

  if (!updated) {
    throw new ProductNotFoundError(sku);
  }
  return updated;
}
