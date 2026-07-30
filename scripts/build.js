import { cp, mkdir, rm } from "node:fs/promises";

const dist = new URL("../dist/", import.meta.url);

async function copyOptionalDirectory(source, destination) {
  try {
    await cp(source, destination, { recursive: true });
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

await rm(dist, { force: true, recursive: true });
await mkdir(dist, { recursive: true });

await Promise.all([
  cp(
    new URL("../src/index.html", import.meta.url),
    new URL("index.html", dist),
  ),
  cp(
    new URL("../src/styles.css", import.meta.url),
    new URL("styles.css", dist),
  ),
  cp(new URL("../src/app.js", import.meta.url), new URL("app.js", dist)),
  cp(new URL("../src/game.js", import.meta.url), new URL("game.js", dist)),
  cp(
    new URL("../src/manifest.js", import.meta.url),
    new URL("manifest.js", dist),
  ),
  cp(
    new URL("../reaility-icon-v1.jpg", import.meta.url),
    new URL("reaility-icon-v1.jpg", dist),
  ),
  cp(new URL("../data/", import.meta.url), new URL("data/", dist), {
    recursive: true,
  }),
  copyOptionalDirectory(
    new URL("../assets/", import.meta.url),
    new URL("assets/", dist),
  ),
]);

console.log("Built static site in dist/");
