import { ConflictError, NotFoundError } from "../errors.js";
import type { Product } from "./product.js";
import * as repository from "./product-repository.js";

export function listProducts(): Product[] {
  return repository.findAll();
}

export function getProduct(sku: string): Product {
  const product = repository.findBySku(sku);
  if (!product) {
    throw new NotFoundError(
      "PRODUCT_NOT_FOUND",
      `Product with SKU ${sku} not found`,
    );
  }
  return product;
}

export function createProduct(product: Product): Product {
  if (repository.findBySku(product.sku)) {
    throw new ConflictError(
      "DUPLICATE_SKU",
      `Product with SKU ${product.sku} already exists`,
    );
  }
  repository.insert(product);
  return product;
}

export function deleteProduct(sku: string): void {
  const wasRemoved = repository.remove(sku);

  if (!wasRemoved) {
    throw new NotFoundError(
      "PRODUCT_NOT_FOUND",
      `Product with SKU ${sku} not found`,
    );
  }
}
