import { expect, test, type Page, type TestInfo } from '@playwright/test';

async function setup(page: Page, persistent = false): Promise<void> {
  await page.goto('/');
  await page.evaluate(() => window.sessionStorage.setItem('cherry:v2:ui:onboarding-seen', '1'));
  await page.getByRole('button', { name: persistent ? '保存する' : '今回は保存しない' }).click();
  page.once('dialog', (dialog) => dialog.accept('Phase 1 disposable workspace'));
  await page.getByRole('button', { name: '＋ 新しいワークスペース' }).click();
  await expect(page.locator('.cg-workspace-name')).toHaveText('Phase 1 disposable workspace');
}

async function addTask(page: Page, title: string): Promise<void> {
  await page.locator('.cg-fab').click();
  const form = page.locator('.cg-quick-create');
  await form.locator('.cg-quick-input').fill(title);
  await form.getByRole('button', { name: '作成' }).click();
  await expect(page.locator('.cg-task').filter({ hasText: title })).toBeVisible();
}

async function openSettings(page: Page): Promise<void> {
  const panel = page.locator('.cg-settings');
  if (!(await panel.isVisible())) {
    await page.getByRole('button', { name: '•••', exact: true }).click();
  }
  await expect(panel).toBeVisible();
}

async function record(
  page: Page,
  info: TestInfo,
  observation: Record<string, unknown>,
): Promise<void> {
  const report = {
    project: info.project.name,
    viewport: page.viewportSize(),
    ...observation,
  };
  console.log('[phase1-audit]', JSON.stringify(report));
  await info.attach('observation', {
    body: JSON.stringify(report, null, 2),
    contentType: 'application/json',
  });
  const screenshot = info.outputPath('viewport.png');
  await page.screenshot({ path: screenshot });
  await info.attach('viewport', { path: screenshot, contentType: 'image/png' });
}

// Observation tests: assertions establish that the scenario ran, not that the product is fixed.
test('B01 memory-mode locale change', async ({ page }, info) => {
  await setup(page);
  await addTask(page, 'Unsaved audit task');
  await openSettings(page);
  let navigations = 0;
  page.on('framenavigated', (frame) => {
    if (frame === page.mainFrame()) navigations += 1;
  });
  await page.getByLabel('言語').selectOption('en');
  const notNow = page.getByRole('button', { name: 'Not now', exact: true });
  const newWorkspace = page.getByRole('button', { name: '＋ New workspace', exact: true });
  const board = page.getByRole('button', { name: 'Board', exact: true });
  await expect(board.or(notNow).or(newWorkspace).first()).toBeVisible();
  if (await notNow.isVisible()) {
    await notNow.click();
    await expect(newWorkspace).toBeVisible();
  }
  const recent = page.getByRole('button', { name: 'Phase 1 disposable workspace', exact: true });
  if (await recent.isVisible()) {
    await recent.click();
    await expect(page.locator('.cg-workspace-name')).toHaveText('Phase 1 disposable workspace');
  }
  const task = page.locator('.cg-task').filter({ hasText: 'Unsaved audit task' });
  const retained = await task.isVisible();
  await record(page, info, {
    id: 'B01',
    navigations,
    retained,
    locale: await page.locator('html').getAttribute('lang'),
    outcome: navigations === 0 && retained ? 'not-reproduced' : 'reproduced',
  });
});

test('B03 residual data management after stop without clear', async ({ page }, info) => {
  await setup(page, true);
  await addTask(page, 'Stored audit task');
  await openSettings(page);
  const stop = page.getByRole('button', { name: '端末保存を停止', exact: true });
  await expect(stop).toBeVisible();
  await stop.click();
  await expect(stop).toHaveCount(0);
  await openSettings(page);
  const cleanup = page.getByRole('button', { name: /保存データを削除/ });
  const reachable = await cleanup.first().isVisible();
  const retained = await page
    .locator('.cg-task')
    .filter({ hasText: 'Stored audit task' })
    .isVisible();
  await record(page, info, {
    id: 'B03',
    cleanupReachable: reachable,
    memoryTaskRetained: retained,
    outcome: reachable && retained ? 'not-reproduced' : 'reproduced',
  });
});

test('B08 draft retention when changing desktop connection kind', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'Desktop-only connection kind chips');
  await setup(page);
  await addTask(page, 'Parent task');
  await page.locator('.cg-task').filter({ hasText: 'Parent task' }).click();
  await page.getByRole('button', { name: '＋ 次へ' }).click();
  const form = page.locator('.cg-quick-create');
  const input = form.locator('.cg-quick-input');
  await input.fill('Keep this draft');
  await form.locator('input[type="date"]').fill('2027-01-15');
  await form.locator('input[type="time"]').fill('14:30');
  await form.getByRole('button', { name: '↗ 分岐', exact: true }).click();
  await expect(form).toBeVisible();
  const title = await input.inputValue();
  const date = await form.locator('input[type="date"]').inputValue();
  const time = await form.locator('input[type="time"]').inputValue();
  await record(page, info, {
    id: 'B08-draft',
    title,
    date,
    time,
    outcome:
      title === 'Keep this draft' && date === '2027-01-15' && time === '14:30'
        ? 'not-reproduced'
        : 'reproduced',
  });
});

async function selectTask(page: Page, title: string): Promise<void> {
  const task = page.locator('.cg-task').filter({ hasText: title }).first();
  if ((await task.getAttribute('data-selected')) !== 'true') await task.click();
  await expect(page.locator('.cg-action-dock')).toBeVisible();
}

test('B02 memory-mode backup controls and reload warning', async ({ page }, info) => {
  await setup(page);
  await addTask(page, 'Disposable memory task');
  await openSettings(page);
  const controls = await page.locator('.cg-settings button').allTextContents();
  let unloadWarnings = 0;
  page.on('dialog', async (dialog) => {
    if (dialog.type() === 'beforeunload') unloadWarnings += 1;
    await dialog.accept();
  });
  await page.reload();
  const decision = page.getByRole('button', { name: '今回は保存しない' });
  const start = page.getByRole('button', { name: '＋ 新しいワークスペース' });
  const board = page.getByRole('button', { name: 'ボード', exact: true });
  await expect(decision.or(start).or(board).first()).toBeVisible();
  if (await decision.isVisible()) await decision.click();
  await expect(start.or(board).first()).toBeVisible();
  const retained = await page
    .locator('.cg-task')
    .filter({ hasText: 'Disposable memory task' })
    .isVisible();
  await record(page, info, {
    id: 'B02',
    controls,
    unloadWarnings,
    taskRetainedAfterAcceptedReload: retained,
  });
});

test('B04 continuation conflict and draft retention', async ({ page }, info) => {
  await setup(page);
  await addTask(page, 'Conflict parent');
  await selectTask(page, 'Conflict parent');
  await page.getByRole('button', { name: '＋ 次へ' }).click();
  const form = page.locator('.cg-quick-create');
  await form.locator('.cg-quick-input').fill('First child');
  await form.getByRole('button', { name: '作成' }).click();
  await expect(page.locator('.cg-task').filter({ hasText: 'First child' })).toBeVisible();
  await selectTask(page, 'Conflict parent');
  await page.getByRole('button', { name: '＋ 次へ' }).click();
  await form.locator('.cg-quick-input').fill('Second child draft');
  await form.locator('input[type="date"]').fill('2027-01-15');
  await form.locator('input[type="time"]').fill('14:30');
  await form.getByRole('button', { name: '作成' }).click();
  const notice = page.locator('.cg-toast');
  const created = page.locator('.cg-task').filter({ hasText: 'Second child draft' });
  await expect(notice.or(created).first()).toBeVisible();
  const draftOpen = await form.isVisible();
  await record(page, info, {
    id: 'B04',
    notice: (await notice.isVisible()) ? await notice.textContent() : null,
    taskCreated: await created.isVisible(),
    draftOpen,
    draftTitle: draftOpen ? await form.locator('.cg-quick-input').inputValue() : null,
    draftDate: draftOpen ? await form.locator('input[type="date"]').inputValue() : null,
    draftTime: draftOpen ? await form.locator('input[type="time"]').inputValue() : null,
  });
});

test('B05 reference-connected creation single undo', async ({ page }, info) => {
  await setup(page);
  await addTask(page, 'Reference parent');
  await selectTask(page, 'Reference parent');
  const form = page.locator('.cg-quick-create');
  if (info.project.name === 'mobile-chromium') {
    await page.getByRole('button', { name: 'その他', exact: true }).click();
    await page.getByRole('button', { name: '↝ 参照', exact: true }).click();
  } else {
    await page.getByRole('button', { name: '＋ 次へ' }).click();
    await form.getByRole('button', { name: '↝ 参照', exact: true }).click();
  }
  await form.locator('.cg-quick-input').fill('Referenced child');
  await form.getByRole('button', { name: '作成' }).click();
  const child = page.locator('.cg-task').filter({ hasText: 'Referenced child' });
  await expect(child).toBeVisible();
  await openSettings(page);
  const edge = page
    .locator('.cg-flow-management-row')
    .filter({ hasText: 'Reference parent ↝ Referenced child' });
  await expect(edge).toBeVisible();
  await page.getByRole('button', { name: '↶', exact: true }).click();
  await expect(page.getByRole('button', { name: '↷', exact: true })).toBeEnabled();
  await record(page, info, {
    id: 'B05',
    childAfterUndo: await child.isVisible(),
    edgeAfterUndo: await edge.isVisible(),
  });
});

test('B06 conflicting saves in two browser tabs', async ({ page, context }, info) => {
  await setup(page, true);
  await addTask(page, 'Common saved task');
  const other = await context.newPage();
  await other.addInitScript(() =>
    window.sessionStorage.setItem('cherry:v2:ui:onboarding-seen', '1'),
  );
  await other.goto('/');
  const recent = other.getByRole('button', { name: 'Phase 1 disposable workspace', exact: true });
  const initial = other.locator('.cg-task').filter({ hasText: 'Common saved task' });
  await expect(recent.or(initial).first()).toBeVisible();
  if (await recent.isVisible()) await recent.click();
  await expect(initial).toBeVisible();

  await addTask(page, 'Winner saved task');
  async function attempt(title: string): Promise<string | null> {
    await other.locator('.cg-fab').click();
    const form = other.locator('.cg-quick-create');
    await form.locator('.cg-quick-input').fill(title);
    await form.getByRole('button', { name: '作成' }).click();
    const toast = other.locator('.cg-toast');
    const task = other.locator('.cg-task').filter({ hasText: title });
    await expect(toast.or(task).first()).toBeVisible();
    return (await toast.isVisible()) ? await toast.textContent() : null;
  }

  const firstNotice = await attempt('First competing draft');
  const winner = other.locator('.cg-task').filter({ hasText: 'Winner saved task' });
  const winnerVisibleAfterConflict = await winner.isVisible();
  // Wait for the original notice to disappear before measuring the next save.
  await expect(other.locator('.cg-toast')).toHaveCount(0, { timeout: 10_000 });
  const secondNotice = await attempt('Second competing draft');
  await record(other, info, {
    id: 'B06',
    firstNotice,
    winnerVisibleAfterConflict,
    secondNotice,
    secondTaskCreated: await other
      .locator('.cg-task')
      .filter({ hasText: 'Second competing draft' })
      .isVisible(),
  });
  await other.close();
});

for (const count of [10, 50, 100, 500]) {
  test(`B09/B11 baseline: ${count} tasks`, async ({ page }, info) => {
    test.setTimeout(120_000);
    await setup(page);
    await openSettings(page);
    const chooserPromise = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: 'CSVを取り込む' }).click();
    const chooser = await chooserPromise;
    const started = performance.now();
    await chooser.setFiles(`test/fixtures/phase1/audit-${count}.csv`);
    const cards = page.locator('.cg-board-task');
    await expect(cards).toHaveCount(count, { timeout: 90_000 });
    const importToCardsMs = performance.now() - started;
    const overlaps = await cards.evaluateAll((elements) => {
      const bounds = elements.map((element) => element.getBoundingClientRect());
      let pairs = 0;
      for (const [i, a] of bounds.entries()) {
        for (const b of bounds.slice(i + 1)) {
          if (
            Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
            Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1
          ) {
            pairs += 1;
          }
        }
      }
      return pairs;
    });
    const bootMs = await page.evaluate(
      () => performance.getEntriesByName('cherry:boot').at(-1)?.duration ?? null,
    );
    const scroll = page.locator('.cg-board-scroll');
    const panel = page.locator('.cg-settings');
    if (await panel.isVisible()) await panel.getByRole('button', { name: '×' }).click();
    const before = await scroll.evaluate((element) => {
      element.scrollLeft = 150;
      element.scrollTop = 150;
      return { x: element.scrollLeft, y: element.scrollTop };
    });
    await openSettings(page);
    const after = await scroll.evaluate((element) => ({
      x: element.scrollLeft,
      y: element.scrollTop,
    }));
    await record(page, info, {
      id: 'B09/B11/B08-scroll',
      tasks: count,
      fixture: 'independent ten-task chains; one sample per browser project',
      bootMs,
      importToCardsMs,
      overlapPairs: overlaps,
      scrollBefore: before,
      scrollAfter: after,
      scrollOutcome:
        before.x === 0 && before.y === 0
          ? 'inconclusive-no-scroll'
          : before.x === after.x && before.y === after.y
            ? 'not-reproduced'
            : 'reproduced',
    });
  });
}
