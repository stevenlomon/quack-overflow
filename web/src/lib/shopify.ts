// Jag har använt 'use-client' en hel del på toppen av Next.js filer men aldrig detta tror jag. Som 
// det låter så är en guard för att denna modul endast ska bli importerad av server kod. 
// Om en client component någonsin försöker importera shopify.ts ska the build misslyckas. Vilket är 
// viktigt här då filen läser SHOPIFY_CLIENT_SECRET och vår Admin token
import "server-only";

const API_VERSION = "2026-10";
const LOW_STOCK_THRESHOLD = 5;

// Mycket hjälp av AI för att skriva denna fil men har ändå gjort mitt bästa att sätta mig in i det 
// och förstå det till det djup då det fortfarande gynnar mig

// Formen på det vi cache:ar efter vår client-credential exchange
type TokenCache = {
  accessToken: string;
  expiresAt: number; // i millisekunder
};

// Följande fyra types är alla kopplade till GraphQL och de responser vi får från Shopify servern
// Vi kommer skicka queries som ser ut ungefär såhär:
// productVariants(first: 60) {
//   nodes {
//     title
//     sku
//     price
//     inventoryQuantity
//     product { title }
//   }
// }
// Vi anger endast den data vi vill ha; en av huvud egenskaperna i GraphQL

// Shopify kan ge errors som t.ex. "THROTTLED" när vi når en rate-limit
type GraphQLError = {
  message: string;
  extensions?: {
    code?: string;
  };
};

// Full JSON body för en GraphQL Admin API response. T är formen av data för query:n vi skickar
// extensions.cost är Shopifys rate-limit report för request:en i fråga
type GraphQLResponse<T> = {
  data?: T;
  errors?: GraphQLError[];
  extensions?: {
    cost?: {
      requestedQueryCost?: number;
      throttleStatus?: {
        currentlyAvailable: number;
        restoreRate: number;
      };
    };
  };
};

// En enskild product variant node enligt kommentaren ovanför `type GraphQLError`
type VariantNode = {
  title: string;
  sku: string | null;
  price: string;
  inventoryQuantity: number | null;
  product: {
    title: string;
  };
};

// `data` objektet i GraphQLResponse
type VariantsQuery = {
  productVariants: {
    nodes: VariantNode[];
  };
};

// Data formen på det vi kommer visa upp i vår Frontend
export type LowStockVariant = {
  productTitle: string;
  variantTitle: string;
  sku: string;
  price: string;
  quantity: number;
};

// Denna beskriver inte bara nånting för TypeScript utan måste existera vid runtime, därav `class` och
// inte `type`. Genom `extends Error` blir det ett riktigt error object
export class ShopifyThrottleError extends Error {
  constructor() {
    super("Shopify is throttling this request.");
    this.name = "ShopifyThrottleError";
  }
}

let tokenCache: TokenCache | null = null;

// Helper function för att hämta env variabler
function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing ${name}`);
  }
  return value;
}

async function getAccessToken(): Promise<string> {
  // Om vi redan har en Admin token cache:ad som har mer än en minut kvar innan expiration, return early och använd den istället!
  if (tokenCache && Date.now() < tokenCache.expiresAt - 60_000) {
    return tokenCache.accessToken;
  }

  const shop = requiredEnv("SHOPIFY_STORE_DOMAIN");
  const response = await fetch(`https://${shop}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: requiredEnv("SHOPIFY_CLIENT_ID"),
      client_secret: requiredEnv("SHOPIFY_CLIENT_SECRET"),
    }),
    cache: "no-store", // Detta har ingenting med vår variabel TokenCache att göra! Detta stänger av fetch cache och ser till att en ny fräsch fetch körs varje gång vi når den raden i koden
  });

  if (!response.ok) {
    throw new Error(`Shopify token request failed: ${response.status}`);
  }

  const payload = (await response.json()) as {
    access_token?: string;
    expires_in?: number;
  };

  if (!payload.access_token || !payload.expires_in) {
    throw new Error("Shopify token response was incomplete.");
  }

  // Vi sparar expiresAt i objektet på formen TokenCache men Promise:t som returneras innehåller endast accessToken strängen
  tokenCache = {
    accessToken: payload.access_token,
    expiresAt: Date.now() + payload.expires_in * 1000,
  };

  return tokenCache.accessToken;
}

// En dedikerad helper function för att köra GraphQL query genom Shopify GraphQL Admin API
// T är en TypeScript generic! Koden som kallar på och använder funktionen väljer hur formen blir:
// Om vi kör shopifyGraphQL<VariantsQuery>() -> T blir på formen VariantsQuery
async function shopifyGraphQL<T>(query: string): Promise<T> {
  const shop = requiredEnv("SHOPIFY_STORE_DOMAIN");
  const response = await fetch(
    `https://${shop}/admin/api/${API_VERSION}/graphql.json`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": await getAccessToken(),
      },
      body: JSON.stringify({ query }),
      cache: "no-store", // Åter igen, vi vill inte använda fetch cache från Next server cache utan att varje fetch körs fräsch
    },
  );

  if (!response.ok) {
    throw new Error(`Shopify GraphQL request failed: ${response.status}`);
  }

  const payload = (await response.json()) as GraphQLResponse<T>;
  const throttled = payload.errors?.some(
    (error) => error.extensions?.code === "THROTTLED",
  );
  const available = payload.extensions?.cost?.throttleStatus?.currentlyAvailable;
  const requested = payload.extensions?.cost?.requestedQueryCost;

  // Om Shopify redan har nekat vår request *eller* om det vi har kvar inte räcker cost mässigt för att köra samma query igen
  if (throttled || (typeof available === "number" && typeof requested === "number" && available < requested)) {
    throw new ShopifyThrottleError();
  }

  // Om vi får ett annat error än rate-limit
  if (payload.errors?.length) {
    throw new Error(payload.errors.map((error) => error.message).join(" "));
  }

  if (!payload.data) {
    throw new Error("Shopify GraphQL response had no data.");
  }

  return payload.data;
}

// Det här är den funktion vi faktiskt kommer exportera ut ur denna module och använda för att få de produkter som är low in stock
export async function getLowStockVariants(): Promise<LowStockVariant[]> {
  // 60 är nog för att få alla våra 52 varianter med marginal
  const data = await shopifyGraphQL<VariantsQuery>(`{
    productVariants(first: 60) {
      nodes {
        title
        sku
        price
        inventoryQuantity
        product {
          title
        }
      }
    }
  }`);

  return data.productVariants.nodes
  // Filtrera ut allt som har mer än 5 i lager
    .filter(
      (variant) =>
        typeof variant.inventoryQuantity === "number" &&
        variant.inventoryQuantity <= LOW_STOCK_THRESHOLD,
    )
    // Mappa Shopifys data shape till vår data shape
    .map((variant) => ({
      productTitle: variant.product.title,
      variantTitle:
        variant.title === "Default Title" ? "Standard" : variant.title,
      sku: variant.sku ?? "",
      price: variant.price,
      quantity: variant.inventoryQuantity ?? 0,
    }))
    // Sortera i stigande ordning efter hur många som finns i lager
    .sort((variantA, variantB) => variantA.quantity - variantB.quantity);
}