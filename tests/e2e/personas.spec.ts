import { test, expect } from './support/app';

test.describe('persona shortcuts', () => {
  test.beforeEach(async ({ showroom }) => {
    await showroom.goto();
  });

  test('Budget Conscious', async ({ showroom }) => {
    await showroom.persona('Budget Conscious').click();
    await showroom.expectCarSet(['Sonata', 'Ioniq Electric', 'Volt']);
    await expect(showroom.persona('Budget Conscious')).toHaveClass(/\bactive\b/);
    await expect(showroom.filter('< $35,000 (Economy)')).toBeChecked();
  });

  test('Luxe & Lavish', async ({ showroom }) => {
    await showroom.persona('Luxe & Lavish').click();
    await showroom.expectCarSet(['iX xDrive', 'Model X']);
  });

  test('Safety First', async ({ showroom }) => {
    await showroom.persona('Safety First').click();
    await expect(showroom.count).toHaveText('8 Vehicles'); // everything but the truck
    await expect(showroom.card('F-150 EV')).toHaveCount(0);
  });

  test('Green Commute', async ({ showroom }) => {
    await showroom.persona('Green Commute').click();
    await expect(showroom.count).toHaveText('7 Vehicles');
  });

  test('clicking the active persona clears it', async ({ showroom }) => {
    await showroom.persona('Budget Conscious').click();
    await expect(showroom.persona('Budget Conscious')).toHaveClass(/\bactive\b/);

    await showroom.persona('Budget Conscious').click();
    await expect(showroom.count).toHaveText('9 Vehicles');
    await expect(showroom.persona('Budget Conscious')).not.toHaveClass(/\bactive\b/);
  });

  test('switching personas moves the active state', async ({ showroom }) => {
    await showroom.persona('Budget Conscious').click();
    await showroom.persona('Green Commute').click();
    await expect(showroom.persona('Green Commute')).toHaveClass(/\bactive\b/);
    await expect(showroom.persona('Budget Conscious')).not.toHaveClass(/\bactive\b/);
    await expect(showroom.count).toHaveText('7 Vehicles');
  });

  test('removing a pill deactivates the persona', async ({ showroom }) => {
    await showroom.persona('Budget Conscious').click();
    await showroom.pills.first().click();
    await expect(showroom.persona('Budget Conscious')).not.toHaveClass(/\bactive\b/);
  });

  test('changing a filter by hand deactivates the persona', async ({ showroom }) => {
    await showroom.persona('Budget Conscious').click();
    await showroom.filter('Hatchback').check();
    await expect(showroom.persona('Budget Conscious')).not.toHaveClass(/\bactive\b/);
  });

  test('choosing the filters by hand activates the matching persona', async ({ showroom }) => {
    await showroom.filter('All Electric').check();
    await expect(showroom.persona('Green Commute')).toHaveClass(/\bactive\b/);
  });

  test('matching ignores the order options were picked in', async ({ showroom }) => {
    // Safety First is seats [5, 6] + five body types; pick them in a different order
    await showroom.filter('6+ Seats').check();
    await showroom.filter('5 Seats').check();
    for (const body of ['SUV', 'Minivan', 'Crossover', 'Hatchback', 'Sedan'])
      await showroom.filter(body).check();
    await expect(showroom.persona('Safety First')).toHaveClass(/\bactive\b/);
  });
});
