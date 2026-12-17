import { Page, expect } from '@playwright/test';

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