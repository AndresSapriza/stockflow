import { Router } from "express";
import { ValidationError } from "../errors.js";
import * as service from "./product-service.js";
import { productSchema } from "./product.js";

export const productRouter = Router();

productRouter.get("/", (_req, res) => {
  res.json(service.listProducts());
});

productRouter.get("/:sku", (req, res) => {
  res.json(service.getProduct(req.params.sku));
});

productRouter.post("/", (req, res) => {
  const result = productSchema.safeParse(req.body);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));
    throw new ValidationError(
      "INVALID_PRODUCT",
      "Product data is invalid",
      details,
    );
  }

  const product = service.createProduct(result.data);
  res.status(201).location(`/products/${product.sku}`).json(product);
});

productRouter.delete("/:sku", (req, res) => {
  service.deleteProduct(req.params.sku);
  res.status(204).end();
});
