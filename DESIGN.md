# Quack Overflow design

This file is the shared visual system for Quack Overflow. The Dawn storefront and the low-stock page both follow it.

## Store

Quack Overflow sells debugging rubber ducks and a few desk objects to developers. The catalog has 42 products. Prices are in SEK.

The product photos are square studio shots: one object, soft daylight, warm off-white backdrop, no text and no logo in the image. The interface stays quiet so those photos carry the color.

Audience: developers who want a desk companion for explaining a bug out loud.

Primary job of the storefront: show the duck, name it, price it, and let the visitor add it to the cart.

Primary job of the low-stock page: show which variants are at quantity 5 or below.

## Principles

- The product photograph is the decoration.
- Desk navy carries text and ordinary actions.
- Bill orange marks urgency: low stock, sale, or the single main action on a page.
- Duck yellow is a small mark only.
- Buttons name the action: Shop the ducks, Add to cart, View all.
- Copy stays in the product voice: specific, dry, and short.

## Color

| Token | Hex | Use |
| --- | --- | --- |
| Studio paper | `#F3EEE6` | Page background. Matches the photo backdrop so product images do not show a hard edge. |
| Desk navy | `#1C2834` | Text, wordmark, navigation, primary buttons, table text. |
| Bill orange | `#E36B1E` | Low stock, sale, and one primary action on a page. |
| Duck yellow | `#F0C230` | Small mark beside the wordmark, or a focus ring. Never a page wash. |
| Rule | `#D5CBBA` | Hairline dividers, table lines, input borders. |
| Paper white | `#FBF9F6` | Cards, inputs, and the low-stock table surface. |
| Muted navy | `#5C6770` | Secondary text, SKU, helper copy. |

Primary button: desk navy fill, studio paper label.

Secondary button: transparent fill, desk navy label, rule border.

Low-stock quantity and sale price: bill orange.

Do not introduce extra accent colors for collections, badges, or hover states.

## Type

One family: Familjen Grotesk.

Use it for headings, body, navigation, buttons, prices, and SKUs. SKUs are smaller and muted navy. They stay in this family.

| Role | Size | Weight | Line height |
| --- | --- | --- | --- |
| Page title | 44px | 600 | 1.1 |
| Section title | 28px | 600 | 1.2 |
| Lead | 16px | 400 | 1.5 |
| Body | 14px | 400 | 1.55 |
| Small | 12px | 500 | 1.4 |

Product copy stays under 70 characters per line.

Prices use the Swedish format already on the low-stock page: `179,00 kr`.

## Space and shape

- Page width: 1120px.
- Side padding: 24px on desktop, 16px on mobile.
- Section gap: 64px on desktop, 40px on mobile.
- Product grid: 4 columns on desktop, 2 on mobile, 16px gap.
- Radius: 2px on buttons, inputs, and cards. The ducks are soft. The chrome stays square.
- No drop shadows on cards. Separation comes from the photo and a rule line.
- Focus: 2px duck yellow outline, 2px offset.

## Header

Left: wordmark `Quack Overflow`, with a small duck-yellow mark if a mark is needed.

Right: Home, Catalog, Contact, cart.

Background: studio paper. Text: desk navy. Bottom edge: rule.

Announcement bar, if used, is one short sentence in muted navy. Current placeholder copy `Welcome to our store` should be replaced with store copy, for example `Debugging ducks for developers.`

## Homepage

Open on one duck photograph and one sentence, then the product grid.

Suggested homepage line: `Explain the bug. The duck is listening.`

Primary action: `Shop the ducks`.

The grid shows product photo, product name, and price. A sale shows the compare-at price in muted navy with a strike, and the current price in bill orange.

Do not open with a landscape illustration, a stat row, or a centered slogan over a darkened banner.

## Product card

- Square photo on studio paper.
- Name under the photo, desk navy, 16px.
- Price under the name.
- No vendor line, no rating stars, no quick-add overlay.
- Hover may darken the name slightly. The photo stays still.

## Product page

Left: square photo.

Right: product name, price, variant choice, quantity, `Add to cart`.

Description uses the catalog voice. Keep the measure under 70 characters.

Variant choices are text buttons with a rule border. The selected variant uses a desk navy border.

## Cart and checkout

Cart uses the same paper, navy, type, and price format.

Line items show photo, name, variant, quantity, and price.

Checkout stays Shopify's checkout. Do not restyle it beyond what the store settings allow.

## Low-stock page

Same paper background, Familjen Grotesk, and desk navy text as the storefront.

Title: `Quack Overflow low stock`.

Lead: `Duck variants at quantity 5 or below.`

Table columns: Product, Variant, SKU, Price, Stock.

Quantity at 5 or below is bill orange.

Empty state: `No variants are at quantity 5 or below.`

Error state: say what failed, such as `Shopify is throttling this request.` or `Could not load stock from Shopify.`

## Copy

Write like the catalog: a duck that listens, a bug that only appears on Fridays, a price in kronor.

Use sentence case.

Name the action on the button.

Do not use joke punctuation as decoration, and do not explain the stack in the interface.

## Do not use

- A near-black page with terminal green text
- All-caps labels above headings
- Numbered rows such as 01 / 02 / 03
- Rounded SaaS cards with the same soft shadow
- A second display typeface
- Text, logos, or watermarks baked into product photos

## Where this applies later

Dawn theme settings, Liquid, and CSS should map to these tokens.

The low-stock page should reuse the same tokens in `web/src/app/globals.css`.
