import {expect, test} from '@playwright/test';
import {goToNewPad} from 'ep_etherpad-lite/tests/frontend-new/helper/padHelper';

// Run this opt-in spec with ep_hljs.languages: ["html", "css", "javascript"].
// Existing default-picker specs continue to run with no configuration.
test('configured toolbar offers only the selected languages and persists JavaScript',
    async ({page}) => {
      await goToNewPad(page);
      const select = page.locator('#ep_hljs_select');
      await expect(select).toBeAttached();
      test.skip(await select.getAttribute('data-ep-hljs-filtered') === null,
          'Requires the documented opt-in language picker configuration');
      await expect(select.locator('option')).toHaveCount(5);
      await expect(select.locator('option')).toHaveText([
        'Auto-detect',
        'Off (no highlighting)',
        'HTML',
        'CSS',
        'JavaScript',
      ]);
      await expect(select).toHaveAttribute('aria-label', 'Syntax language');
      const nicePicker = page.locator('#ep_hljs_li .nice-select');
      await nicePicker.click();
      await expect(nicePicker.locator('.option[data-value="php"]')).toHaveCount(0);
      await expect(nicePicker.locator('.option[data-value="go"]')).toHaveCount(0);
      await nicePicker.locator('.option[data-value="javascript"]').click();
      await expect(select).toHaveValue('javascript');
      await page.waitForTimeout(1000);
      await page.reload();
      await expect(select).toHaveValue('javascript', {timeout: 10_000});
      // A listed mode remains selectable after reload.
      await nicePicker.click();
      await nicePicker.locator('.option[data-value="off"]').click();
      await expect(select).toHaveValue('off');
    });
