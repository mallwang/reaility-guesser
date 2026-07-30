function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isLocalRelativePath(value) {
  return (
    isNonEmptyString(value) &&
    !value.startsWith("/") &&
    !value.startsWith("//") &&
    !/^[a-z][a-z\d+.-]*:/i.test(value)
  );
}

function validateChoice(choice) {
  return (
    choice &&
    isNonEmptyString(choice.id) &&
    isNonEmptyString(choice.label) &&
    isLocalRelativePath(choice.imageSrc) &&
    isNonEmptyString(choice.alt)
  );
}

function isValidIssueDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function isValidIssueLocation(value) {
  if (!isNonEmptyString(value)) {
    return false;
  }

  if (!value.startsWith("https://")) {
    return !/\s/.test(value) && !/^[a-z][a-z\d+.-]*:/i.test(value);
  }

  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function validateProvenance(provenance) {
  return (
    provenance &&
    typeof provenance === "object" &&
    provenance.issue &&
    typeof provenance.issue === "object" &&
    isValidIssueDate(provenance.issue.date) &&
    isValidIssueLocation(provenance.issue.location)
  );
}

function validateRound(round) {
  if (
    !round ||
    !isNonEmptyString(round.id) ||
    !isNonEmptyString(round.prompt) ||
    !Array.isArray(round.choices) ||
    round.choices.length !== 2 ||
    !isNonEmptyString(round.realChoiceId) ||
    !round.choices.every(validateChoice)
  ) {
    return false;
  }

  const choiceIds = round.choices.map((choice) => choice.id);
  return (
    new Set(choiceIds).size === 2 &&
    choiceIds.filter((id) => id === round.realChoiceId).length === 1 &&
    (round.provenance === undefined || validateProvenance(round.provenance))
  );
}

export function validateManifest(manifest) {
  if (!Array.isArray(manifest)) {
    return { rounds: [], errors: ["The round manifest must be an array."] };
  }

  const roundIds = new Set();
  const rounds = [];
  const errors = [];

  for (const round of manifest) {
    if (!validateRound(round)) {
      errors.push("A round has invalid content.");
      continue;
    }

    if (roundIds.has(round.id)) {
      errors.push("Round identifiers must be unique.");
      continue;
    }

    roundIds.add(round.id);
    rounds.push(round);
  }

  return { rounds, errors };
}

export async function loadManifest(
  url = "./data/rounds.json",
  fetchImplementation = fetch,
) {
  try {
    const response = await fetchImplementation(url);

    if (!response.ok) {
      return {
        rounds: [],
        errors: ["The round manifest could not be loaded."],
      };
    }

    return validateManifest(await response.json());
  } catch {
    return { rounds: [], errors: ["The round manifest could not be loaded."] };
  }
}
