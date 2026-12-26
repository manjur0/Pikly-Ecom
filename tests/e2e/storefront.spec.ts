import { expect, test } from "@playwright/test";

test.describe("Pikly Storefront, Cart, Checkout & Route Guards", () => {
  test("navigates Home -> Shop -> Product -> Add to Bag -> Checkout", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Premium wear for modern living/i })
    ).toBeVisible();

    await page.getByRole("link", { name: /Shop all items/i }).first().click();
    await expect(page).toHaveURL(/\/shop/);
    await expect(
      page.getByRole("heading", { name: /The new season/i })
    ).toBeVisible();

    // Open first product
    await page.getByRole("link", { name: /Relaxed Linen Overshirt/i }).first().click();
    await expect(page).toHaveURL(/\/shop\/relaxed-linen-overshirt/);
    await expect(page.getByText(/৳2,850/)).toBeVisible();

    // Add to bag & verify Cart Drawer opens with BDT subtotal
    await page.getByRole("button", { name: /Add to bag/i }).click();
    await expect(page.getByText(/Your Bag \(1\)/i)).toBeVisible();

    // Proceed to checkout
    await page.getByRole("link", { name: /Checkout/i }).click();
    await expect(page).toHaveURL(/\/checkout/);
    await expect(
      page.getByRole("heading", { name: /Complete your order/i })
    ).toBeVisible();
    await expect(page.getByText(/Cash on Delivery \(COD\)/i)).toBeVisible();
  });

  test("enforces route guards on /account and /admin for guests", async ({
    page,
  }) => {
    await page.goto("/account");
    await expect(page).toHaveURL(/\/login/);

    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login/);

    await page.goto("/admin/orders");
    await expect(page).toHaveURL(/\/login/);
  });

  test("serves SEO endpoints and info pages cleanly", async ({ request }) => {
    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    const sitemapText = await sitemapRes.text();
    expect(sitemapText).toContain("/shop/relaxed-linen-overshirt");

    const robotsRes = await request.get("/robots.txt");
    expect(robotsRes.status()).toBe(200);
    const robotsText = await robotsRes.text();
    expect(robotsText).toContain("Disallow: /admin/");

    for (const path of ["/faq", "/size-guide", "/shipping", "/track-order", "/search"]) {
      const res = await request.get(path);
      expect(res.status()).toBe(200);
    }
  });
});
