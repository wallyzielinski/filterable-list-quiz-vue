import { isSortKey, SORT_OPTIONS } from '../lib/sort';
import { useShowroom } from '../state/showroomContext';

export function ShowroomHeader() {
  const { state, dispatch, data, results } = useShowroom();
  const count = results.length;

  return (
    <div className="showroom__header flex-wrap">
      <h2 className="showroom__count">
        {data.status === 'ready' ? (
          `${count} Vehicle${count === 1 ? '' : 's'}`
        ) : (
          <>
            <span className="skeleton skeleton--count" aria-hidden="true" />
            <span className="vh">
              {data.status === 'loading' ? 'Loading vehicles' : 'Vehicles'}
            </span>
          </>
        )}
      </h2>

      <div className="showroom__controls">
        <div className="select-wrap select-wrap--inset-label">
          <select
            id="showroomSort"
            className="showroom__sort"
            value={state.sort}
            disabled={data.status !== 'ready'}
            onChange={(e) => {
              if (isSortKey(e.target.value)) dispatch({ type: 'setSort', sort: e.target.value });
            }}
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <label htmlFor="showroomSort">Sort</label>
        </div>
      </div>
    </div>
  );
}
