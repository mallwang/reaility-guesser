export const sourceConfig = {
  gamesHeading: "games",
  imageAttributes: ["src", "data-src", "data-original", "data-lazy-src"],
  realLabel: "real.png",
  fakeLabel: "fake.png",
  ignoredLinkPatterns: [/poll/i, /comment/i, /original/i, /ai[-\s]?image/i],
};

export function normalizeHeading(value) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
    .replace(/[.:!?]$/, "");
}

export function isGamesHeading(value) {
  return normalizeHeading(value) === sourceConfig.gamesHeading;
}

export function normalizeLabel(value) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function isIgnoredLink(value) {
  return sourceConfig.ignoredLinkPatterns.some((pattern) =>
    pattern.test(String(value ?? "")),
  );
}
