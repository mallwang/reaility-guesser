import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

function manifestError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}

export function mergeRound(rounds, round, replaceDateId) {
  const index = rounds.findIndex((existing) => existing.id === round.id);
  if (index === -1) return [...rounds, round];
  if (replaceDateId !== round.id) {
    throw manifestError("DUPLICATE_DATE", `Round ${round.id} already exists.`);
  }
  return rounds.map((existing, existingIndex) =>
    existingIndex === index ? round : existing,
  );
}

export async function writeManifestRound({
  manifestPath,
  round,
  replaceDateId,
}) {
  let rounds = [];
  try {
    rounds = JSON.parse(await readFile(manifestPath, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  if (!Array.isArray(rounds))
    throw manifestError("INVALID_MANIFEST", "Round manifest must be an array.");

  const merged = mergeRound(rounds, round, replaceDateId);
  await mkdir(path.dirname(manifestPath), { recursive: true });
  const temporary = `${manifestPath}.${process.pid}.tmp`;
  await writeFile(temporary, `${JSON.stringify(merged, null, 2)}\n`);
  await rename(temporary, manifestPath);
  return merged;
}
