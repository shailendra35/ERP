import {test, expect} from '../../fixtures/crm.fixtures';
import { expectMessageDialog, expectMissingFieldsStr } from '../../helpers/erp';
import { QuotationPage } from '../../pages/crm/quotation-page';


test.describe('CRM Quotations', () => {
  test.beforeEach(async ({ loginPage, page }) => {
    await loginPage.gotoLoginPage();
    await loginPage.login(process.env.TEST_USER!, process.env.TEST_PASS!);
    await page.waitForURL((url) => url.pathname === '/desk');
  });

  test('Quotation: Page Validations', async ({ openLead, quotationPage, leadPage, opportunityPage, page }) => {
    console.log(openLead.id, openLead.email);
      // lead is already created and saved here
    await test.step('Navigation', async() => {
      await quotationPage.openQuotation();
      await expect(page.getByRole('button', { name: 'Add Quotation' })).toBeVisible();
    });

    await test.step('Add Quotation', async() =>{
      setTimeout(() => {}, 5000);
      await quotationPage.addQuotation();
    })
    await test.step('Quotation: Mandatory Fields', async() =>{
      await quotationPage.clickSaveButton();
      await quotationPage.mandatoryFields();
    })

    await test.step('Adding Lead with No Opportunity', async () => {
      await quotationPage.getLead(openLead.id);
      await quotationPage.removeRow();
      await quotationPage.addItem('PRO-MOB-001', 2);
      await quotationPage.clickSaveButton();
    });

    await test.step('Quotation: Lead with No Opportunity Validation', async() =>{
      await expectMessageDialog(page,'No active opportunity found for this lead. Quotation cannot be created.' )

    });

    await test.step('Converting same Lead to Opportunity', async () => {
      await page.goto(`/desk/crm/lead/${openLead.id}`);
      await opportunityPage.convertLeadToOpportunity();
    });

    await test.step('Quotation from the opportunity', async () => {
      await quotationPage.convertOpportunityToQuotation();
      await quotationPage.addItem('PRO-MOB-001', 2);
    });

    await test.step(`Quotation, Date Validation: Past Date Rejection`, async () => {
      await quotationPage.clearDateField();
      await quotationPage.pastDate();
      await quotationPage.clearValidTillField();
      await quotationPage.pastTillDate();
      await quotationPage.clickSaveButton();
      // await quotationPage.dateValidation();

      await expectMessageDialog(page, 'Valid till date cannot be before transaction date');
    });

    await test.step('Quotation: Submission using Valid Date', async() =>{
      await quotationPage.validDate();
      await quotationPage.validTillDate();
      await quotationPage.clickSaveButton();
      await quotationPage.ignorePopup();
      await quotationPage.clickSubmitButton();
    });

    await test.step('Quotation: Send to Customer', async() => {
      await quotationPage.sendToCustomer();
      });

    await test.step('Quotation: ApprovedByCustomer, Empty Field Submission', async() =>{
      await page.reload({waitUntil: 'domcontentloaded'});
      await quotationPage.emptyRemarks();
    })

    await test.step('Quotation: Approved by Customer', async() =>{
      await quotationPage.approvedByCustomer();
      await expect(page).toHaveURL(/\/quotation\/SAL-QTN-\d+/, { timeout: 15000 });
    })
  });
});