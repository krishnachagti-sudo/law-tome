import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeIndexPolicy, applyNoindex } from '../build/index-policy.mjs';

const policy = JSON.parse(readFileSync(new URL('../src/data/index-policy.json', import.meta.url)));
const noindexed = makeIndexPolicy(policy);

test('templated section pages are noindexed, their section index and law pages are not', () => {
  assert.equal(noindexed('is-it-real/allens-rule/'), true);
  assert.equal(noindexed('named-after/alan-turing/'), true);
  assert.equal(noindexed('category/physics/'), true);
  assert.equal(noindexed('is-it-real/'), false);
  assert.equal(noindexed('named-after/'), false);
  assert.equal(noindexed('laws/the-doppler-effect/'), false);
  assert.equal(noindexed('compare/weber-fechner-law-vs-stevens-power-law/'), false);
  assert.equal(noindexed('wild/plane-audio-video-location-doppler-effect/'), false);
  assert.equal(noindexed(''), false);
});

test('pages with real search demand stay indexed', () => {
  for (const k of policy.keep) assert.equal(noindexed(k), false, k);
  assert.ok(policy.keep.includes('is-it-real/parkinsons-law/'));
});

test('applyNoindex swaps the robots directive for noindex, follow', () => {
  const h = applyNoindex('<head><meta name="robots" content="index, follow, max-snippet:-1"></head>');
  assert.match(h, /<meta name="robots" content="noindex, follow">/);
  assert.doesNotMatch(h, /index, follow, max-snippet/);
});
