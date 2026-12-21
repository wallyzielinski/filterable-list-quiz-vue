import { test as base, expect, type Page, type Route } from '@playwright/test';
import { cars as fixtureCars, type Car } from '../fixtures/cars';

export { expect, fixtureCars, type Car };

/**
 * Skip a test on the frozen Vue app (APP_TARGET=legacy), for behavior added during the port.
 * Call it at the top of the test or describe block.
 */
export function reactOnly() {
  base.skip(process.env.APP_TARGET === 'legacy', 'Added in the React app; not in legacy/');
}

const API = /api\.mockfly\.dev\/.*\/cars/;

type Fixtures = {
  /**
   * How the mocked cars API responds. Override with test.use({ api: { cars: [...] } })
   * or test.use({ api: { fails: true } }). (An object, because test.use treats arrays as tuples.)
   */
  api: { cars?: Car[]; fails?: boolean };
  /** Number of requests the page made to the cars API. */
  apiCalls: { count: number };
  showroom: Showroom;
};

export const test = base.extend<Fixtures>({
  api: [{}, { option: true }],
  apiCalls: async ({ page, api }, use) => {
    const calls = { count: 0 };
    await page.route(API, (route: Route) => {
      calls.count++;
      return api.fails
        ? route.fulfill({ status: 500, body: 'error' })
        : route.fulfill({
            contentType: 'application/json',
            body: JSON.stringify(api.cars ?? fixtureCars),
          });
    });
    // Keep tests offline: the Vue page pulls jQuery from a CDN and fonts from Google.
    await page.route(/cdnjs\.cloudflare\.com/, (route) => route.abort());
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
    await use(calls);
  },
  showroom: async ({ page, apiCalls }, use) => {
    void apiCalls; // ensure routes are installed before navigation
    await use(new Showroom(page));
  },
});

/** Page object: every selector the suite relies on lives here, so the port only touches this file. */
export class Showroom {
  constructor(readonly page: Page) {}

  /** Navigate and wait for the list to render. `hash` is e.g. "#brand=Tesla". */
  async goto(hash = '') {
    await this.page.goto(`/${hash}`);
    await expect(this.count).toBeVisible();
  }

  get count() {
    return this.page.getByRole('heading', { level: 2, name: /^\d+ Vehicles?$/ });
  }
  get cards() {
    return this.page.getByRole('article');
  }
  card(name: string) {
    return this.cards.filter({
      has: this.page.getByRole('heading', { level: 3, name, exact: true }),
    });
  }
  async cardNames() {
    const names = await this.cards.getByRole('heading', { level: 3 }).allTextContents();
    return names.map((n) => n.trim());
  }
  /** Asserts the exact (ordered) list of car names shown. */
  async expectCars(names: string[]) {
    await expect(this.cards.getByRole('heading', { level: 3 })).toHaveText(names);
  }
  /** Asserts the applied-filter pills, in any order. */
  async expectPills(labels: string[]) {
    await expect(this.pills).toHaveCount(labels.length);
    await expect
      .poll(async () => (await this.pills.allTextContents()).map((t) => t.trim()).sort())
      .toEqual([...labels].sort());
  }
  async expectCarSet(names: string[]) {
    await expect(this.cards).toHaveCount(names.length);
    expect((await this.cardNames()).sort()).toEqual([...names].sort());
  }

  // Sidebar filters
  get sidebar() {
    return this.page.locator('#filter-sidebar');
  }
  /**
   * The <label> for a sidebar option. Inputs are visually replaced by their labels, so tests
   * click labels like a user would; Playwright maps check()/toBeChecked() to the input.
   */
  filter(label: string) {
    return this.sidebar.locator('label').filter({ hasText: exactly(label) });
  }
  get sort() {
    return this.page.getByLabel('Sort');
  }

  // Personas
  persona(name: string) {
    return this.page.getByRole('button', { name, exact: true });
  }

  // Applied-filter pills
  get pills() {
    return this.page.getByRole('button', { name: /^Deselect / });
  }
  get clearAll() {
    return this.page.getByRole('button', { name: 'Clear All Filters' });
  }

  // Compare
  /** The compare toggle's <label> on a car card (reads "Compare" or "Selected"). */
  compareCheckbox(carName: string) {
    return this.card(carName).locator('label');
  }
  get compareButton() {
    return this.page.getByRole('button', { name: 'Compare', exact: true });
  }
  get compareStatus() {
    return this.page.getByText(/of 3 cars selected for comparison/);
  }
  get compareDialog() {
    return this.page.getByRole('dialog', { name: 'Car Compare' });
  }

  // EV Explorer
  get explorer() {
    return this.page.getByRole('dialog', { name: 'EV Explorer' });
  }
  get explorerQuestion() {
    return this.explorer.locator('legend');
  }
  /** An answer's <label>; its text is the option label followed by the remaining-car count. */
  explorerOption(label: string) {
    return this.explorer
      .locator('label')
      .filter({ hasText: new RegExp(`^\\s*${escape(label)}\\s*\\d+\\s*$`) });
  }
  explorerButton(name: 'Start' | 'Next' | 'Skip' | 'Back' | 'Close' | 'View My Cars') {
    return this.explorer.getByRole('button', { name, exact: name !== 'Close' });
  }
  get retakeQuiz() {
    return this.page.getByRole('button', { name: 'Retake the Quiz' });
  }
  get explorerResults() {
    return this.explorer.getByText(/^Results: \d+ Vehicles?$/);
  }
}

function exactly(s: string) {
  return new RegExp(`^\\s*${escape(s)}\\s*$`);
}

function escape(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
