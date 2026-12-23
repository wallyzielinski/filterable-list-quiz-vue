import { test, expect, reactOnly, type Showroom } from './support/app';

async function openExplorer(showroom: Showroom) {
  await showroom.persona('Find Your Match').click();
  await expect(showroom.explorer).toBeVisible();
}

async function start(showroom: Showroom) {
  await openExplorer(showroom);
  await showroom.explorerButton('Start').click();
  await expect(showroom.explorerQuestion).toHaveText('What styles do you prefer?');
}

/** Hatchback -> 5 seats -> <50 mi -> Hyundai/Nissan -> <$35k  ==> Ioniq Electric */
async function completeQuiz(showroom: Showroom) {
  await start(showroom);
  const answer = async (labels: string[], nextQuestion?: string) => {
    for (const label of labels) await showroom.explorerOption(label).check();
    await showroom.explorerButton('Next').click();
    if (nextQuestion) await expect(showroom.explorerQuestion).toHaveText(nextQuestion);
  };
  await answer(['Hatchback'], 'How many seats do you need?');
  await answer(['5 Seats'], 'What is your daily commute (one way)?');
  await answer(['< 50 mi. commute'], 'What are your preferred brands?');
  await answer(['Hyundai', 'Nissan'], "What's your budget?");
  await answer(['< $35,000 (Economy)']);
}

test.describe('EV Explorer', () => {
  test.beforeEach(async ({ showroom }) => {
    await showroom.goto();
  });

  test('opens on the splash screen', async ({ showroom }) => {
    await openExplorer(showroom);
    await expect(showroom.explorer.getByRole('heading', { name: 'Find Your Match' })).toBeVisible();
    await expect(showroom.explorerButton('Back')).toHaveCount(0);
  });

  test('shows how many cars each answer leaves, and disables dead ends', async ({ showroom }) => {
    await start(showroom);
    await expect(showroom.explorerResults).toHaveText('Results: 9 Vehicles');

    const counts = { Sedan: 2, Hatchback: 3, Coupe: 0, Crossover: 0, Minivan: 1, SUV: 2, Truck: 1 };
    for (const [label, n] of Object.entries(counts)) {
      await expect(showroom.explorerOption(label), label).toHaveText(new RegExp(`\\D${n}\\s*$`));
    }
    await expect(showroom.explorerOption('Coupe')).toBeDisabled();
    await expect(showroom.explorerOption('Sedan')).toBeEnabled();
  });

  test('counts narrow as earlier answers apply', async ({ showroom }) => {
    await start(showroom);
    await showroom.explorerOption('Hatchback').check();
    await showroom.explorerButton('Next').click();

    await expect(showroom.explorerResults).toHaveText('Results: 3 Vehicles');
    await expect(showroom.explorerOption('5 Seats')).toHaveText(/\D3\s*$/);
    await expect(showroom.explorerOption('6+ Seats')).toBeDisabled();
  });

  test('Next requires an answer; Skip does not', async ({ showroom }) => {
    await start(showroom);
    await showroom.explorerButton('Next').click();
    await expect(showroom.explorer.getByText('Please choose an option below.')).toBeVisible();
    await expect(showroom.explorerQuestion).toHaveText('What styles do you prefer?');

    await showroom.explorerButton('Skip').click();
    await expect(showroom.explorerQuestion).toHaveText('How many seats do you need?');
    await expect(showroom.explorer.getByText('Please choose an option below.')).toHaveCount(0);
  });

  test('moves focus to each new question', async ({ showroom }) => {
    await start(showroom);
    await showroom.explorerButton('Skip').click();
    await expect(showroom.explorerQuestion).toBeFocused();
  });

  test('Back returns to the previous question, then the splash', async ({ showroom }) => {
    await start(showroom);
    await showroom.explorerButton('Skip').click();
    await showroom.explorerButton('Back').click();
    await expect(showroom.explorerQuestion).toHaveText('What styles do you prefer?');
    await showroom.explorerButton('Back').click();
    await expect(showroom.explorer.getByRole('heading', { name: 'Find Your Match' })).toBeVisible();
  });

  test('full quiz applies the answers to the showroom', async ({ showroom }) => {
    await completeQuiz(showroom);
    await expect(
      showroom.explorer.getByRole('heading', { name: /^We found 1 cars? for you!$/ }),
    ).toBeVisible();

    await showroom.explorerButton('View My Cars').click();
    await expect(showroom.explorer).toBeHidden();
    await showroom.expectCars(['Ioniq Electric']);
    await showroom.expectPills([
      'Hatchback',
      '5 Seats',
      '< 50 mi. commute',
      'Hyundai',
      'Nissan',
      '< $35,000 (Economy)',
    ]);
    await expect(showroom.filter('Hatchback')).toBeChecked();
    await expect(showroom.persona('My Matches')).toBeVisible();
  });

  test('"My Matches" is remembered for the session and toggles the saved answers', async ({
    showroom,
    page,
  }) => {
    await completeQuiz(showroom);
    await showroom.explorerButton('View My Cars').click();
    await expect(showroom.persona('My Matches')).toHaveClass(/\bactive\b/);

    await page.reload();
    await expect(showroom.count).toHaveText('1 Vehicle'); // restored from the hash
    await showroom.clearAll.click();
    await expect(showroom.count).toHaveText('9 Vehicles');

    await showroom.persona('My Matches').click();
    await showroom.expectCars(['Ioniq Electric']);
    await expect(showroom.persona('My Matches')).toHaveClass(/\bactive\b/);

    await showroom.persona('My Matches').click();
    await expect(showroom.count).toHaveText('9 Vehicles');
  });

  test('closes with the Close button or Escape, without touching filters', async ({
    showroom,
    page,
  }) => {
    await start(showroom);
    await showroom.explorerOption('Hatchback').check();

    await showroom.explorerButton('Close').click();
    await expect(showroom.explorer).toBeHidden();
    await expect(showroom.count).toHaveText('9 Vehicles');

    await openExplorer(showroom);
    await page.keyboard.press('Escape');
    await expect(showroom.explorer).toBeHidden();
  });

  test('reopening starts over', async ({ showroom }) => {
    await start(showroom);
    await showroom.explorerOption('Hatchback').check();
    await showroom.explorerButton('Next').click();
    await showroom.explorerButton('Close').click();

    await start(showroom);
    await expect(showroom.explorerOption('Hatchback')).not.toBeChecked();
    await expect(showroom.explorerResults).toHaveText('Results: 9 Vehicles');
  });

  test.describe('retaking the quiz', () => {
    reactOnly();

    test('My Matches offers a retake at the end of the list', async ({ showroom }) => {
      await expect(showroom.retakeQuiz).toHaveCount(0);
      await completeQuiz(showroom);
      await showroom.explorerButton('View My Cars').click();
      await expect(showroom.retakeQuiz).toBeVisible();

      // Only while the My Matches filters are applied
      await showroom.clearAll.click();
      await expect(showroom.retakeQuiz).toHaveCount(0);
    });

    test('an abandoned retake keeps the old matches', async ({ showroom }) => {
      await completeQuiz(showroom);
      await showroom.explorerButton('View My Cars').click();

      await showroom.retakeQuiz.click();
      await expect(
        showroom.explorer.getByRole('heading', { name: 'Find Your Match' }),
      ).toBeVisible();
      await showroom.explorerButton('Start').click();
      await showroom.explorerButton('Close').click();

      await showroom.expectCars(['Ioniq Electric']);
      await expect(showroom.persona('My Matches')).toHaveClass(/\bactive\b/);
    });

    test('a finished retake replaces My Matches', async ({ showroom }) => {
      await completeQuiz(showroom);
      await showroom.explorerButton('View My Cars').click();

      await showroom.retakeQuiz.click();
      await showroom.explorerButton('Start').click();
      await showroom.explorerOption('SUV').check();
      await showroom.explorerButton('Next').click();
      for (let i = 0; i < 4; i++) await showroom.explorerButton('Skip').click();
      await showroom.explorerButton('View My Cars').click();

      await showroom.expectPills(['SUV']);
      await expect(showroom.count).toHaveText('2 Vehicles');
      await expect(showroom.persona('My Matches')).toHaveClass(/\bactive\b/);
    });
  });
});
