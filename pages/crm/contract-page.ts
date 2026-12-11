import {Page, Locator, expect} from '@playwright/test';

export class ContractPage {
  constructor(public page: Page) {}

  async contractFromQuotation(){
    await this.page.getByRole('button', {name: 'Create', exact: true}).click();
    await this.page.getByRole('menuitem', {name: 'Contract', exact: true}).click();
    const createContract = this.page.getByRole('dialog');
    await createContract.getByRole('button', {name: 'Create Contract', exact: true}).click();
  }
  async contractTemplate(){
    await this.page.locator('form').filter({ hasText: 'Contract Template Begin' }).getByRole('combobox').click();
    await this.page.getByTitle('DW Contract Template').click();
  }

  async fillEndDate(){

    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 1);
    const yyyy = endDate.getFullYear();
    const mm = String(endDate.getMonth() + 1).padStart(2, '0');
    const dd = String(endDate.getDate()).padStart(2, '0');
    const formattedDate = `${yyyy}-${mm}-${dd}`;

    const datePicker = this.page.getByRole('application', { name: /Calendar/ });
    //await this.page.locator('.frappe-control[data-fieldname="required_by"] input').first().click();
    await this.page.locator('label').filter({hasText: 'End Date'});
    await this.page.locator('form').filter({ hasText: 'End Date end_date'}).getByRole('textbox').click();
    const adToggle = datePicker.getByRole('button', { name: 'AD', exact: true });
    if ((await adToggle.getAttribute('aria-pressed')) === 'false') {
        await adToggle.click();
    }

    const targetDate = datePicker.getByRole('gridcell', {
        name: new RegExp(`AD ${formattedDate}`),
    });
    for (let month = 0; month < 3 && (await targetDate.count()) === 0; month++) {
        await datePicker.getByRole('button', { name: 'Next Month' }).click();
    }
    await expect(targetDate).toBeVisible();
    await targetDate.click();
  }

  async clickSave(){
    await this.page.getByRole('button', {name:'Save', exact: true}).click();
  }

  async clickSubmitfromAction(){
    await this.page.getByRole('button', {name:'Action'}).click();
    await this.page.getByRole('menuitem', {name:'Submit', exact: true}).click();
  }

  async approve(){
    await this.page.getByRole('button', {name: 'Action'}).click();
    await this.page.getByRole('menuitem', {name:'Approve'}).click();
  }

  async sendToCustomer(){
    await this.page.getByRole('button', {name:'Actions'}).click();
    await this.page.getByRole('menuitem', {name:'Send to Customer'}).click();
    await this.page.getByRole('button', {name:'Send', exact: true}).click();
  }

  async approvedByCustomer(){
    await this.page.getByRole('button', {name: 'Actions', exact: true}).click();
    setTimeout(() => {}, 2000); // Wait for the actions menu to open
    await this.page.getByRole('menuitem', { name: 'Approved by Customer' }).click();
    await this.page.getByRole('textbox').fill('Approved');
    await this.page.getByRole('button', { name: 'Submit' }).click();
  }

  async sign(){
    await this.page.getByRole('button', {name: 'Action'}).click();
    await this.page.getByRole('menuitem', {name: 'Sign'}).click();
    await this.page.getByRole('checkbox', {name: 'Signed'}).check();
    await this.page.getByRole('textbox').first().click();
    await this.page.getByRole('textbox').first().fill('Tester 1');
    await this.page.getByRole('textbox').nth(1).click();
    await this.page.getByText('Now', {exact: true}).click();
    await this.page.getByRole('button', {name: 'Submit', exact: true}).click();
    await expect(this.page.getByText('Signed by Customer', {exact: true})).toBeVisible();
  }

  async navigateBacktoQuotation(){
    await this.page.locator('form').filter({ hasText: 'SAL-QTN-2026-' }).getByRole('link').click();
    
    
  }
};
