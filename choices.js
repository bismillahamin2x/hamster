export function setupChoices({ yesButton, noButton, status, onYes }) {
  const response = document.querySelector("#choiceResponse");
  const responsePanel = document.querySelector("#choiceResponsePanel");
  const prompt = document.querySelector("#questionPrompt");
  const moreGiftButton = document.querySelector("#moreGiftButton");
  let selectedAnswer = null;

  function choose(answer) {
    if (selectedAnswer) return;
    selectedAnswer = answer;
    prompt?.classList.add("hidden");
    if (status) status.textContent = "";
    if (response) {
      response.textContent = answer === "YES"
        ? "YESSSSSSS udah boleh manggil sayang kan? AHAHAHAHAHA"
        : "hmmm ada alasan kamu klik ini, ceritain ke aku ya...";
    }
    responsePanel?.classList.remove("hidden");
    moreGiftButton?.classList.toggle("hidden", answer !== "YES");
  }

  yesButton.addEventListener("click", () => choose("YES"));
  noButton.addEventListener("click", () => choose("NO"));
}
