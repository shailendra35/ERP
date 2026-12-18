import {Page, expect} from '@playwright/test';
import { expectErrorDialog, fillAccountingDimensions, pickDate, itemFields } from '../../helpers/erp';

export class SalesOrderPage {
  constructor(public page: Page) {}

  async createFromQuotation() {
    await this.page.getByRole('button', { name: 'Create', exact: true }).click();
    await this.page.getByRole('menuitem', { name: 'Sales Order', exact: true }).click();
    await expect(this.page.getByRole('navigation', { name: 'Breadcrumb' }).getByText('New Sales Order')).toBeVisible();
  }

  async openSalesOrderPageERP(){
    await this.page.locator('a').filter({ hasText: 'Search' }).click();
    //await this.page.getByRole('button', { name: /search/i }).click();
    await this.page.getByRole('combobox', { name: /search or type a command/i }).fill('Sales Order');
    await this.page.getByRole('link', { name: 'Sales Order List', exact: true }).first().click();
    setTimeout(() => {}, 5000);
  }
  async openSalesOrderPagefromSearch(){
    await this.page.getByRole('button', { name: /search/i }).click();
    await this.page.getByRole('combobox', { name: /search or type a command/i }).fill('Sales Order');
    await this.page.getByRole('link', { name: 'Sales Order List', exact: true }).first().click();
    setTimeout(() => {}, 5000);
  }

  async clickAddSalesOrder(){
    await this.page.getByRole('button', {name: 'Add Sales Order', exact: true}).click();
  }

  async clickSaveButton(){
    await this.page.getByRole('button', {name: 'Save', exact: true}).click();
  }

  async convertQuotationToSalesOrder(){
    await this.page.getByRole('button', {name: 'Create', exact: true}).click();
    await this.page.getByRole('menuitem', { name: 'Create Sales Order' }).click();
    await this.page.getByRole('button', { name: 'Yes' }).click();
  }

  async clickSubmitButton() {
    await this.page.getByRole('button', { name: 'Submit' }).click();
    await this.page.getByRole('button', { name: 'Yes' }).click();
    await this.page.waitForTimeout(2000);
  }

  async pastRequiredDate(){
    await pickDate(this.page, 'delivery_date', -10);
    await expectErrorDialog(this.page, 'Delivery Date must be today or a future date.');
    await pickDate(this.page, 'delivery_date', 20 )
  }

  async addTestCustomer(value: string){
  const input = this.page
    .locator('.frappe-control[data-fieldname="customer"] input')
    .filter({ visible: true })
    .first();

  await input.click();
  await input.fill(value);
  await expect(this.page.getByRole('option', { name: value }).first()).toBeVisible();
  await input.press('Enter');
  await expect(input).toHaveValue(value);
  }

  async ItemFieldValidation(){
    await itemFields('PRO-MOB-001', 2, 500, this.page);
  }
  
  async ItemQtyValueIsNegative(){
    await this.page.getByRole('button', {name:'Save', exact: true}).click();
    await expectErrorDialog(this.page,'Incorrect value:Grand Total must be >= 0.0');
  }

  async selectAccountingDimension() {
    await fillAccountingDimensions(this.page);                       // the defaults
  }
};