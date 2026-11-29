import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { scenes } from "../src/scenes.js";
const base = process.env.PARTY_TEST_URL || "http://127.0.0.1:4180";
const out = process.env.PARTY_QA_DIR || ".playwright/v2";
await mkdir(out, { recursive: true });
const engine = process.argv[2] || "chrome";
const browser = await (engine === "webkit"
  ? webkit.launch()
  : chromium.launch({
      channel: "chrome",
      args: [
        "--enable-webgl",
        "--use-angle=swiftshader",
        "--enable-unsafe-swiftshader",
      ],
    }));
const sizes =
  engine === "webkit"
    ? [
        [1440, 900],
        [390, 844],
      ]
    : [
        [1920, 1080],
        [1440, 900],
        [1280, 720],
        [390, 844],
      ];
try {
  for (const [width, height] of sizes.filter(
    ([width]) =>
      !process.env.PARTY_QA_WIDTH ||
      width === Number(process.env.PARTY_QA_WIDTH),
  )) {
    const page = await browser.newPage({ viewport: { width, height } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.status() + " " + r.url());
    });
    const at = async (id) => {
      const el = page.locator("#" + id);
      await el.waitFor();
      await el.evaluate((e) => e.scrollIntoView({ block: "start" }));
      return el;
    };
    await page.goto(base);
    await page.locator(".hero-photo").evaluate((x) => x.decode());
    await page.locator(".portal").first().scrollIntoViewIfNeeded();
    const homeScroll = await page.evaluate(() => scrollY);
    await page.locator(".portal").first().click();
    await page.waitForURL("**/icon");
    const symbol = await at("icon-symbol");
    const alpha = await symbol
      .locator("canvas")
      .evaluate(
        (c) =>
          [
            ...c.getContext("2d").getImageData(0, 0, c.width, c.height).data,
          ].filter((x, i) => i % 4 === 3 && x > 0).length,
      );
    assert.ok(alpha > 800, "particle canvas paints pixels");
    await symbol.getByRole("button", { name: "四圓", exact: true }).click();
    await symbol.getByRole("img", { name: "四圓品牌形態" }).waitFor();
    const refs = await at("icon-references");
    await refs.getByRole("button", { name: "Nike", exact: true }).click();
    await refs
      .getByRole("img", { name: "Nike Swoosh" })
      .evaluate((i) => i.decode());
    await refs.getByRole("button", { name: "Mastercard", exact: true }).click();
    await refs
      .getByRole("img", { name: "Mastercard 兩個相交的圓" })
      .evaluate((i) => i.decode());
    const silver = await at("icon-silver");
    await silver.getByRole("button", { name: "加入 PARTY BOX" }).click();
    assert.match(
      await silver.locator(".retail-compare").getAttribute("class"),
      /revealed/,
    );
    const colour = await at("icon-colour");
    await colour.locator(".material-campaign img").evaluate(i => i.decode());
    assert.equal(await colour.locator("input").count(), 0);
    const tag = await at("icon-tag");
    await tag.locator(".tag-final-photo img").evaluate(i => i.decode());
    await page.getByRole("button", { name: "EXIT ↖" }).click();
    await page.waitForURL(base + "/");
    await page.waitForTimeout(480);
    assert.ok(Math.abs((await page.evaluate(() => scrollY)) - homeScroll) < 15);
    await page.goto(base + "/unbox");
    const layers = await at("unbox-layers");
    await layers.getByRole("button", { name: "爐具", exact: true }).click();
    assert.match(
      await layers.locator(".unbox-image").getAttribute("src"),
      /grill/,
    );
    await layers.getByRole("button", { name: "閉合", exact: true }).click();
    assert.match(
      await layers.locator(".unbox-image").getAttribute("src"),
      /closed/,
    );
    const engineering = await at("unbox-engineering");
    await engineering.getByRole("button", { name: "提手與承力" }).click();
    await engineering
      .getByRole("button", { name: "REV 02 APPENDIX ↗" })
      .click();
    assert.equal(
      await page.locator(".v2-pdf").getAttribute("src"),
      "/media/rev02.pdf",
    );
    assert.equal(
      (await page.request.get(base + "/media/rev02.pdf")).status(),
      200,
    );
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "CLOSE ×" })
      .click();
    await page.goto(base + "/social#social-gallery");
    const gallery = await at("social-gallery");
    await gallery.getByRole("button", { name: "露天燒烤 ↗" }).click();
    await page.locator("dialog[open]").waitFor();
    await page.keyboard.press("Escape");
    await page.locator("dialog[open]").waitFor({ state: "hidden" });
    await gallery.getByRole("button", { name: "下一張" }).click();
    await gallery
      .getByRole("button", { name: "海邊聚會 ↗" })
      .filter({ visible: true })
      .click();
    await page.locator("dialog[open]").waitFor();
    await page.keyboard.press("Escape");
    await page.goto(base + "/get-it");
    const channels = await at("get-channels");
    await channels.getByRole("button", { name: /IN-STORE/ }).click();
    await channels.getByText("由店員合箱").waitFor();
    await channels.getByRole("button", { name: /AI PARTY PLANNER/ }).click();
    await channels.getByText("推薦食品組合").waitFor();
    const assembly = await at("get-assembly");
    await assembly.getByRole("button", { name: /PLACE ORDER/ }).click();
    await assembly.getByRole("button", { name: /PAUSE/ }).click();
    const paused = await assembly
      .locator(".assembly-stage")
      .getAttribute("data-step");
    await page.waitForTimeout(950);
    assert.equal(
      await assembly.locator(".assembly-stage").getAttribute("data-step"),
      paused,
    );
    await assembly.getByRole("button", { name: /RESUME/ }).click();
    await assembly.getByRole("button", { name: /PICKUP/ }).waitFor();
    await assembly.getByRole("button", { name: /REPLAY/ }).click();
    await assembly.getByRole("button", { name: /RESET/ }).click();
    assert.equal(
      await assembly.locator(".assembly-stage").getAttribute("data-step"),
      "0",
    );
    const pilot = await at("get-pilot");
    await pilot.getByRole("button", { name: "EXIT IF NEEDED" }).click();
    await pilot.getByText(/暫停補貨/).waitFor();
    await page.getByRole("button", { name: /PRESENT/ }).click();
    await page
      .getByRole("combobox", { name: "簡報場景" })
      .selectOption("unbox-layers");
    await page.waitForURL("**/unbox#unbox-layers");
    await page.locator(".unbox-image").waitFor();
    await page.getByRole("button", { name: "下一步", exact: true }).click();
    assert.match(
      await page.locator(".unbox-image").getAttribute("src"),
      /reveal/,
    );
    await page.getByRole("button", { name: "重播場景", exact: true }).click();
    assert.match(
      await page.locator(".unbox-image").getAttribute("src"),
      /closed/,
    );
    await page.reload();
    await page.locator(".unbox-image").waitFor();
    await page.waitForFunction(
      () =>
        Math.abs(
          document.getElementById("unbox-layers").getBoundingClientRect().top,
        ) < 150,
    );
    for (const [route, items] of Object.entries(scenes)) {
      await page.goto(base + route + "?embed=1");
      await page.getByRole("button", { name: /PRESENT/ }).click();
      for (const [id] of items) {
        await page.getByRole("combobox", { name: "簡報場景" }).selectOption(id);
        const el = await at(id);
        await el.locator("img").evaluateAll(async (xs) => {
          await Promise.all(
            xs
              .filter(
                (x) =>
                  x.getBoundingClientRect().bottom > 0 &&
                  x.getBoundingClientRect().top < innerHeight,
              )
              .map((x) => x.decode().catch(() => {})),
          );
        });
        await page.evaluate(
          () =>
            new Promise((r) =>
              requestAnimationFrame(() => requestAnimationFrame(r)),
            ),
        );
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          id + " overflow",
        );
        await page.screenshot({
          path: out + "/" + engine + "-" + width + "-" + id + ".png",
        });
      }
    }
    assert.deepEqual(errors, []);
    console.log(engine, width, height, "V2 PASS");
    await page.close();
  }
} finally {
  await browser.close();
}
