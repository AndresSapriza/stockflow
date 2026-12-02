import { z } from "zod";

export const skuSchema = z
  .string()
  .trim()
  .min(1)
  .max(20)
  .regex(/^[A-Za-z0-9-]+$/, "Only letters, digits and - are allowed");

export const productSchema = z.object({
  sku: skuSchema,
  name: z.string().trim().min(1),
  priceCents: z.number().int().min(0),
});

export type Product = z.infer<typeof productSchema>;

export const productUpdateSchema = productSchema
  .omit({ sku: true })
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, {
    message: "Send at least one field to update",
  });

export type ProductUpdate = z.infer<typeof productUpdateSchema>;
