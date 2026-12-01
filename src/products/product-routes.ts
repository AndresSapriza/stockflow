import { Router } from "express";
import { ValidationError } from "../errors.js";
import * as service from "./product-service.js";
import { parseProduct } from "./product-validation.js";

export const productRouter = Router();

productRouter.get("/", (_req, res) => {
  res.json(service.listProducts());
});

productRouter.get("/:sku", (req, res) => {
  res.json(service.getProduct(req.params.sku));
});

productRouter.post("/", (req, res) => {
  const result = parseProduct(req.body);
  if (!result.ok) {
    throw new ValidationError("INVALID_PRODUCT", result.message);
  }
  const product = service.createProduct(result.product);
  res.status(201).location(`/products/${product.sku}`).json(product);
});

productRouter.delete("/:sku", (req, res) => {
  service.deleteProduct(req.params.sku);
  res.status(204).end();
});
