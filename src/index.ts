interface Product {
  sku: string;
  name: string;
  price: number;
  stock: number;
}

function sellProduct(product: Product, quantity: number): Product {
  if (quantity > product.stock) {
    throw new Error(`Not enough stock for product ${product.sku}`);
  }
  return {
    ...product,
    stock: product.stock - quantity,
  };
}

try {
  console.log(
    sellProduct({ sku: "SKU001", name: "Product 1", price: 100, stock: 10 }, 3),
  );
} catch (error) {
  console.log(error instanceof Error ? error.message : "Unknown error");
}

try {
  console.log(
    sellProduct(
      { sku: "SKU001", name: "Product 1", price: 100, stock: 10 },
      11,
    ),
  );
} catch (error) {
  console.log(error instanceof Error ? error.message : "Unknown error");
}
