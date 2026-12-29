import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { parse } from 'yaml';

const read = (path) => parse(fs.readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));
const workflow = (name) => read(`.github/workflows/${name}`);
const action = (name) => read(`.github/actions/${name}/action.yml`);
const commands = (steps) => steps.map((step) => `${step.run ?? ''} ${step.uses ?? ''}`).join('\n');

test('shared setup bootstraps tools without performing verification or deploys', () => {
  const setup = action('setup-project');
  assert.equal(setup.inputs, undefined);
  const scripts = commands(setup.runs.steps);
  for (const expected of [
    'actions/checkout',
    'pnpm/action-setup',
    'actions/setup-node',
    'pnpm install --frozen-lockfile',
  ])
    assert.ok(scripts.includes(expected), expected);
  for (const forbidden of [
    'nx affected',
    'nx-cloud start',
    'playwright install',
    'nx sync:check',
    'publish',
  ])
    assert.ok(!scripts.includes(forbidden), forbidden);
});

test('internal CI makes its checks and privileged steps visible in the pr job', () => {
  const ci = workflow('ci.yml');
  assert.deepEqual(ci.permissions, {});
  assert.deepEqual(ci.jobs['block-merge-label'].permissions, {});
  assert.deepEqual(ci.jobs.pr.permissions, { contents: 'write', 'pull-requests': 'write' });
  assert.equal(ci.jobs.pr.steps[0].uses, 'actions/checkout@v7');
  const scripts = commands(ci.jobs.pr.steps);
  for (const expected of [
    './.github/actions/verify-ci',
    'syncpack:lint',
    'pkg-pr-new publish',
    'generate-docs',
    'codecov-action',
    'interface-mapping',
    'bundle-size',
  ])
    assert.ok(scripts.includes(expected), expected);
  const verification = commands(action('verify-ci').runs.steps);
  for (const expected of [
    './.github/actions/setup-project',
    'nx-cloud start-ci-run',
    'playwright install',
    'nx-set-shas',
    'nx sync:check',
    'nx affected',
  ])
    assert.ok(verification.includes(expected), expected);
});

test('fork CI uses the same bootstrap but no secrets or extra trust', () => {
  const ci = workflow('ci-fork.yml');
  assert.deepEqual(ci.permissions, { actions: 'read', contents: 'read' });
  const serialized = JSON.stringify(ci);
  for (const forbidden of [
    'secrets',
    'pull_request_target',
    'start-ci-run',
    'pkg-pr-new',
    'preview-pages',
  ])
    assert.ok(!serialized.includes(forbidden), forbidden);
  const scripts = commands(ci.jobs.pr.steps);
  for (const expected of [
    './.github/actions/setup-project',
    'playwright install',
    'nx-set-shas',
    'nx format:check',
    'nx affected',
  ])
    assert.ok(scripts.includes(expected), expected);
  for (const forbidden of ['actions/setup-node', 'pnpm/action-setup', 'pnpm install'])
    assert.ok(!scripts.includes(forbidden), forbidden);
});

test('automatic publishing retains the select-version-pack-publish graph and beta behavior', () => {
  const publish = workflow('publish.yml');
  assert.deepEqual(publish.permissions, {});
  assert.ok(publish.on.push);
  assert.equal(publish.on.workflow_dispatch, undefined);
  assert.equal(publish.jobs.snapshot, undefined);
  for (const job of ['select-mode', 'version', 'pack', 'publish', 'beta'])
    assert.ok(publish.jobs[job], `missing ${job}`);
  assert.equal(publish.jobs.version.permissions.contents, 'write');
  assert.equal(publish.jobs.version.permissions['id-token'], undefined);
  assert.equal(publish.jobs.publish.permissions['id-token'], 'write');
  assert.equal(publish.jobs.beta.if, "needs.select-mode.outputs.mode != 'publish'");
  for (const job of ['select-mode', 'version', 'pack', 'publish', 'beta'])
    assert.ok(publish.jobs[job].steps.some((step) => step.uses?.includes('setup-project')));
});

test('manual snapshots have their own explicit, scoped workflow', () => {
  const snapshots = workflow('publish-snapshots.yml');
  assert.deepEqual(snapshots.permissions, {});
  assert.equal(snapshots.on.push, undefined);
  assert.ok(snapshots.on.workflow_dispatch);
  assert.equal(snapshots.jobs.snapshot.permissions['id-token'], 'write');
  assert.equal(snapshots.jobs.snapshot.permissions.contents, 'write');
  const scripts = commands(snapshots.jobs.snapshot.steps);
  const setup = commands(action('setup-project').runs.steps);
  const verify = commands(action('verify-ci').runs.steps);
  for (const expected of [
    'nx-cloud start-ci-run',
    'playwright install',
    'nx-set-shas',
    'nx sync:check',
    'nx affected',
  ])
    assert.ok(setup.includes(expected) || verify.includes(expected), expected);
  for (const expected of [
    'syncpack:lint',
    'changeset version --snapshot',
    'pnpm publish -r',
    'curl --fail-with-body',
  ])
    assert.ok(scripts.includes(expected), expected);
  assert.equal(snapshots.jobs.snapshot.steps[0].uses, 'actions/checkout@v7');
  assert.ok(
    snapshots.jobs.snapshot.steps.some((step) => step.uses === './.github/actions/verify-ci'),
  );
});

test('Changesets analysis never runs fork code with the comment writer token', () => {
  const changesets = workflow('changesets-pr-status.yml');
  assert.ok(Object.hasOwn(changesets.on, 'pull_request_target'));
  assert.equal(changesets.jobs['pr-status'].permissions.contents, 'read');
  assert.equal(changesets.jobs['pr-comment'].permissions['pull-requests'], 'write');
  const analysis = JSON.stringify(changesets.jobs['pr-status']);
  for (const forbidden of ['head.sha', 'head.ref', 'secrets.'])
    assert.ok(!analysis.includes(forbidden), forbidden);
  assert.equal(changesets.jobs['pr-status'].steps[0].with['persist-credentials'], false);
  assert.ok(analysis.includes('--ignore-scripts'));
  assert.equal(
    changesets.jobs['pr-comment'].steps.some((step) => step.uses?.includes('checkout')),
    false,
  );
});
