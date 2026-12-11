import { test, expect, type Page } from "@playwright/test";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * docs/features/remove-old-app: the main address only sends you on to the kids' app at next/.
 * The page under test is the real redirect/index.html, served on a made-up host (no server needed);
 * next/ is a stand-in that only shows where you landed.
 */
const SITE = "https://site.test/learn-math/";
const redirect = readFileSync(new URL("../../redirect/index.html", import.meta.url), "utf8");

async function serve(page: Page) {
  await page.route(`${SITE}**`, (route) => {
    const url = new URL(route.request().url());
    const atNext = url.pathname.startsWith("/learn-math/next/");
    return route.fulfill({ contentType: "text/html", body: atNext ? "<!doctype html><title>next</title><p id=here>kids app</p>" : redirect });
  });
}

test("M1: the main address opens the kids' app by itself", async ({ page }) => {
  await serve(page);
  await page.goto(SITE);
  await expect(page).toHaveURL(`${SITE}next/`);
  await expect(page.locator("#here")).toBeVisible();
});

test("M2: ?code= / ?device= and the #hash come along, also from index.html", async ({ page }) => {
  await serve(page);
  await page.goto(`${SITE}?code=1234#x`);
  await expect(page).toHaveURL(`${SITE}next/?code=1234#x`);
  await page.goto(`${SITE}index.html?device=5678`);
  await expect(page).toHaveURL(`${SITE}next/?device=5678`);
});

test("M1: no history entry is left behind — Back does not bounce through the redirect", async ({ page }) => {
  await serve(page);
  await page.goto(`${SITE}next/`);
  await page.goto(SITE);
  await expect(page).toHaveURL(`${SITE}next/`);
  await page.goBack();
  await expect(page).toHaveURL(`${SITE}next/`); // the earlier visit, not the redirect page again
});

test("M6: the redirect leaves what the old app stored on the device alone", async ({ page }) => {
  await serve(page);
  await page.goto(`${SITE}next/`);
  await page.evaluate(() => localStorage.setItem("learn-math-progress", "old"));
  await page.goto(SITE);
  await expect(page).toHaveURL(`${SITE}next/`);
  expect(await page.evaluate(() => localStorage.getItem("learn-math-progress"))).toBe("old");
});

test("without JavaScript, one link takes you there", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await serve(page);
  await page.goto(SITE);
  const link = page.getByRole("link", { name: "לאפליקציה" });
  await expect(link).toHaveAttribute("href", "next/");
  await ctx.close();
});

test("M4: none of the old app's screens is left in the code", () => {
  const files: string[] = [];
  const walk = (d: string) => readdirSync(d).forEach((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : files.push(join(d, f))));
  walk(new URL("../../src", import.meta.url).pathname);
  const names = files.map((f) => f.split("/").pop());
  for (const gone of ["App.tsx", "StudentPicker.tsx", "TopicPicker.tsx", "LevelPicker.tsx", "GradePicker.tsx", "History.tsx", "Result.tsx", "ProfileDrawer.tsx"]) expect(names, gone).not.toContain(gone);
  // The old app's first screen asked "מי מתרגל היום?" — no component says it any more.
  const code = files.filter((f) => /\.tsx?$/.test(f)).map((f) => readFileSync(f, "utf8")).join("\n");
  expect(code).not.toContain("מי מתרגל היום");
});

test("the deploy keeps about.html and privacy.html at the main address (Google's sign-in links there)", () => {
  const deploy = readFileSync(new URL("../../.github/workflows/deploy.yml", import.meta.url), "utf8");
  expect(deploy).toContain("cp -R public/. dist/");
  expect(deploy.indexOf("cp -R public/. dist/")).toBeLessThan(deploy.indexOf("cp redirect/index.html dist/index.html"));
  for (const f of ["about.html", "privacy.html"]) expect(statSync(new URL(`../../public/${f}`, import.meta.url)).isFile()).toBe(true);
});
