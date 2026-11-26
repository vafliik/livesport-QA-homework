// Ukončený zápas = stabilní testovací data.
// Vynechány hodnoty, které se mění i po konci zápasu: kurzy, tabulka, zprávy...
export const MATCH = {
  path: '/zapas/fotbal/liverpool-lId4TMwf/manchester-utd-ppjDR086/?mid=UorZXuM7',
  score: '4-0',
  status: 'Konec',
  start: '22.11.2026 17:30',
  competition: 'Premier League - 11. kolo',
  homeGoalMinutes: [10, 13, 66, 82],
  awayRedCardMinutes: [8],
};

// Tady jsem řešil problém, jak uchopit případné jazykové mutace. Pro účely úkolu jsem to vyřešil tak, že jsem
// test psal pro CZ variantu, ale v reálu bych to řešil zřejmě takto:
// - Fakta o zápase jsou všude stejná (mid, skóre, minuty, výkop jako UTC čas '2026-11-22T16:30:00Z').
// - Lokalizaci do konfigurace mutace v Playwright projektu (baseURL, locale,
//   timezoneId) a do malé tabulky textů, např. { cz: { finished: 'Konec' }, uk: { finished: 'Finished' } }.
//   Čas výkopu se pak spočítá z UTC a timezoneId, nemusí se psát ručně.
// - Na všech mutacích ověřovat hlavně to, co na jazyku nezávisí: skóre, minuty, počty, data-testid, URL
//   podle mid. Přesné texty ideálně brát ze zdroje překladů webu - single source of truth, aby se testy 
//  nemusely měnit při každé aktualizaci textů.
