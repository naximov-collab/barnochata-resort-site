import assert from 'node:assert/strict';
import test from 'node:test';
import worker from './index.js';

test('301 to the apex keeps the path and query', async () => {
  const response = await worker.fetch(new Request('https://www.barnochata.com/stay/akashmoni/?date=12'));
  assert.equal(response.status, 301);
  assert.equal(response.headers.get('location'), 'https://barnochata.com/stay/akashmoni/?date=12');
});

test('the bare host redirects to the apex root', async () => {
  const response = await worker.fetch(new Request('https://www.barnochata.com'));
  assert.equal(response.status, 301);
  assert.equal(response.headers.get('location'), 'https://barnochata.com/');
});
