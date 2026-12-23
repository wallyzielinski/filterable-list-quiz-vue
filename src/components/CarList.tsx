import { useEffect, useRef, useState } from 'react';
import { MAX_COMPARED } from '../config';
import { useShowroom } from '../state/showroomContext';
import { CarCard } from './CarCard';

const SKELETON_CARDS = 6;
/** First-load entrance: each card starts this much after the previous one. */
const STAGGER_MS = 40;
/** Cap the stagger so a long list doesn't keep animating. */
const MAX_STAGGERED = 12;
/** Matches the showroom__vehicle--enter animation duration in _skeleton.scss. */
const ENTER_MS = 400;

function SkeletonCard() {
  return (
    <li className="showroom__vehicle showroom__vehicle--skeleton" aria-hidden="true">
      <div className="showroom__content">
        <span className="skeleton skeleton--image" />
        <span className="skeleton skeleton--title" />
        <span className="skeleton skeleton--line" />
        <span className="skeleton skeleton--line" />
        <span className="skeleton skeleton--line" />
      </div>
    </li>
  );
}

export function CarList() {
  const { state, dispatch, data, results, isActive } = useShowroom();
  const visible = results.slice(0, state.shown);

  // Animate the cards in once, when the data first arrives
  const [intro, setIntro] = useState(true);
  const ready = data.status === 'ready';
  useEffect(() => {
    if (!ready) return;
    const done = setTimeout(() => setIntro(false), STAGGER_MS * MAX_STAGGERED + ENTER_MS);
    return () => clearTimeout(done);
  }, [ready]);

  // After Load More, move focus to the first newly shown car
  const listRef = useRef<HTMLUListElement>(null);
  const focusIndex = useRef<number | null>(null);
  useEffect(() => {
    if (focusIndex.current === null) return;
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${focusIndex.current}"] .showroom__image a`)
      ?.focus();
    focusIndex.current = null;
  }, [state.shown]);

  if (data.status === 'error') {
    return (
      <div className="showroom__list">
        <p className="showroom__error" role="alert">
          Sorry, we couldn’t load the vehicle list. Please refresh the page to try again.
        </p>
      </div>
    );
  }

  if (data.status === 'loading') {
    return (
      <div className="showroom__list" aria-busy="true">
        <ul>
          {Array.from({ length: SKELETON_CARDS }, (_, i) => (
            <SkeletonCard key={i} />
          ))}
        </ul>
      </div>
    );
  }

  const locked = state.compared.length >= MAX_COMPARED;

  return (
    <div className="showroom__list">
      <ul ref={listRef}>
        {results.length === 0 && (
          <li className="showroom__no-results">
            <div>No results found</div>
          </li>
        )}

        {visible.map((car, index) => {
          const selected = state.compared.includes(car.id);
          return (
            <CarCard
              key={car.id}
              car={car}
              index={index}
              selected={selected}
              selectionLocked={locked && !selected}
              onToggleCompare={() => dispatch({ type: 'toggleCompare', id: car.id })}
              enterDelay={intro ? Math.min(index, MAX_STAGGERED) * STAGGER_MS : undefined}
            />
          );
        })}
      </ul>

      {results.length > state.shown && (
        <div className="showroom__load-more">
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              focusIndex.current = state.shown;
              dispatch({ type: 'loadMore' });
            }}
          >
            Load More
          </button>
        </div>
      )}

      {isActive(state.explorerResults) && (
        <div className="showroom__retake">
          <p className="showroom__retake-text">Not quite right?</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => dispatch({ type: 'openExplorer' })}
          >
            Retake the Quiz
          </button>
        </div>
      )}
    </div>
  );
}
