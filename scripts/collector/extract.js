import { load } from "cheerio";
import {
  isGamesHeading,
  normalizeLabel,
  sourceConfig,
} from "./source-config.js";

function extractionError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}

function sourceForImage($, image, issueUrl) {
  for (const attribute of sourceConfig.imageAttributes) {
    const value = $(image).attr(attribute);
    if (value) {
      return new URL(value, issueUrl).href;
    }
  }
  return null;
}

function imageBeforeLabel($, label) {
  const siblings = $(label).prevAll().toArray();
  for (const sibling of siblings) {
    const image = $(sibling).is("img")
      ? sibling
      : $(sibling).find("img").last().get(0);
    if (image) return image;
  }
  return null;
}

function imageLabelFromSource($, image, issueUrl) {
  const source = sourceForImage($, image, issueUrl);
  if (!source) return null;

  const pathname = decodeURIComponent(new URL(source).pathname).toLowerCase();
  if (pathname.endsWith(`/${sourceConfig.realLabel}`)) return "real";
  if (pathname.endsWith(`/${sourceConfig.fakeLabel}`)) return "fake";
  return null;
}

function pairFromSourceLabels($, gamesMarker, issueUrl) {
  const elements = $("*").toArray();
  const markerIndex = elements.indexOf(gamesMarker);
  const imagesByLabel = { real: [], fake: [] };

  for (const element of elements.slice(markerIndex + 1)) {
    if (!$(element).is("img")) continue;
    const label = imageLabelFromSource($, element, issueUrl);
    if (label) imagesByLabel[label].push(element);
  }

  if (imagesByLabel.real.length !== 1 || imagesByLabel.fake.length !== 1) {
    return null;
  }

  return Object.fromEntries(
    Object.entries(imagesByLabel).map(([label, [image]]) => [
      label,
      {
        url: sourceForImage($, image, issueUrl),
        alt: $(image).attr("alt")?.trim() || `${label} image`,
      },
    ]),
  );
}

export async function extractGamesPair(
  html,
  issueUrl = "https://www.thedeepview.com/",
) {
  const $ = load(await html);
  const gamesMarkers = $("*").filter(
    (_, element) =>
      $(element).children().length === 0 && isGamesHeading($(element).text()),
  );
  if (gamesMarkers.length !== 1) {
    throw extractionError("MISSING_GAMES", "Expected one Games section.");
  }

  const sourceLabelledPair = pairFromSourceLabels(
    $,
    gamesMarkers.get(0),
    issueUrl,
  );
  if (sourceLabelledPair) return sourceLabelledPair;

  const section = gamesMarkers.first().nextUntil("h1, h2, h3, h4, h5, h6");
  const labels = { real: [], fake: [] };
  section.each((_, element) => {
    const label = normalizeLabel($(element).text());
    if (label === sourceConfig.realLabel) labels.real.push(element);
    if (label === sourceConfig.fakeLabel) labels.fake.push(element);
  });

  for (const label of ["real", "fake"]) {
    if (labels[label].length === 0) {
      throw extractionError("MISSING_LABEL", `Missing ${label} image label.`);
    }
    if (labels[label].length > 1) {
      throw extractionError("REPEATED_LABEL", `Repeated ${label} image label.`);
    }
  }

  const pair = {};
  for (const label of ["real", "fake"]) {
    const image = imageBeforeLabel($, labels[label][0]);
    const url = image && sourceForImage($, image, issueUrl);
    if (!url) {
      throw extractionError(
        "MISSING_IMAGE",
        `Missing image before ${label} label.`,
      );
    }
    pair[label] = {
      url,
      alt: $(image).attr("alt")?.trim() || `${label} image`,
    };
  }

  return pair;
}
