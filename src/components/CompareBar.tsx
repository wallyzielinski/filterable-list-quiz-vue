import { MAX_COMPARED } from '../config';
import { useShowroom } from '../state/showroomContext';

export function CompareBar({ onCompare }: { onCompare: () => void }) {
  const { state } = useShowroom();
  const count = state.compared.length;
  if (count === 0) return null;

  return (
    <div className="showroom__compare-wrap">
      <span>
        {count} of {MAX_COMPARED} cars selected for comparison
      </span>
      <button
        type="button"
        className="showroom__compare-cta btn-branded"
        disabled={count <= 1}
        onClick={onCompare}
      >
        Compare
      </button>
    </div>
  );
}
