import { Router } from "express";
import { parseOrThrow } from "../validation.js";
import * as service from "./product-service.js";
import { productSchema, productUpdateSchema, skuSchema } from "./product.js";

export const productRouter = Router();

productRouter.get("/", (_req, res) => {
  res.json(service.listProducts());
});

productRouter.get("/:sku", (req, res) => {
  const sku = parseOrThrow(
    skuSchema,
    req.params.sku,
    "INVALID_SKU",
    "SKU is invalid",
  );
  res.json(service.getProduct(sku));
});

productRouter.post("/", (req, res) => {
  const newProduct = parseOrThrow(
    productSchema,
    req.body,
    "INVALID_PRODUCT",
    "Product data is invalid",
  );

  const product = service.createProduct(newProduct);
  res.status(201).location(`/products/${product.sku}`).json(product);
});

productRouter.delete("/:sku", (req, res) => {
  const sku = parseOrThrow(
    skuSchema,
    req.params.sku,
    "INVALID_SKU",
    "SKU is invalid",
  );
  service.deleteProduct(sku);
  res.status(204).end();
});

productRouter.patch("/:sku", (req, res) => {
  const sku = parseOrThrow(
    skuSchema,
    req.params.sku,
    "INVALID_SKU",
    "SKU is invalid",
  );
  const changes = parseOrThrow(
    productUpdateSchema,
    req.body,
    "INVALID_PRODUCT",
    "Product data is invalid",
  );
  res.json(service.updateProduct(sku, changes));
});
