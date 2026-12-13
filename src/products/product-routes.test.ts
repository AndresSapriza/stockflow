import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../app.js";
import { pool } from "../db.js";

const app = createApp();

beforeEach(async () => {
  await pool.query("TRUNCATE products RESTART IDENTITY");
  await pool.query(
    `INSERT INTO products (sku, name, price_cents)
     VALUES ('SKU001', 'Coffee 500g', 45000),
            ('SKU002', 'Milk 1L', 4500)`,
  );
});

afterAll(async () => {
  await pool.end();
});

describe("GET /products/:sku", () => {
  it("returns the product when it exists", async () => {
    const res = await request(app).get("/products/SKU001");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      sku: "SKU001",
      name: "Coffee 500g",
      priceCents: 45000,
    });
  });

  it("returns 404 when the product does not exist", async () => {
    const res = await request(app).get("/products/SKU999");

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("PRODUCT_NOT_FOUND");
  });

  it("returns 400 when the SKU format is invalid", async () => {
    const res = await request(app).get("/products/SKU_001");

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("INVALID_SKU");
  });
});

describe("POST /products", () => {
  it("creates a product and trims the text fields", async () => {
    const res = await request(app)
      .post("/products")
      .send({ sku: " TEST-POST ", name: " Tea ", priceCents: 3000 });

    expect(res.status).toBe(201);
    expect(res.headers.location).toBe("/products/TEST-POST");
    expect(res.body).toEqual({
      sku: "TEST-POST",
      name: "Tea",
      priceCents: 3000,
    });
  });

  it("returns 409 when the SKU already exists", async () => {
    const res = await request(app)
      .post("/products")
      .send({ sku: "SKU001", name: "Copy", priceCents: 1 });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("DUPLICATE_SKU");
  });

  it("returns 400 with one detail per invalid field", async () => {
    const res = await request(app)
      .post("/products")
      .send({ sku: "TEST-BAD", name: "", priceCents: 1.5 });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("INVALID_PRODUCT");
    expect(res.body.error.details.map((d: { path: string }) => d.path)).toEqual(
      ["name", "priceCents"],
    );
  });
});

describe("PATCH and DELETE /products/:sku", () => {
  it("updates only the fields sent in the body", async () => {
    await request(app)
      .post("/products")
      .send({ sku: "TEST-PATCH", name: "Tea", priceCents: 3000 });

    const res = await request(app)
      .patch("/products/TEST-PATCH")
      .send({ priceCents: 3500 });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      sku: "TEST-PATCH",
      name: "Tea",
      priceCents: 3500,
    });
  });

  it("deletes the product, so a second delete returns 404", async () => {
    await request(app)
      .post("/products")
      .send({ sku: "TEST-DELETE", name: "Tea", priceCents: 3000 });

    const first = await request(app).delete("/products/TEST-DELETE");
    const second = await request(app).delete("/products/TEST-DELETE");

    expect(first.status).toBe(204);
    expect(second.status).toBe(404);
  });
});
