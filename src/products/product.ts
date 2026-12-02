import { z } from "zod";

export const productSchema = z.object({
  sku: z.string().trim().min(1),
  name: z.string().trim().min(1),
  priceCents: z.number().int().min(0),
});

export type Product = z.infer<typeof productSchema>;
