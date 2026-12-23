import type { CSSProperties } from 'react';
import { currency, milesShort } from '../lib/format';
import type { Car } from '../lib/types';
import { Icon } from './Icon';

type CarCardProps = {
  car: Car;
  index: number;
  selected: boolean;
  /** The compare limit is reached and this car isn't one of the picks. */
  selectionLocked: boolean;
  onToggleCompare: () => void;
  /** Delay for the first-load entrance animation, or undefined for none. */
  enterDelay?: number;
};

export function CarCard({
  car,
  index,
  selected,
  selectionLocked,
  onToggleCompare,
  enterDelay,
}: CarCardProps) {
  const inputId = `selected-${car.id}`;
  const entering = enterDelay !== undefined;

  return (
    <li
      className={`showroom__vehicle${entering ? ' showroom__vehicle--enter' : ''}`}
      data-index={index}
      data-selected={selected ? 'true' : undefined}
      style={entering ? ({ '--enter-delay': `${enterDelay}ms` } as CSSProperties) : undefined}
    >
      <article
        className={`showroom__content${selectionLocked ? ' showroom__content--disabled' : ''}`}
        aria-label={`${car.brand} ${car.name}`}
      >
        <input
          type="checkbox"
          name="selected"
          id={inputId}
          value={car.id}
          checked={selected}
          disabled={selectionLocked}
          onChange={onToggleCompare}
        />
        <label htmlFor={inputId}>{selected ? 'Selected' : 'Compare'}</label>

        <div className="showroom__image">
          <a href={car.url}>
            {car.image && (
              <img src={`/images/${car.image}`} alt={car.name} data-ga-car-name={car.name} />
            )}
          </a>

          {car.dealAvailable && (
            <div className="ezev-tag ezev-tag--deal">
              <div className="ezev-tag__mask">
                <span className="ezev-tag__icon ezev-tag__icon--about-ezev" />
                <span className="ezev-tag__text">Deal Available</span>
              </div>
            </div>
          )}
        </div>

        <div className="showroom__heading">
          <h3 className="showroom__name">
            <a href={car.url} data-ga-car-name={car.name}>
              {car.name}
            </a>
          </h3>
          <span className="showroom__icon">
            <Icon
              name="icon-car-type-electric"
              className="showroom__type-icon showroom__type-icon--electric"
            />
            {car.fuelType !== 'Electric Vehicle' && (
              <Icon
                name="icon-car-type-hybrid"
                className="showroom__type-icon showroom__type-icon--hybrid"
              />
            )}
          </span>
        </div>

        <div className="showroom__type">{car.fuelType}</div>

        <table className="showroom__stats-table">
          <tbody>
            {car.electricRange > 0 && (
              <tr>
                <th>Electric Range</th>
                <td>{milesShort(car.electricRange)}</td>
              </tr>
            )}
            {car.totalRange > 0 && (
              <tr>
                <th>Total Range</th>
                <td>{milesShort(car.totalRange)}</td>
              </tr>
            )}
            {car.annualGasSavings > 0 && (
              <tr>
                <th>Yearly Gas Savings*</th>
                <td>{currency(car.annualGasSavings)}</td>
              </tr>
            )}
            <tr>
              <th>MSRP After Federal Incentives</th>
              <td className="showroom__price">{currency(car.price)}</td>
            </tr>
          </tbody>
        </table>
      </article>
    </li>
  );
}
