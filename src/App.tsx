import { useCallback, useState } from 'react';
import { AppliedFilters } from './components/AppliedFilters';
import { CarList } from './components/CarList';
import { CompareBar } from './components/CompareBar';
import { CompareModal } from './components/CompareModal';
import { Explorer } from './components/Explorer';
import { FilterSidebar } from './components/FilterSidebar';
import { Personas } from './components/Personas';
import { ShowroomHeader } from './components/ShowroomHeader';
import { useCars } from './hooks/useCars';
import type { Filters } from './lib/types';
import { ShowroomProvider } from './state/ShowroomProvider';
import { useShowroom } from './state/showroomContext';

export function App() {
  const data = useCars();
  return (
    <ShowroomProvider data={data}>
      <Showroom />
    </ShowroomProvider>
  );
}

function Showroom() {
  const { state, dispatch, data } = useShowroom();
  const [compareOpen, setCompareOpen] = useState(false);
  // Stable, because the Explorer reports completion from an effect
  const onExplorerComplete = useCallback(
    (results: Filters) => dispatch({ type: 'explorerCompleted', results }),
    [dispatch],
  );

  return (
    <div className="showroom">
      <main id="showroom">
        <div className="flex-wrap">
          <Personas onOpenExplorer={() => dispatch({ type: 'openExplorer' })} />

          <div className="showroom__cars">
            <ShowroomHeader />
            <AppliedFilters />
            <CompareBar onCompare={() => setCompareOpen(true)} />
            <CarList />
          </div>

          <FilterSidebar />
        </div>

        <CompareModal open={compareOpen} onClose={() => setCompareOpen(false)} />
        {/* The Explorer needs the cars, so it opens (even from #showExplorer) once they're in */}
        {data.status === 'ready' && (
          <Explorer
            open={state.explorerOpen}
            cars={data.cars}
            onClose={() => dispatch({ type: 'closeExplorer' })}
            onComplete={onExplorerComplete}
            onApply={(results) => dispatch({ type: 'explorerApplied', results })}
          />
        )}
      </main>
    </div>
  );
}
