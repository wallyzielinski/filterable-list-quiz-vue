import { PERSONAS } from '../lib/personas';
import type { Filters } from '../lib/types';
import { useShowroom } from '../state/showroomContext';

/** Preset filter shortcuts, plus "Find Your Match" / "My Matches" for the EV Explorer. */
export function Personas({ onOpenExplorer }: { onOpenExplorer: () => void }) {
  const { state, dispatch, data, isActive } = useShowroom();
  const disabled = data.status !== 'ready';

  // Clicking the active persona clears it; any other applies its filters
  const apply = (filters: Filters) =>
    dispatch(isActive(filters) ? { type: 'clearFilters' } : { type: 'setFilters', filters });

  const matches = state.explorerResults;

  return (
    <div className="showroom__personas">
      <div className="flex-wrap">
        <div className="showroom__group showroom__group--your-matches">
          <button
            type="button"
            className={`btn-reset${isActive(matches) ? ' active' : ''}`}
            disabled={disabled}
            onClick={() => (matches ? apply(matches) : onOpenExplorer())}
          >
            {matches ? 'My Matches' : 'Find Your Match'}
          </button>
        </div>
        {PERSONAS.map((persona) => (
          <div key={persona.label} className={`showroom__group showroom__group--${persona.group}`}>
            <button
              type="button"
              className={`btn-reset${isActive(persona.filters) ? ' active' : ''}`}
              disabled={disabled}
              onClick={() => apply(persona.filters)}
            >
              {persona.label}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
