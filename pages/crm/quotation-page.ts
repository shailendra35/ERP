import { Page, Locator, expect } from '@playwright/test';
import { expectMissingFieldsStr, expectMissingFieldsStr1, pickDate } from '../../helpers/erp';

export class QuotationPage {
  constructor(public page: Page) {}

  // async convertOpportunityToQuotation() {
  //   const createButton = this.page.getByRole('button', { name: 'Create', exact: true });
  //   setTimeout(() => {}, 2000); // Wait for the create action to complete
  //   const quotationItem = this.page.getByRole('menuitem', { name: 'Quotation', exact: true });

  //   // Open the menu only if it isn't already open
  //   if (!(await quotationItem.isVisible())) {
  //     await createButton.click();
  //   }

  //   await quotationItem.click();
  //   await expect(
  //     this.page.getByRole('navigation', { name: 'Breadcrumb' }).getByText('New Quotation'),
  //   ).toBeVisible();
  // }

  async convertOpportunityToQuotation(){
    await this.page.waitForTimeout(2000);
    await this.page.reload();
    await this.page.getByRole('button', {name: 'Create', exact: true}).click();
    await this.page.waitForTimeout(2000);
    await this.page.getByRole('menuitem', {name:'Quotation', exact: true}). click()
  }

  /*async convertOpportunityToQuotation() {
    const createButtonQT = this.page.getByRole('button', { name: 'Create' });
    await createButtonQT.click();
    await this.page.getByRole('menuitem', { name: 'Quotation' }).click();
    await expect(
      this.page.getByRole('navigation', { name: 'Breadcrumb' }).getByText('New Quotation'),
    ).toBeVisible();
  }*/

private async activateCell(row: Locator, fieldname: string) {
  const input = row.locator(`input[data-fieldname="${fieldname}"]`);
  if (!(await input.isVisible())) {
    await row.locator(`.grid-static-col[data-fieldname="${fieldname}"]`).click();
  }
  await expect(input).toBeVisible();
  return input;
}

async openWorkflowAction(name: string, timeout = 60_000) {
  const actions = this.page.getByRole('button', { name: 'Actions', exact: true });
  const item = this.page.getByRole('menuitem', { name, exact: true });

  // Reload and open the menu until the action shows up (the state change may lag)
  await expect(async () => {
    await this.page.reload();
    await actions.click({ timeout: 3000 });
    await expect(item).toBeVisible({ timeout: 3000 });
  }).toPass({ timeout, intervals: [2000, 3000, 5000] });

  return item; // the menu is open and the item is visible
}


async addItem(itemName: string, quantity: number) {
  const items = this.page.locator('[data-fieldname="items"]');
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

async ignorePopup() {
  const popup = this.page
    .getByRole('dialog')
    .filter({ has: this.page.getByRole('heading', { name: 'Opportunity Updated' }) });

  try {
    await popup.waitFor({ state: 'visible', timeout: 5000 });
  } catch {
    return; // popup didn't appear this run
  }
  await popup.getByRole('button', { name: 'Close' }).click();
  await expect(popup).toBeHidden();
}

  async addQuotationTemplate(){
    await this.page.locator('.frappe-control').filter({ hasText: 'Quotation Template' }).locator('input').fill('Dataworld Quotation Template');
    await this.page.getByRole('option', { name: 'Dataworld Quotation Template' }).click();
  }

  async clickSaveButton() {
    await this.page.getByRole('button', { name: 'Save' }).click();
    setTimeout(() => {}, 2000);
  }

  async clickSubmitButton() {
    await this.page.getByRole('button', {name: 'Actions', exact: true}).click();
    await this.page.getByRole('menuitem', { name: 'Submit' }).click();
    setTimeout(() => {}, 2000); // Wait for the submission to process 
  }

async sendToCustomer() {
  await this.page.getByRole('button', { name: 'Actions', exact: true }).click();
  await this.page.getByRole('menuitem', { name: 'Send to Customer', exact: true }).click();

  const dialog = this.page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(dialog).toBeHidden();
}

async approvedByCustomer() {
  const item = await this.openWorkflowAction('Approved by Customer');
  await item.click();

  const dialog = this.page.getByRole('dialog').filter({ hasText: 'Approved by Customer' });
  await dialog.getByRole('textbox').fill('Approved');
  await dialog.getByRole('button', { name: 'Submit' }).click();
  await expect(dialog).toBeHidden();
}

async emptyRemarks() {
  const item = await this.openWorkflowAction('Approved by Customer');
  await item.click();

  const dialog = this.page.getByRole('dialog').filter({ hasText: 'Approved by Customer' });
  await dialog.getByRole('textbox').fill('');
  await dialog.getByRole('button', { name: 'Submit' }).click();
  await expectMissingFieldsStr1(this.page, ['Remarks']);
}
  async openQuotation(){
    await this.page.locator('a').filter({ hasText: 'Search' }).click();
    //await this.page.getByRole('button', { name: /search/i }).click();
    await this.page.getByRole('combobox', { name: /search or type a command/i }).fill('Quotation');
    await this.page.getByRole('link', { name: 'Quotation List', exact: true }).first().click();
    setTimeout(() => {}, 5000);
  }
  async addQuotation(){
    await this.page.getByRole('button', {name: 'Add Quotation', exact: true}).click();
  }
  async missingFieldError(){
    const dialog = this.page.getByRole('heading', {name: 'Missing Fields'});
    await this.page.getByRole('button', {name:'Close'}).click();
  }

  async dateValidation(){
    const dateToday = new Date();
    dateToday.setDate(dateToday.getDate()-10);
    const yyyy = dateToday.getFullYear();
    const mm = String(dateToday.getMonth()-1).padStart(2, '0');
    const dd = String(dateToday.getDate()).padStart(2, '0');
    const formattedDateToday = `${yyyy}-${mm}-${dd}`;

    const datePicker = this.page.getByRole('application', {name: /Calendar/ });
    await this.page.locator('[data-fieldname="date"] input').click();

    const adToggle = datePicker.getByRole('button', { name: 'AD', exact: true });
    if ((await adToggle.getAttribute('aria-pressed')) !== 'true') {
      await adToggle.click();
    }

    const targetDate = datePicker.getByRole('gridcell', {
      name: new RegExp(`AD ${formattedDateToday}`),
    });
    for (let month = 0; month > 3 && (await targetDate.count()) === 0; month--) {
      await datePicker.getByRole('button', { name: 'Previous month' }).click();
    }
    await targetDate.click();}

  async pastDate(){
    await pickDate(this.page, 'transaction_date', -1);
  }
  async validDate(){
    await pickDate( this.page, 'transaction_date', 0);
  }

  async pastTillDate(){
    await pickDate(this.page, 'valid_till', -50);
  }

  async validTillDate(){
    await pickDate( this.page, 'valid_till', 7);
  }

  async clearValidTillField(){
    await this.page.getByRole('textbox').nth(1).click();
    await this.page.getByRole('textbox').nth(1).fill('');
    await this.page.getByText('Details Address & Contact').click();
  }

  async getLead( leadID: string){
    //const form = this.page.locator('.form-layout');

    // const quotationTo = this.page.getByRole('combobox').nth(2);
    //this.page.locator('input[data-fieldname="quotation_to"]');
    // if ((await quotationTo.inputValue()) !== 'Lead') {
    //   await quotationTo.fill('Lead');
    //   await this.page.getByRole('option', { name: 'Lead', exact: true }).click();
    // }

    const lead = this.page.getByRole('combobox').nth(2);  
    // this.page.locator('input[data-fieldname="party_name"]').locator('input[data-doctype="Quotation"]');
    await lead.click();
    await lead.fill(leadID);
    await this.page.getByRole('option', {name: leadID}).click();
    await expect(lead).toHaveValue(leadID);
    await this.page.getByText('Details Address & Contact').click();
  }

  async removeRow(){
    await this.page.getByRole('checkbox').first().check();
    await this.page.getByRole('button', {name: 'Delete Row'}).click();
  }

  async clearDateField(){
    await this.page.getByRole('textbox').first().click();
    await this.page.getByRole('textbox').first().fill('');
    await this.page.getByText('Details Address & Contact').click();
  }
  async mandatoryFields(){
    await expectMissingFieldsStr( this.page, [
      'Lead',
      'Item Code',
      'Item Name',
      'UOM',
      'UOM Conversion Factor'
    ]);
  }
  async convertLeadtoQuotation(){

  }
}

function timeout(arg0: number) {
  throw new Error('Function not implemented.');
}