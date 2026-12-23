/** Activate a desktop control through the visible UI (legacy or tabbed menu). */
async function clickDesk(page, selector) {
  const button = page.locator(selector);
  if (!(await button.isVisible())) {
    const toggle = page.locator('.desk-menu-toggle');
    if (await toggle.isVisible()) {
      if (!(await page.locator('#deskMenu').isVisible())) await toggle.click();
      const tabId = await button.evaluate(el => el.closest('[role=tabpanel]')?.getAttribute('aria-labelledby'));
      if (tabId) await page.locator('#' + tabId).click();
    } else if (await page.locator('#moreControls').isVisible()) {
      await page.locator('#moreControls').click();
    }
  }
  await button.click();
}
module.exports = { clickDesk };
