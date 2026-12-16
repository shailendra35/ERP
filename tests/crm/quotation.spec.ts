import {test, expect} from '../../fixtures/crm.fixtures';
import { expectMessageDialog } from '../../helpers/erp';


test.describe('CRM Quotations', () => {
  test.beforeEach(async ({ loginPage, page }) => {
    await loginPage.gotoLoginPage();
    await loginPage.login(process.env.TEST_USER!, process.env.TEST_PASS!);
    await page.waitForURL((url) => url.pathname === '/desk');
  });

  test('Quotation: Page Validations', async ({ openLead, quotationPage, page }) => {
    console.log(openLead.id, openLead.email);
      // lead is already created and saved here
    await test.step('Quotation: Navigation', async() => {
      await quotationPage.openQuotation();
      await expect(page.getByRole('button', { name: 'Add Quotation' })).toBeVisible();
    });

    await test.step('Quotation: Add Quotation', async() =>{
      setTimeout(() => {}, 5000);
      await quotationPage.addQuotation();
    })
    await test.step('Quotation: Mandatory Fields', async() =>{
      await quotationPage.clickSaveButton();
      await quotationPage.mandatoryFields();
    })
    await test.step('Quotation: Valid Till Validation', async() =>{
      await quotationPage.clearValidTillField();
      await quotationPage.pastTillDate();
    })
    await test.step('Quotation: Past Date Validation', async() =>{
      await quotationPage.clearDateField();
      await quotationPage.pastDate();
    })

    await test.step('Quotation: Lead with no Opportunity', async () => {
      await quotationPage.getLead(openLead.id);
      await quotationPage.removeRow();
      await quotationPage.addItem('PRO-MOB-001', 2);
      await quotationPage.clickSaveButton();
    });

    await test.step('Quotation: Past Date and No opportunity Validation', async() =>{
      // await expectMessageDialog(page, 'Valid till date cannot be before transaction date');
      // await quotationPage.validDate();
      // await quotationPage.validTillDate();
      await expectMessageDialog(page,'No active opportunity found for this lead. Quotation cannot be created.' )

    });
  })
})