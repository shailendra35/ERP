import {Page, expect} from '@playwright/test';

export class DeliveryNotePage{
    constructor(public page: Page){}
    async openDeliveryNoteFromSalesOrder(){
        await this.page.getByRole('button', {name: 'Create'}). click();
        await this.page.getByRole('menuitem', {name: 'Delivery Note'}).click();
    }
}