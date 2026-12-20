window.dataLayer = window.dataLayer || [];

(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-PDZQQCFT');

analytics.subscribe("page_viewed", (event) => {
  window.dataLayer.push({
    event: "page_viewed",
    page_location: event.context.document.location.href,
  });
});

analytics.subscribe("product_viewed", () => {
  window.dataLayer.push({ event: "product_viewed" });
});

analytics.subscribe("product_added_to_cart", () => {
  window.dataLayer.push({ event: "product_added_to_cart" });
});

analytics.subscribe("checkout_started", () => {
  window.dataLayer.push({ event: "checkout_started" });
});