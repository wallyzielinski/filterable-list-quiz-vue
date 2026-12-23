import { test, expect, fixtureCars, reactOnly, type Car } from './support/app';

test.describe('compare', () => {
  test.beforeEach(async ({ showroom }) => {
    await showroom.goto();
  });

  test('selection counter and Compare button', async ({ showroom }) => {
    await expect(showroom.compareStatus).toBeHidden();

    await showroom.compareCheckbox('Leaf').check();
    await expect(showroom.compareStatus).toHaveText('1 of 3 cars selected for comparison');
    await expect(showroom.card('Leaf').getByText('Selected', { exact: true })).toBeVisible();
    await expect(showroom.compareButton).toBeDisabled();

    await showroom.compareCheckbox('Volt').check();
    await expect(showroom.compareStatus).toHaveText('2 of 3 cars selected for comparison');
    await expect(showroom.compareButton).toBeEnabled();

    await showroom.compareCheckbox('Leaf').uncheck();
    await expect(showroom.compareStatus).toHaveText('1 of 3 cars selected for comparison');
  });

  test('at most three cars can be selected', async ({ showroom }) => {
    for (const name of ['Leaf', 'Volt', 'Model 3']) await showroom.compareCheckbox(name).check();

    await expect(showroom.compareCheckbox('Sonata')).toBeDisabled();
    await expect(showroom.compareCheckbox('Leaf')).toBeEnabled();

    await showroom.compareCheckbox('Volt').uncheck();
    await expect(showroom.compareCheckbox('Sonata')).toBeEnabled();
  });

  test('every selected car is highlighted', async ({ showroom, page }) => {
    await showroom.compareCheckbox('Leaf').check();
    await showroom.compareCheckbox('Volt').check();
    await expect(page.locator('li[data-selected]')).toHaveCount(2);
  });

  test('comparison table', async ({ showroom }) => {
    for (const name of ['iX xDrive', 'Volt', 'Sonata'])
      await showroom.compareCheckbox(name).check();
    await showroom.compareButton.click();

    const dialog = showroom.compareDialog;
    await expect(dialog).toBeVisible();

    // Work out the expected values from the fixture, in whatever column order is shown.
    const headers = dialog.getByRole('columnheader');
    await expect(headers).toHaveCount(3);
    const order = (
      await headers.evaluateAll((els) => els.map((el) => el.getAttribute('aria-label') ?? ''))
    ).map((label) => fixtureCars.find((c) => `${c.brand} ${c.name}` === label)!);
    expect(order.map((c) => c.name).sort()).toEqual(['Sonata', 'Volt', 'iX xDrive'].sort());

    const usd = (n: number) => '$' + n.toLocaleString('en-US');
    const miles = (n: number) => `${n} miles`;
    const afterDiscounts = (c: Car) => c.price - c.federalIncentivesValue - c.stateRebateValue;
    const expected: Record<string, (c: Car) => string> = {
      MSRP: (c) => usd(c.price),
      'Federal Incentives': (c) => usd(c.federalIncentivesValue),
      'State Rebate': (c) => usd(c.stateRebateValue),
      'MSRP After Discounts *': (c) => usd(afterDiscounts(c)),
      'Fuel Cost**': (c) => usd(c.fuelCost),
      'Maintenance**': (c) => usd(c.maintenanceValue),
      'Total Cost to Own**': (c) => usd(afterDiscounts(c) + c.fuelCost + c.maintenanceValue),
      'Fuel Type': (c) => c.fuelType,
      'Electric Range': (c) => miles(c.electricRange),
      'Gas Range': (c) => miles(c.totalRange - c.electricRange),
      'Total Range': (c) => miles(c.totalRange),
      '0-60 Acceleration': (c) => (c.acceleration ? `${c.acceleration} seconds` : 'N/A'),
      'CO2 emissions gas equivalent': (c) =>
        c.co2EmissionsGasEquivalent ? c.co2EmissionsGasEquivalent.toLocaleString('en-US') : 'N/A',
      'Carbon Footprint': (c) =>
        c.carbonFootprint ? `${c.carbonFootprint.toLocaleString('en-US')} lbs CO2` : 'N/A',
    };

    for (const [rowName, value] of Object.entries(expected)) {
      const row = dialog.getByRole('row').filter({
        has: showroom.page.getByRole('rowheader', { name: rowName, exact: true }),
      });
      await expect(row.getByRole('cell'), rowName).toHaveText(order.map(value));
    }
  });

  test("columns follow the list's sort order", async ({ showroom }) => {
    for (const name of ['Volt', 'Leaf', 'Model 3']) await showroom.compareCheckbox(name).check();
    await showroom.compareButton.click();
    const headings = showroom.compareDialog.getByRole('columnheader').getByRole('heading');
    await expect(headings).toHaveText(['Leaf', 'Model 3', 'Volt']);

    await showroom.page.keyboard.press('Escape');
    await showroom.sort.selectOption({ label: 'Lowest Price' });
    await showroom.compareButton.click();
    await expect(headings).toHaveText(['Volt', 'Leaf', 'Model 3']);
  });

  test('closing the comparison', async ({ showroom, page }) => {
    for (const name of ['Leaf', 'Volt']) await showroom.compareCheckbox(name).check();

    await showroom.compareButton.click();
    await expect(showroom.compareDialog).toBeVisible();
    await showroom.compareDialog.getByRole('button', { name: /close/i }).click();
    await expect(showroom.compareDialog).toBeHidden();

    await showroom.compareButton.click();
    await expect(showroom.compareDialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(showroom.compareDialog).toBeHidden();

    // Selections survive closing the dialog
    await expect(showroom.compareStatus).toHaveText('2 of 3 cars selected for comparison');
  });

  test.describe('when the filters change', () => {
    reactOnly();

    test('the comparison is cleared', async ({ showroom }) => {
      for (const name of ['Leaf', 'Volt']) await showroom.compareCheckbox(name).check();
      await expect(showroom.compareStatus).toHaveText('2 of 3 cars selected for comparison');

      // Hatchback hides the Volt; no pick is left behind, hidden but counting toward the limit
      await showroom.filter('Hatchback').check();
      await expect(showroom.compareStatus).toBeHidden();
      await expect(showroom.compareCheckbox('Leaf')).not.toBeChecked();
    });

    test('personas and pills clear it too', async ({ showroom }) => {
      await showroom.compareCheckbox('Leaf').check();
      await showroom.persona('Green Commute').click();
      await expect(showroom.compareStatus).toBeHidden();

      await showroom.compareCheckbox('Leaf').check();
      await showroom.pills.first().click();
      await expect(showroom.compareStatus).toBeHidden();
    });

    test('sorting keeps the picks', async ({ showroom }) => {
      for (const name of ['Leaf', 'Volt']) await showroom.compareCheckbox(name).check();
      await showroom.sort.selectOption({ label: 'Lowest Price' });
      await expect(showroom.compareStatus).toHaveText('2 of 3 cars selected for comparison');
    });
  });
});
