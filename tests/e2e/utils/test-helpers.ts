import { expect, Page } from '@playwright/test';

export class TestHelpers {
  static async simulateFocusLoss(page: Page) {
    await page.evaluate(() => {
      window.dispatchEvent(new Event('blur'));
      document.dispatchEvent(new Event('visibilitychange'));
    });
  }

  static async simulateFocusGain(page: Page) {
    await page.evaluate(() => {
      window.dispatchEvent(new Event('focus'));
      document.dispatchEvent(new Event('visibilitychange'));
    });
  }

  static async setMobileViewport(page: Page) {
    await page.setViewportSize({ width: 375, height: 667 });
  }

  static async playUntilScoreChange(page: Page, maxAttempts = 20): Promise<boolean> {
    const initialScore = parseInt(await page.locator('#score').textContent() || '0');
    
    for (let i = 0; i < maxAttempts; i++) {
      await page.keyboard.press('ArrowLeft');
      await TestHelpers.waitForAnimations(page);
      await page.keyboard.press('ArrowUp');
      await TestHelpers.waitForAnimations(page);
      
      const currentScore = parseInt(await page.locator('#score').textContent() || '0');
      if (currentScore > initialScore) {
        return true;
      }
    }
    return false;
  }

  static async performRandomMoves(page: Page, count: number) {
    const moves = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
    
    for (let i = 0; i < count; i++) {
      const randomMove = moves[Math.floor(Math.random() * moves.length)];
      await page.keyboard.press(randomMove);
      await TestHelpers.waitForAnimations(page);
    }
  }

  static async waitForAnimations(page: Page): Promise<void> {
    await expect
      .poll(
        async () =>
          page.evaluate(() => {
            const tiles = Array.from(document.querySelectorAll('#tile-container .tile'));
            return tiles.every((tile) =>
              tile.getAnimations().every((animation) => {
                const timing = animation.effect?.getComputedTiming();
                const iterations = timing?.iterations ?? 1;
                return (
                  !Number.isFinite(iterations) ||
                  animation.playState === 'finished' ||
                  animation.playState === 'idle'
                );
              }),
            );
          }),
        { intervals: [50, 100] },
      )
      .toBe(true);
  }

  static getTestDataAttribute(key: string): string {
    return `[data-i18n="${key}"]`;
  }

  static getModeSelector(mode: string): string {
    return `[data-target="${mode}"]`;
  }
}

export const GAME_MODES = [
  '2048', '4096', '8192', '16384', '32768', '65536', '131072', '262144', '524288'
] as const;

// Import actual translations from the app
import translationsData from '../../../src/translations.json' with { type: 'json' };
export const TRANSLATIONS = translationsData;