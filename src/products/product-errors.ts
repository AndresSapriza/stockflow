import { ConflictError, NotFoundError } from "../errors.js";

export class ProductNotFoundError extends NotFoundError {
  constructor(sku: string) {
    super("PRODUCT_NOT_FOUND", `Product with SKU ${sku} not found`);
  }
}

export class DuplicateSkuError extends ConflictError {
  constructor(sku: string) {
    super("DUPLICATE_SKU", `Product with SKU ${sku} already exists`);
  }
}
