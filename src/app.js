import { advanceRound, chooseChoice, createSession } from "./game.js";
import { loadManifest } from "./manifest.js";

const loadingView = document.querySelector("#loading-view");
const gameView = document.querySelector("#game-view");
const unavailableView = document.querySelector("#unavailable-view");
const completeView = document.querySelector("#complete-view");
const progress = document.querySelector("#round-progress");
const score = document.querySelector("#score");
const prompt = document.querySelector("#round-prompt");
const choices = document.querySelector("#choices");
const result = document.querySelector("#result");
const advanceButton = document.querySelector("#advance-button");
const unavailableMessage = document.querySelector("#unavailable-message");
const finalScore = document.querySelector("#final-score");
const completionSummary = document.querySelector("#completion-summary");

let session;
let finalConfettiInterval;

function setVisibleView(view) {
  loadingView.hidden = view !== loadingView;
  gameView.hidden = view !== gameView;
  unavailableView.hidden = view !== unavailableView;
  completeView.hidden = view !== completeView;
}

function handleImageFailure() {
  session = {
    ...session,
    phase: "unavailable",
    message:
      "A required image could not be displayed, so this round is unavailable.",
  };
  render();
}

function launchConfetti(target, count) {
  const party = globalThis.party;
  if (!party) return;

  party.confetti(target, {
    count: party.variation.range(count, count + 16),
    spread: party.variation.range(40, 65),
    speed: party.variation.range(500, 750),
    size: party.variation.range(0.65, 1.15),
  });
}

function startFinalConfetti() {
  if (finalConfettiInterval) return;

  launchConfetti(completeView, 70);
  finalConfettiInterval = window.setInterval(() => {
    launchConfetti(completeView, 70);
  }, 3000);
}

function clearFinalConfetti() {
  window.clearInterval(finalConfettiInterval);
  finalConfettiInterval = undefined;
}

function renderChoice(choice, round) {
  const button = document.createElement("button");
  const isSelected = session.selectionId === choice.id;
  const isCorrect = choice.id === round.realChoiceId;
  const hasRevealed = session.phase === "revealed";

  button.className = "choice";
  button.type = "button";
  button.dataset.choiceId = choice.id;
  if (round.provenance?.issue) button.classList.add("is-newsletter-round");
  button.disabled = hasRevealed;
  button.setAttribute("aria-pressed", String(isSelected));
  button.setAttribute("aria-describedby", "result");

  if (isSelected) button.classList.add("is-selected");
  if (hasRevealed && isCorrect) button.classList.add("is-correct");
  if (hasRevealed && !isCorrect) {
    button.classList.add("is-incorrect");
  }

  const image = document.createElement("img");
  image.src = choice.imageSrc;
  image.alt = choice.alt;
  image.addEventListener("error", handleImageFailure, { once: true });

  const label = document.createElement("span");
  label.className = "choice-label";
  label.textContent = choice.label;

  button.append(image, label);
  button.addEventListener("click", () => {
    session = chooseChoice(session, choice.id);
    render();
  });
  return button;
}

function renderGame() {
  const round = session.rounds[session.roundIndex];
  const isRevealed = session.phase === "revealed";
  const selectedCorrectly = session.selectionId === round.realChoiceId;

  setVisibleView(gameView);
  progress.textContent = `Round ${session.roundIndex + 1} of ${session.rounds.length}`;
  score.textContent = `Score: ${session.score}`;
  prompt.textContent = round.prompt;
  choices.replaceChildren(
    ...round.choices.map((choice) => renderChoice(choice, round)),
  );

  if (isRevealed && selectedCorrectly) {
    const selectedButton = [...choices.children].find(
      (choice) => choice.dataset.choiceId === session.selectionId,
    );
    launchConfetti(selectedButton, 36);
  }

  if (isRevealed) {
    const realChoice = round.choices.find(
      (choice) => choice.id === round.realChoiceId,
    );
    result.textContent = selectedCorrectly
      ? `Correct. ${realChoice.label} is the real image.`
      : `Not this time. ${realChoice.label} is the real image.`;
    advanceButton.hidden = false;
    advanceButton.textContent =
      session.roundIndex === session.rounds.length - 1
        ? "See final score"
        : "Next round";
  } else {
    result.textContent = "";
    advanceButton.hidden = true;
  }
}

function render() {
  if (session.phase === "unavailable") {
    clearFinalConfetti();
    setVisibleView(unavailableView);
    unavailableMessage.textContent = session.message;
    return;
  }

  if (session.phase === "complete") {
    setVisibleView(completeView);
    if (session.score === session.rounds.length) startFinalConfetti();
    else clearFinalConfetti();
    finalScore.textContent = `${session.score} / ${session.rounds.length}`;
    completionSummary.textContent = `You identified ${session.score} real image${session.score === 1 ? "" : "s"}.`;
    return;
  }

  clearFinalConfetti();
  renderGame();
}

advanceButton.addEventListener("click", () => {
  session = advanceRound(session);
  render();
});

document.addEventListener("keydown", (event) => {
  if (session.phase === "choosing" && ["1", "2"].includes(event.key)) {
    const choice =
      session.rounds[session.roundIndex].choices[Number(event.key) - 1];
    if (!choice) return;

    event.preventDefault();
    session = chooseChoice(session, choice.id);
    render();
    return;
  }

  if (
    session.phase === "revealed" &&
    (event.key === "Enter" || event.code === "Space")
  ) {
    event.preventDefault();
    session = advanceRound(session);
    render();
  }
});

async function boot() {
  const manifest = await loadManifest();
  session = createSession(manifest.rounds);

  if (session.phase === "unavailable" && manifest.errors.length > 0) {
    session = { ...session, message: manifest.errors[0] };
  }

  render();
}

boot();
