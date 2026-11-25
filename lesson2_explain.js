"use strict";
const $ = (id) => document.getElementById(id),
  esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
let selected = 0,
  stage = 0,
  timer = null;
function stop() {
  clearInterval(timer);
  timer = null;
}
function openQuestion(n) {
  stop();
  selected = n;
  stage = 0;
  render();
  window.scrollTo(0, 0);
}
function advance() {
  stage = Math.min(stage + 1, lifeQuestions[selected].steps.length + 1);
  render();
}
function reset() {
  stop();
  stage = 0;
  render();
}
function play() {
  stop();
  advance();
  timer = setInterval(() => {
    if (stage >= lifeQuestions[selected].steps.length + 1) {
      stop();
      return;
    }
    advance();
  }, 2200);
}
function render() {
  const q = lifeQuestions[selected];
  $("lessonList").innerHTML = lifeQuestions
    .map(
      (q, n) =>
        `<button class="lessonBtn ${selected === n ? "active" : ""}" onclick="openQuestion(${n})">${n + 1}. ${esc(q.scene)}</button>`,
    )
    .join("");
  $("main").innerHTML =
    `<section class="card"><p class="scene">生活の場面 ${selected + 1} / 50：${esc(q.scene)}</p><h2>こんな計算式は、こんな場面で使います</h2><div class="qtext">${esc(q.q)}</div><div class="flow"><span>① 何を求める？</span><span>② 全体・1人分を区別</span><span>③ 式を組み立てる</span><span>④ 計算して確認</span></div><p class="teacher">まず学生に「求めるもの」「どの金額・数量が全体か」「掛ける・引く・割る理由」を聞いてから式を表示してください。</p></section><section class="card"><h3>式と解き方を順番に確認</h3><div class="no-print"><button class="btn" onclick="advance()" ${stage >= q.steps.length + 1 ? "disabled" : ""}>${stage === 0 ? "式を表示する" : "次の計算を表示する"}</button><button class="btn secondary" onclick="stage=lifeQuestions[selected].steps.length+1;stop();render()">すべて表示</button><button class="btn secondary" onclick="reset()">説明を最初に戻す</button><button class="btn secondary" onclick="play()">順番に自動表示</button><button class="btn secondary" onclick="stop()">停止</button></div>${
      stage > 0
        ? `<div class="formula">${esc(q.formula)}</div><div class="meaning"><b>この式の意味：</b>${esc(q.meaning)}</div><ol class="board">${q.steps
            .slice(0, stage - 1)
            .map((s) => `<li>${esc(s)}</li>`)
            .join("")}</ol>`
        : '<p class="tip">式と答えはまだ表示していません。入力せずに説明を始められます。</p>'
    }<details ${stage >= q.steps.length + 1 ? "open" : ""}><summary>間違えやすい点・注意点</summary><p class="tip">${esc(q.caution)}</p></details></section><section class="card no-print"><button class="btn secondary" onclick="printCurrent()">現在の問題を印刷</button><button class="btn secondary" onclick="printAll(false)">全50問を印刷</button><button class="btn secondary" onclick="printAll(true)">全50問の解説を印刷</button><p>現在の問題は画面で表示した段階まで印刷します。PDF保存も可能です。</p></section><div class="pager no-print"><button class="btn" onclick="openQuestion(selected-1)" ${selected === 0 ? "disabled" : ""}>前の場面</button><button class="btn" onclick="openQuestion(selected+1)" ${selected === 49 ? "disabled" : ""}>次の場面</button></div>`;
}
function printCurrent() {
  stop();
  window.print();
}
function printAll(answers) {
  stop();
  $("printAll").innerHTML = lifeQuestions
    .map(
      (q) =>
        `<article><h2>${q.number}. ${esc(q.scene)}</h2><p>${esc(q.q)}</p>${answers ? `<p><b>式：</b>${esc(q.formula)}</p><p><b>式の意味：</b>${esc(q.meaning)}</p><ol>${q.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol><p><b>注意：</b>${esc(q.caution)}</p>` : '<p style="min-height:60px">式・途中計算・答え：</p>'}</article>`,
    )
    .join("");
  document.body.classList.add("printing-all");
  $("printAll").classList.add("active");
  window.print();
  document.body.classList.remove("printing-all");
  $("printAll").classList.remove("active");
}
render();
