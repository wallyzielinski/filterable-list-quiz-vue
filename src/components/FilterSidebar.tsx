import { FILTER_GROUPS } from '../lib/filters';
import type { FilterValue } from '../lib/types';
import { useShowroom } from '../state/showroomContext';

export function FilterSidebar() {
  const { state, dispatch, data, applied } = useShowroom();
  const disabled = data.status !== 'ready';

  return (
    <div id="filter-sidebar" className="showroom__sidebar">
      {FILTER_GROUPS.map((group) => {
        const current = state.filters[group.key];
        const isChecked = (value: FilterValue) =>
          Array.isArray(current) ? (current as FilterValue[]).includes(value) : current === value;

        return (
          <fieldset key={group.key} className="filter-sidebar-fieldset" disabled={disabled}>
            <div className="accordion__tab">
              <legend className="filter-sidebar-legend">{group.label}</legend>

              <div className="filter-sidebar-applied-filters">
                {applied
                  .filter((tag) => tag.key === group.key)
                  .map((tag) => (
                    <span key={String(tag.value)} className="filter-sidebar-applied">
                      {tag.label}
                      <span className="comma">, </span>
                    </span>
                  ))}
              </div>
            </div>

            <div className="accordion__panel filter-sidebar-filter-options">
              {group.options.map((option, o) => {
                const id = `${group.key}-${o}`;
                return (
                  <div
                    key={String(option.value)}
                    className={
                      group.input === 'checkbox' ? 'checkbox-wrap checkbox-wrap--50-50' : ''
                    }
                  >
                    <input
                      type={group.input}
                      name={group.key}
                      id={id}
                      value={option.value}
                      checked={isChecked(option.value)}
                      onChange={() =>
                        dispatch({ type: 'toggleFilter', key: group.key, value: option.value })
                      }
                    />
                    <label htmlFor={id}>{option.label}</label>
                  </div>
                );
              })}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
