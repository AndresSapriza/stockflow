import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";

type ParseResult =
  { ok: true; product: Product } | { ok: false; message: string };

interface Product {
  sku: string;
  name: string;
  priceCents: number;
}

const products: Product[] = [
  { sku: "SKU001", name: "Coffee 500g", priceCents: 45000 },
  { sku: "SKU002", name: "Milk 1L", priceCents: 4500 },
];

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(body));
}

function sendError(
  res: ServerResponse,
  status: number,
  code: string,
  message: string,
): void {
  sendJson(res, status, { error: { code, message } });
}

async function readBody(req: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf-8");
}

function parseProduct(data: unknown): ParseResult {
  if (typeof data !== "object" || data === null) {
    return { ok: false, message: "Body must be a JSON object" };
  }
  if (
    !("sku" in data) ||
    typeof data.sku !== "string" ||
    data.sku.trim() === ""
  ) {
    return { ok: false, message: "sku must be a non-empty string" };
  }
  if (
    !("name" in data) ||
    typeof data.name !== "string" ||
    data.name.trim() === ""
  ) {
    return { ok: false, message: "name must be a non-empty string" };
  }
  if (
    !("priceCents" in data) ||
    typeof data.priceCents !== "number" ||
    !Number.isInteger(data.priceCents) ||
    data.priceCents < 0
  ) {
    return { ok: false, message: "priceCents must be an integer >= 0" };
  }
  return {
    ok: true,
    product: { sku: data.sku, name: data.name, priceCents: data.priceCents },
  };
}

async function createProduct(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  let data: unknown;

  const text = await readBody(req);

  try {
    data = JSON.parse(text);
  } catch {
    sendError(res, 400, "INVALID_JSON", "Body is not valid JSON");
    return;
  }

  const result = parseProduct(data);
  if (!result.ok) {
    sendError(res, 400, "INVALID_PRODUCT", result.message);
    return;
  }

  const product = result.product;
  if (products.some((p) => p.sku === product.sku)) {
    sendError(
      res,
      409,
      "DUPLICATE_SKU",
      `Product with SKU ${product.sku} already exists`,
    );
    return;
  }

  products.push(product);
  res.setHeader("Location", `/products/${product.sku}`);
  sendJson(res, 201, product);
}

async function handleRequest(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const url = new URL(req.url ?? "/", "http://localhost");
  const path = url.pathname;
  const method = req.method;

  if (path === "/health" && method === "GET") {
    sendJson(res, 200, { status: "ok" });
    return;
  }

  if (path === "/products") {
    if (method === "GET") {
      sendJson(res, 200, products);
      return;
    }
    if (method === "POST") {
      await createProduct(req, res);
      return;
    }
    sendError(
      res,
      405,
      "METHOD_NOT_ALLOWED",
      `${method} ${path} is not allowed`,
    );
    return;
  }

  if (path.startsWith("/products/")) {
    const sku = path.slice("/products/".length);
    if (method === "GET") {
      const product = products.find((p) => p.sku === sku);
      if (!product) {
        sendError(
          res,
          404,
          "PRODUCT_NOT_FOUND",
          `Product with SKU ${sku} not found`,
        );
        return;
      }
      sendJson(res, 200, product);
      return;
    }

    sendError(
      res,
      405,
      "METHOD_NOT_ALLOWED",
      `${method} ${path} is not allowed`,
    );
    return;
  }

  sendError(res, 404, "NOT_FOUND", `Route ${method} ${path} not found`);
}

const server = createServer((req, res) => {
  handleRequest(req, res).catch((error: unknown) => {
    console.error(error);
    if (res.headersSent) {
      res.end();
    } else {
      sendError(res, 500, "INTERNAL_ERROR", "Something went wrong");
    }
  });
});

const port = Number(process.env.PORT ?? 3000);
server.listen(port, () => {
  console.log(`Listening on http://localhost:${port}`);
});
