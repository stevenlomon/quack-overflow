// Jag har använt 'use-client' en hel del på toppen av Next.js filer men aldrig detta tror jag. Som 
// det låter så är en guard för att denna modul endast ska bli importerad av server kod. 
// Om en client component någonsin försöker importera shopify.ts ska the build misslyckas. Vilket är 
// viktigt här då filen läser SHOPIFY_CLIENT_SECRET och vår Admin token
import "server-only";

const API_VERSION = "2026-10";
const LOW_STOCK_THRESHOLD = 5;

// Mycket hjälp av AI för att skriva denna fil den kommer mha att fråga och lämna  kommentarer att 
// försöka sätta mig in i det så djupt som möjligt