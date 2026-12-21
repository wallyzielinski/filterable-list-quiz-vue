import { test, expect } from './support/app';

test.describe('URL hash state', () => {
  test('filters and sort are written to the hash', async ({ showroom, page }) => {
    await showroom.goto();
    await showroom.filter('Hatchback').check();
    await expect(page).toHaveURL(/#bodyType=Hatchback$/);

    await showroom.sort.selectOption({ label: 'Lowest Price' });
    await expect(page).toHaveURL(/showroomSort=price-asc/);

    await showroom.filter('Hatchback').uncheck();
    await showroom.sort.selectOption({ label: 'A - Z' });
    await expect(page).toHaveURL(/\/(index\.html)?$/);
  });

  test('filters are restored from the hash', async ({ showroom }) => {
    await showroom.goto('#brand=Tesla,Hyundai&seats=5&showroomSort=price-desc');
    await showroom.expectCars(['Model 3', 'Ioniq Electric', 'Sonata']);
    await expect(showroom.filter('Tesla')).toBeChecked();
    await expect(showroom.filter('Hyundai')).toBeChecked();
    await expect(showroom.filter('5 Seats')).toBeChecked();
    await expect(showroom.sort).toHaveValue('price-desc');
  });

  test('radio filters are restored from the hash', async ({ showroom }) => {
    await showroom.goto('#range=100&fuelType=Electric%20Vehicle');
    await expect(showroom.filter('< 100 mi. commute')).toBeChecked();
    await expect(showroom.filter('All Electric')).toBeChecked();
    await expect(showroom.count).toHaveText('6 Vehicles'); // electric, total range >= 200
  });

  test('a shared link reproduces the same list (budget round trip)', async ({ showroom, page }) => {
    await showroom.goto();
    await showroom.filter('< $35,000 (Economy)').check();
    await showroom.filter('Hatchback').check();
    await expect(showroom.count).toHaveText('2 Vehicles');

    const shared = page.url();
    await page.goto('about:blank');
    await page.goto(shared);
    await expect(showroom.count).toHaveText('2 Vehicles');
    await expect(showroom.filter('< $35,000 (Economy)')).toBeChecked();
  });

  test('#showExplorer=true opens the EV Explorer on load', async ({ showroom }) => {
    await showroom.goto('#showExplorer=true');
    await expect(showroom.explorer).toBeVisible();
    // One-shot: the flag is dropped so a reload or shared link doesn't reopen it
    await expect(showroom.page).not.toHaveURL(/showExplorer/);
  });
});
