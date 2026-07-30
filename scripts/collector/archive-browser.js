import { chromium } from "playwright";
import { discoverArchiveEntries } from "./archive.js";

const issueLinkSelector = "a[href*='/newsletter/']";
const maximumLoadMoreClicks = 1000;
export const defaultMaximumArticles = 35;

export async function discoverArchiveEntriesWithBrowser(
  archiveUrl,
  { onProgress = () => {}, maximumArticles = defaultMaximumArticles } = {},
) {
  const browser = await chromium.launch({ headless: true });

  try {
    const context = await browser.newContext({
      timezoneId: "America/New_York",
    });
    const page = await context.newPage();
    const response = await page.goto(archiveUrl, {
      waitUntil: "load",
    });
    if (!response?.ok()) {
      throw new Error(
        `Unable to retrieve newsletter archive (${response?.status() ?? "unknown"}).`,
      );
    }

    await page.locator(issueLinkSelector).first().waitFor();
    onProgress({
      type: "archive-page",
      issueCount: await page.locator(issueLinkSelector).count(),
    });
    for (
      let clickCount = 0;
      clickCount < maximumLoadMoreClicks;
      clickCount += 1
    ) {
      const entryCount = await page.locator(issueLinkSelector).count();
      if (entryCount >= maximumArticles) break;

      const loadMore = page.getByRole("button", { name: "Load more results" });
      if (!(await loadMore.isVisible())) break;

      await loadMore.click();
      const loadedMore = await page
        .waitForFunction(
          ({ selector, entryCount: previousEntryCount }) =>
            document.querySelectorAll(selector).length > previousEntryCount,
          { selector: issueLinkSelector, entryCount },
          { timeout: 10000 },
        )
        .then(() => true)
        .catch((error) => {
          if (error.name === "TimeoutError") return false;
          throw error;
        });

      if (!loadedMore) break;
      onProgress({
        type: "archive-page",
        issueCount: await page.locator(issueLinkSelector).count(),
      });
    }

    return discoverArchiveEntries(await page.content(), archiveUrl).slice(
      0,
      maximumArticles,
    );
  } finally {
    await browser.close();
  }
}
