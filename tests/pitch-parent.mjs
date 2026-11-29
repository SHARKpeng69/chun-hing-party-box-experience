import { chromium } from "playwright";
import assert from "node:assert/strict";
const party = process.env.PARTY_TEST_URL || "http://127.0.0.1:4180";
const parent = process.env.PITCH_TEST_URL || "http://127.0.0.1:8784";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  await page.route(party + "/config.json", (r) =>
    r.fulfill({ json: { pitchOrigin: parent } }),
  );
  await page.goto(parent);
  await page.getByRole("button", { name: /選擇PARTY BOX/ }).click();
  const overlay = page.locator("#website-takeover");
  await overlay.waitFor();
  const frame = overlay.frameLocator("iframe");
  await frame.locator(".hero-copy h1").waitFor();
  await frame.locator(".portal").first().click();
  await frame.locator("#icon-symbol").waitFor();
  await frame.getByRole("button", { name: "EXIT ↖" }).click();
  await frame.locator(".hero-copy h1").waitFor();
  await frame.getByRole("button", { name: "PRESENT ↗" }).click();
  await frame
    .getByRole("combobox", { name: "簡報場景" })
    .selectOption("get-assembly");
  await frame.locator("#get-assembly").waitFor();
  await frame.getByRole("button", { name: "EXIT ↖" }).click();
  await frame.locator(".hero-copy h1").waitFor();
  await frame.getByRole("button", { name: "EXIT ↖" }).click();
  await overlay.waitFor({ state: "hidden" });
  assert.equal(await overlay.locator("iframe").count(), 0);
  assert.equal(
    await page
      .locator("body")
      .evaluate((e) => e.contains(document.activeElement)),
    true,
  );
  console.log(
    "Actual Pitch parent copy: PARTY BOX → iframe → four-dot scene → embedded presentation → scoped Exit PASS",
  );
} finally {
  await browser.close();
}
