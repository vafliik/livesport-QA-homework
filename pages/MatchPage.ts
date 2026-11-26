import type { Locator, Page } from '@playwright/test';

// Minuta incidentu tak, jak ji web vypisuje: 10 → "10'". Testovací data pak drží jen čísla.
export const minuteLabel = (minute: number) => `${minute}'`;

// Page object se selektory - nikdy ne v testech.
// Pořadí: data-testid z design systému (wcl-*) >role a jméno > BEM třídy.
// Nikdy hashované třídy typu wcl-icon_WGKvC, XPath podle pozice ani force: true.
export class MatchPage {
  readonly score: Locator;
  readonly status: Locator;
  readonly startTime: Locator;
  readonly breadcrumbs: Locator;
  readonly oddsWarning: Locator;

  constructor(private readonly page: Page) {
    this.breadcrumbs = page.getByTestId('wcl-breadcrumbs');
    // Skóre, stav, čas a upozornění mají jen BEM třídy. V reálu bych frontendu navrhl doplnit data-testid.
    this.score = page.locator('.detailScore__wrapper');
    this.status = page.locator('.detailScore__status');
    this.startTime = page.locator('.duelParticipant__startTime');
    this.oddsWarning = page.locator('.oddsTab__poweredBy');
  }

  async open(path: string) {
    // Reklamy blokujeme.
    // V reálu by tohle a hlídání JS chyb (page.on('pageerror')) bylo ve fixture.
    await this.page.route(/googlesyndication|doubleclick|googletagmanager/, route => route.abort());

    // Cookie lišta: kdykoli se objeví, odmítneme ji. Mimo EU se zobrazit nemusí, a pak se nic nestane.
    // V reálu: setup projekt jednou odmítne cookies a uloží storageState, tohle zůstane jako pojistka.
    await this.page.addLocatorHandler(this.page.locator('#onetrust-banner-sdk'), async () => {
      await this.page.locator('#onetrust-reject-all-handler').click();
    });

    await this.page.goto(path);
    // Obsah vykresluje až JavaScript: čekáme na skóre, ne na pevný čas.
    await this.score.waitFor();
  }

  // Na stránce Tabulka je hlavní záložka „Tabulka“ i stejnojmenná podzáložka, proto first().
  // exact: true, protože „Statistiky“ je i začátek „Statistiky hráčů“.
  tab(name: string): Locator {
    return this.page.getByRole('tab', { name, exact: true }).first();
  }

  goalMinutes(side: 'home' | 'away'): Locator {
    return this.incidents(side, 'wcl-icon-incidents-goal-soccer');
  }

  redCardMinutes(side: 'home' | 'away'): Locator {
    return this.incidents(side, 'wcl-icon-incidents-red-card');
  }

  // Incidenty domácích jsou v .smv__homeParticipant, hostů v .smv__awayParticipant; minuta v .smv__timeBox.
  private incidents(side: 'home' | 'away', icon: string): Locator {
    return this.page
      .locator(`.smv__${side}Participant .smv__incident`)
      .filter({ has: this.page.getByTestId(icon) })
      .locator('.smv__timeBox');
  }
}
