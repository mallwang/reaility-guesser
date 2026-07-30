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
    choiceIds.filter((id) => id === round.realChoiceId).length === 1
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
