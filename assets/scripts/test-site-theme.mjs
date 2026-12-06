import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { selectUiLanguage } from "./browser-language.mjs";

const siteKey = "facereader.siteTheme.v1";
const readerKey = "facereader.readingPreferences.v1";
const article = "/社会杂论/Society-thosepeopleinchina/";
const classic = "rgb(246, 243, 236)";
const pine = "rgb(240, 242, 234)";

function contrast(first, second) {
  const luminance = color => {
    const rgb = color.match(/^rgb\((\d+), (\d+), (\d+)\)$/);
    assert.ok(rgb, `Expected opaque sRGB: ${color}`);
    return rgb.slice(1).map(value => Number(value) / 255)
      .map(channel => channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4)
      .reduce((sum, channel, index) => sum + channel * [.2126,.7152,.0722][index], 0);
  };
  const values = [luminance(first), luminance(second)].sort((a,b) => b - a);
  return (values[0] + .05) / (values[1] + .05);
}

export async function testSiteTheme({browser, base, output}) {
  const local = async (settings = {}) => {
    const context = await browser.newContext({timezoneId:"Asia/Taipei", reducedMotion:"reduce", ...settings});
    await context.route("**/*", route => new URL(route.request().url()).origin === base ? route.continue() : route.abort());
    return context;
  };
  const styles = (page, selector, property) => page.locator(selector).first().evaluate((node, key) => getComputedStyle(node)[key], property);
  const waitBackground = (page, selector, color) => page.waitForFunction(
    ({selector,color}) => getComputedStyle(document.querySelector(selector)).backgroundColor === color, {selector,color});
  const open = async (page, route = "/") => {
    const response = await page.goto(base + route);
    assert.equal(response.status(), 200, route);
  };
  const screenshot = (page, name) => page.screenshot({path:path.join(output, `site-theme-${name}.png`), animations:"disabled"});
  async function openPicker(page) {
    const trigger = page.locator(".fr-site-theme-toggle");
    if (!await trigger.isVisible()) await page.locator(".fr-menu-toggle").click();
    await trigger.click();
    assert.equal(await trigger.getAttribute("aria-expanded"), "true");
    return trigger;
  }
  async function choose(page, theme) {
    await openPicker(page);
    await page.locator(`[data-fr-site-theme-option="${theme}"]`).click();
    assert.equal(await page.locator("html").getAttribute("data-site-theme"), theme);
  }

  const context = await local({viewport:{width:1440,height:1050}});
  try {
    await context.addInitScript(() => {
      new PerformanceObserver(entries => {
        if (entries.getEntriesByName("first-contentful-paint").length) {
          window.siteThemeAtFirstPaint = document.documentElement.dataset.siteTheme;
        }
      }).observe({type:"paint", buffered:true});
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await open(page);
    assert.equal(await styles(page,"body","backgroundColor"),classic);
    const logo = await page.locator(".fr-brand-logo").first().getAttribute("src");
    const trigger = page.locator(".fr-site-theme-toggle");
    await trigger.focus();
    await page.keyboard.press("Enter");
    assert.equal(await page.locator("[data-fr-site-theme-option=classic]").evaluate(node => node === document.activeElement),true);
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    assert.equal(await page.locator("html").getAttribute("data-site-theme"),"pine");
    assert.equal(await trigger.evaluate(node => node === document.activeElement),true);
    assert.match(await page.locator(".fr-site-theme-status").textContent(),/保存松墨/);
    assert.equal(await page.evaluate(key => localStorage.getItem(key), siteKey),"pine");
    assert.equal(await styles(page,"body","backgroundColor"),pine);
    assert.equal(await page.locator(".fr-brand-logo").first().getAttribute("src"),logo);
    assert.equal(await styles(page,".fr-brand-logo","filter"),"none");
    await openPicker(page);
    await page.keyboard.press("ArrowDown");
    const optionFocus = contrast(await styles(page,"#site-theme-options :focus-visible","outlineColor"),await styles(page,"#site-theme-options","backgroundColor"));
    assert.ok(optionFocus >= 3, `Theme option focus: ${optionFocus}`);
    await screenshot(page,"selector-desktop");
    await page.keyboard.press("Escape");
    assert.equal(await trigger.getAttribute("aria-expanded"),"false");
    assert.equal(await trigger.evaluate(node => node === document.activeElement),true);
    await openPicker(page);
    await page.locator(".fr-home-head h1").click();
    assert.equal(await trigger.getAttribute("aria-expanded"),"false");

    const cold = await context.newPage();
    const cdp = await context.newCDPSession(cold);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled",{cacheDisabled:true});
    await cold.route("**/main.css?*", async route => {
      // Force a cold stylesheet fetch while the blocking preference script runs.
      const response = await route.fetch();
      await route.fulfill({response});
    });
    await open(cold,"/research/");
    await cold.waitForFunction(() => window.siteThemeAtFirstPaint !== undefined);
    assert.equal(await cold.evaluate(() => window.siteThemeAtFirstPaint),"pine");
    await cold.close();

    await selectUiLanguage(page,"en");
    assert.match(await trigger.innerText(),/Pine/);
    await open(page,"/research/");
    const ratios = {
      body:contrast(await styles(page,"body","color"),await styles(page,"body","backgroundColor")),
      heading:contrast(await styles(page,"h1","color"),await styles(page,"body","backgroundColor")),
      navigation:contrast(await styles(page,".fr-primary-nav a[aria-current]","color"),await styles(page,".fr-primary-nav a[aria-current]","backgroundColor")),
      themeControl:contrast(await styles(page,".fr-site-theme-toggle","borderTopColor"),await styles(page,".fr-site-theme-toggle","backgroundColor")),
      optionFocus,
      chartPrimary:contrast(await styles(page,".fr-chart-track span","backgroundColor"),await styles(page,".fr-chart-track","backgroundColor")),
      chartSecondary:contrast(await styles(page,".fr-chart-values > div:nth-child(even) .fr-chart-track span","backgroundColor"),await styles(page,".fr-chart-track","backgroundColor"))
    };
    for (const [role,value] of Object.entries(ratios)) assert.ok(value >= (['body','heading','navigation'].includes(role) ? 4.5 : 3), `${role}: ${value}`);
    await open(page,"/THIRD_PARTY_NOTICES/");
    assert.equal(await styles(page,".fr-notices__version","borderTopWidth"),"1px");
    await choose(page,"classic");
    assert.equal(await styles(page,".fr-notices__version","borderTopWidth"),"1px");
    await choose(page,"pine");

    await page.evaluate(key => localStorage.setItem(key, JSON.stringify({font:"sans",englishFont:"arial",size:"large"})), readerKey);
    await open(page,article);
    assert.equal(await styles(page,".page__content","color"),"rgb(41, 51, 46)");
    const settings = page.locator("#reading-settings");
    await page.locator("[data-fr-open-reading]").click();
    const readerTheme = settings.locator('[name="reading-theme"]');
    assert.equal(await readerTheme.inputValue(),"follow");
    assert.equal(await settings.locator('[name="reading-size"]:checked').inputValue(),"large");
    assert.equal(await settings.locator('[name="reading-font"]:checked').inputValue(),"sans");
    await readerTheme.selectOption("sunrise");
    await waitBackground(page,".fr-reading-preview",classic);
    assert.equal(await styles(page,".page__content","color"),"rgb(41, 51, 46)");
    await screenshot(page,"reading-preview");
    await settings.locator('[type="submit"]').click();
    await waitBackground(page,".page__content",classic);
    assert.equal(await styles(page,".masthead","backgroundColor"),pine);
    const storedReader = await page.evaluate(key => localStorage.getItem(key),readerKey);
    assert.deepEqual(JSON.parse(storedReader),{size:"large",font:"sans",englishFont:"arial",theme:"sunrise"});
    await choose(page,"classic");
    await choose(page,"pine");
    assert.equal(await page.evaluate(key => localStorage.getItem(key),readerKey),storedReader);
    await page.reload();
    assert.equal(await styles(page,".page__content","backgroundColor"),classic);
    assert.equal(await styles(page,".masthead","backgroundColor"),pine);
    await screenshot(page,"pine-sunrise");
    await page.evaluate(() => window.scrollTo(0,600));
    const readingPosition = await page.evaluate(() => scrollY);
    await trigger.evaluate(button => button.click());
    await page.locator("[data-fr-site-theme-option=classic]").evaluate(button => button.click());
    assert.equal(await page.evaluate(() => scrollY),readingPosition);
    await choose(page,"pine");
    await page.locator("[data-fr-open-reading]").click();
    await readerTheme.selectOption("follow");
    await settings.locator(".fr-reading-dialog__footer [data-fr-close-reading]").click();
    assert.equal(await styles(page,".page__content","backgroundColor"),classic);
    await page.setViewportSize({width:360,height:800});
    await open(page);
    await openPicker(page);
    await screenshot(page,"selector-mobile");
    assert.ok(await page.locator("#site-theme-options").evaluate(element => {
      const {left,right} = element.getBoundingClientRect();
      return left >= 0 && right <= innerWidth;
    }));
    await page.keyboard.press("Escape");
    assert.equal(await page.locator(".fr-menu-toggle").getAttribute("aria-expanded"),"true");
    await page.keyboard.press("Escape");
    assert.equal(await page.locator(".fr-menu-toggle").getAttribute("aria-expanded"),"false");
    assert.deepEqual(errors, []);
    await fs.writeFile(path.join(output,"site-theme-contrast.json"),JSON.stringify(ratios,null,2));
  } finally { await context.close(); }

  for (const blocked of [false,true]) {
    const context = await local();
    try {
      await context.addInitScript(({blocked,siteKey}) => {
        if (blocked) Object.defineProperty(window,"localStorage",{get() { throw new Error("Storage denied"); }});
        else localStorage.setItem(siteKey,"unsupported");
      },{blocked,siteKey});
      const page = await context.newPage();
      await open(page);
      assert.equal(await styles(page,"body","backgroundColor"),classic);
      if (blocked) {
        await choose(page,"pine");
        assert.match(await page.locator(".fr-site-theme-status").textContent(),/当前页面/);
        await page.reload();
        assert.equal(await styles(page,"body","backgroundColor"),classic);
      }
    } finally { await context.close(); }
  }
  console.log("Classic/Pine keyboard, contrast, cold paint, persistence, bilingual and independent Sunrise reading checks passed.");
}
