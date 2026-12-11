import {test, expect} from '../../fixtures/crm.fixtures';

test.describe('Login Page Validations', () => {
    test.beforeEach(async ({ loginPage, page }) => {
        await loginPage.gotoLoginPage();
        await loginPage.login(process.env.TEST_USER!, process.env.TEST_PASS!);
        await page.waitForURL((url) => url.pathname === '/desk');
    });

    test('Lead Navigation', async ({ crmPage, leadPage, page }) => {
        await test.step('Open the Leads module and create a lead', async () => {
            await crmPage.openCRMFromCommandBar();
            await leadPage.openModule('lead');
            await expect(page).toHaveURL(/\/desk\/crm\/lead\/?$/);
            await leadPage.clickAddLeadButton();
        });

        await test.step('Mandatory Fields Check', async() =>{
            await leadPage.mandatoryFields();
            await expect(page).toHaveURL(/\/lead\/new-lead/, {timeout: 15000});
        });
  });
});