import { useEffect, useReducer, useRef } from 'react';
import { countFor, QUESTIONS, remainingCars, type Question } from '../lib/explorer';
import { EMPTY_FILTERS, filterGroup, isArrayFilter, isBlank, toggleValue } from '../lib/filters';
import type { Car, Filters, FilterValue } from '../lib/types';
import { Icon } from './Icon';
import { Modal } from './Modal';

const SPLASH = 0;
const COMPLETE = QUESTIONS.length + 1;

type QuizState = {
  /** SPLASH, a question id (1 to 5), or COMPLETE. */
  step: number;
  answers: Filters;
  /** False after Next was pressed with no answer. */
  valid: boolean;
};

type QuizAction =
  | { type: 'toggle'; question: Question; value: FilterValue }
  | { type: 'next' }
  | { type: 'skip' }
  | { type: 'back' };

const questionAt = (step: number) => QUESTIONS.find((q) => q.id === step);

/** Clear the answer to the question on screen (Skip and Back both drop it). */
function clearCurrent(state: QuizState): Filters {
  // On the results screen, Back reopens (and clears) the last question
  const question = questionAt(state.step === COMPLETE ? QUESTIONS.length : state.step);
  return question
    ? { ...state.answers, [question.filter]: EMPTY_FILTERS[question.filter] }
    : state.answers;
}

function quizReducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case 'toggle': {
      const { filter } = action.question;
      const answers = isArrayFilter(filter)
        ? toggleValue(state.answers, filter, action.value)
        : { ...state.answers, [filter]: String(action.value) };
      return { ...state, answers };
    }
    case 'next': {
      const question = questionAt(state.step);
      if (question && isBlank(state.answers[question.filter])) return { ...state, valid: false };
      return { ...state, step: state.step + 1, valid: true };
    }
    case 'skip':
      return { answers: clearCurrent(state), step: state.step + 1, valid: true };
    case 'back':
      return { answers: clearCurrent(state), step: state.step - 1, valid: true };
  }
}

type ExplorerProps = {
  open: boolean;
  cars: Car[];
  onClose: () => void;
  /** The last question was answered: these answers become My Matches. */
  onComplete: (answers: Filters) => void;
  /** "View My Cars": apply the answers to the showroom. */
  onApply: (answers: Filters) => void;
};

export function Explorer({ open, cars, onClose, onComplete, onApply }: ExplorerProps) {
  return (
    <Modal open={open} onClose={onClose} labelledBy="evExplorerModal-title">
      {/* Mounted only while open, so every visit starts over */}
      {open && <Quiz cars={cars} onClose={onClose} onComplete={onComplete} onApply={onApply} />}
    </Modal>
  );
}

function Quiz({ cars, onClose, onComplete, onApply }: Omit<ExplorerProps, 'open'>) {
  const [{ step, answers, valid }, dispatch] = useReducer(quizReducer, {
    step: SPLASH,
    answers: EMPTY_FILTERS,
    valid: true,
  });
  const question = questionAt(step);
  const complete = step === COMPLETE;
  const progress = complete ? 100 : (question?.progress ?? 0);

  const remaining = remainingCars(cars, answers, question);

  // Each new question takes focus, so screen readers announce it
  const legendRef = useRef<HTMLLegendElement>(null);
  useEffect(() => {
    legendRef.current?.focus();
  }, [step]);

  // Finished answers become "My Matches"
  useEffect(() => {
    if (complete) onComplete(answers);
  }, [complete, answers, onComplete]);

  return (
    <div className="modal-content">
      <div className="ev-explorer" role="document">
        <div className="modal-header">
          <h2 id="evExplorerModal-title" className="modal-title" tabIndex={-1}>
            EV Explorer
          </h2>

          {progress !== 0 && (
            <button
              type="button"
              className="link-btn modal-back"
              onClick={() => dispatch({ type: 'back' })}
            >
              <span className="icon-back" aria-hidden="true" /> <span>Back</span>
            </button>
          )}
          <button
            type="button"
            className="link-btn modal-close"
            aria-label="Close this dialog window"
            onClick={onClose}
          >
            <span>Close</span> <span className="icon-close" aria-hidden="true" />
          </button>

          {progress !== 0 && (
            <div className="ev-explorer__progress-bar">
              <div className="ev-explorer__progress-fill">
                <div
                  className="ev-explorer__progress-empty"
                  style={{ width: `calc(100% - ${progress}%)` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="modal-body" data-splash={progress === 0 ? 'true' : undefined}>
          {step === SPLASH && (
            <div className="ev-explorer__splash">
              <h3 className="ev-explorer__intro">Find Your Match</h3>
              <p className="ev-explorer__blurb">
                We&apos;ll match you with the electric vehicles that meet your unique needs.
              </p>
              <button
                type="button"
                className="btn-branded ev-explorer__start"
                onClick={() => dispatch({ type: 'skip' })}
              >
                Start
              </button>
            </div>
          )}

          {question && (
            <div>
              <div className="vh">
                Step {question.id} of {QUESTIONS.length}
              </div>

              {!valid && <div>Please choose an option below.</div>}

              <fieldset className="ev-explorer__fieldset">
                <legend className="ev-explorer__question" tabIndex={-1} ref={legendRef}>
                  {question.text}
                </legend>

                <div className="ev-explorer__answers">
                  {filterGroup(question.filter).options.map((option, a) => (
                    <Answer
                      key={String(option.value)}
                      question={question}
                      index={a}
                      label={option.label}
                      value={option.value}
                      remaining={countFor(remaining, question.filter, option.value)}
                      answers={answers}
                      onToggle={() => dispatch({ type: 'toggle', question, value: option.value })}
                    />
                  ))}
                </div>
              </fieldset>
            </div>
          )}

          {question && (
            <div className="ev-explorer__nav">
              <div className="ev-explorer__total-count">Results: {remaining.length} Vehicles</div>
              <button
                type="button"
                className="btn-secondary ev-explorer__skip"
                onClick={() => dispatch({ type: 'skip' })}
              >
                Skip
              </button>{' '}
              <button
                type="button"
                className="btn-primary ev-explorer__next"
                onClick={() => dispatch({ type: 'next' })}
              >
                Next
              </button>
            </div>
          )}

          {complete && (
            <div className="ev-explorer__complete">
              <h3 className="ev-explorer__complete-title">
                We found {remaining.length} cars for you!
              </h3>
              <button type="button" className="btn-primary" onClick={() => onApply(answers)}>
                View My Cars
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

type AnswerProps = {
  question: Question;
  index: number;
  label: string;
  value: FilterValue;
  /** Cars this answer would leave; 0 disables it. */
  remaining: number;
  answers: Filters;
  onToggle: () => void;
};

function Answer({ question, index, label, value, remaining, answers, onToggle }: AnswerProps) {
  const current = answers[question.filter];
  const selected = Array.isArray(current)
    ? (current as FilterValue[]).includes(value)
    : current === String(value);
  const id = `question-${question.id}-answer-${index}`;
  const disabled = remaining === 0;
  const tile = question.style === 'threeup' || question.style === 'fiveup';

  const input = (
    <input
      type={question.style === 'single' ? 'radio' : 'checkbox'}
      className="ev-explorer__input"
      id={id}
      name={`question-${question.id}`}
      value={value}
      checked={selected}
      disabled={disabled}
      onChange={onToggle}
      data-question={question.id}
      data-ga-style-name={`${question.filter}, ${label}`}
    />
  );
  const count = <span className="ev-explorer__remaining-count">{remaining}</span>;

  if (!tile) {
    const base = 'ev-explorer__simple-input';
    return (
      <div className="ev-explorer__item" data-style={question.style}>
        <div
          className={disabled ? `${base} ${base}--disabled` : base}
          data-selected={selected ? 'true' : undefined}
        >
          {input}
          <label className="ev-explorer__label" htmlFor={id}>
            <span>{label}</span>
            {count}
          </label>
        </div>
      </div>
    );
  }

  const base = `ev-explorer__${question.style}-input`;
  return (
    <div className="ev-explorer__item" data-style={question.style}>
      <div
        className={disabled ? `${base} ${base}--disabled` : base}
        data-selected={selected ? 'true' : undefined}
      >
        <label className="ev-explorer__label" htmlFor={id}>
          <Icon
            name={`${question.filter}-${String(value).toLowerCase()}`}
            className="ev-explorer__option-icon"
          />
          {input}
          {selected && (
            <span>
              <Icon name="icon-check" className="ev-explorer__answer-check" />
            </span>
          )}
          <span className="ev-explorer__text-label">{label}</span>
          {count}
        </label>
      </div>
    </div>
  );
}
