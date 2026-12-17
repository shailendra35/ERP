import {Page, expect} from '@playwright/test';

export class OpportunityPage {
  constructor(public page: Page) {}

  async convertLeadToOpportunity() {
    const createButton = this.page.getByRole('button', { name: 'Create', exact: true });
    const opportunityItem = this.page.getByRole('menuitem', { name: 'Convert to Opportunity', exact: true });

    await expect(createButton).toBeVisible();

    // Retry the whole "open menu, then click item" sequence if the form re-renders
    await expect(async () => {
      if (!(await opportunityItem.isVisible())) {
        await createButton.click();
      }
      await opportunityItem.click({ timeout: 3000 });
    }).toPass({ timeout: 15_000 });


    await this.page.getByRole('button', { name: 'Yes' }).click();

    await this.page.getByRole('button', { name: 'Save' }).click();
    setTimeout(() => {}, 2000); // Wait for the save action to complete

    await expect(this.page).toHaveURL(/\/desk\/crm\/opportunity\/CRM-OPP-\d{4}-\d+\/?$/);
    await expect(this.page.getByText('Created By You', { exact: false })).toBeVisible();
  }


  async validationLeadToOpportunity() {
    const createButton = this.page.getByRole('button', { name: 'Create', exact: true });
    const opportunityItem = this.page.getByRole('menuitem', { name: 'Convert to Opportunity', exact: true });

    await expect(createButton).toBeVisible();

    // Retry the whole "open menu, then click item" sequence if the form re-renders
    await expect(async () => {
      if (!(await opportunityItem.isVisible())) {
        await createButton.click();
      }
      await opportunityItem.click({ timeout: 3000 });
    }).toPass({ timeout: 15_000 });


    await this.page.getByRole('button', { name: 'Yes' }).click();
  }
}
