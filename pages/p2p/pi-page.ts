import {Page, Locator, expect} from '@playwright/test';

//create a unique supplier invoice number for each payment transaction//
function generateUniqueInvoiceNumber(): string {
    const timestamp = Date.now(); // Get the current timestamp in milliseconds
    const randomNum = Math.floor(Math.random() * 1000);
    return `INV-${timestamp}-${randomNum}`;
}

type InvoiceData = {
    SupplierInvoiceNo: string;
};

export class PIPage{
    constructor(public page: Page){}

    async createPIfromPR(){
        await this.page.getByRole('button', {name: 'Create', exact: true}).click();
        await this.page.getByRole('menuitem', {name:'Purchase Invoice', exact: true}).click()
    }

    async fillSupplierInvoiceNo(invoiceNO: string){
        const uniqueInvoiceNo = generateUniqueInvoiceNumber();
        await this.page.getByRole('tabpanel', { name: 'Details' }).getByText('Supplier Invoice No').click();
        await this.page.locator('form').filter({ hasText: 'Supplier Invoice No bill_no' }).getByRole('textbox').fill(uniqueInvoiceNo);
    }

    async clickSave(){
        await this.page.getByRole('button', {name: 'Save', exact: true}).click();
    }

    async clickSubmit(){
        await this.page.getByRole('button', {name:'Submit', exact: true}).click();
        const confirm = this.page.getByRole('dialog');
        await confirm.getByRole('button', {name:'Yes', exact: true}).click();
    }
}