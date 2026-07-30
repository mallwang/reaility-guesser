import { expect, test } from "playwright/test";

const testRounds = Array.from({ length: 21 }, (_, index) => ({
  id: `test-round-${index}`,
  prompt: "Which image is real?",
  choices: [
    {
      id: "real",
      label: "Image A",
      imageSrc: `./test-images/${index}-real.png`,
      alt: "Test real image",
    },
    {
      id: "fake",
      label: "Image B",
      imageSrc: `./test-images/${index}-fake.png`,
      alt: "Test fake image",
    },
  ],
  realChoiceId: "real",
}));

const testImage = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL9aQAAAABJRU5ErkJggg==",
  "base64",
);

test.beforeEach(async ({ page }) => {
  await page.route("**/data/rounds.json", (route) =>
    route.fulfill({
      contentType: "application/json",
      body: JSON.stringify(testRounds),
    }),
  );
  await page.route("**/test-images/**", (route) =>
    route.fulfill({ contentType: "image/png", body: testImage }),
  );
});

test("serves the ReAIity favicon", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
    "href",
    "./reaility-icon-v1.jpg",
  );

  const favicon = await page.request.get("/reaility-icon-v1.jpg");
  expect(favicon.ok()).toBe(true);
  expect(favicon.headers()["content-type"]).toContain("image/jpeg");
});

test("shows unavailable content when no local manifest exists", async ({
  page,
}) => {
  await page.unroute("**/data/rounds.json");
  await page.goto("/");

  await expect(page.locator("#unavailable-view")).toBeVisible();
  await expect(page.locator("#unavailable-message")).toHaveText(
    "The round manifest could not be loaded.",
  );
});

async function clickFirstChoice(page) {
  await page
    .locator(".choice")
    .first()
    .evaluate((button) => button.click());
}

async function currentPairKey(page) {
  return page.locator(".choice img").evaluateAll((images) =>
    images
      .map((image) => image.currentSrc || image.src)
      .sort()
      .join("|"),
  );
}

test("highlights revealed answers with feedback backgrounds", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Math.random = () => 0;
  });
  await page.goto("/");
  await clickFirstChoice(page);

  const incorrectChoice = page.locator(".choice.is-incorrect");
  await expect(incorrectChoice).toHaveCount(1);
  await expect(incorrectChoice).toHaveCSS(
    "background-color",
    "rgb(252, 232, 232)",
  );

  const correctChoice = page.locator(".choice.is-correct");
  await expect(correctChoice).toHaveCount(1);
  await expect(correctChoice).toHaveCSS(
    "background-color",
    "rgb(227, 243, 223)",
  );
});

test("shows feedback backgrounds after a correct answer", async ({ page }) => {
  await page.goto("/");
  await page.locator('.choice[data-choice-id="real"]').click();

  await expect(page.locator(".choice.is-correct")).toHaveCount(1);
  await expect(page.locator(".choice.is-incorrect")).toHaveCount(1);
  await expect(page.locator(".choice.is-correct")).toHaveCSS(
    "background-color",
    "rgb(227, 243, 223)",
  );
  await expect(page.locator(".choice.is-incorrect")).toHaveCSS(
    "background-color",
    "rgb(252, 232, 232)",
  );
});

test("reveals an image without requiring page scroll", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#result")).toBeEmpty();
  await clickFirstChoice(page);

  await expect(page.locator("#result")).toBeVisible();
  await expect(page.locator("#advance-button")).toBeVisible();

  const layout = await page.evaluate(() => {
    const image = document.querySelector(".choice img");
    const choices = document.querySelector("#choices");
    const advanceButton = document.querySelector("#advance-button");
    const result = document.querySelector("#result");
    const imageBounds = image.getBoundingClientRect();
    const choicesBounds = choices.getBoundingClientRect();
    const buttonBounds = advanceButton.getBoundingClientRect();
    const resultBounds = result.getBoundingClientRect();

    return {
      imageFit: getComputedStyle(image).objectFit,
      resultIsCentered: getComputedStyle(result).textAlign === "center",
      resultIsCenteredOverChoices:
        Math.abs(
          resultBounds.left +
            resultBounds.width / 2 -
            (choicesBounds.left + choicesBounds.width / 2),
        ) < 1,
      imageIsVisible:
        imageBounds.top >= 0 && imageBounds.bottom <= window.innerHeight,
      nextButtonIsVisible:
        buttonBounds.top >= 0 && buttonBounds.bottom <= window.innerHeight,
      nextButtonIsContentSized: buttonBounds.width < choicesBounds.width,
      nextButtonIsCentered:
        Math.abs(
          buttonBounds.left +
            buttonBounds.width / 2 -
            (choicesBounds.left + choicesBounds.width / 2),
        ) < 1,
      pageDoesNotScroll:
        document.documentElement.scrollHeight === window.innerHeight,
    };
  });

  expect(layout).toEqual({
    imageFit: "cover",
    resultIsCentered: true,
    resultIsCenteredOverChoices: true,
    imageIsVisible: true,
    nextButtonIsVisible: true,
    nextButtonIsContentSized: true,
    nextButtonIsCentered: true,
    pageDoesNotScroll: true,
  });
});

test("can place the fake image first", async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0;
  });
  await page.goto("/");

  await expect(page.locator(".choice").first()).toHaveAttribute(
    "data-choice-id",
    "fake",
  );
});

test("creates a new randomized twenty-round game after refresh", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const reloadCount = Number(sessionStorage.getItem("reload-count") ?? 0);
    sessionStorage.setItem("reload-count", String(reloadCount + 1));
    Math.random = () => (reloadCount === 0 ? 0 : 0.99);
  });

  await page.goto("/");
  const firstPair = await currentPairKey(page);
  await expect(page.locator("#round-progress")).toHaveText("Round 1 of 20");

  await page.reload();

  await expect(page.locator("#round-progress")).toHaveText("Round 1 of 20");
  await expect.poll(() => currentPairKey(page)).not.toBe(firstPair);
});

test("keeps the advance button compact and visible on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await clickFirstChoice(page);

  const layout = await page.evaluate(() => {
    const choices = document.querySelector("#choices");
    const advanceButton = document.querySelector("#advance-button");
    const choicesBounds = choices.getBoundingClientRect();
    const buttonBounds = advanceButton.getBoundingClientRect();

    return {
      buttonIsVisible:
        buttonBounds.top >= 0 && buttonBounds.bottom <= window.innerHeight,
      buttonIsContentSized: buttonBounds.width < choicesBounds.width,
      buttonIsCentered:
        Math.abs(
          buttonBounds.left +
            buttonBounds.width / 2 -
            (choicesBounds.left + choicesBounds.width / 2),
        ) < 1,
      pageDoesNotScroll:
        document.documentElement.scrollHeight === window.innerHeight,
    };
  });

  expect(layout).toEqual({
    buttonIsVisible: true,
    buttonIsContentSized: true,
    buttonIsCentered: true,
    pageDoesNotScroll: true,
  });
});

test("supports visible keyboard shortcuts throughout a game", async ({
  page,
}) => {
  await page.goto("/");

  const shortcuts = page.locator(".keyboard-shortcuts");
  await expect(shortcuts).toContainText("1 First image");
  await expect(shortcuts).toContainText("2 Second image");
  await expect(shortcuts).toContainText("Space or Enter Next round");

  const roundCount = Number(
    (await page.locator("#round-progress").textContent()).match(/of (\d+)/)[1],
  );

  for (let roundNumber = 1; roundNumber <= roundCount; roundNumber += 1) {
    await page.keyboard.press(roundNumber === 1 ? "1" : "2");
    await expect(page.locator("#advance-button")).toBeVisible();
    await page.keyboard.press(roundNumber === 1 ? "Space" : "Enter");
  }

  await expect(page.locator("#complete-view")).toBeVisible();
  await expect(page.locator(".keyboard-shortcuts")).toBeHidden();
  await expect(page.locator(".reload-game")).toHaveText(
    "F5 Reload to play again",
  );
  await expect(page.locator("#retry-button")).toHaveCount(0);
});

test("advances through every randomized round without repeating a pair", async ({
  page,
}) => {
  await page.goto("/");

  const progress = page.locator("#round-progress");
  const roundCount = Number(
    (await progress.textContent()).match(/of (\d+)/)[1],
  );
  expect(roundCount).toBe(20);
  const seenPairs = new Set();

  for (let roundNumber = 1; roundNumber <= roundCount; roundNumber += 1) {
    await expect(progress).toHaveText(`Round ${roundNumber} of ${roundCount}`);

    const pairKey = await currentPairKey(page);
    expect(seenPairs).not.toContain(pairKey);
    seenPairs.add(pairKey);

    await clickFirstChoice(page);
    await page.locator("#advance-button").evaluate((button) => button.click());

    if (roundNumber < roundCount) {
      await expect(progress).toHaveText(
        `Round ${roundNumber + 1} of ${roundCount}`,
      );
    }
  }

  await expect(page.locator("#complete-view")).toBeVisible();
  await expect(page.locator("#final-score")).toHaveText(
    new RegExp(`^\\d+ / ${roundCount}$`),
  );
  expect(seenPairs.size).toBe(roundCount);
});
