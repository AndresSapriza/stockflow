import { Router } from "express";
import { parseOrThrow } from "../validation.js";
import * as service from "./product-service.js";
import { productSchema, productUpdateSchema, skuSchema } from "./product.js";

export const productRouter = Router();

productRouter.get("/", async (_req, res) => {
  res.json(await service.listProducts());
});

productRouter.get("/:sku", async (req, res) => {
  const sku = parseOrThrow(
    skuSchema,
    req.params.sku,
    "INVALID_SKU",
    "SKU is invalid",
  );
  res.json(await service.getProduct(sku));
});

productRouter.post("/", async (req, res) => {
  const newProduct = parseOrThrow(
    productSchema,
    req.body,
    "INVALID_PRODUCT",
    "Product data is invalid",
  );

  const product = await service.createProduct(newProduct);
  res.status(201).location(`/products/${product.sku}`).json(product);
});

productRouter.delete("/:sku", async (req, res) => {
  const sku = parseOrThrow(
    skuSchema,
    req.params.sku,
    "INVALID_SKU",
    "SKU is invalid",
  );
  await service.deleteProduct(sku);
  res.status(204).end();
});

productRouter.patch("/:sku", async (req, res) => {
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
  res.json(await service.updateProduct(sku, changes));
});
