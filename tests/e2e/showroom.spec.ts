import { test, expect, fixtureCars } from './support/app';

test.describe('loading and the vehicle list', () => {
  test('shows every car with its details', async ({ showroom }) => {
    await showroom.goto();

    await expect(showroom.count).toHaveText('9 Vehicles');
    await expect(showroom.cards).toHaveCount(9);

    const ix = showroom.card('iX xDrive');
    await expect(ix).toHaveAccessibleName('BMW iX xDrive');
    await expect(ix).toContainText('Electric Vehicle');
    await expect(ix).toContainText('Deal Available');
    await expect(ix.getByRole('row', { name: /Electric Range/ })).toContainText('300 mi');
    await expect(ix.getByRole('row', { name: /Yearly Gas Savings/ })).toContainText('$1,450');
    await expect(ix.getByRole('row', { name: /MSRP After Federal Incentives/ })).toContainText(
      '$76,500',
    );
    await expect(ix.getByRole('img', { name: 'iX xDrive' })).toHaveAttribute(
      'src',
      /bmw-ix-xdrive50\.webp$/,
    );
  });

  test('omits rows a car has no value for', async ({ showroom }) => {
    await showroom.goto();
    // Sonata is a hybrid with electricRange 0 and no deal.
    const sonata = showroom.card('Sonata');
    await expect(sonata.getByRole('row', { name: /Electric Range/ })).toHaveCount(0);
    await expect(sonata).not.toContainText('Deal Available');
  });

  test('caches the API response for the session', async ({ showroom, page, apiCalls }) => {
    await showroom.goto();
    await page.reload();
    await expect(showroom.count).toHaveText('9 Vehicles');
    expect(apiCalls.count).toBe(1);
  });

  test.describe('when the API fails', () => {
    test.use({ api: { fails: true } });

    test('tells the user the list could not load', async ({ page, showroom }) => {
      await page.goto('/');
      await expect(page.getByRole('alert')).toBeVisible();
      await expect(showroom.cards).toHaveCount(0);
    });
  });
});

test.describe('load more', () => {
  const many = Array.from({ length: 35 }, (_, i) => ({
    ...fixtureCars[i % fixtureCars.length],
    id: i + 1,
    name: `Car ${String(i + 1).padStart(2, '0')}`,
  }));
  test.use({ api: { cars: many } });

  test('shows 30 cars at a time', async ({ showroom, page }) => {
    await showroom.goto();
    await expect(showroom.count).toHaveText('35 Vehicles');
    await expect(showroom.cards).toHaveCount(30);

    await page.getByRole('button', { name: 'Load More' }).click();
    await expect(showroom.cards).toHaveCount(35);
    await expect(page.getByRole('button', { name: 'Load More' })).toHaveCount(0);
  });

  test('changing filters goes back to the first page', async ({ showroom, page }) => {
    await showroom.goto();
    await page.getByRole('button', { name: 'Load More' }).click();
    await expect(showroom.cards).toHaveCount(35);

    await showroom.filter('5 Seats').check();
    await showroom.filter('5 Seats').uncheck();
    await expect(showroom.cards).toHaveCount(30);
  });
});
