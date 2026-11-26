# Detail zápasu na livesport.cz – E2E testy

Minimální Playwright sada pro detail zápasu Liverpool – Manchester Utd 4:0 (22. 11. 2026)
k části B domácího úkolu QA & AI Engineer. Komentáře „Rozšíření“ v kódu ukazují, kde by se reálné řešení rozrostlo.

```bash
npm ci
npx playwright install chromium
npm run typecheck
npx playwright test
npx playwright test --grep-invert @geo-cz   # mimo Česko
```

```
playwright.config.ts   baseURL, jazyk, časová zóna, jeden projekt (desktop)
pages/MatchPage.ts     všechny selektory, otevření stránky, cookie lišta, blokování reklam
data/match.ts          očekávaná data ukončeného zápasu
tests/match.spec.ts    hlavička, incidenty, invariant, záložky, upozornění 18+, živý zápas (fixme)
tests/meta.spec.ts     HTML ze serveru bez prohlížeče
.gitlab-ci.yml         P1 testy v merge requestu, JUnit a HTML report
```

Značky: `@p1` kritické, `@p2` důležité, `@geo-cz` závisí na české IP adrese, `@live` čeká na simulaci živého zápasu.
