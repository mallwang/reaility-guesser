import assert from "node:assert/strict";
import test from "node:test";
import { advanceRound, chooseChoice, createSession } from "./game.js";

const rounds = [
  {
    id: "forest",
    prompt: "Which image is real?",
    choices: [{ id: "a" }, { id: "b" }],
    realChoiceId: "a",
  },
  {
    id: "coast",
    prompt: "Which coast is real?",
    choices: [{ id: "c" }, { id: "d" }],
    realChoiceId: "d",
  },
];

test("starts a valid session ready for the first selection", () => {
  assert.deepEqual(createSession(rounds), {
    rounds,
    roundIndex: 0,
    selectionId: null,
    phase: "choosing",
    score: 0,
    message: null,
  });
});

test("reveals a correct selection and awards exactly one point", () => {
  const session = chooseChoice(createSession(rounds), "a");

  assert.equal(session.phase, "revealed");
  assert.equal(session.selectionId, "a");
  assert.equal(session.score, 1);
});

test("reveals an incorrect selection without awarding a point", () => {
  const session = chooseChoice(createSession(rounds), "b");

  assert.equal(session.phase, "revealed");
  assert.equal(session.selectionId, "b");
  assert.equal(session.score, 0);
});

test("ignores repeated selections after reveal", () => {
  const revealed = chooseChoice(createSession(rounds), "a");

  assert.equal(chooseChoice(revealed, "b"), revealed);
});

test("ignores a selection that does not belong to the current round", () => {
  const session = createSession(rounds);

  assert.equal(chooseChoice(session, "missing"), session);
});

test("advances while retaining the score and clearing the selection", () => {
  const revealed = chooseChoice(createSession(rounds), "a");
  const next = advanceRound(revealed);

  assert.equal(next.phase, "choosing");
  assert.equal(next.roundIndex, 1);
  assert.equal(next.selectionId, null);
  assert.equal(next.score, 1);
});

test("does not advance before an answer is revealed", () => {
  const session = createSession(rounds);

  assert.equal(advanceRound(session), session);
});

test("completes after advancing from the final revealed round", () => {
  const finalRound = chooseChoice(
    advanceRound(chooseChoice(createSession(rounds), "a")),
    "d",
  );
  const complete = advanceRound(finalRound);

  assert.equal(complete.phase, "complete");
  assert.equal(complete.roundIndex, 1);
  assert.equal(complete.selectionId, "d");
  assert.equal(complete.score, 2);
});

test("starts unavailable when no valid rounds are available", () => {
  assert.deepEqual(createSession([]), {
    rounds: [],
    roundIndex: 0,
    selectionId: null,
    phase: "unavailable",
    score: 0,
    message: "No valid playable rounds are available.",
  });
});
