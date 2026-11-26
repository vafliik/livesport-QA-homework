import { test, expect } from '@playwright/test';
import { MATCH } from '../data/match';

// Ukázka testu bez prohlížeče (fixture request místo page): ověřujeme HTML přímo ze serveru
test('server posílá titulek a jazyk stránky', { tag: '@p2' }, async ({ request }) => {
  const response = await request.get(MATCH.path);
  expect(response.status()).toBe(200);

  const html = await response.text();
  expect(html).toContain('<html lang="cs">');
  expect(html).toContain('<title>Liverpool - Manchester Utd 22.11.2026 | Fotbal - Livesport');
});
