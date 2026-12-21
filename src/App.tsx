import { Icon } from './components/Icon.tsx';

// Phase 1 shell: the page frame with the real class names, so the migrated styles,
// fonts and icon sprite can be checked. Data, filters and behavior arrive in Phases 2-4.
const personas = [
  'Find Your Match',
  'Budget Conscious',
  'Luxe & Lavish',
  'Safety First',
  'Green Commute',
];
const personaGroups = ['your-matches', 'budget', 'lux', 'family', 'commute'];

export function App() {
  return (
    <div className="showroom">
      <main id="showroom">
        <div className="flex-wrap">
          <div className="showroom__personas">
            <div className="flex-wrap">
              {personas.map((label, i) => (
                <div key={label} className={`showroom__group showroom__group--${personaGroups[i]}`}>
                  <button type="button" className="btn-reset">
                    {label}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="showroom__cars">
            <div className="showroom__header flex-wrap">
              <h2 className="showroom__count">Vehicles</h2>
              <div className="showroom__controls">
                <div className="select-wrap select-wrap--inset-label">
                  <select id="showroomSort" className="showroom__sort" defaultValue="default">
                    <option value="default">A - Z</option>
                  </select>
                  <label htmlFor="showroomSort">Sort</label>
                </div>
              </div>
            </div>

            <div className="showroom__list">
              <ul>
                <li className="showroom__no-results">
                  <div>
                    <Icon name="bodyType-sedan" width={120} height={36} />
                    <p>The vehicle list arrives in Phase 4.</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          <div id="filter-sidebar" className="showroom__sidebar" />
        </div>
      </main>
    </div>
  );
}
