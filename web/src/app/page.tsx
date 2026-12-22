import { getLowStockVariants, ShopifyThrottleError } from "@/lib/shopify";

// Vi vill rendrera denna sida varje gång den begärs för att hålla lagersiffrorna aktuella
export const dynamic = "force-dynamic";

// Helper function för att få korrekt format på alla priser
function formatPrice(price: string): string {
  const amount = Number(price);
  if (Number.isNaN(amount)) {
    return price;
  }

  return new Intl.NumberFormat("sv-SE", {
    style: "currency",
    currency: "SEK",
  }).format(amount);
}

export default async function HomePage() {
  try {
    // Server component: Next servern läser lager data från Shopify data och renderar resultatet i denna fil!
    const variants = await getLowStockVariants();

    return (
      <main>
        <h1>Quack Overflow low stock</h1>
        <p>Duck variants at quantity 5 or below.</p>
        {variants.length === 0 ? (
          <p>No variants are at quantity 5 or below.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Variant</th>
                <th>SKU</th>
                <th>Price</th>
                <th>Stock</th>
              </tr>
            </thead>
            <tbody>
              {variants.map((variant) => (
                <tr key={`${variant.sku}-${variant.variantTitle}`}>
                  <td>{variant.productTitle}</td>
                  <td>{variant.variantTitle}</td>
                  <td>{variant.sku}</td>
                  <td>{formatPrice(variant.price)}</td>
                  <td>{variant.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </main>
    );
  } catch (error) {
    const message =
      error instanceof ShopifyThrottleError
        ? error.message
        : "Could not load stock from Shopify.";

    return (
      <main>
        <h1>Quack Overflow low stock</h1>
        <p>{message}</p>
      </main>
    );
  }
}
