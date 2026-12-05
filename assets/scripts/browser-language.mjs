export async function selectUiLanguage(page, language) {
  const option = page.locator(`[data-fr-ui-lang-option="${language}"]`);
  if (!(await option.isVisible())) await page.locator(".fr-menu-toggle").click();
  await option.click();
}
