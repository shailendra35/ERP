import {Page, Locator, expect} from '@playwright/test';

export class PIPage{
    constructor(public page: Page){}

    async createPIfromPR(){
        await this.page.getByRole('button', {name: 'Create', exact: true}).click();
        await this.page.getByRole('menuitem', {name:'Purchase Invoice', exact: true}).click()
    }

    async fillSupplierInvoiceNo(invoiceNO: string){
        await this.page.getByRole('tabpanel', { name: 'Details' }).getByText('Supplier Invoice No').click();
        await this.page.locator('form').filter({ hasText: 'Supplier Invoice No bill_no' }).getByRole('textbox').fill(invoiceNO);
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