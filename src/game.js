const GAME_ROUND_LIMIT = 20;

function shuffleRounds(rounds, random = Math.random) {
  const shuffledRounds = [...rounds];

  for (let index = shuffledRounds.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(random() * (index + 1));
    [shuffledRounds[index], shuffledRounds[randomIndex]] = [
      shuffledRounds[randomIndex],
      shuffledRounds[index],
    ];
  }

  return shuffledRounds;
}

export function createSession(rounds, random) {
  if (!Array.isArray(rounds) || rounds.length === 0) {
    return {
      rounds: [],
      roundIndex: 0,
      selectionId: null,
      phase: "unavailable",
      score: 0,
      message: "No valid playable rounds are available.",
    };
  }

  return {
    rounds: shuffleRounds(rounds, random)
      .slice(0, GAME_ROUND_LIMIT)
      .map((round) => ({
        ...round,
        choices: shuffleRounds(round.choices, random),
      })),
    roundIndex: 0,
    selectionId: null,
    phase: "choosing",
    score: 0,
    message: null,
  };
}

export function chooseChoice(session, choiceId) {
  if (session.phase !== "choosing") {
    return session;
  }

  const round = session.rounds[session.roundIndex];
  if (!round.choices.some((choice) => choice.id === choiceId)) {
    return session;
  }

  return {
    ...session,
    selectionId: choiceId,
    phase: "revealed",
    score: session.score + Number(choiceId === round.realChoiceId),
  };
}

export function advanceRound(session) {
  if (session.phase !== "revealed") {
    return session;
  }

  if (session.roundIndex === session.rounds.length - 1) {
    return { ...session, phase: "complete" };
  }

  return {
    ...session,
    roundIndex: session.roundIndex + 1,
    selectionId: null,
    phase: "choosing",
  };
}
