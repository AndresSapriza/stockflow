import { pool } from "../db.js";
import type { Product, ProductUpdate } from "./product.js";

type ProductRow = {
  sku: string;
  name: string;
  price_cents: number;
};

function toProduct(row: ProductRow): Product {
  return { sku: row.sku, name: row.name, priceCents: row.price_cents };
}
export async function findAll(): Promise<Product[]> {
  const { rows } = await pool.query<ProductRow>(
    "SELECT sku, name, price_cents FROM products ORDER BY sku",
  );
  return rows.map(toProduct);
}

export async function findBySku(sku: string): Promise<Product | undefined> {
  const { rows } = await pool.query<ProductRow>(
    "SELECT sku, name, price_cents FROM products WHERE sku = $1",
    [sku],
  );
  const row = rows[0];
  return row ? toProduct(row) : undefined;
}
export async function insert(product: Product): Promise<Product | undefined> {
  const { rows } = await pool.query<ProductRow>(
    `INSERT INTO products (sku, name, price_cents)
     VALUES ($1, $2, $3)
     ON CONFLICT (sku) DO NOTHING
     RETURNING sku, name, price_cents`,
    [product.sku, product.name, product.priceCents],
  );
  const row = rows[0];
  return row ? toProduct(row) : undefined;
}

export async function remove(sku: string): Promise<boolean> {
  const result = await pool.query("DELETE FROM products WHERE sku = $1", [sku]);
  return result.rowCount === 1;
}

export async function update(
  sku: string,
  changes: ProductUpdate,
): Promise<Product | undefined> {
  const { rows } = await pool.query<ProductRow>(
    `UPDATE products
     SET name = COALESCE($2, name),
         price_cents = COALESCE($3, price_cents)
     WHERE sku = $1
     RETURNING sku, name, price_cents`,
    [sku, changes.name ?? null, changes.priceCents ?? null],
  );
  const row = rows[0];
  return row ? toProduct(row) : undefined;
}
