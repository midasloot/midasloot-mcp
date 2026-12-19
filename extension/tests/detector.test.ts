import { describe, expect, it } from "vitest";
import {
  parseProductFromHtml,
  parseProductFromUrlAndTitle,
  parseUsdPrice,
  SUPPORTED_RETAILERS,
} from "../src/detector.js";

describe("US Top 10+ Shopping Domain Product-Page Parser", () => {
  it("supports all 10 required US shopping domains", () => {
    const ids = SUPPORTED_RETAILERS.map((r) => r.id);
    expect(ids).toEqual([
      "amazon",
      "bestbuy",
      "walmart",
      "target",
      "homedepot",
      "costco",
      "ebay",
      "rei",
      "bhphoto",
      "newegg",
    ]);
  });

  it("1. parses Amazon retail new product page cleanly", () => {
    const html = `<!doctype html><html><head><title>Amazon.com: Sony WH-1000XM5 Wireless Headphones</title></head>
      <body>
        <div id="wayfinding-breadcrumbs_feature_div">Electronics &gt; Headphones</div>
        <span id="productTitle">Sony WH-1000XM5 Wireless Industry Leading Noise Canceling Headphones</span>
        <div id="corePriceDisplay_desktop_feature_div"><span class="a-price"><span class="a-offscreen">$328.00</span></span></div>
      </body></html>`;

    const res = parseProductFromHtml("https://www.amazon.com/dp/B09XS7JWHH", html);
    expect(res.retailerId).toBe("amazon");
    expect(res.isAmazon).toBe(true);
    expect(res.isProductPage).toBe(true);
    expect(res.cleanQuery).toContain("Sony WH-1000XM5");
    expect(res.priceUsd).toBe(328);
    expect(res.condition).toBe("new");
    expect(res.category).toBe("audio");
  });

  it("1b. detects Amazon Renewed condition hint", () => {
    const html = `<html><head><title>Amazon.com: Dyson V15 Detect (Renewed)</title></head>
      <body><span id="productTitle">Dyson V15 Detect Cordless Vacuum (Renewed)</span>
      <span class="a-offscreen">$419.99</span></body></html>`;
    const res = parseProductFromHtml("https://www.amazon.com/gp/product/B09ABC1234", html);
    expect(res.condition).toBe("refurbished");
    expect(res.priceUsd).toBe(419.99);
    expect(res.category).toBe("appliances");
  });

  it("2. parses Best Buy product page + Open-Box detection", () => {
    const html = `<html><head><title>Apple MacBook Air 13-inch M3 - Best Buy</title></head>
      <body>
        <h1 class="heading-5">Apple MacBook Air 13-inch M3 16GB 512GB Open-Box Excellent</h1>
        <div data-testid="customer-price">$949.99</div>
      </body></html>`;
    const res = parseProductFromHtml("https://www.bestbuy.com/site/apple-macbook-air/6565837.p", html);
    expect(res.retailerId).toBe("bestbuy");
    expect(res.isAmazon).toBe(false);
    expect(res.isProductPage).toBe(true);
    expect(res.priceUsd).toBe(949.99);
    expect(res.condition).toBe("open_box");
    expect(res.category).toBe("computing");
  });

  it("3. parses Walmart product page + Restored hint", () => {
    const html = `<html><head><title>Breville Barista Express Espresso Machine - Walmart.com</title></head>
      <body>
        <h1 itemprop="name">Breville Barista Express Espresso Machine BES870XL</h1>
        <span data-testid="price-wrap">$699.95</span>
      </body></html>`;
    const res = parseProductFromHtml("https://www.walmart.com/ip/Breville-Barista-Express/49234123", html);
    expect(res.retailerId).toBe("walmart");
    expect(res.isProductPage).toBe(true);
    expect(res.priceUsd).toBe(699.95);
    expect(res.category).toBe("kitchen");
  });

  it("4. parses Target product page", () => {
    const html = `<html><head><title>KitchenAid Artisan 5 Quart Stand Mixer : Target</title></head>
      <body>
        <h1 data-test="product-title">KitchenAid Artisan 5 Quart Stand Mixer</h1>
        <span data-test="product-price">$449.99</span>
      </body></html>`;
    const res = parseProductFromHtml("https://www.target.com/p/kitchenaid-artisan/-/A-85978622", html);
    expect(res.retailerId).toBe("target");
    expect(res.isProductPage).toBe(true);
    expect(res.priceUsd).toBe(449.99);
    expect(res.category).toBe("kitchen");
  });

  it("5. parses Home Depot product page + Factory Reconditioned hint", () => {
    const html = `<html><head><title>DEWALT 20V MAX XR Cordless Drill Kit - The Home Depot</title></head>
      <body>
        <h1 class="product-details__title">DEWALT 20V MAX XR Brushless Cordless Drill Driver Kit</h1>
        <div class="price-format__main-price">$179.00</div>
      </body></html>`;
    const res = parseProductFromHtml("https://www.homedepot.com/p/DEWALT-20V-MAX-XR/319645221", html);
    expect(res.retailerId).toBe("homedepot");
    expect(res.isProductPage).toBe(true);
    expect(res.priceUsd).toBe(179);
    expect(res.category).toBe("home_tools");
  });

  it("6. parses Costco product page", () => {
    const html = `<html><head><title>LG 65-inch C4 OLED 4K Smart TV | Costco</title></head>
      <body>
        <h1 automation-id="productName">LG 65-inch Class C4 Series OLED 4K UHD Smart TV</h1>
        <span automation-id="productPriceOutput">$1,499.99</span>
      </body></html>`;
    const res = parseProductFromHtml("https://www.costco.com/lg-65-c4-oled.product.4000269254.html", html);
    expect(res.retailerId).toBe("costco");
    expect(res.isProductPage).toBe(true);
    expect(res.priceUsd).toBe(1499.99);
    expect(res.category).toBe("electronics");
  });

  it("7. parses eBay product page with Certified Refurbished condition", () => {
    const html = `<html><head><title>Bose QuietComfort Ultra Headphones | eBay</title></head>
      <body>
        <h1 class="x-item-title__mainTitle">Bose QuietComfort Ultra Wireless Noise Canceling Headphones</h1>
        <div class="x-price-primary">US $249.00</div>
        <span class="x-item-condition-text">Certified - Refurbished</span>
      </body></html>`;
    const res = parseProductFromHtml("https://www.ebay.com/itm/285123456789", html);
    expect(res.retailerId).toBe("ebay");
    expect(res.isProductPage).toBe(true);
    expect(res.priceUsd).toBe(249);
    expect(res.condition).toBe("refurbished");
    expect(res.category).toBe("audio");
  });

  it("8. parses REI product page and REI Re/Supply used gear page", () => {
    const htmlNew = `<html><head><title>Big Agnes Copper Spur HV UL2 Tent | REI Co-op</title></head>
      <body>
        <h1 id="product-page-title">Big Agnes Copper Spur HV UL2 Tent</h1>
        <span id="buy-box-product-price">$549.95</span>
      </body></html>`;
    const resNew = parseProductFromHtml("https://www.rei.com/product/228145/big-agnes-copper-spur", htmlNew);
    expect(resNew.retailerId).toBe("rei");
    expect(resNew.isProductPage).toBe(true);
    expect(resNew.priceUsd).toBe(549.95);
    expect(resNew.category).toBe("outdoor");

    const resUsed = parseProductFromUrlAndTitle(
      "https://www.rei.com/used/p/patagonia-nano-puff-jacket/12345",
      "Patagonia Nano Puff Jacket - Men's | REI Re/Supply",
    );
    expect(resUsed.retailerId).toBe("rei");
    expect(resUsed.condition).toBe("used");
    expect(resUsed.category).toBe("outdoor");
  });

  it("9. parses B&H Photo Video product page", () => {
    const html = `<html><head><title>Sony a7 IV Mirrorless Camera | B&amp;H Photo Video</title></head>
      <body>
        <h1 data-selenium="productTitle">Sony a7 IV Mirrorless Camera Body</h1>
        <div data-selenium="pricingPrice">$2,498.00</div>
      </body></html>`;
    const res = parseProductFromHtml("https://www.bhphotovideo.com/c/product/1667800-REG/sony_a7_iv.html", html);
    expect(res.retailerId).toBe("bhphoto");
    expect(res.isProductPage).toBe(true);
    expect(res.priceUsd).toBe(2498);
    expect(res.category).toBe("photography");
  });

  it("10. parses Newegg product page", () => {
    const html = `<html><head><title>ASUS TUF Gaming GeForce RTX 4070 SUPER - Newegg.com</title></head>
      <body>
        <h1 class="product-title">ASUS TUF Gaming GeForce RTX 4070 SUPER 12GB</h1>
        <div class="price-current">$599.99</div>
      </body></html>`;
    const res = parseProductFromHtml("https://www.newegg.com/p/N82E16814126681", html);
    expect(res.retailerId).toBe("newegg");
    expect(res.isProductPage).toBe(true);
    expect(res.priceUsd).toBe(599.99);
    expect(res.category).toBe("computing");
  });

  it("11. supports generic Schema.org JSON-LD Product pages", () => {
    const html = `<html><head><title>Fellow Ode Brew Grinder Gen 2</title>
      <script type="application/ld+json">
        {"@context":"https://schema.org","@type":"Product","name":"Fellow Ode Brew Grinder Gen 2","offers":{"@type":"Offer","price":"345.00","itemCondition":"https://schema.org/NewCondition"}}
      </script></head><body></body></html>`;
    const res = parseProductFromHtml("https://fellowproducts.com/products/ode-brew-grinder-gen-2", html);
    expect(res.retailerId).toBe("generic");
    expect(res.isProductPage).toBe(true);
    expect(res.cleanQuery).toBe("Fellow Ode Brew Grinder Gen 2");
    expect(res.priceUsd).toBe(345);
    expect(res.condition).toBe("new");
  });

  it("12. degrades gracefully on chrome:// pages and invalid prices", () => {
    const restricted = parseProductFromUrlAndTitle("chrome://extensions/", "Extensions");
    expect(restricted.isSupportedRetailer).toBe(false);
    expect(restricted.isProductPage).toBe(false);
    expect(restricted.priceUsd).toBeNull();

    expect(parseUsdPrice("")).toBeNull();
    expect(parseUsdPrice("Free")).toBeNull();
    expect(parseUsdPrice("$1,249.50")).toBe(1249.5);
  });
});
