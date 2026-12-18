import {test,expect} from '../../fixtures/crm.fixtures';
import { expectMissingFieldsStr } from '../../helpers/erp';


test.describe('CRM Sales Orders', () => {
    test.beforeEach(async({loginPage, page}) =>{
        await loginPage.gotoLoginPage();
        await loginPage.login(process.env.TEST_USER!, process.env.TEST_PASS!);
        await page.waitForURL((url) => url.pathname === '/desk');
        
    });

    test('Sales Order: validations', async ({salesorderPage, deliverynotePage, page }) => {
        await test.step('Open Sales Order Page', async() =>{
            await salesorderPage.openSalesOrderPagefromSearch();
            await salesorderPage.clickAddSalesOrder();
        });
        
        await test.step('Mandatory Fields: Validation', async() =>{
            await salesorderPage.clickSaveButton();
            await expectMissingFieldsStr(page,[
                'Customer',
                'Item Code',
                'Delivery Date',
                'Item Name',
                'UOM',
                'UOM Conversion Factor'
            ]);
        });

        await test.step('Past Delivery Date: Validation', async() =>{
            await salesorderPage.pastRequiredDate();
            await salesorderPage.addTestCustomer('Testing Organisation');
        })

        await test.step('Accounting Dimension', async() =>{
            await salesorderPage.selectAccountingDimension();
        })
        
        await test.step('Item Validation - incomplete', async() =>{
            await salesorderPage.ItemFieldValidation();
            await salesorderPage.clickSaveButton();
            await salesorderPage.clickSubmitButton();
        })

        await test.step('Delivery Note Creation', async() =>{
            await deliverynotePage.openDeliveryNoteFromSalesOrder();
        })
    });
    test('Sales Order: from approved quotation', async ({ approvedQuotation, salesorderPage, page }) => {

    });
});