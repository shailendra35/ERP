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

export class PaymentPage{
    constructor(public page: Page){}


    async createPaymentfromPI(){
        await this.page.getByRole('button', {name: 'Create', exact: true}).click();
        setTimeout(() => {},5000);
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
        
         await this.page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();

    }

      // Combine timestamp and random number to create a unique reference number
    async referenceNo(referenceNo: string){
        const uniqueReferenceNo = generateUniqueReferenceNumber();
        await this.page.getByText('Cheque/Reference No').click();
        //await this.page.getByRole('tabpanel', { name: 'Details' }).getByText('Cheque/Reference No').click();
        //await this.page.locator('form').filter({ hasText: 'Cheque/Reference No reference_no' }).getByRole('textbox').fill(uniqueReferenceNo);
        await this.page.locator('form').filter({ hasText: 'Cheque/Reference No' }).getByRole('textbox').fill(uniqueReferenceNo);
    }

    async clickSave(){
        setTimeout(() => {}, 5000);
        await this.page.getByRole('button', {name: 'Save', exact: true}).click();
    }

    async clickSubmit(){
        await this.page.getByRole('button', {name:'Submit', exact: true}).click();
        const confirm = this.page.getByRole('dialog');
        await confirm.getByRole('button', {name:'Yes', exact: true}).click();
    }

    

}