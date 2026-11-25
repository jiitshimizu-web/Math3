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
const cautions = [
  "正負の符号と数直線での向きを確認する。",
  "かっこ→掛け算・割り算→足し算・引き算。同順位は左から。",
  "分母をそろえる。割り算では割る分数を逆数にする。",
  "同じ文字の項だけまとめる。負数の代入はかっこを付ける。",
  "両辺に同じ操作をして、元の式に代入して確かめる。",
  "比例か反比例かを確認する。比の両側に同じ操作をする。",
  "単位をそろえる。面積は2乗、体積は3乗の換算。",
  "割合の基準となる全体を確認する。%は100で割る。",
  "距離÷時間が速さ。平均速度は全距離÷全時間。",
  "三角形180°・四角形360°・直線180°を使い分ける。",
  "高さは底辺に垂直。面積は²、体積は³。",
  "座標は(x,y)の順。右・上は正の方向。",
  "代入してから計算する。反比例のxに0は使えない。",
  "平均＝合計÷個数。人数が違う集団の平均は合計から計算する。",
  "中央値は並べ替えてから。最頻値は最多の値。",
  "求める量を書き出し、単位と公式を確認する。",
  "答えを見ずに解き、最後に符号・単位・条件を確認する。",
];
const banks = lessons.map((l, u) =>
  l.qs
    .map((q, n) => ({
      id: `${u}-${n}`,
      q: q[0],
      a: q[1],
      steps: [
        `求めるもの：${q[0]}。単元の例題と条件を比べる。`,
        ...q[2]
          .split("。")
          .filter(Boolean)
          .map((x) => x + "。"),
        `答えは ${q[1]}。元の条件・単位に合うか確認する。`,
      ],
      caution: cautions[u],
      level: n < 5 ? "基本" : "応用",
    }))
    .concat(extraBanks[u].map((q, n) => ({ ...q, id: `${u}-${n + 10}` }))),
);
banks[1] = lifeQuestions;
let state = { version: 3, answers: {}, results: {}, done: [], current: 0 };
try {
  const saved = JSON.parse(localStorage.getItem("math1practiceV3"));
  if (saved && saved.version === 3) state = saved;
} catch {}
let current = state.current || 0,
  mode = "all",
  level = "all",
  page = 0,
  shuffleIds = null,
  visible = [],
  reveal = {};
function save() {
  state.current = current;
  try {
    localStorage.setItem("math1practiceV3", JSON.stringify(state));
  } catch {
    $("progressText").textContent =
      "自動保存できません。JSON保存をご利用ください。";
  }
}
function nav() {
  const results = Object.values(state.results),
    ok = results.filter(Boolean).length;
  $("progressText").textContent = `正解 ${ok} / ${banks.flat().length}問`;
  $("lessonList").innerHTML = lessons
    .map(
      (l, i) =>
        `<button class="lessonBtn ${i === current ? "active" : ""}" onclick="openLesson(${i})">第${i + 1}回 ${esc(l.t)}<br><small>${banks[i].length}問・正解 ${banks[i].filter((q) => state.results[q.id] === true).length}問</small></button>`,
    )
    .join("");
}
function openLesson(u) {
  current = u;
  mode = "all";
  level = "all";
  page = 0;
  shuffleIds = null;
  save();
  render();
  window.scrollTo(0, 0);
}
function filtered() {
  let qs = banks[current].filter(
    (q) =>
      (level === "all" || q.level === level) &&
      (mode === "all" ||
        (mode === "wrong" && state.results[q.id] === false) ||
        (mode === "new" && state.results[q.id] === undefined)),
  );
  if (shuffleIds) {
    const rank = new Map(shuffleIds.map((id, n) => [id, n]));
    qs.sort((a, b) => rank.get(a.id) - rank.get(b.id));
  }
  return qs;
}
function render() {
  nav();
  const l = lessons[current],
    qs = filtered();
  page = Math.min(page, Math.max(0, Math.ceil(qs.length / 10) - 1));
  visible = qs.slice(page * 10, page * 10 + 10);
  $("main").innerHTML =
    `<section class="card"><h2>第${current + 1}回 ${esc(l.t)}</h2><p>${esc(l.d)}</p>${current === 1 ? '<p><a class="btn" href="lesson2_explain.html" target="_blank">第2回の説明用ページを開く</a></p>' : ""}<span class="badge">${banks[current].length}問</span><p>数字・分数・式で答えてください。単位は問題文の指定に合わせ、入力欄では省略します。</p></section><section class="card no-print"><h3>例題と考え方</h3><div class="formula">${esc(l.ex)}</div><ol>${l.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol><p class="tip">${cautions[current]}</p><details><summary>動かして理解する図</summary>${widget(current)}</details></section><section class="card toolbar"><label>出題範囲 <select onchange="level=this.value;page=0;render()"><option value="all">すべて</option>${[...new Set(banks[current].map((q) => q.level))].map((x) => `<option ${level === x ? "selected" : ""}>${x}</option>`).join("")}</select></label><label>復習 <select onchange="mode=this.value;page=0;render()">${[
      ["all", "すべて"],
      ["wrong", "間違えた問題"],
      ["new", "未採点の問題"],
    ]
      .map(
        ([v, t]) =>
          `<option value="${v}" ${mode === v ? "selected" : ""}>${t}</option>`,
      )
      .join(
        "",
      )}</select></label><button class="btn" onclick="randomize()">順番をシャッフル</button><button class="btn secondary" onclick="printPage(false)">問題を印刷</button><button class="btn secondary" onclick="printPage(true)">解説を印刷</button><p>表示 ${qs.length ? page * 10 + 1 : 0}〜${Math.min((page + 1) * 10, qs.length)} / ${qs.length}問（1ページ10問）</p></section><section class="card"><h3>演習問題</h3>${visible.length ? visible.map(card).join("") : "<p>この条件に該当する問題はありません。</p>"}<div class="score no-print"><button class="btn" onclick="gradePage()">このページを採点</button><span id="scoreText" aria-live="polite"></span></div></section><div class="pager no-print"><button class="btn" ${page === 0 ? "disabled" : ""} onclick="page--;render();window.scrollTo(0,0)">前の10問</button><span>${page + 1} / ${Math.max(1, Math.ceil(qs.length / 10))}ページ</span><button class="btn" ${(page + 1) * 10 >= qs.length ? "disabled" : ""} onclick="page++;render();window.scrollTo(0,0)">次の10問</button></div><section class="card no-print"><label><input type="checkbox" ${state.done.includes(current) ? "checked" : ""} onchange="markDone(this.checked)"> この単元を学習した</label></section>`;
  const sel = $("main").querySelector("select");
  sel.value = level;
  const range = $("main").querySelector("#slider");
  if (range) updateWidget();
}
function card(q, n) {
  const result = state.results[q.id];
  return `<article class="qbox" data-id="${q.id}"><div class="qtitle">問題 ${q.number || q.id.split("-").map(Number)[1] + 1} <span class="badge">${q.level}</span></div><div class="qtext">${esc(q.q)}</div>${q.fig ? figure(q.fig) : ""}<div class="qactions no-print"><input id="a${n}" aria-label="問題${n + 1}の答え" value="${esc(state.answers[q.id] || "")}" oninput="record(${n},this.value)" onkeydown="if(event.key==='Enter')check(${n})"><button class="btn" onclick="check(${n})">答え合わせ</button><button class="btn secondary" onclick="$('hint${n}').hidden=!$('hint${n}').hidden">解く順番・注意点</button><button class="btn secondary" onclick="step(${n})">解き方を1段階ずつ</button></div><div id="f${n}" class="feedback ${result === true ? "ok" : result === false ? "ng" : ""}" aria-live="polite">${result === true ? "○ 正解" : result === false ? "× 再挑戦してください" : ""}</div><div id="hint${n}" class="tip hint" hidden><b>解く順番</b>：${esc(q.steps[0])}${q.formula ? `<div class="formula">${esc(q.formula)}</div><p><b>この式を使う場面・理由：</b>${esc(q.meaning)}</p>` : ""}<p><b>注意点</b>：${esc(q.caution)}</p></div><details class="solution"><summary>すべての解き方・答え</summary><ol>${q.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol><b>答え：${esc(q.a)}${q.unit ? esc(q.unit) : ""}</b><p class="tip">注意：${esc(q.caution)}</p></details><ol id="step${n}" class="revealed no-print"></ol></article>`;
}
function normalize(v) {
  return String(v)
    .normalize("NFKC")
    .replace(/[−–ー]/g, "-")
    .replace(/[\s]/g, "")
    .replace(/：/g, ":")
    .toLowerCase();
}
function numeric(v) {
  v = normalize(v);
  if (/^[+-]?\d+(\.\d+)?$/.test(v)) return Number(v);
  const m = v.match(/^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/);
  return m && Number(m[2]) !== 0 ? Number(m[1]) / Number(m[2]) : null;
}
function equivalent(input, answer) {
  if (!String(input).trim()) return false;
  const a = numeric(input),
    b = numeric(answer);
  return a !== null && b !== null
    ? Math.abs(a - b) < 1e-8
    : normalize(input) === normalize(answer);
}
function record(n, v) {
  const q = visible[n];
  state.answers[q.id] = v;
  delete state.results[q.id];
  $("f" + n).textContent = "";
  save();
}
function check(n) {
  const q = visible[n],
    v = $("a" + n).value;
  state.answers[q.id] = v;
  if (!v.trim()) {
    delete state.results[q.id];
    $("f" + n).textContent = "答えを入力してください。";
    save();
    return false;
  }
  const ok = equivalent(v, q.a);
  state.results[q.id] = ok;
  $("f" + n).textContent = ok
    ? "○ 正解です！"
    : "× もう一度。解く順番と注意点を確認してください。";
  $("f" + n).className = "feedback " + (ok ? "ok" : "ng");
  save();
  nav();
  return ok;
}
function gradePage() {
  const n = visible.reduce((s, q, i) => s + Number(check(i)), 0);
  $("scoreText").textContent = ` ${n} / ${visible.length}問 正解`;
}
function step(n) {
  const q = visible[n];
  reveal[q.id] = (reveal[q.id] || 0) + 1;
  $("step" + n).innerHTML = q.steps
    .slice(0, reveal[q.id])
    .map((x) => `<li>${esc(x)}</li>`)
    .join("");
}
function randomize() {
  shuffleIds = banks[current].map((q) => q.id);
  for (let i = shuffleIds.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffleIds[i], shuffleIds[j]] = [shuffleIds[j], shuffleIds[i]];
  }
  page = 0;
  render();
}
function markDone(on) {
  state.done = state.done.filter((u) => u !== current);
  if (on) state.done.push(current);
  save();
}
function printPage(withAnswers) {
  const details = [...document.querySelectorAll("details.solution")],
    old = details.map((e) => e.open);
  details.forEach((e) => (e.open = withAnswers));
  document.body.classList.toggle("print-answers", withAnswers);
  window.print();
  details.forEach((e, i) => (e.open = old[i]));
  document.body.classList.remove("print-answers");
}
function exportState() {
  const blob = new Blob(
    [
      JSON.stringify(
        { ...state, kind: "math1practice", savedAt: new Date().toISOString() },
        null,
        2,
      ),
    ],
    { type: "application/json" },
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "math1_learning_record.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
$("importFile").addEventListener("change", async (e) => {
  try {
    const obj = JSON.parse(await e.target.files[0].text());
    if (
      obj.kind !== "math1practice" ||
      obj.version !== 3 ||
      !obj.answers ||
      !obj.results ||
      !Array.isArray(obj.done)
    )
      throw Error("形式が違います");
    const ids = new Set(banks.flat().map((q) => q.id));
    state = {
      version: 3,
      answers: {},
      results: {},
      done: obj.done.filter((x) => Number.isInteger(x) && x >= 0 && x < 17),
      current:
        Number.isInteger(obj.current) && obj.current >= 0 && obj.current < 17
          ? obj.current
          : 0,
    };
    for (const [id, v] of Object.entries(obj.answers))
      if (ids.has(id) && typeof v === "string") state.answers[id] = v;
    for (const [id, v] of Object.entries(obj.results))
      if (ids.has(id) && typeof v === "boolean") state.results[id] = v;
    current = state.current;
    page = 0;
    mode = "all";
    level = "all";
    save();
    render();
    alert("学習記録を読み込みました。");
  } catch {
    alert("この教材で保存したJSONファイルを選んでください。");
  }
  e.target.value = "";
});
function figure(f) {
  if (f.type === "triangle")
    return `<svg viewBox="0 0 340 190" class="mini"><polygon points="40,140 300,140 140,30" fill="#dbeafe" stroke="#173b68" stroke-width="2"/><path d="M140 30V140" stroke="#b33" stroke-dasharray="5 4"/><text x="130" y="168">底辺 ${f.base}cm</text><text x="150" y="85">高さ ${f.height}cm</text></svg>`;
  return `<p class="tip">位置：x=${f.x}（左へ${-f.x}）、y=${f.y}（上へ${f.y}）</p>`;
}
function widget(u) {
  let type =
    u === 0
      ? "line"
      : u === 2 || u === 7
        ? "ratio"
        : u === 9 || u === 10
          ? "area"
          : u === 11 || u === 12 || u === 5
            ? "graph"
            : "order";
  return `<div id="widget" data-type="${type}"><p>${{ line: "数直線：−3から右へ進む", ratio: "割合：全体を100として色を付ける", area: "三角形と同じ底辺・高さの長方形を比較", graph: "比例 y=2x：xを変えると点が動く", order: "解く順番：3＋4×(6−2)" }[type]}</p><label>操作 <input id="slider" type="range" min="0" max="${type === "ratio" ? 100 : type === "order" ? 3 : 10}" value="${type === "ratio" ? 25 : 0}" oninput="updateWidget()"></label><button class="btn" onclick="animateWidget()">再生</button><button class="btn secondary" onclick="stopWidget()">停止</button><div id="visual"></div><p id="widgetText" aria-live="polite"></p></div>`;
}
let animation = null;
function stopWidget() {
  clearInterval(animation);
  animation = null;
}
function animateWidget() {
  stopWidget();
  const range = $("slider");
  range.value = 0;
  updateWidget();
  animation = setInterval(() => {
    if (!document.contains(range) || Number(range.value) >= Number(range.max)) {
      stopWidget();
      return;
    }
    range.value = Number(range.value) + 1;
    updateWidget();
  }, 400);
}
function updateWidget() {
  const t = $("widget").dataset.type,
    n = Number($("slider").value);
  let svg = "",
    caption = "";
  if (t === "line") {
    svg = `<line x1="25" y1="90" x2="475" y2="90" stroke="#222"/>${Array.from({ length: 16 }, (_, i) => `<text x="${25 + i * 30}" y="115" text-anchor="middle">${i - 5}</text>`).join("")}<path d="M85 65H${85 + n * 30}" stroke="#39854a" stroke-width="5"/><circle cx="${85 + n * 30}" cy="65" r="8" fill="#173b68"/>`;
    caption = `−3＋${n}＝${n - 3}。＋は右へ進む。`;
  } else if (t === "ratio") {
    svg = `<rect x="40" y="50" width="400" height="70" fill="#e5e7eb"/><rect x="40" y="50" width="${n * 4}" height="70" fill="#4078b8"/><text x="240" y="145" text-anchor="middle">全体100：色部分${n} / 残り${100 - n}</text>`;
    caption = `${n}%＝${n}/100＝${n / 100}。全体200なら200×${n / 100}＝${2 * n}。`;
  } else if (t === "area") {
    svg = `<rect x="70" y="30" width="300" height="120" fill="#e5e7eb"/><polygon points="70,150 370,150 ${70 + n * 30},30" fill="#9db9d8" stroke="#173b68"/><path d="M${70 + n * 30} 30V150" stroke="#b33" stroke-dasharray="5 4"/><text x="210" y="175">底辺10、高さ4</text>`;
    caption =
      "頂点を左右に動かしても底辺と高さは同じ。面積＝10×4÷2＝20。長方形の半分。";
  } else if (t === "graph") {
    svg = `<path d="M50 150H460 M50 150V15" stroke="#222"/><path d="M50 150L400 30" stroke="#4078b8" stroke-width="3"/><circle cx="${50 + n * 35}" cy="${150 - n * 12}" r="7" fill="#b33"/><text x="410" y="172">x</text><text x="20" y="25">y</text><text x="250" y="175">xの1目盛＝35px、yの1目盛＝6px</text>`;
    caption = `y=2x。x=${n}ならy=${2 * n}。原点(0,0)を通る。`;
  } else {
    svg = `<text x="250" y="90" text-anchor="middle" font-size="27">${["3＋4×(6−2)", "3＋4×4", "3＋16", "19"][n]}</text>`;
    caption = [
      "① かっこから計算：6−2",
      "② 掛け算：4×4",
      "③ 足し算：3＋16",
      "④ 答え19。順番を確認する。",
    ][n];
  }
  $("visual").innerHTML = `<svg viewBox="0 0 500 190">${svg}</svg>`;
  $("widgetText").textContent = caption;
}
render();
