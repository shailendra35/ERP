import { Page, Locator, expect } from '@playwright/test';

// export async function pickDate(page: Page, fieldname: string, daysFromToday: number) {
//   // Build the target date from LOCAL date parts (toISOString uses UTC and can be a day off in Nepal)
//   const target = new Date();
//   target.setDate(target.getDate() + daysFromToday);
//   const yyyy = target.getFullYear();
//   const mm = String(target.getMonth() + 1).padStart(2, '0');
//   const dd = String(target.getDate()).padStart(2, '0');
//   const formatted = `${yyyy}-${mm}-${dd}`;

//   // The field name decides WHICH date box opens the calendar
//   await page.locator(`.frappe-control[data-fieldname="${fieldname}"] input`).filter({ visible: true }).first().click();

//   const calendar = page.getByRole('application', { name: /Calendar/ });
//   const adToggle = calendar.getByRole('button', { name: 'AD', exact: true });
//   if ((await adToggle.getAttribute('aria-pressed')) !== 'true') {
//     await adToggle.click();
//   }

//   const day = calendar.getByRole('gridcell', { name: new RegExp(`AD ${formatted}`) });
//   for (let i = 0; i < 12 && (await day.count()) === 0; i++) {
//     await calendar.getByRole('button', { name: 'Next month' }).click();
//   }
//   await expect(day).toBeVisible();
//   await day.click();
// }

export async function pickDate(page: Page, fieldname: string, daysFromToday: number) {
  // Negative numbers go into the past: -40 = 40 days ago, 30 = 30 days ahead
  const target = new Date();
  target.setDate(target.getDate() + daysFromToday);
  const yyyy = target.getFullYear();
  const mm = String(target.getMonth() + 1).padStart(2, '0');
  const dd = String(target.getDate()).padStart(2, '0');
  const formatted = `${yyyy}-${mm}-${dd}`;

  // How many months the target is from the current month, and which arrow to use
  const now = new Date();
  const monthsAway =
    (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth());
  const arrow = monthsAway < 0 ? 'Previous month' : 'Next month';

  await page
    .locator(`.frappe-control[data-fieldname="${fieldname}"] input`)
    .filter({ visible: true })
    .first()
    .click();

  const calendar = page.getByRole('application', { name: /Calendar/ });
  const adToggle = calendar.getByRole('button', { name: 'AD', exact: true });
  if ((await adToggle.getAttribute('aria-pressed')) !== 'true') {
    await adToggle.click();
  }

  const day = calendar.getByRole('gridcell', { name: new RegExp(`AD ${formatted}`) });
  for (let i = 0; i < Math.abs(monthsAway) + 2 && (await day.count()) === 0; i++) {
    await calendar.getByRole('button', { name: arrow }).click();
  }
  await expect(day).toBeVisible();
  await day.click();
}

export async function expectMissingFields(page: Page, expected: string[], close = true) {
  const dialog = page
    .getByRole('dialog')
    .filter({ has: page.getByRole('heading', { name: 'Missing Fields' }) });

  await expect(dialog).toBeVisible();

  const items = dialog.getByRole('listitem');
  await expect(items).toHaveCount(expected.length);          // waits for the list, then checks the count

  const actual = (await items.allTextContents()).map(t => t.trim());
  expect([...actual].sort()).toEqual([...expected].sort());  // same fields, any order

  if (close) {
    await dialog.getByRole('button', { name: 'Close' }).click();
    await expect(dialog).toBeHidden();
  }
}

// helpers/frappe.ts
export async function expectMissingFieldsStr(
  page: Page,
  keywords: string[],
  { strict = true, close = true } = {},
) {
  const dialog = page
    .getByRole('dialog')
    .filter({ has: page.getByRole('heading', { name: 'Missing Fields' }) });
  await expect(dialog).toBeVisible();

  const items = dialog.getByRole('listitem');
  await expect(items.first()).toBeVisible();               // the list has rendered

  for (const word of keywords) {
    await expect(items.filter({ hasText: word }).first()).toBeVisible();
  }

  if (strict) {
    await expect(items).toHaveCount(keywords.length);      // nothing else is missing
  }

  if (close) {
    await dialog.getByRole('button', { name: 'Close' }).click();
    await expect(dialog).toBeHidden();
  }
}

export async function expectMissingFieldsStr1(
  page: Page,
  keywords: string[],
  { strict = true, close = true } = {},
) {
  const dialog = page
    .getByRole('dialog')
    .filter({ has: page.getByRole('heading', { name: 'Missing Values Required' }) });
  await expect(dialog).toBeVisible();

  const items = dialog.getByRole('listitem');
  await expect(items.first()).toBeVisible();               // the list has rendered

  for (const word of keywords) {
    await expect(items.filter({ hasText: word }).first()).toBeVisible();
  }

  if (strict) {
    await expect(items).toHaveCount(keywords.length);      // nothing else is missing
  }

  if (close) {
    await dialog.getByRole('button', { name: 'Close' }).click();
    await expect(dialog).toBeHidden();
  }
}

// export async function expectMessageDialog(
//   page: Page,
//   message: string | RegExp,
//   options: { title?: string; close?: boolean } = {},
// ) {
//   const { title = 'Message', close = true } = options;

//   const dialog = page
//     .getByRole('dialog')
//     .filter({ has: page.getByRole('heading', { name: title, exact: true }) })
//     .last(); // Frappe can stack dialogs; check the topmost

//   await expect(dialog).toBeVisible();
//   await expect(dialog).toContainText(message);

//   if (close) {
//     await dialog.getByRole('button', { name: 'Close' }).click();
//     await expect(dialog).toBeHidden();
//   }
// }

export async function expectMessageDialog(
  page: Page,
  message: string | RegExp,
  options: { title?: string; close?: boolean } = {},
) {
  const { title = 'Message', close = true } = options;

  const dialog = page
    .getByRole('dialog')
    .filter({ has: page.getByRole('heading', { name: title, exact: true }) })
    .last();

  await expect(dialog).toBeVisible();
  // Passes if the dialog contains your text anywhere; the rest is ignored
  await expect(dialog.getByText(message).first()).toBeVisible();

  if (close) {
    await dialog.getByRole('button', { name: 'Close' }).click();
    await expect(dialog).toBeHidden();
  }
}

export async function expectErrorDialog(
  page: Page,
  message: string | RegExp,
  options: { title?: string; close?: boolean } = {},
) {
  const { title = 'Error', close = true } = options;

  const dialog = page
    .getByRole('dialog')
    .filter({ has: page.getByRole('heading', { name: title, exact: true }) })
    .last();

  await expect(dialog).toBeVisible();
  // Passes if the dialog contains your text anywhere; the rest is ignored
  await expect(dialog.getByText(message).first()).toBeVisible();

  if (close) {
    await dialog.getByRole('button', { name: 'Close' }).click();
    await expect(dialog).toBeHidden();
  }
}

export async function itemFields(
  itemName: string,
  quantity: number,
  rate: number,
  page: Page
  ){
  const items = page.locator('[data-fieldname="items"]').filter({ visible: true }).first();
  if ((await items.locator('.grid-body .grid-row').count()) === 0) {
    await items.getByRole('button', { name: 'Add row', exact: true }).click();
  }
  const row = items.locator('.grid-body .grid-row').last();
  const itemInput = row.locator('input[data-fieldname="item_code"]');
  const itemCell = row.locator('.grid-static-col[data-fieldname="item_code"]');

// Retry the whole pick: if the form redraws mid-way, the dropdown closes
// and the cell turns back into plain text
  await expect(async () => {
  if (!(await itemInput.isVisible())) await itemCell.click({ timeout: 2000 });
  await itemInput.fill('');                        // start clean on each attempt
  await itemInput.fill(itemName, { timeout: 2000 });
  await expect(page.getByRole('option', { name: itemName }).first()).toBeVisible({ timeout: 3000 });
  await itemInput.press('Enter');
  await expect(itemInput).toHaveValue(new RegExp(itemName), { timeout: 2000 });
}).toPass({ timeout: 20000 });

  await fillGridCell(row, 'qty', String(quantity));
  await fillGridCell(row, 'rate', String(rate));
}

export async function fillGridCell(row: Locator, fieldname: string, value: string) {
  const input = row.locator(`input[data-fieldname="${fieldname}"]`);
  const cell = row.locator(`.grid-static-col[data-fieldname="${fieldname}"]`);

  // Retry, because choosing an item makes the row redraw and can wipe a value typed too early
  await expect(async () => {
    if (!(await input.isVisible())) await cell.click({ timeout: 2000 });
    await input.fill(value, { timeout: 2000 });
    await expect(input).toHaveValue(value, { timeout: 2000 });
  }).toPass({ timeout: 15000 });

  await input.press('Tab');   // commit so the amount recalculates
}

export async function ignorePopup(page: Page) {
  const popup = page
    .getByRole('dialog')
    .filter({ has: page.getByRole('heading', { name: 'Confirm' }) });

  try {
    await popup.waitFor({ state: 'visible', timeout: 5000 });
  } catch {
    return; // popup didn't appear this run
  }
  await popup.getByRole('button', { name: 'Close' }).click();
  await expect(popup).toBeHidden();
}

export type AccountingDimensions = {
  pop?: string;
  branch?: string;
  location?: string;
};

export const DEFAULT_DIMENSIONS: Required<AccountingDimensions> = {
  pop: '00000',
  branch: 'Head Office',
  location: 'Head Office : Floor 1 : Lane 1',
};

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Fill one Link field (typeahead) and confirm the selection stuck
export async function selectLinkField(page: Page, fieldname: string, value: string) {
  const control = page
    .locator(`.frappe-control[data-fieldname="${fieldname}"]`)
    .filter({ visible: true })
    .first();
  const input = control.locator('input').first();

  await input.fill(value);   // no click: overlays can't block a fill

  // Look for the option inside this field's own dropdown, not any open one on the page
  const option = control.getByRole('option').filter({ hasText: value }).first();
  await expect(option).toBeVisible();
  await option.click();

  await expect(input).toHaveValue(new RegExp(escapeRegExp(value)));

  await input.blur();                                     // lets Frappe close the list
  await expect(control.getByRole('listbox')).toBeHidden(); // next field is now unobstructed
}

// Fill POP / Branch / Location; pass only the ones you need, or override the values
export async function fillAccountingDimensions(
  page: Page,
  dims: AccountingDimensions = DEFAULT_DIMENSIONS,
) {
  // Expand the section if it is collapsed on this form
  const firstField = page.locator('.frappe-control[data-fieldname="pop"] input').first();
  if (!(await firstField.isVisible())) {
    await page.getByText('Accounting Dimensions', { exact: true }).click();
  }

  for (const [fieldname, value] of Object.entries(dims)) {
    if (value) await selectLinkField(page, fieldname, value);
  }
}