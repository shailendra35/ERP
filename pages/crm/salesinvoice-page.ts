import {Page, expect} from '@playwright/test';
import {ignorePopup} from '../../helpers/erp';
export class SalesInvoicePage {
  constructor(public page: Page) {}
    async openSalesInvoicePagefromSearch(){
        await this.page.getByRole('button', { name: /search/i }).click();
        await this.page.getByRole('combobox', { name: /search or type a command/i }).fill('Sales Invoice');
        await this.page.getByRole('link', { name: 'Sales Invoice List', exact: true }).first().click();
        setTimeout(() => {}, 5000);
    }

     async clickAddSalesInvoice(){
        await this.page.getByRole('button', {name:'Add Sales Invoice', exact:true}).click();
        await ignorePopup(this.page);

    }
     async convertSalesOrderToSalesInvoice() {
        await this.page.getByRole('button', {name: 'Create', exact: true}).click();
        await this.page.getByRole('menuitem', { name: 'Sales Invoice' }).click();
        await this.page.getByRole('button', { name: 'No' }).click();
        await this.page.waitForTimeout(2000); // Wait for the action to complete
    }
    
    async contractRequired() {
        await this.page.getByRole('checkbox',{name: 'Is Contract Required'}).check();
    }
    
    async contractNotRequired() {
        await this.page.getByRole('checkbox',{name: 'Is Contract Required'}).uncheck();
    }

    // if debit to fields is already set, do not change anything, else set it to Debtors - DWPL
    async accountingDetails(account = 'Debtors - DWPL') {
        await this.page.getByRole('tab', { name: 'More Info' }).click();

        const debitTo = this.page.locator('input[data-fieldname="debit_to"]');
        const section = this.page.locator('.section-head', { hasText: 'Accounting Details' });

        await expect(section).toBeVisible();
        if (!(await debitTo.isVisible())) await section.click();   // expand only if collapsed
        await expect(debitTo).toBeVisible();

  // ERPNext can auto-fill Debit To a moment after the customer is picked, so give it a short window
        const alreadyFilled = await expect(debitTo)
            .not.toHaveValue('', { timeout: 3000 })
            .then(() => true, () => false);
        if (alreadyFilled) return;                                  // already filled: do nothing

        await debitTo.fill(account);
        await this.page.getByRole('option', { name: account }).first().click();
        await expect(debitTo).toHaveValue(account);                 // confirms the selection stuck
}

    // async accountingDetails() {
    // await this.page.getByRole('tab', { name: 'More Info' }).click();

    // const debitTo = this.page.locator('input[data-fieldname="debit_to"]');
    // const section = this.page.getByText('Accounting Details', { exact: true });

    // await expect(section).toBeVisible();                       // More Info panel has rendered
    // if (!(await debitTo.isVisible())) await section.click();   // expand only if collapsed
    // await expect(debitTo).toBeVisible();

    // await debitTo.fill('Debtors - DWPL');
    // await expect(this.page.getByRole('option', { name: 'Debtors - DWPL' })).toBeVisible();
    // await debitTo.press('Enter');                               // pick the highlighted match
    // await expect(debitTo).toHaveValue('Debtors - DWPL');        // confirms the selection stuck
    // }

    async clickSaveButton(){
        await this.page.getByRole('button', { name: 'Save' }).click();
        await this.page.waitForTimeout(2000); // Wait for the submission to process

    }

    async clickSubmitButton() {
        await this.page.getByRole('button', { name: 'Submit' }).click();
        //await this.page.getByRole('button', {name: 'Yes'}).click();
        //setTimeout(() => {}, 30000); // Wait for the submission to process and generation of Invoice Preview
    }

    // close invoice preview window
    /*async closeInvoicePreviewWindow() {
        const previewWindow = this.page.getByRole('heading', { name: 'Invoice Preview' });
        await expect(previewWindow).toBeVisible(); // Ensure the preview window is visible
        await this.page.getByRole('button', { name: 'Close' }).click();
        await expect(previewWindow).not.toBeVisible(); // Ensure the preview window is closed
    }*/
    async closeInvoicePreview() {
        const preview = this.page
            .getByRole('dialog')
            .filter({ has: this.page.getByRole('heading', { name: 'Invoice Preview' }) });

        await expect(preview).toBeVisible();
        await preview.getByRole('button', { name: 'Close' }).click();
        await expect(preview).toBeHidden();
}
}