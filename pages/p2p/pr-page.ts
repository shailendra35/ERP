import {Page, Locator, expect} from '@playwright/test'

export class PRPage{
    constructor(public page: Page){}

    async convertPOtoPR(){
        await this.page.getByRole('button', {name: 'Create'}). click();
        await this.page.getByRole('menuitem', {name: 'Purchase Receipt', exact: true}).click();
    }

    async itemVerification(){
        await this.page.getByRole('button', {name:'All Items Verified'}).click();
        const confirm = this.page.getByRole('dialog');
        await confirm.getByRole('button', {name:'Yes', exact: true}).click();
    }

    async clickSave(){
        await this.page.getByRole('button', {name: 'Save'}).click();
    }

    async clickSubmit(){
        await this.page.getByRole('button', {name:'Submit', exact: true}).click();
        const confirm = this.page.getByRole('dialog');
        await confirm.getByRole('button', {name: 'Yes', exact: true}).click();
    }
}