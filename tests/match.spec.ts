import { test, expect } from '@playwright/test';
import { MatchPage, minuteLabel } from '../pages/MatchPage';
import { MATCH } from '../data/match';

test.describe('Detail zápasu Liverpool – Manchester Utd', () => {
  let match: MatchPage;

  test.beforeEach(async ({ page }) => {
    match = new MatchPage(page);
    await match.open(MATCH.path);
  });

  test('hlavička ukazuje výsledek, stav, soutěž a čas výkopu', { tag: '@p1' }, async () => {
    await expect(match.score).toHaveText(MATCH.score);
    await expect(match.status).toHaveText(MATCH.status);
    await expect(match.breadcrumbs).toContainText(MATCH.competition);
    await expect(match.startTime).toHaveText(MATCH.start);
  });

  test('góly a červená karta jsou u správného týmu ve správné minutě', { tag: '@p1' }, async () => {
    await expect(match.goalMinutes('home')).toHaveText(MATCH.homeGoalMinutes.map(minuteLabel));
    await expect(match.goalMinutes('away')).toHaveCount(0);
    await expect(match.redCardMinutes('away')).toHaveText(MATCH.awayRedCardMinutes.map(minuteLabel));
  });

  // Invariant: platí pro jakýkoli zápas, i živý. Hodí se i jako monitoring produkce.
  test('počet gólů v přehledu odpovídá skóre', { tag: '@p1' }, async () => {
    const [home, away] = (await match.score.innerText()).split('-').map(Number);
    await expect(match.goalMinutes('home')).toHaveCount(home);
    await expect(match.goalMinutes('away')).toHaveCount(away);
  });

  // Rozšíření: Sestavy, Komentář, Tabulka; kontrola, že je záložka vybraná (data-selected).
  for (const { name, url } of [
    { name: 'Statistiky', url: /\/prehled\/stats\// },
    { name: 'H2H', url: /\/h2h\// },
  ]) {
    test(`záložka ${name} má vlastní URL, která přežije reload`, { tag: '@p1' }, async ({ page }) => {
      await match.tab(name).click();
      await expect(page).toHaveURL(url);

      await page.reload();
      await expect(page).toHaveURL(url);
      await expect(match.tab(name)).toBeVisible();
    });
  }

  // Regulatorní prvek. Text závisí na zemi podle IP, proto @geo-cz (v CI mimo Česko vynechat).
  test('u kurzů je vidět upozornění 18+', { tag: ['@p1', '@geo-cz'] }, async () => {
    // Blok kurzů je pod okrajem obrazovky: doscrollujeme a ověříme, že ho uživatel opravdu vidí.
    await match.oddsWarning.scrollIntoViewIfNeeded();
    await expect(match.oddsWarning).toBeInViewport();
    await expect(match.oddsWarning).toContainText('Ministerstvo financí varuje');
  });

  // Rozšíření: statistiky (držení míče 63 : 37 %, součet 100 %), sestavy, informace o zápase, cookie lišta.
});

// Živý zápas: na skutečném zápase jen invarianty (jako „počet gólů odpovídá skóre“), přesné hodnoty
// na řízené simulaci. Potřebuje interní nástroj, který na stagingu založí zápas a pošle mu události.
// Jelikož replay tool reálně neexistuje, musel jsem v testu deklarovat interface, jinak mi to TypeScript 
// kontrola pořád podtrhávala červenýma vlnovkama :)
declare const replay: {
  create(match: { home: string; away: string; minute: number }): Promise<{ id: string; path: string }>;
  push(matchId: string, event: { type: 'goal'; side: 'home' | 'away'; minute: number }): Promise<void>;
};

test.fixme('živý zápas: gól se objeví do 15 s', { tag: '@live' }, async ({ page }) => {
  const match = new MatchPage(page);
  const live = await replay.create({ home: 'Liverpool', away: 'Manchester Utd', minute: 9 });
  await match.open(live.path);

  await replay.push(live.id, { type: 'goal', side: 'home', minute: 10 });
  // Čekáme na stav, ne na čas: timeout podle intervalu synchronizace webu (5–10 s) plus rezerva.
  await expect(match.score).toHaveText('1-0', { timeout: 15_000 });
});
