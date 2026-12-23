import { test, expect } from './support/app';

test.describe('sorting', () => {
  test.beforeEach(async ({ showroom }) => {
    await showroom.goto();
  });

  test('defaults to A - Z by model name, ignoring case', async ({ showroom }) => {
    await expect(showroom.sort).toHaveValue('default');
    await showroom.expectCars([
      'F-150 EV',
      'ID Buzz',
      'Ioniq Electric',
      'iX xDrive',
      'Leaf',
      'Model 3',
      'Model X',
      'Sonata',
      'Volt',
    ]);
  });

  test('lowest price', async ({ showroom }) => {
    await showroom.sort.selectOption({ label: 'Lowest Price' });
    await showroom.expectCars([
      'Sonata',
      'Ioniq Electric',
      'Volt',
      'Leaf',
      'Model 3',
      'ID Buzz',
      'F-150 EV',
      'iX xDrive',
      'Model X',
    ]);
  });

  test('highest price', async ({ showroom }) => {
    await showroom.sort.selectOption({ label: 'Highest Price' });
    await showroom.expectCars([
      'Model X',
      'iX xDrive',
      'F-150 EV',
      'ID Buzz',
      'Model 3',
      'Leaf',
      'Volt',
      'Ioniq Electric',
      'Sonata',
    ]);
  });

  test('highest electric range', async ({ showroom }) => {
    await showroom.sort.selectOption({ label: 'Highest Electric Range' });
    await showroom.expectCars([
      'Model X',
      'Model 3',
      'iX xDrive',
      'F-150 EV',
      'ID Buzz',
      'Leaf',
      'Ioniq Electric',
      'Volt',
      'Sonata',
    ]);
  });

  test('highest total range', async ({ showroom }) => {
    await showroom.sort.selectOption({ label: 'Highest Total Range' });
    await showroom.expectCars([
      'Sonata',
      'Volt',
      'Model X',
      'Model 3',
      'iX xDrive',
      'F-150 EV',
      'ID Buzz',
      'Leaf',
      'Ioniq Electric',
    ]);
  });

  test('most seats', async ({ showroom }) => {
    await showroom.sort.selectOption({ label: 'Most Seats' });
    const names = await showroom.cardNames();
    expect(names.slice(0, 2).sort()).toEqual(['ID Buzz', 'Model X']);
    expect(names).toHaveLength(9);
  });

  test('sorting applies to the filtered list', async ({ showroom }) => {
    await showroom.filter('Hatchback').check();
    await showroom.sort.selectOption({ label: 'Highest Price' });
    await showroom.expectCars(['Leaf', 'Volt', 'Ioniq Electric']);
  });
});
