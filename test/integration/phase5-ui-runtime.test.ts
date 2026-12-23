import { describe, expect, it, vi } from 'vitest';

import { createBrowserApplicationComposition } from '../../src/composition/create-browser-application';
import { CherryUIRuntime } from '../../src/composition/cherry-ui-runtime';

class FakeStorage {
  readonly #values = new Map<string, string>();

  getItem(key: string): string | null {
    return this.#values.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.#values.set(key, value);
  }

  removeItem(key: string): void {
    this.#values.delete(key);
  }
}

function workspaceScreen(runtime: CherryUIRuntime) {
  const screen = runtime.getScreen();
  expect(screen.kind).toBe('workspace');
  if (screen.kind !== 'workspace') throw new Error('Expected workspace screen.');
  return screen.workspace;
}

describe('Phase 5 UI runtime vertical slice', () => {
  it('supports Start -> workspace -> Tasks -> Flow -> List through the formal UI contract', async () => {
    const application = createBrowserApplicationComposition({ storage: new FakeStorage() });
    const runtime = new CherryUIRuntime(application, 'ja');

    await runtime.boot();
    expect(runtime.getScreen().kind).toBe('storage-decision');

    expect(await runtime.intents.storage.notNow()).toEqual({ kind: 'ok' });
    expect(runtime.getScreen().kind).toBe('start');

    expect(await runtime.intents.workspace.create({ name: 'Phase 5 Workspace' })).toEqual({
      kind: 'ok',
    });
    expect(workspaceScreen(runtime).workspaceName).toBe('Phase 5 Workspace');
    expect(workspaceScreen(runtime).activeView).toBe('board');

    await runtime.intents.task.create({ title: 'A' });
    await runtime.intents.task.create({ title: 'B' });
    await runtime.intents.task.create({ title: 'C' });

    let workspace = workspaceScreen(runtime);
    expect(workspace.tasks.map((task) => task.title)).toEqual(['A', 'B', 'C']);

    const [a, b, c] = workspace.tasks;
    if (a === undefined || b === undefined || c === undefined) {
      throw new Error('Expected three Tasks.');
    }

    expect(
      await runtime.intents.flow.connect({
        fromTaskId: a.id,
        toTaskId: b.id,
        kind: 'continuation',
      }),
    ).toEqual({ kind: 'ok' });
    expect(
      await runtime.intents.flow.connect({
        fromTaskId: a.id,
        toTaskId: c.id,
        kind: 'branch',
      }),
    ).toEqual({ kind: 'ok' });

    workspace = workspaceScreen(runtime);
    const derivedGoal = workspace.tasks.find((task) => task.id === a.id);
    expect(derivedGoal?.isDerivedGoal).toBe(true);
    expect(derivedGoal?.canManuallyComplete).toBe(false);
    expect(workspace.connections).toHaveLength(2);

    expect(
      await runtime.intents.task.update({
        taskId: b.id,
        title: 'B edited',
        notes: 'Visible through the UI read model',
      }),
    ).toEqual({ kind: 'ok' });
    expect(await runtime.intents.task.setCompleted(b.id, true)).toEqual({ kind: 'ok' });

    workspace = workspaceScreen(runtime);
    const edited = workspace.tasks.find((task) => task.id === b.id);
    expect(edited?.title).toBe('B edited');
    expect(edited?.notes).toBe('Visible through the UI read model');
    expect(edited?.status).toBe('done');

    expect(await runtime.intents.workspace.setView('list')).toEqual({ kind: 'ok' });
    expect(workspaceScreen(runtime).activeView).toBe('list');
  });
});

describe('issue #302 reference creation through the runtime', () => {
  it('persists the task and edge in one save and one undo/redo', async () => {
    const application = createBrowserApplicationComposition({ storage: new FakeStorage() });
    const runtime = new CherryUIRuntime(application);
    await runtime.boot();
    await runtime.intents.storage.notNow();
    await runtime.intents.workspace.create({ name: 'Reference' });
    await runtime.intents.task.create({ title: 'Parent' });
    const parent = workspaceScreen(runtime).tasks[0];
    if (parent === undefined) throw new Error('Expected parent task.');

    const repository = application.persistence.workspaceRepository;
    const save = vi.spyOn(repository, 'save');
    expect(
      await runtime.intents.task.create({
        title: 'Child',
        parentTaskId: parent.id,
        connectionKind: 'reference',
      }),
    ).toEqual({ kind: 'ok' });
    expect(save).toHaveBeenCalledTimes(1);
    const workspace = workspaceScreen(runtime);
    const child = workspace.tasks.find((task) => task.title === 'Child');
    if (child === undefined) throw new Error('Expected child task.');
    expect(workspace.connections).toMatchObject([
      { fromTaskId: parent.id, toTaskId: child.id, kind: 'reference' },
    ]);

    const written = save.mock.calls[0]?.[0];
    if (written === undefined) throw new Error('Expected workspace save.');
    expect(await repository.load(written.id)).toEqual(written);
    expect(await runtime.intents.history.undo()).toEqual({ kind: 'ok' });
    expect(workspaceScreen(runtime).tasks.map((task) => task.title)).toEqual(['Parent']);
    expect(workspaceScreen(runtime).connections).toHaveLength(0);
    expect(await runtime.intents.history.redo()).toEqual({ kind: 'ok' });
    expect(workspaceScreen(runtime).tasks).toHaveLength(2);
    expect(workspaceScreen(runtime).connections).toEqual(workspace.connections);
    expect(await repository.load(written.id)).toEqual(written);
  });

  it('rolls back both entities when the repository refuses or rejects the save', async () => {
    const application = createBrowserApplicationComposition({ storage: new FakeStorage() });
    const runtime = new CherryUIRuntime(application);
    await runtime.boot();
    await runtime.intents.storage.notNow();
    await runtime.intents.workspace.create({ name: 'Reference failure' });
    await runtime.intents.task.create({ title: 'Parent' });
    const parent = workspaceScreen(runtime).tasks[0];
    if (parent === undefined) throw new Error('Expected parent task.');

    const repository = application.persistence.workspaceRepository;
    const summary = (await repository.list())[0];
    if (summary === undefined) throw new Error('Expected persisted workspace.');
    const before = await repository.load(summary.id);
    const save = vi.spyOn(repository, 'save');
    save.mockResolvedValueOnce({ kind: 'invalid-document', errors: [] });
    save.mockRejectedValueOnce(new Error('Simulated storage failure'));

    const input = {
      title: 'Child',
      parentTaskId: parent.id,
      connectionKind: 'reference' as const,
    };
    for (let attempt = 0; attempt < 2; attempt++) {
      expect(await runtime.intents.task.create(input)).toMatchObject({
        kind: 'error',
        error: { code: 'persistence' },
      });
      expect(workspaceScreen(runtime).tasks.map((task) => task.title)).toEqual(['Parent']);
      expect(workspaceScreen(runtime).connections).toHaveLength(0);
      expect(await repository.load(summary.id)).toEqual(before);
    }
    expect(save).toHaveBeenCalledTimes(2);

    expect(await runtime.intents.task.create(input)).toEqual({ kind: 'ok' });
    expect(workspaceScreen(runtime).tasks).toHaveLength(2);
    expect(workspaceScreen(runtime).connections).toHaveLength(1);
  });
});
