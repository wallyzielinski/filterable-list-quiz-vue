import { test, expect } from './support/app';

test.describe('sidebar filters', () => {
  test.beforeEach(async ({ showroom }) => {
    await showroom.goto();
  });

  test('body type (checkboxes combine with OR)', async ({ showroom }) => {
    await showroom.filter('Hatchback').check();
    await showroom.expectCarSet(['Volt', 'Ioniq Electric', 'Leaf']);

    await showroom.filter('Sedan').check();
    await showroom.expectCarSet(['Volt', 'Ioniq Electric', 'Leaf', 'Sonata', 'Model 3']);
  });

  test('seats: "6+" matches six or more', async ({ showroom }) => {
    await showroom.filter('6+ Seats').check();
    await showroom.expectCarSet(['Model X', 'ID Buzz']);
  });

  test('commute: total range covers a round trip', async ({ showroom }) => {
    await showroom.filter('< 200 mi. commute').check();
    await showroom.expectCarSet(['Sonata', 'Volt']);

    await showroom.filter('< 100 mi. commute').check();
    await expect(showroom.count).toHaveText('8 Vehicles'); // everything but Ioniq (170 mi)
  });

  test('budget ranges', async ({ showroom }) => {
    await showroom.filter('< $35,000 (Economy)').check();
    await showroom.expectCarSet(['Sonata', 'Ioniq Electric', 'Volt']);

    await showroom.filter('$35,000 - $50,000').check();
    await showroom.expectCarSet(['Leaf', 'Model 3']);

    await showroom.filter('> $50,000 (Luxury)').check();
    await showroom.expectCarSet(['F-150 EV', 'ID Buzz', 'iX xDrive', 'Model X']);
  });

  test('brand', async ({ showroom }) => {
    await showroom.filter('Tesla').check();
    await showroom.filter('Hyundai').check();
    await showroom.expectCarSet(['Model 3', 'Model X', 'Sonata', 'Ioniq Electric']);
  });

  test('fuel type: all electric', async ({ showroom }) => {
    await showroom.filter('All Electric').check();
    await expect(showroom.count).toHaveText('7 Vehicles');
  });

  test('fuel type: plug-in hybrid', async ({ showroom }) => {
    await showroom.filter('Plug-in Hybrid').check();
    await showroom.expectCarSet(['Volt']);
  });

  test('different filter types combine with AND', async ({ showroom }) => {
    await showroom.filter('Hatchback').check();
    await showroom.filter('< $35,000 (Economy)').check();
    await showroom.expectCarSet(['Volt', 'Ioniq Electric']);
  });

  test('singular count and the empty state', async ({ showroom, page }) => {
    await showroom.filter('Truck').check();
    await expect(showroom.count).toHaveText('1 Vehicle');

    await showroom.filter('< $35,000 (Economy)').check();
    await expect(showroom.count).toHaveText('0 Vehicles');
    await expect(page.getByText('No results found')).toBeVisible();
  });

  test('sidebar summarises the selections under each heading', async ({ showroom }) => {
    await showroom.filter('Tesla').check();
    await showroom.filter('Hyundai').check();
    const brand = showroom.sidebar.locator('fieldset').filter({ hasText: /^\s*Brand/ });
    const applied = brand.locator('.filter-sidebar-applied');
    await expect(applied).toHaveCount(2);
    await expect
      .poll(async () =>
        (await applied.allTextContents()).map((t) => t.replace(/[,\s]+$/, '').trim()).sort(),
      )
      .toEqual(['Hyundai', 'Tesla']);
  });
});

test.describe('applied-filter pills', () => {
  test.beforeEach(async ({ showroom }) => {
    await showroom.goto();
  });

  test('one pill per selection; Clear All appears with two or more', async ({ showroom }) => {
    await showroom.filter('Hatchback').check();
    await showroom.expectPills(['Hatchback']);
    await expect(showroom.clearAll).toHaveCount(0);

    await showroom.filter('Tesla').check();
    await showroom.expectPills(['Hatchback', 'Tesla']);
    await expect(showroom.clearAll).toBeVisible();
  });

  test('clicking a pill removes that filter', async ({ showroom }) => {
    await showroom.filter('Hatchback').check();
    await showroom.filter('Sedan').check();
    await showroom.filter('< $35,000 (Economy)').check();

    await showroom.pills.filter({ hasText: 'Sedan' }).click();
    await expect(showroom.filter('Sedan')).not.toBeChecked();
    await showroom.expectPills(['Hatchback', '< $35,000 (Economy)']);

    await showroom.pills.filter({ hasText: 'Economy' }).click();
    await expect(showroom.filter('< $35,000 (Economy)')).not.toBeChecked();
    await showroom.expectCarSet(['Volt', 'Ioniq Electric', 'Leaf']);
  });

  test('removing a numeric filter (seats, commute)', async ({ showroom }) => {
    await showroom.filter('5 Seats').check();
    await showroom.filter('6+ Seats').check();
    await showroom.filter('< 200 mi. commute').check();

    await showroom.pills.filter({ hasText: '6+ Seats' }).click();
    await expect(showroom.filter('6+ Seats')).not.toBeChecked();
    await expect(showroom.filter('5 Seats')).toBeChecked();

    await showroom.pills.filter({ hasText: 'commute' }).click();
    await expect(showroom.filter('< 200 mi. commute')).not.toBeChecked();
    await expect(showroom.count).toHaveText('7 Vehicles');
  });

  test("clicking the pill's X icon also removes it", async ({ showroom }) => {
    await showroom.filter('Hatchback').check();
    await showroom.pills.locator('svg').click();
    await expect(showroom.pills).toHaveCount(0);
    await expect(showroom.count).toHaveText('9 Vehicles');
  });

  test('pills are named by their label, not their raw value', async ({ showroom }) => {
    await showroom.filter('< $35,000 (Economy)').check();
    await expect(showroom.pills).toHaveAccessibleName('Deselect < $35,000 (Economy)');
  });

  test('Clear All resets everything', async ({ showroom }) => {
    await showroom.filter('Hatchback').check();
    await showroom.filter('Tesla').check();
    await showroom.filter('< 50 mi. commute').check();

    await showroom.clearAll.click();
    await expect(showroom.pills).toHaveCount(0);
    await expect(showroom.count).toHaveText('9 Vehicles');
    await expect(showroom.filter('Hatchback')).not.toBeChecked();
    await expect(showroom.filter('< 50 mi. commute')).not.toBeChecked();
  });
});
