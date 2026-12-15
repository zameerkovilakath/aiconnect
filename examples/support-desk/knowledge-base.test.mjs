import assert from 'node:assert/strict';
import test from 'node:test';
import { searchHelpArticles } from './knowledge-base.mjs';

test('finds the password reset article from a natural-language question', () => {
  const result = searchHelpArticles({ query: 'I forgot my password' });
  assert.equal(result.articles[0]?.id, 'account-password-reset');
});

test('finds the invoice article when asked how to download an invoice', () => {
  const result = searchHelpArticles({ query: 'Where can I download an invoice?' });
  assert.ok(result.articles.some((article) => article.id === 'billing-invoice'));
});

test('can limit results to a category', () => {
  const result = searchHelpArticles({ query: 'payment invoice', category: 'Billing' });
  assert.ok(result.articles.every((article) => article.category === 'Billing'));
});

test('returns no matches for an unrelated question instead of matching common words', () => {
  const result = searchHelpArticles({ query: 'this topic does not exist' });
  assert.equal(result.count, 0);
});

test('asks for a longer query when the input is too short', () => {
  const result = searchHelpArticles({ query: 'x' });
  assert.ok('error' in result);
});
