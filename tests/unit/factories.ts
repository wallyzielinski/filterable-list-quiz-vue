import type { Car } from '../../src/lib/types';

let nextId = 1;

/**
 * A valid Car for tests. Pass only the fields a test cares about; the rest get
 * sensible defaults, so each test shows exactly what matters to it.
 *
 *   makeCar({ name: 'Leaf', price: 37500 })
 */
export function makeCar(overrides: Partial<Car> = {}): Car {
  const id = nextId++;
  return {
    id,
    brand: 'Brand',
    name: `Car ${id}`,
    url: '#',
    image: 'car.png',
    dealAvailable: false,
    fuelType: 'Electric Vehicle',
    electricRange: 200,
    totalRange: 200,
    annualGasSavings: 1000,
    price: 40000,
    federalIncentivesValue: 0,
    stateRebateValue: 0,
    fuelCost: 2000,
    maintenanceValue: 2000,
    acceleration: null,
    co2EmissionsGasEquivalent: null,
    carbonFootprint: null,
    seats: 5,
    bodyType: 'Sedan',
    ...overrides,
  };
}
