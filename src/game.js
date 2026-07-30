export function createSession(rounds) {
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
    rounds,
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
