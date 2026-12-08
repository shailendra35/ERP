import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/loginpage';
import { MaterialReqPage } from '../pages/p2p/materialreq-page';
import { RFQPage } from '../pages/p2p/rfq-page';
import { SQPage } from '../pages/p2p/sq-page';
import { POPage } from '../pages/p2p/po-page';
import {PRPage} from '../pages/p2p/pr-page';
import {PIPage} from '../pages/p2p/pi-page';
import {PaymentPage} from '../pages/p2p/payment-page';


type Pages = {
  loginPage: LoginPage;
  materialReqPage: MaterialReqPage;
  rfqPage: RFQPage;
  sqPage: SQPage;
  poPage: POPage;
  prPage: PRPage;
  piPage: PIPage;
  paymentPage: PaymentPage;
};

export const test = base.extend<Pages>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  
  materialReqPage: async ({ page }, use) => {
    await use(new MaterialReqPage(page));
  },

  rfqPage: async ({ page }, use) => {
    await use(new RFQPage(page));
  },

  sqPage: async({ page }, use) => {
    await use(new SQPage(page));
  },

  poPage: async({ page }, use) => {
    await use(new POPage(page));
  },

  prPage: async({ page }, use) => {
    await use(new PRPage(page));
  },

  piPage: async({ page }, use) => {
    await use(new PIPage(page));
  },

  paymentPage: async({ page }, use) => {
    await use(new PaymentPage(page));
  }
  
});

export { expect } from '@playwright/test';
