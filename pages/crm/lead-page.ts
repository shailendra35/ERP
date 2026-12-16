import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Page, expect } from '@playwright/test';

function nextMobileSequence(initialValue: string) {
  const outputDirectory = join(process.cwd(), 'playwright', '.cache');
  const counterFile = join(outputDirectory, 'lead-mobile-sequence.txt');
  mkdirSync(outputDirectory, { recursive: true });

  const savedValue = existsSync(counterFile)
    ? Number(readFileSync(counterFile, 'utf8'))
    : Number(initialValue);
  const currentValue = Number.isInteger(savedValue) && savedValue >= 100_000 && savedValue < 1_000_000
    ? savedValue
    : Number(initialValue);
  const nextValue = currentValue >= 999_999 ? 100_000 : currentValue + 1;

  writeFileSync(counterFile, String(nextValue), 'utf8');
  return String(nextValue).padStart(6, '0');
}

type LeadData = {
  firstName: string;
  middleName: string;
  lastName: string;
  email: string;
  mobileNo: string;
};

export class LeadPage {
  constructor(private readonly page: Page) {}

  // ----Navigation----
  async gotoLeadPage() {
    await this.page.goto(new URL('/desk/setup/lead', process.env.BASE_URL).toString());
  }

  async openLeadFromCommandBar() {
    await this.page.getByRole('button', { name: /search/i }).click();
    await this.page.getByRole('combobox', { name: /search or type a command/i }).fill('lead');
    await this.page.getByRole('link', { name: 'Lead List', exact: true }).first().click();
  }

  async openModule(moduleName: string) {
    await this.page.getByRole('link', { name: new RegExp(`^${moduleName}$`, 'i') }).first().click();
  }

  async clickAddLeadButton() {
    await this.page.getByRole('button', { name: 'Add Lead' }).click();
  }

  // ----Create Lead: fills the form only, does not save----
  async createLead(leadData: LeadData) {
    const uniqueEmail = `lead${Date.now()}@example.com`;
    const uniquePhone = `9861${nextMobileSequence(leadData.mobileNo)}`;

    await this.page
      .locator('form')
      .filter({ hasText: '__newname Lead Type' })
      .getByRole('combobox')
      .selectOption({ label: 'Business' });

    await this.page.locator('form').filter({ hasText: 'Organization Name Begin' }).getByRole('combobox').click();
    await this.page.getByRole('tabpanel', { name: 'Details' }).getByText('Testing Organisation', { exact: true }).click();

    // Expected close date: 30 days from today, built from LOCAL date parts
    // (toISOString() uses UTC, which is the previous day in Nepal before ~05:45)
    const closeDate = new Date();
    closeDate.setDate(closeDate.getDate() + 30);
    const yyyy = closeDate.getFullYear();
    const mm = String(closeDate.getMonth() + 1).padStart(2, '0');
    const dd = String(closeDate.getDate()).padStart(2, '0');
    const formattedCloseDate = `${yyyy}-${mm}-${dd}`;

    const datePicker = this.page.getByRole('application', { name: /Calendar/ });
    await this.page.locator('[data-fieldname="follow_up_date"] input').click();

    const adToggle = datePicker.getByRole('button', { name: 'AD', exact: true });
    if ((await adToggle.getAttribute('aria-pressed')) !== 'true') {
      await adToggle.click();
    }

    const targetDate = datePicker.getByRole('gridcell', {
      name: new RegExp(`AD ${formattedCloseDate}`),
    });
    for (let month = 0; month < 3 && (await targetDate.count()) === 0; month++) {
      await datePicker.getByRole('button', { name: 'Next month' }).click();
    }
    await targetDate.click();

    await this.page.locator('[data-fieldname="first_name"] input').fill(leadData.firstName);
    await this.page.locator('[data-fieldname="middle_name"] input').fill(leadData.middleName);
    await this.page.locator('[data-fieldname="last_name"] input').fill(leadData.lastName);
    await this.page.locator('[data-fieldname="email_id"] input').fill(uniqueEmail);
    await this.page.locator('[data-fieldname="mobile_no"] input').fill(uniquePhone);
    await this.page.locator('[data-fieldname="address1"] input').fill('Tripureshowr');

    const pincode = this.page.locator('[data-fieldname="pincode"] input');
    await pincode.fill('12345');
    await pincode.press('Tab'); // commit the last field so the Save click isn't swallowed

    return { email: uniqueEmail, mobile: uniquePhone };
  }


  async addProductItem(itemName: string, quantity: number) {
  const items = this.page.locator('[data-fieldname="custom_lead_items"]');
  await items.getByRole('button', { name: 'Add row', exact: true }).click();

  setTimeout(() => {}, 2000); // Wait for the row to be added

  const row = items.locator('.grid-body .grid-row').last();

  const itemInput = row.locator('input[data-fieldname="item_code"]');
  await itemInput.fill(itemName);
  await expect(this.page.getByRole('option', { name: itemName }).first()).toBeVisible();
  await itemInput.press('Enter');
  await expect(itemInput).toHaveValue(new RegExp(itemName));   // confirms the selection stuck
  // await row.locator('input[data-fieldname="item_code"]').fill(itemName);
  // await this.page.getByRole('option', { name: itemName }).first().click();

  const qtyInput = row.locator('input[data-fieldname="qty"]');
  const qtyStatic = row.locator('.grid-static-col[data-fieldname="qty"]');

  // The row may be in edit mode or collapsed after the item is selected; handle both.
  await expect(async () => {
    if (!(await qtyInput.isVisible())) {
      await qtyStatic.click({ timeout: 2000 });
    }
    await qtyInput.fill(quantity.toString(), { timeout: 2000 });
  }).toPass({ timeout: 15_000 });

  await qtyInput.press('Tab'); // commit so Rate and Amount recalculate
  await expect(row.locator('input[data-fieldname="amount"], .grid-static-col[data-fieldname="amount"]').first())
    .toContainText(/\d/); // optional: confirms the row recalculated
}


async addServiceItem(itemName: string, quantity: number) {
  const items = this.page.locator('[data-fieldname="custom_lead_items"]');
  await items.getByRole('button', { name: 'Add row', exact: true }).click();
  await this.page.getByRole('combobox').first().selectOption('Service');
  setTimeout(() => {}, 2000); // Wait for the row to be added

  const row = items.locator('.grid-body .grid-row').last();

  const itemInput = row.locator('input[data-fieldname="item_code"]');
  await itemInput.fill(itemName);
  await expect(this.page.getByRole('option', { name: itemName }).first()).toBeVisible();
  await itemInput.press('Enter');
  await expect(itemInput).toHaveValue(new RegExp(itemName));   // confirms the selection stuck
  // await row.locator('input[data-fieldname="item_code"]').fill(itemName);
  // await this.page.getByRole('option', { name: itemName }).first().click();

  const qtyInput = row.locator('input[data-fieldname="qty"]');
  const qtyStatic = row.locator('.grid-static-col[data-fieldname="qty"]');

  // The row may be in edit mode or collapsed after the item is selected; handle both.
  await expect(async () => {
    if (!(await qtyInput.isVisible())) {
      await qtyStatic.click({ timeout: 2000 });
    }
    await qtyInput.fill(quantity.toString(), { timeout: 2000 });
  }).toPass({ timeout: 15_000 });

  await qtyInput.press('Tab'); // commit so Rate and Amount recalculate
  await expect(row.locator('input[data-fieldname="amount"], .grid-static-col[data-fieldname="amount"]').first())
    .toContainText(/\d/); // optional: confirms the row recalculated
}




  // ----Save: returns the new lead's ID (e.g. CRM-LEAD-2026-00066)----
  async clickSaveButton() {
    const saveButton = this.page.getByRole('button', { name: 'Save', exact: true });
    await expect(saveButton).toBeEnabled();
    await saveButton.click();

    await expect(this.page).toHaveURL(/\/lead\/CRM-LEAD-\d+/, { timeout: 15000 });
    // Saved-form signal: these tabs only exist after the lead is saved
    await expect(this.page.getByRole('tab', { name: 'Connections' })).toBeVisible();

    return this.page.url().match(/CRM-LEAD-[\d-]+/)?.[0] ?? '';
  }

  async dismissDuplicateDialog() {
    const dialog = this.page.getByRole('dialog')
      .filter({ hasText: 'Possible duplicate found' });

    if (await dialog.isVisible()) {
      await dialog.getByRole('button').first().click();
      await expect(dialog).toBeHidden();
    }
  }

  async mandatoryFields(){
    await this.page.getByRole('button', {name: 'Save', exact: true}).click();
    const dialog = this.page.getByRole('heading', {name: 'Missing Fields'});
    await this.page.getByRole('button', {name:'Close'}).click();
  }

  async openItems(){
    await this.page.getByRole('tab', {name: 'Items', exact: true}).click();
    await this.page.getByRole('button',{name:'Add row', exact: true}).click();
  }
  
  async itemFieldValidation(itemName: string, quantity: number){
    const items = this.page.locator('[data-fieldname="items"]');
    const row = items.locator('.grid-body .grid-row').last();
    const itemInput = row.locator('input[data-fieldname="item_code"]');
    await itemInput.fill(itemName);
    await expect(this.page.getByRole('option', {name: itemName}). first()).toBeVisible();
    await itemInput.press('Enter');
    await expect(itemInput).toHaveValue(new RegExp(itemName));
  
    const qtyInput = row.locator('input[data-fieldname="qty"]');
    const qtyStatic = row.locator('.grid-static-col[data-fieldname="qty"]');
  }

  // In LeadPage.ts
  readonly msgDialog = this.page.locator('.msgprint-dialog'); // confirm the class in DevTools

  async expectMissingFields(expected: string[]) {
    await expect(this.msgDialog).toBeVisible();
    await expect(this.msgDialog.locator('.modal-title')).toContainText('Missing Fields');

    const items = this.msgDialog.locator('.modal-body ul li');
    await expect(items).toHaveCount(expected.length);        // exact number of missing fields

    const actual = (await items.allTextContents()).map(t => t.trim());
    expect([...actual].sort()).toEqual([...expected].sort()); // same fields, any order
  }

  async addExpectedCloseDate(daysFromToday: number) {
    const closeDate = new Date();
    closeDate.setDate(closeDate.getDate() + daysFromToday);
    const yyyy = closeDate.getFullYear();
    const mm = String(closeDate.getMonth() + 1).padStart(2, '0');
    const dd = String(closeDate.getDate()).padStart(2, '0');
    const formattedCloseDate = `${yyyy}-${mm}-${dd}`;
  }
  async save(){
    await this.page.getByRole('button',{name: 'Save', exact: true}).click();
  }
  async leadTypeisIndividual(){
    await this.page.locator('form').filter({ hasText: '__newname Lead Type' }).getByRole('combobox').selectOption('Individual');
  }
  async leadTypeisBusiness(){
  }
  async closeDialogue(){
    await this.page.getByRole('button', {name:'close'}).click();
  }

  async deleteRow(){
    await this.page.getByRole('checkbox').first().check();
    await this.page.getByRole('button', { name: 'Delete row' }).click();
  }

  async pastDateEntry(){
    await this.page.locator('form').filter({ hasText: 'status customer' }).getByRole('textbox').click();
    await this.page.locator('form').filter({ hasText: 'status customer' }).getByRole('textbox').fill('2083-08-25');
    await this.page.locator('.section-body > div:nth-child(2)').first().click();
    setTimeout(() => {}, 2000);
    await this.page.getByRole('button', { name: 'Save' }).click();
    
    setTimeout(() => {}, 15000);
  }

  async dateError(){
    await expect(this.page.locator('div').filter({hasText: 'Error'}).nth(4)).toBeVisible();
    const dialog = this.page.getByRole('dialog')
      .filter({ hasText: 'Follow Up Date must be today or a future date.' });
  }
  async clearDateField(){
    await this.page.locator('form').filter({ hasText: 'status customer' }).getByRole('textbox').click();
    await this.page.locator('form').filter({ hasText: 'status customer' }).getByRole('textbox').fill('');
  }
};