import { Fragment, type ReactNode } from 'react';
import { co2, currency, miles, number } from '../lib/format';
import type { Car } from '../lib/types';
import { useShowroom } from '../state/showroomContext';
import { Modal } from './Modal';

const afterDiscounts = (c: Car) => c.price - c.federalIncentivesValue - c.stateRebateValue;

type Row = { label: string; value: (car: Car) => ReactNode; total?: boolean };

/** Table sections; a spacer row goes between them. */
const SECTIONS: Row[][] = [
  [
    { label: 'MSRP', value: (c) => currency(c.price) },
    { label: 'Federal Incentives', value: (c) => currency(c.federalIncentivesValue) },
    { label: 'State Rebate', value: (c) => currency(c.stateRebateValue) },
    { label: 'MSRP After Discounts *', value: (c) => currency(afterDiscounts(c)), total: true },
  ],
  [
    { label: 'Fuel Cost**', value: (c) => currency(c.fuelCost) },
    { label: 'Maintenance**', value: (c) => currency(c.maintenanceValue) },
    {
      label: 'Total Cost to Own**',
      value: (c) => currency(afterDiscounts(c) + c.fuelCost + c.maintenanceValue),
      total: true,
    },
  ],
  [
    { label: 'Fuel Type', value: (c) => <span>{c.fuelType}</span> },
    { label: 'Electric Range', value: (c) => miles(c.electricRange) },
    { label: 'Gas Range', value: (c) => miles(c.totalRange - c.electricRange) },
    { label: 'Total Range', value: (c) => miles(c.totalRange), total: true },
  ],
  [
    {
      label: '0-60 Acceleration',
      value: (c) => (c.acceleration ? `${c.acceleration} seconds` : 'N/A'),
      total: true,
    },
  ],
  [
    {
      label: 'CO2 emissions gas equivalent',
      value: (c) => (c.co2EmissionsGasEquivalent ? number(c.co2EmissionsGasEquivalent) : 'N/A'),
    },
    {
      label: 'Carbon Footprint',
      value: (c) => (c.carbonFootprint ? co2(c.carbonFootprint) : 'N/A'),
      total: true,
    },
  ],
];

export function CompareModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, sorted } = useShowroom();
  // Columns follow the list's current sort order
  const cars = sorted.filter((car) => state.compared.includes(car.id));

  const spacer = (
    <tbody className="spacer">
      <tr>
        <td />
        {cars.map((car) => (
          <td key={car.id} />
        ))}
      </tr>
    </tbody>
  );

  return (
    <Modal open={open} onClose={onClose} labelledBy="compare-title" closeOnBackdrop>
      <div className="modal-content">
        <div role="document">
          <div className="modal-header">
            <h2 className="modal-title" id="compare-title" tabIndex={-1}>
              Car Compare
            </h2>
            <button
              type="button"
              className="link-btn modal-close"
              aria-label="Close this dialog window"
              onClick={onClose}
            >
              Close <span className="icon-close" aria-hidden="true" />
            </button>
          </div>

          <div className="modal-body">
            <div className="table-responsive table-responsive--fixed">
              <table className="comparison-chart">
                <caption className="vh">Compare selected models</caption>
                <thead>
                  <tr>
                    <td />
                    {cars.map((car) => (
                      <th
                        key={car.id}
                        scope="col"
                        className="comparison-chart__vehicle"
                        aria-label={`${car.brand} ${car.name}`}
                      >
                        <img src={`/images/${car.image}`} alt={`${car.brand} ${car.name}`} />
                        <h4>{car.name}</h4>
                        <p>{car.fuelType}</p>
                        <a href={car.url}>Vehicle Details</a>
                      </th>
                    ))}
                  </tr>
                </thead>
                {spacer}
                {SECTIONS.map((rows, s) => (
                  <Fragment key={s}>
                    {s > 0 && spacer}
                    <tbody>
                      {rows.map((row) => (
                        <tr
                          key={row.label}
                          className={row.total ? 'comparison-chart__total' : undefined}
                        >
                          <th scope="row">{row.label}</th>
                          {cars.map((car) => (
                            <td key={car.id}>{row.value(car)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </Fragment>
                ))}
              </table>
            </div>

            <p className="disclaimer">
              *There may be more discounts available - sign in or register to learn more
              <br />
              **Over 5 years
            </p>

            <div className="modal-cta-holder">
              <a href="/contact-us" className="btn-secondary">
                Contact an EV Expert
              </a>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
