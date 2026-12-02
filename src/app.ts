import express, {
  type Express,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { AppError } from "./errors.js";
import { productRouter } from "./products/product-routes.js";

export function createApp(): Express {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });
  app.use("/products", productRouter);

  app.use((req, res) => {
    res.status(404).json({
      error: {
        code: "NOT_FOUND",
        message: `Route ${req.method} ${req.path} not found`,
      },
    });
  });

  app.use(
    (error: unknown, _req: Request, res: Response, _next: NextFunction) => {
      if (error instanceof AppError) {
        res.status(error.status).json({
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
        });
        return;
      }
      if (error instanceof SyntaxError) {
        res.status(400).json({
          error: { code: "INVALID_JSON", message: "Body is not valid JSON" },
        });
        return;
      }
      console.error(error);
      res.status(500).json({
        error: { code: "INTERNAL_ERROR", message: "Something went wrong" },
      });
    },
  );

  return app;
}
