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
    const routes = ["/", "/posts/", "/series/", "/categories/", "/about/", "/research/", japan];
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
            const logo = header.querySelector(".fr-brand-logo");
            const brand = header.querySelector(".fr-brand").getBoundingClientRect();
            const navigation = document.querySelector("#site-nav").getBoundingClientRect();
            const tools = header.querySelector(".fr-header-actions").getBoundingClientRect();
            return {
              main: Math.round(main.getBoundingClientRect().width), header: Math.round(header.getBoundingClientRect().height),
              paper: getComputedStyle(document.body).backgroundColor, scrollWidth: document.documentElement.scrollWidth,
              logo: [logo.getAttribute("src"), logo.naturalWidth, logo.naturalHeight, logo.getBoundingClientRect().width],
              brandFits: brand.right <= tools.left && (!navigation.width || navigation.top >= brand.bottom),
              body: content?.getBoundingClientRect().width, titleSize: parseInt(getComputedStyle(title).fontSize, 10),
              proseSize: content && parseFloat(getComputedStyle(content).fontSize),
              proseLine: content && parseFloat(getComputedStyle(content).lineHeight),
              tocGap: content && content.getBoundingClientRect().left - document.querySelector(".fr-article-toc").getBoundingClientRect().right
            };
          });
          assert.ok(geometry.scrollWidth <= width, `${route}, ${width}px, ${language}: ${JSON.stringify(geometry)}`);
          const publication = route !== "/posts/" && route !== japan;
          const gutter = publication ? (width <= 680 ? 36 : width <= 850 ? 44 : 64) : (width <= 760 ? 36 : width <= 1050 ? 48 : 80);
          assert.equal(geometry.main, Math.min(1200, width - gutter), `${route} main width`);
          assert.equal(geometry.header, width <= 680 ? 70 : width <= 850 ? 72 : 86, `${route} masthead height`);
          assert.equal(geometry.paper, "rgb(246, 243, 236)");
          assert.deepEqual(geometry.logo.slice(0, 3), ["/assets/img/logo-facereader.png", 500, 300]);
          assert.ok(geometry.logo[3] > 0 && geometry.brandFits, `Brand and navigation overlap at ${width}px in ${language}`);
          assert.equal(await page.locator("h1").count(), 1);
          if (route === japan) {
            if (width >= 1280) assert.equal(geometry.body, 780);
            else if (width <= 760) assert.equal(geometry.body, geometry.main);
            else assert.ok(geometry.body > 480 && geometry.body <= 780);
            assert.equal(geometry.titleSize, width <= 760 ? 31 : 46);
            assert.equal(geometry.proseSize, width <= 760 ? 19 : 21);
            assert.ok(Math.abs(geometry.proseLine / geometry.proseSize - 1.85) < 0.01);
            if (width > 760) assert.ok(geometry.tocGap >= 24, "The desktop TOC must stay outside the reading column");
          }
        }
      }
    }
    console.log("Editorial design tokens, shell, heading, reading width and overflow passed in both UI languages at five viewports.");
    for (const route of ["/leaders-scorecard/", "/darwin-leaders-benchmark/", "/home-old/"]) {
      await goto(route);
      assert.equal(await page.locator(".page__hero--overlay h1").evaluate(title => getComputedStyle(title).color), "rgb(255, 255, 255)", route);
    }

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
    assert.equal(await page.locator("#site-search .fr-brand-logo").getAttribute("src"), "/assets/img/logo-facereader.png");
    assert.equal(await page.locator("#footer .fr-brand-logo").getAttribute("src"), "/assets/img/logo-facereader.png");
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
    const researchTools = page.locator(".fr-research-tools article");
    assert.deepEqual(await researchTools.locator("a").evaluateAll(links => links.map(link => link.getAttribute("href"))),
      ["/leaders-scorecard/", "/darwin-leaders-benchmark/"]);
    assert.match(await researchTools.nth(0).locator("p:not(.fr-tool-position)").textContent(), /LEADERS management scorecard/);
    assert.match(await researchTools.nth(1).locator("p:not(.fr-tool-position)").textContent(), /15-company half-year benchmark/);
    await selectUiLanguage(page, "zh");
    assert.match(await researchTools.nth(0).locator("p:not(.fr-tool-position)").textContent(), /企业管理能力画像/);
    assert.match(await researchTools.nth(1).locator("p:not(.fr-tool-position)").textContent(), /半年度对照样本/);
    const source = await page.locator(".fr-chart .fr-arrow:visible").getAttribute("href");
    assert.equal(source.split("#")[0], japan);
    await page.locator(".fr-chart .fr-arrow:visible").click();
    await page.waitForFunction(() => document.getElementById(decodeURIComponent(location.hash.slice(1)))?.textContent.includes("23.8%"));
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
    assert.equal(await page.locator(".page-language-switcher").count(), 0);
    await goto(bySlug("Thought-thoroughoflife"));
    assert.equal(await page.locator(".fr-article-cover").count(), 0);
    assert.ok(await page.locator(".page__content p:visible").count() > 0);

    // The article language governs reading controls even when the site chrome differs.
    await goto(japanEn);
    const settings = page.locator("[data-fr-reading-preferences]");
    const openSettings = settings.locator("[data-fr-open-reading]");
    const dialog = settings.locator("dialog");
    const applySettings = dialog.locator('button[type="submit"]');
    await openSettings.press("Enter");
    const bodySettings = () => page.locator(".page__content").evaluate(element => {
      const style = getComputedStyle(element);
      return { size: style.fontSize, font: style.fontFamily };
    });
    const waitForReadingSize = size => page.waitForFunction(expected =>
      getComputedStyle(document.querySelector(".page__content")).fontSize === expected, size);
    assert.match(await page.locator(".fr-article-save a").textContent(), /My reading list/);
    const standard = await bodySettings();
    assert.equal(standard.size, "19px");
    assert.match(standard.font, /^Georgia/);
    await settings.locator('[name="reading-size"][value="comfortable"]').check();
    await page.waitForFunction(() => getComputedStyle(document.querySelector(".fr-reading-preview p")).fontSize === "21px");
    assert.deepEqual(await bodySettings(), standard);
    await settings.locator('[name="reading-size"][value="large"]').check();
    await settings.locator('[name="reading-font"][value="arial"]').check();
    await screenshot("editorial-reading-settings-mobile");
    await applySettings.click();
    await waitForReadingSize("24px");
    const largeSans = await bodySettings();
    assert.equal(largeSans.size, "24px");
    assert.match(largeSans.font, /^Arial/);
    await page.locator(".page-language-switcher a[hreflang='zh-CN']").click();
    await page.waitForURL(url => url.pathname === new URL(base + japan).pathname);
    await waitForReadingSize("24px");
    assert.equal((await bodySettings()).size, "24px", "Reading preferences must persist across articles");
    const chinese = await bodySettings();
    assert.match(chinese.font, /Source Han Serif SC/);
    assert.match(await page.locator(".fr-article-byline time").textContent(), /2026年10月26日/);
    await openSettings.press("Enter");
    await settings.locator('button[type="reset"]').click();
    await page.keyboard.press("Escape");
    assert.equal(await dialog.getAttribute("open"), null);
    assert.deepEqual(await bodySettings(), chinese);
    assert.ok(await openSettings.evaluate(element => element === document.activeElement));
    await openSettings.press("Enter");
    await settings.locator('[name="reading-font"][value="sans"]').check();
    await applySettings.click();
    await page.waitForFunction(() => document.body.dataset.frReadingFont === "sans");
    await openSettings.press("Enter");
    await settings.locator('button[type="reset"]').click();
    await applySettings.click();
    await waitForReadingSize(standard.size);
    assert.equal((await bodySettings()).font, chinese.font);
    const preferenceKey = "facereader.readingPreferences.v1";
    assert.deepEqual(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), preferenceKey),
      { size: "standard", font: "serif", englishFont: "arial" });
    await goto(japanEn);
    assert.match((await bodySettings()).font, /^Arial/);
    await openSettings.press("Enter");
    await settings.locator('button[type="reset"]').click();
    await applySettings.click();
    assert.equal(await page.evaluate(key => localStorage.getItem(key), preferenceKey), null);
    assert.deepEqual(await bodySettings(), standard);

    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: width === 1440 ? 1050 : 844 });
      for (const [slug, url] of [["japan-zh", japan], ["japan-en", japanEn], ["essay", bySlug("Psy-ToBeYourself-1")], ["historical", bySlug("TheArtofWar-0wordsbefore")]]) {
        await goto(url);
        assert.equal(await page.locator(".fr-article-author").count(), 0);
        assert.ok((await page.locator(".fr-article-byline > span").textContent()).trim());
        assert.equal(await page.locator('#site-nav a[href="/about/"]').count(), 1);
        assert.equal(await page.locator('#footer a[href="/about/#contact-author"]').count(), 1);
        assert.ok(await page.locator("[data-fr-save-article]").count());
        const paragraph = await page.locator(".page__content > p").evaluateAll(paragraphs => {
          const bodyText = paragraphs.find(node => node.textContent.trim().length > 20 && !node.querySelector("img"));
          const style = getComputedStyle(bodyText);
          return { indent: parseFloat(style.textIndent), size: parseFloat(style.fontSize) };
        });
        assert.equal(paragraph.indent, slug === "japan-en" ? 0 : 2 * paragraph.size, `${slug} paragraph indent at ${width}px`);
        const comments = page.locator(".page__comments");
        if (await comments.count()) {
          await comments.evaluate(node => node.scrollIntoView({ block: "center" }));
          await screenshot("editorial-article-end-" + slug + "-" + width);
        }
      }
    }
    await goto("/about/");
    assert.deepEqual(await page.locator(".fr-about-contacts a").evaluateAll(links => links.map(link => link.getAttribute("href"))),
      ["mailto:facereader@witbacon.com", "https://x.com/", "https://facebook.com/", "https://linkedin.com/"]);
    for (const language of ["en", "zh"]) {
      await selectUiLanguage(page, language);
      const inactive = page.locator(".fr-about-body [data-fr-i18n-block][hidden]");
      assert.ok(await inactive.first().evaluate(node => node.inert && !node.getClientRects().length));
      await page.locator(".fr-about-toc summary").click();
      assert.ok(await page.locator(".fr-about-toc a:visible").evaluateAll(links => links.every(link => {
        const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
        return target && !target.closest("[hidden]");
      })));
      await page.locator(".fr-about-toc summary").click();
    }
    await page.setViewportSize({ width: 1440, height: 1050 });
    await goto("/about/");
    const aside = page.locator(".fr-about-aside");
    const aboutChapter = page.locator(".fr-about-toc a:visible").nth(2);
    const fragment = await aboutChapter.getAttribute("href");
    await aboutChapter.click();
    await page.waitForFunction(href => [...document.querySelectorAll(".fr-about-toc [aria-current='location']")]
      .some(link => link.getAttribute("href") === href), fragment);
    const layout = await aside.evaluate(element => {
      const prose = document.querySelector(".fr-about-prose").getBoundingClientRect();
      const box = element.getBoundingClientRect();
      return [prose.width, box.width, box.left - prose.right, getComputedStyle(element).position, box.top];
    });
    assert.deepEqual(layout, [856, 288, 56, "sticky", 26]);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    assert.ok(await aside.evaluate(element => element.getBoundingClientRect().bottom <= document.querySelector("#footer").getBoundingClientRect().top));

    await goto(bySlug("NEV-nio"));
    assert.equal(await page.locator(".fr-article-series-rail").count(), 1);
    assert.equal(await page.locator(".fr-article-series-rail ol li").count(), 4);
    assert.equal(await page.locator(".page__related .grid__item").count(), 4);
    assert.equal(await page.locator(".fr-series-next,.fr-article-author").count(), 0);
    await page.setViewportSize({ width: 768, height: 1024 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 768, "NIO score card fits the compact reading column");
    await goto("/");
    for (const language of ["zh", "en"]) {
      await selectUiLanguage(page, language);
      const times = await page.locator(".fr-home-latest:visible .fr-posts-card__date").evaluateAll(nodes => nodes.map(node => node.dateTime));
      assert.equal(times.length, 8);
      assert.deepEqual(times, [...times].sort().reverse());
    }
    assert.deepEqual(errors, []);
    console.log("Mobile menu and modal keyboard controls, complete language-scoped archive filters, pagination, retry, real LCER evidence and article variants passed.");
  } finally {
    await context.close();
  }
}
