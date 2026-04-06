let mode = "order";
let filteredData = [];
let currentIndex = 0;
let score = 0;
let answered = [];
let lastStart = 601;
let lastEnd = 700;

const menuScreen = document.getElementById("menu-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");

document.querySelectorAll(".mode-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".mode-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    mode = btn.dataset.mode;
  });
});

document.getElementById("start-btn").addEventListener("click", startQuiz);
document.getElementById("prev-btn").addEventListener("click", prevQuestion);
document.getElementById("next-btn").addEventListener("click", nextQuestion);
document.getElementById("restart-btn").addEventListener("click", restartQuiz);
document.getElementById("retry-range-btn").addEventListener("click", retryRange);
document.getElementById("menu-btn").addEventListener("click", backToMenu);
document.getElementById("restart-btn-result").addEventListener("click", restartQuiz);
document.getElementById("retry-range-btn-result").addEventListener("click", retryRange);
document.getElementById("menu-btn-result").addEventListener("click", backToMenu);
document.getElementById("speak-btn").addEventListener("click", speakWord);

function startQuiz() {
  const start = Number(document.getElementById("start").value);
  const end = Number(document.getElementById("end").value);

  if (Number.isNaN(start) || Number.isNaN(end) || start > end || start < 601 || end > 700) {
    alert("601〜700の範囲で正しく入力してください。");
    return;
  }

  lastStart = start;
  lastEnd = end;

  filteredData = data.filter((item) => item.id >= start && item.id <= end);

  if (!filteredData.length) {
    alert("指定範囲にデータがありません。");
    return;
  }

  if (mode === "random") {
    filteredData = [...filteredData].sort(() => Math.random() - 0.5);
  } else {
    filteredData = [...filteredData].sort((a, b) => a.id - b.id);
  }

  currentIndex = 0;
  score = 0;
  answered = new Array(filteredData.length).fill(false);

  menuScreen.classList.add("hidden");
  resultScreen.classList.add("hidden");
  quizScreen.classList.remove("hidden");

  renderQuestion();
}

function renderQuestion() {
  const item = filteredData[currentIndex];
  document.getElementById("progress").textContent = `${currentIndex + 1} / ${filteredData.length}`;
  document.getElementById("score-now").textContent = `得点: ${score}`;
  document.getElementById("word").textContent = item.word;

  const choicesBox = document.getElementById("choices");
  choicesBox.innerHTML = "";

  item.choices.forEach((choice, idx) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice-btn";
    button.textContent = choice;
    button.addEventListener("click", () => handleAnswer(idx));
    choicesBox.appendChild(button);
  });

  document.getElementById("feedback").innerHTML = "";
}

function handleAnswer(selectedIndex) {
  if (answered[currentIndex]) return;

  const item = filteredData[currentIndex];
  const buttons = document.querySelectorAll(".choice-btn");
  answered[currentIndex] = true;

  buttons.forEach((button, idx) => {
    button.disabled = true;
    if (idx === item.correct) {
      button.classList.add("correct");
    }
    if (idx === selectedIndex && idx !== item.correct) {
      button.classList.add("wrong");
    }
  });

  if (selectedIndex === item.correct) {
    score += 1;
  }

  document.getElementById("score-now").textContent = `得点: ${score}`;

  const isCorrect = selectedIndex === item.correct;
  document.getElementById("feedback").innerHTML = `
    <div class="status">${isCorrect ? "⭕ 正解" : "❌ 不正解"}</div>
    <div class="answer-line">正解：${item.choices[item.correct]}</div>
    <div>${item.sentence}</div>
    <div>${item.jp}</div>
  `;
}

function nextQuestion() {
  if (!filteredData.length) return;

  if (currentIndex < filteredData.length - 1) {
    currentIndex += 1;
    renderQuestion();
  } else {
    showResult();
  }
}

function prevQuestion() {
  if (!filteredData.length) return;
  if (currentIndex > 0) {
    currentIndex -= 1;
    renderQuestion();
  }
}

function showResult() {
  quizScreen.classList.add("hidden");
  resultScreen.classList.remove("hidden");
  document.getElementById("final-score").textContent = `${filteredData.length}問中 ${score}問正解でした。`;
}

function restartQuiz() {
  document.getElementById("start").value = lastStart;
  document.getElementById("end").value = lastEnd;
  startQuiz();
}

function retryRange() {
  quizScreen.classList.add("hidden");
  resultScreen.classList.add("hidden");
  menuScreen.classList.remove("hidden");
  document.getElementById("start").focus();
}

function backToMenu() {
  quizScreen.classList.add("hidden");
  resultScreen.classList.add("hidden");
  menuScreen.classList.remove("hidden");
}

function speakWord() {
  if (!filteredData.length) return;
  const utterance = new SpeechSynthesisUtterance(filteredData[currentIndex].word);
  utterance.lang = "en-US";
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
}
