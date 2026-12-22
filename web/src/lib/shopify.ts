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