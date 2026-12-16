import {Page, Locator, expect} from '@playwright/test'

//create a unique reference number for each payment transaction//
    function generateUniqueReferenceNumber(): string {
        const timestamp = Date.now(); // Get the current timestamp in milliseconds
        const randomNum = Math.floor(Math.random() * 1000);
        return `PAY-${timestamp}-${randomNum}`;
    }

    type PaymentData = {
        referenceNo: string;
    };

export class SalesPaymentPage{
    constructor(public page: Page){}


    async createPaymentfromSI(){
        await this.page.getByRole('button', {name: 'Create', exact: true}).click();
        await this.page.getByRole('menuitem', {name: 'Payment', exact: true}).click();

    }

    async modeOfPayment(mode: string){
        const modeField = this.page.locator('[id="page-Payment Entry"] .frappe-control[data-fieldname="mode_of_payment"] input').first();
        await modeField.click();
        await modeField.fill('Cheque');

        await this.page.getByTitle('Cheque', { exact: true }).first().click();
        await expect(modeField).toHaveValue('Cheque');   // confirms the selection stuck

        await modeField.press('Enter');   // pick the highlighted match
        await expect(modeField).toHaveValue('Cheque');    

    }

      // Combine timestamp and random number to create a unique reference number
    async referenceNo(referenceNo: string){
        const uniqueReferenceNo = generateUniqueReferenceNumber();
        await this.page.getByText('Cheque/Reference No').click();
        //await this.page.getByRole('tabpanel', { name: 'Details' }).getByText('Cheque/Reference No').click();
        //await this.page.locator('form').filter({ hasText: 'Cheque/Reference No reference_no' }).getByRole('textbox').fill(uniqueReferenceNo);
        await this.page.locator('form').filter({ hasText: 'Cheque/Reference No' }).getByRole('textbox').fill(uniqueReferenceNo);
    }

    async closeDialogue(){
        //set timeout for the error message to appear
        await this.page.waitForTimeout(5000);
        await this.page.getByRole('dialog', {name: 'Missing Account', exact: true}).getByRole('button', { name: 'Close' }).click();
    }

    async clickSave(){
        await this.page.getByRole('button', {name: 'Save', exact: true}).click();
    }

    async saveUntilSubmitAppears(attempts = 4) {
        const saveButton = this.page.getByRole('button', { name: 'Save', exact: true });
        const submitButton = this.page.getByRole('button', { name: 'Submit', exact: true });

        // Wait until the page has rendered one of the two buttons
        await expect(saveButton.or(submitButton)).toBeVisible();

        for (let i = 1; i <= attempts; i++) {
            if (await submitButton.isVisible()) return;       // already saved, nothing to click

            if (await saveButton.isVisible()) {
            await saveButton.click();
            }

            try {
            await expect(submitButton).toBeVisible({ timeout: 5000 });
            return;                                          // Submit appeared: stop retrying
            } catch (error) {
            if (await this.page.getByRole('dialog').isVisible()) {
                throw new Error('A dialog is open (e.g. Missing Fields), so Save was not retried');
            }
            if (i === attempts) throw error;                 // out of attempts: fail loudly
            }
    }
    }

    async clickSubmit(){
        await this.page.getByRole('button', {name:'Submit', exact: true}).click();
        const confirm = this.page.getByRole('dialog');
        await confirm.getByRole('button', {name:'Yes', exact: true}).click();
    }

    

}