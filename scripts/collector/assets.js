import { mkdir, readdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const safeExtensions = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);
const mimeExtensions = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

function assetError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}

function extensionFor(url, contentType) {
  const extension = path.extname(new URL(url).pathname).toLowerCase();
  if (safeExtensions.has(extension)) return extension;
  return mimeExtensions[contentType.split(";", 1)[0].toLowerCase()] ?? null;
}

async function downloadImage(image, fetchImplementation) {
  const response = await fetchImplementation(image.url);
  const contentType = response.headers.get("content-type") ?? "";
  const extension = extensionFor(image.url, contentType);
  if (
    !response.ok ||
    !contentType.toLowerCase().startsWith("image/") ||
    !extension
  ) {
    throw assetError(
      "INVALID_IMAGE_RESPONSE",
      `Invalid image response for ${image.url}.`,
    );
  }
  return { body: Buffer.from(await response.arrayBuffer()), extension };
}

export async function writeAssetPair({
  dateId,
  pair,
  assetsDirectory,
  fetchImplementation = fetch,
  replace = false,
  reuseExisting = false,
}) {
  await mkdir(assetsDirectory, { recursive: true });
  const existing = await readdir(assetsDirectory);
  const matching = existing.filter((name) => name.startsWith(`${dateId}-`));
  const real = matching.find((name) =>
    /^\d{8}-real\.(jpg|jpeg|png|webp|gif)$/i.test(name),
  );
  const fake = matching.find((name) =>
    /^\d{8}-fake\.(jpg|jpeg|png|webp|gif)$/i.test(name),
  );
  if (reuseExisting && real && fake) return { real, fake };
  if (matching.length && !replace) {
    throw assetError("DUPLICATE_DATE", `Assets already exist for ${dateId}.`);
  }

  const [realImage, fakeImage] = await Promise.all([
    downloadImage(pair.real, fetchImplementation),
    downloadImage(pair.fake, fetchImplementation),
  ]);
  const assets = {
    real: `${dateId}-real${realImage.extension}`,
    fake: `${dateId}-fake${fakeImage.extension}`,
  };
  const temporary = Object.fromEntries(
    Object.entries(assets).map(([label, name]) => [
      label,
      path.join(assetsDirectory, `.${name}.${process.pid}.tmp`),
    ]),
  );

  try {
    await Promise.all([
      writeFile(temporary.real, realImage.body),
      writeFile(temporary.fake, fakeImage.body),
    ]);
    if (replace)
      await Promise.all(
        matching.map((name) =>
          rm(path.join(assetsDirectory, name), { force: true }),
        ),
      );
    await Promise.all([
      rename(temporary.real, path.join(assetsDirectory, assets.real)),
      rename(temporary.fake, path.join(assetsDirectory, assets.fake)),
    ]);
    return assets;
  } catch (error) {
    await Promise.all(
      Object.values(temporary).map((file) => rm(file, { force: true })),
    );
    throw error;
  }
}
