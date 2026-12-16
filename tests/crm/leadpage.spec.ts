import {test, expect} from '../../fixtures/crm.fixtures';

test.describe('Login Page Validations', () => {
    test.beforeEach(async ({ loginPage, page }) => {
        await loginPage.gotoLoginPage();
        await loginPage.login(process.env.TEST_USER!, process.env.TEST_PASS!);
        await page.waitForURL((url) => url.pathname === '/desk');
    });

    test('Page Validation', async ({ crmPage, leadPage,  page }) => {
        // await test.step('Open the Leads module and create a lead', async () => {
        //     await crmPage.openCRMFromCommandBar();
        //     await leadPage.openModule('lead');
        //     await expect(page).toHaveURL(/\/desk\/crm\/lead\/?$/);
        //     await leadPage.clickAddLeadButton();
        // });

        // await test.step('Mandatory Fields Check', async() =>{
        //     await leadPage.mandatoryFields();
        //     await expect(page).toHaveURL(/\/lead\/new-lead/, {timeout: 15000});
        // });

        await test.step('Lead: Mandatory Field: Business', async() => {
            await leadPage.openLeadFromCommandBar();
            await leadPage.clickAddLeadButton();
            await leadPage.leadTypeisBusiness();
            await leadPage.save();    // everything blank
            await leadPage.expectMissingFields([
                'Expected Close Date is required.',
                'Organization Name is required.',   
                'First Name is required.', 
                'Mobile No is required.', 
                'Address Line 1 is required.'
            ]);

            
            await leadPage.closeDialogue();
        });

        await test.step('Lead: Mandatory Field: Individual', async() =>{
            await leadPage.leadTypeisIndividual();
            await leadPage.save();    // everything blank
            await leadPage.expectMissingFields([
                'Expected Close Date is required.', 
                'First Name is required.', 
                'Mobile No is required.', 
                'Address Line 1 is required.'
            ]);    

            await leadPage.closeDialogue();
        })

        await test.step('Lead: Past Date Validation', async() =>{
            await leadPage.pastDateEntry();
            setTimeout(() => {}, 10000);
            await leadPage.dateError();
            setTimeout(() => {}, 15000);
            await leadPage.closeDialogue();
            await leadPage.clearDateField();
        })

        await test.step('Lead: Valid Fields', async() =>{
            await leadPage.createLead({
                firstName: 'Test',
                middleName: 'User',
                lastName: 'Lead',
                email: `testuser${Date.now()}@example.com`,
                mobileNo: String(100_000 + (Date.now() % 900_000)),
            });
        })

        await test.step('Lead: Mandatory Field: Item', async() =>{
            await leadPage.openItems();
            await leadPage.save();
            await leadPage.expectMissingFields([
                'In Items, Item Code is required in every row.',
                'In Items, Rate is required in every row.',
                'In Items, Amount is required in every row.'
            ]);
            await leadPage.closeDialogue();
            await leadPage.deleteRow();
        })

        await test.step('Lead: Add Items', async() =>{
            await leadPage.addProductItem('PRO-MOB-001', 2);
            await leadPage.addServiceItem('DC-COL-PRO-001', 2);
        })

        
  });
});