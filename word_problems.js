"use strict";

const chapterSelect = document.querySelector("#chapter");
const chapterTitle = document.querySelector("#chapter-title");
const questionsContainer = document.querySelector("#word-questions");
const chapterScore = document.querySelector("#word-score");
const records = wordProblemBank.map(() => Array(10).fill(""));
let currentChapter = 0;
let questionRows = [];

function normalizeAnswer(value) {
  return value.normalize("NFKC").replace(/[−–]/g, "-").replace(/\s/g, "").toLowerCase();
}

function numericAnswer(value) {
  const match = value.match(/^([+-]?(?:\d+(?:\.\d+)?|\.\d+))(?:\/([+-]?(?:\d+(?:\.\d+)?|\.\d+)))?$/);
  if (!match) return null;
  const number = Number(match[1]) / Number(match[2] ?? 1);
  return Number.isFinite(number) ? number : null;
}

function isCorrect(input, answer) {
  const actual = normalizeAnswer(input);
  const expected = normalizeAnswer(answer);
  if (actual === expected) return true;
  const actualNumber = numericAnswer(actual);
  const expectedNumber = numericAnswer(expected);
  return actualNumber !== null &&
    expectedNumber !== null &&
    Math.abs(actualNumber - expectedNumber) < 1e-8;
}

function gradeQuestion(row) {
  const hasAnswer = row.input.value.trim() !== "";
  const correct = hasAnswer && isCorrect(row.input.value, row.problem.answer);
  row.feedback.textContent = correct ? "○ 正解" : hasAnswer ? "× もう一度考えてみましょう" : "未入力";
  row.feedback.className = `feedback ${correct ? "ok" : hasAnswer ? "ng" : ""}`;
  return { correct, hasAnswer };
}

function renderChapter() {
  chapterTitle.textContent = `第${currentChapter + 1}章 ${lessons[currentChapter].t}`;
  chapterScore.textContent = "";
  questionRows = wordProblemBank[currentChapter].map((problem, i) => {
    const article = document.createElement("article");
    article.className = "qbox";
    article.innerHTML = `
      <h3 class="qtitle">問題 ${i + 1}</h3>
      <p class="qtext"></p>
      <p class="word-usage"><strong>使う場面</strong> <span></span></p>
      <form class="qactions no-print">
        <label for="word-answer-${i + 1}">答え</label>
        <input id="word-answer-${i + 1}" type="text" autocomplete="off" />
        <button class="btn" type="submit">答え合わせ</button>
      </form>
      <p class="feedback" role="status"></p>
      <details class="solution">
        <summary>解き方と答え</summary>
        <p></p>
        <strong></strong>
      </details>`;
    article.querySelector(".qtext").textContent = problem.question;
    article.querySelector(".word-usage span").textContent = problem.scene;
    article.querySelector(".solution p").textContent = problem.solution;
    article.querySelector(".solution strong").textContent = `答え　${problem.answer}${problem.unit}`;
    const input = article.querySelector("input");
    const feedback = article.querySelector(".feedback");
    const row = { article, input, feedback, problem };
    const chapterRecords = records[currentChapter];
    input.value = chapterRecords[i];
    input.addEventListener("input", () => {
      chapterRecords[i] = input.value;
      feedback.textContent = "";
      chapterScore.textContent = "";
    });
    article.querySelector("form").addEventListener("submit", (event) => {
      event.preventDefault();
      gradeQuestion(row);
    });
    return row;
  });
  questionsContainer.replaceChildren(...questionRows.map((row) => row.article));
}

function printChapter(withSolutions) {
  const details = Array.from(questionsContainer.querySelectorAll("details"));
  const openStates = details.map((item) => item.open);
  document.body.classList.toggle("print-answers", withSolutions);
  details.forEach((item) => { item.open = withSolutions; });
  try {
    window.print();
  } finally {
    details.forEach((item, index) => { item.open = openStates[index]; });
    document.body.classList.remove("print-answers");
  }
}

wordProblemBank.forEach((_, i) => {
  chapterSelect.add(new Option(`第${i + 1}章 ${lessons[i].t}`, String(i)));
});
chapterSelect.addEventListener("change", () => {
  currentChapter = Number(chapterSelect.value);
  renderChapter();
});

document.querySelector("#grade-chapter").addEventListener("click", () => {
  const results = questionRows.map(gradeQuestion);
  const correct = results.filter((result) => result.correct).length;
  const unanswered = results.filter((result) => !result.hasAnswer).length;
  chapterScore.textContent = `正解 ${correct} / ${results.length}問（未入力 ${unanswered}問）`;
});
document.querySelector("#print-questions").addEventListener("click", () => printChapter(false));
document.querySelector("#print-solutions").addEventListener("click", () => printChapter(true));
renderChapter();
