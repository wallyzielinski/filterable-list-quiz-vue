import { filterCars, matchesValue } from './filters';
import type { Car, FilterKey, Filters, FilterValue } from './types';

export type QuestionStyle = 'threeup' | 'multi' | 'single' | 'fiveup';

export type Question = {
  id: number;
  /** Shown in the progress bar while this question is open. */
  progress: number;
  text: string;
  filter: FilterKey;
  style: QuestionStyle;
};

export const QUESTIONS: Question[] = [
  { id: 1, progress: 10, text: 'What styles do you prefer?', filter: 'bodyType', style: 'threeup' },
  { id: 2, progress: 20, text: 'How many seats do you need?', filter: 'seats', style: 'multi' },
  {
    id: 3,
    progress: 40,
    text: 'What is your daily commute (one way)?',
    filter: 'range',
    style: 'single',
  },
  {
    id: 4,
    progress: 60,
    text: 'What are your preferred brands?',
    filter: 'brand',
    style: 'fiveup',
  },
  { id: 5, progress: 80, text: "What's your budget?", filter: 'budget', style: 'single' },
];

/**
 * Cars left by the answers so far. While a question is open its own answer is left out,
 * so the counts show what each option would leave.
 */
export function remainingCars(cars: Car[], answers: Filters, openQuestion?: Question): Car[] {
  return filterCars(cars, answers, openQuestion?.filter);
}

/** How many of `cars` one answer option would keep. */
export function countFor(cars: Car[], key: FilterKey, value: FilterValue): number {
  return cars.filter((car) => matchesValue(car, key, value)).length;
}
