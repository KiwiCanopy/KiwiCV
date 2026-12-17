import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (path) => JSON.parse(readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8'));

test('the licence list states the licence package.json declares for KiwiCV', () => {
  const own = Object.entries(read('src/assets/licenses.json')).filter(([id]) =>
    id.startsWith('kiwicv@'),
  );
  assert.deepEqual(
    own.map(([, { licenses }]) => licenses),
    [read('package.json').license],
  );
});
