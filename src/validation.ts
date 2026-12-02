import type { z } from "zod";
import { ValidationError } from "./errors.js";

export function parseOrThrow<T extends z.ZodType>(
  schema: T,
  value: unknown,
  code: string,
  message: string,
): z.infer<T> {
  const result = schema.safeParse(value);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));
    throw new ValidationError(code, message, details);
  }
  return result.data;
}
