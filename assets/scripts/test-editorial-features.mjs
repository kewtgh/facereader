import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { selectUiLanguage } from "./browser-language.mjs";

export async function testEditorialFeatures({ browser, base, root, output }) {
  const catalog = JSON.parse(await fs.readFile(path.join(root, "category-index.json"), "utf8"));
  const entries = [...new Map(Object.values(catalog).flatMap(category => category.posts).map(post => [post.url, post])).values()]
    .sort((a, b) => a.position - b.position);
  const bySlug = slug => {
    const matches = entries.filter(post => decodeURIComponent(post.url).split("/").at(-2) === slug);
    assert.equal(matches.length, 1, slug);
    return matches[0].url;
  };
  const context = await browser.newContext({ timezoneId: "Asia/Taipei", locale: "zh-CN", reducedMotion: "reduce" });
  await context.route("**/*", route => new URL(route.request().url()).origin === base ? route.continue() : route.abort());
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const goto = async route => assert.equal((await page.goto(base + route)).status(), 200, route);
  const screenshot = name => page.screenshot({ path: path.join(output, name + ".png"), animations: "disabled" });

  try {
    const japan = bySlug("Society-lcer-japan");
    const japanEn = bySlug("Society-lcer-japan-en");
    const routes = ["/", "/posts/", "/series/", "/about/", "/research/", japan];
    for (const [width, height] of [[1440, 1050], [1280, 900], [768, 1024], [390, 844], [360, 800]]) {
      await page.setViewportSize({ width, height });
      for (const route of routes) {
        await goto(route);
        for (const language of ["zh", "en"]) {
          await selectUiLanguage(page, language);
          await page.evaluate(() => document.fonts.ready);
          const geometry = await page.evaluate(() => {
            const main = document.querySelector("#main");
            const header = document.querySelector(".masthead__inner-wrap");
            const content = document.querySelector(".fr-essay .page__content");
            const title = document.querySelector("h1");
            return {
              main: Math.round(main.getBoundingClientRect().width), header: Math.round(header.getBoundingClientRect().height),
              paper: getComputedStyle(document.body).backgroundColor, scrollWidth: document.documentElement.scrollWidth,
              body: content?.getBoundingClientRect().width, titleSize: parseInt(getComputedStyle(title).fontSize, 10),
              tocGap: content && content.getBoundingClientRect().left - document.querySelector(".fr-article-toc").getBoundingClientRect().right
            };
          });
          assert.ok(geometry.scrollWidth <= width, `${route}, ${width}px, ${language}: ${JSON.stringify(geometry)}`);
          const gutter = width <= 760 ? 36 : width <= 1050 ? 48 : 80;
          assert.equal(geometry.main, Math.min(1200, width - gutter), `${route} main width`);
          assert.equal(geometry.header, width <= 760 ? 68 : width <= 1050 ? 82 : 92, `${route} masthead height`);
          assert.equal(geometry.paper, "rgb(248, 247, 242)");
          assert.equal(await page.locator("h1").count(), 1);
          if (route === japan) {
            assert.ok(geometry.body <= 720);
            assert.equal(geometry.titleSize, width <= 760 ? 30 : 44);
            if (width > 760) assert.ok(geometry.tocGap >= 24, "The desktop TOC must stay outside the reading column");
          }
        }
      }
    }
    console.log("Editorial design tokens, shell, heading, reading width and overflow passed in both UI languages at five viewports.");

    await page.setViewportSize({ width: 390, height: 844 });
    await goto("/");
    const menu = page.locator(".fr-menu-toggle");
    const nav = page.locator("#site-nav");
    assert.equal(await nav.isVisible(), false);
    await menu.focus();
    await page.keyboard.press("Enter");
    assert.equal(await menu.getAttribute("aria-expanded"), "true");
    await page.keyboard.press("Tab");
    assert.equal(await nav.locator("a").first().evaluate(link => document.activeElement === link), true);
    await screenshot("editorial-mobile-menu");
    await page.keyboard.press("Escape");
    assert.equal(await menu.getAttribute("aria-expanded"), "false");
    assert.equal(await menu.evaluate(button => document.activeElement === button), true);
    await page.locator(".search__toggle").focus();
    await page.keyboard.press("Enter");
    assert.equal(await page.locator("#site-search").evaluate(dialog => dialog.open), true);
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => document.activeElement.matches(".search__toggle") && !document.querySelector("#site-search").open);
    await selectUiLanguage(page, "zh");

    await goto("/posts/");
    const status = page.locator("#archive-filter-status");
    const results = page.locator("#archive-results");
    const urls = () => results.locator("h3 a").evaluateAll(links => links.map(link => link.getAttribute("href")));
    const ready = () => page.waitForFunction(() => document.querySelector("#archive-results").getAttribute("aria-busy") === "false");
    const society = page.locator('[data-topic="society"]');
    const expected = language => entries.filter(post => post.language === language && post.pillars.includes("society")).map(post => post.url);
    await society.click();
    await ready();
    assert.deepEqual(await urls(), expected("zh").slice(0, 10));
    assert.equal(await society.getAttribute("aria-pressed"), "true");
    assert.equal(new URL(page.url()).searchParams.get("topic"), "society");
    await page.locator("[data-fr-page='1']").click();
    await ready();
    assert.deepEqual(await urls(), expected("zh").slice(10, 20));
    await page.goBack();
    await ready();
    assert.deepEqual(await urls(), expected("zh").slice(0, 10));
    await page.locator("#archive-filter").fill("东京");
    await ready();
    assert.ok((await urls()).includes(japan));
    await screenshot("editorial-archive-filter-mobile");
    await page.locator("#archive-filter").fill("no-such-essay-2099");
    await ready();
    assert.match(await status.textContent(), /没有符合条件/);
    assert.deepEqual(await urls(), []);
    await page.locator("#archive-filter").fill("");
    await selectUiLanguage(page, "en");
    await ready();
    assert.deepEqual(await urls(), expected("en").slice(0, 10));
    await page.route("**/category-index.json*", route => route.fulfill({ contentType: "application/json", body: "{}" }));
    await page.reload();
    await page.locator("[data-fr-archive-retry]:not([hidden])").waitFor();
    await page.unroute("**/category-index.json*");
    await page.locator("[data-fr-archive-retry]").click();
    await ready();
    assert.deepEqual(await urls(), expected("en").slice(0, 10));

    await goto("/research/");
    assert.deepEqual(await page.locator(".fr-chart-values dd > span:last-child").allTextContents(), ["23.8%", "21.2%"]);
    assert.match(await page.locator(".fr-chart figcaption").textContent(), /2021/);
    assert.equal(await page.locator(".fr-country:visible").count(), 8);
    assert.ok(await page.locator(".fr-country a:visible").evaluateAll((links, url) => links.some(link => link.getAttribute("href") === url), japanEn));
    await selectUiLanguage(page, "zh");
    const source = await page.locator(".fr-chart .fr-arrow:visible").getAttribute("href");
    assert.equal(source.split("#")[0], japan);
    await page.locator(".fr-chart .fr-arrow:visible").click();
    const destination = new URL(page.url());
    assert.equal(destination.pathname, new URL(base + japan).pathname);
    assert.ok(await page.evaluate(() => document.getElementById(decodeURIComponent(location.hash.slice(1)))?.textContent.includes("23.8%")));
    assert.equal(await page.locator(".fr-abstract").count(), 1);
    const table = page.locator(".page__content .fr-table-scroll").first();
    assert.ok(await table.evaluate(element => element.clientWidth <= innerWidth - 36));
    await goto(japan);
    const toc = page.locator(".fr-article-toc-mobile");
    assert.equal(await toc.getAttribute("open"), null);
    await toc.locator("summary").press("Enter");
    assert.notEqual(await toc.getAttribute("open"), null);
    assert.ok(await toc.locator("a:visible").count() > 0);
    await screenshot("editorial-mobile-article-contents");
    assert.equal(await page.locator(".page-language-switcher a[lang='en-US']").getAttribute("href"), japanEn);

    await goto(bySlug("Psy-ToBeYourself-1"));
    assert.equal(await page.locator(".fr-abstract, .fr-research-rail").count(), 0);
    assert.equal(await page.locator(".page-language-switcher [lang='en'][aria-disabled='true']").count(), 1);
    await goto(bySlug("Thought-thoroughoflife"));
    assert.equal(await page.locator(".fr-article-cover").count(), 0);
    assert.ok(await page.locator(".page__content p:visible").count() > 0);
    assert.deepEqual(errors, []);
    console.log("Mobile menu and modal keyboard controls, complete language-scoped archive filters, pagination, retry, real LCER evidence and article variants passed.");
  } finally {
    await context.close();
  }
}
