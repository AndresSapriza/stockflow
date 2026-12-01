import type { Product } from "./product.js";

type ParseResult =
  { ok: true; product: Product } | { ok: false; message: string };

export function parseProduct(data: unknown): ParseResult {
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return { ok: false, message: "Body must be a JSON object" };
  }
  if (
    !("sku" in data) ||
    typeof data.sku !== "string" ||
    data.sku.trim() === ""
  ) {
    return { ok: false, message: "sku must be a non-empty string" };
  }
  if (
    !("name" in data) ||
    typeof data.name !== "string" ||
    data.name.trim() === ""
  ) {
    return { ok: false, message: "name must be a non-empty string" };
  }
  if (
    !("priceCents" in data) ||
    typeof data.priceCents !== "number" ||
    !Number.isInteger(data.priceCents) ||
    data.priceCents < 0
  ) {
    return { ok: false, message: "priceCents must be an integer >= 0" };
  }
  return {
    ok: true,
    product: { sku: data.sku, name: data.name, priceCents: data.priceCents },
  };
}
