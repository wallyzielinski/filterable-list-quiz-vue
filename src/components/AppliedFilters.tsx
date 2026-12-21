import { useShowroom } from '../state/showroomContext';
import { Icon } from './Icon';

/** Removable pills for each applied filter value. */
export function AppliedFilters() {
  const { applied, dispatch } = useShowroom();

  return (
    <div className="showroom__selected-filters">
      {applied.map((filter) => (
        <span key={`${filter.key}:${filter.value}`} aria-live="polite">
          <button
            type="button"
            className="showroom__tag"
            data-filter-value={filter.value}
            data-filter-type={filter.key}
            aria-label={`Deselect ${filter.label}`}
            onClick={() => dispatch({ type: 'removeFilter', key: filter.key, value: filter.value })}
          >
            {filter.label} <Icon name="icon-x" className="showroom__x-btn" />
          </button>
        </span>
      ))}

      {applied.length > 1 && ' '}
      {applied.length > 1 && (
        <button
          type="button"
          className="showroom__x-all link-btn"
          onClick={() => dispatch({ type: 'clearFilters' })}
        >
          Clear All<span className="vh"> Filters</span>
        </button>
      )}
    </div>
  );
}
