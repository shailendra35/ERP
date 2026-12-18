import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/loginpage';
import { CRMPage } from '../pages/crm/crm-page';
import { LeadPage } from '../pages/crm/lead-page';
import { OpportunityPage } from '../pages/crm/opportunity-page';
import { QuotationPage } from '../pages/crm/quotation-page';
import { SalesOrderPage } from '../pages/crm/salesorder-page';
import { SalesInvoicePage } from '../pages/crm/salesinvoice-page';
import { SalesPaymentPage } from '../pages/crm/salespayment-page';
import { ContractPage } from '../pages/crm/contract-page';  
import { DeliveryNotePage } from '../pages/crm/deliverynote-page';



type Pages = {
  loginPage: LoginPage;
  crmPage: CRMPage;
  leadPage: LeadPage;
  openLead: LeadInfo;
  openOpportunity: LeadInfo;
  opportunityPage: OpportunityPage;
  quotationPage: QuotationPage;
  approvedQuotation: { id: string; leadId: string };
  salesorderPage: SalesOrderPage;
  salesinvoicePage: SalesInvoicePage;
  salespaymentPage: SalesPaymentPage;
  contractPage: ContractPage;
  deliverynotePage: DeliveryNotePage;
};

type LeadInfo = { id: string; email: string };

type MyFixtures = {
  leadPage: LeadPage;
  openLead: LeadInfo;
};

export const test = base.extend<Pages>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  crmPage: async ({ page }, use) => {
    await use(new CRMPage(page));
  },

  leadPage: async ({ page }, use) => {
    await use(new LeadPage(page));
  },

  openLead: async ({ leadPage, request }, use) => {
    await leadPage.gotoLeadPage();
    await leadPage.clickAddLeadButton();
    const { email } = await leadPage.createLead({
                firstName: 'Test',
                middleName: 'User',
                lastName: 'Lead',
                email: `testuser${Date.now()}@example.com`,
                mobileNo: String(100_000 + (Date.now() % 900_000)),
            });
    const id = await leadPage.clickSaveButton();
    await use({ id, email });
  },

  opportunityPage: async ({ page }, use) => {
    await use(new OpportunityPage(page));
  },

  // fixtures.ts
  openOpportunity: async ({ openLead, opportunityPage, page }, use) => {
    await page.goto(new URL(`/desk/lead/${openLead.id}`, process.env.BASE_URL).toString());
    //wait or page to load
    await page.waitForLoadState('networkidle');
    await opportunityPage.validationLeadToOpportunity();
    await use(openLead);
  },

  quotationPage: async ({ page }, use) => {
    await use(new QuotationPage(page));
  },

  approvedQuotation: async ({ openOpportunity, quotationPage, page }, use) => {
  await quotationPage.convertOpportunityToQuotation();
  await quotationPage.addItem('PRO-MOB-001', 2);
  await quotationPage.clickSaveButton();
  await quotationPage.clickSubmitButton();
  await quotationPage.sendToCustomer();
  await quotationPage.approvedByCustomer();
  const id = page.url().split('/').pop()!;
  await use({ id, leadId: openOpportunity.id });
  },

  salesorderPage: async ({ page }, use) => {
    await use(new SalesOrderPage(page));
  },
  salesinvoicePage: async ({ page }, use) => {
    await use(new SalesInvoicePage(page));
  },
  salespaymentPage: async ({ page }, use) => {
    await use (new SalesPaymentPage (page));
  },
  contractPage: async ({ page }, use) => {
    await use (new ContractPage (page));
  },
  deliverynotePage: async({page}, use) =>{
    await use (new DeliveryNotePage(page));
  }
});

export { expect } from '@playwright/test';