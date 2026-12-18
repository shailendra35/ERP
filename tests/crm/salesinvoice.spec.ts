import {test, expect}  from '../../fixtures/crm.fixtures';
import { expectMissingFieldsStr } from '../../helpers/erp';
import { SalesInvoicePage } from '../../pages/crm/salesinvoice-page';

test.describe('Sales Invoice Page', () => {
    test.beforeEach(async ({ loginPage, page }) => {
        await loginPage.gotoLoginPage();
        await loginPage.login(process.env.TEST_USER!, process.env.TEST_PASS!);
        await page.waitForURL((url) => url.pathname === '/desk');
  });
    test('Sales Invoice Page Validations:', async ({ salesinvoicePage, page }) => {
        await test.step('Navigation and Custom Sales Invoice', async () => {
            await salesinvoicePage.openSalesInvoicePagefromSearch();
            await salesinvoicePage.clickAddSalesInvoice();
        })

        await test.step('Mandatory Fields Validation', async() =>{
            await salesinvoicePage.clickSaveButton();
            await expectMissingFieldsStr(page,[
                'Customer',
                'Payment Due Date',
                'Debit To',
                'Item Name',
                'UOM',
                'UOM Conversion Factor',
                'Income Account',
                'Branch',
                'Budget',
                'Location'
            ])
        })
    });

    test('Sales Invoice from Approved Sales Order', async({ salesinvoicePage, page }) =>{

    })

});