const trial = document.documentElement.hasAttribute("data-trial");
const main = document.querySelector("main"),
  key = "yasno-v1:" + location.pathname.replace(/index\.html$/, "");
let state = { visits: [], answers: [], sessions: [], run: null },
  temporary = false;
if (!trial)
  try {
    state = JSON.parse(localStorage.getItem(key)) || state;
  } catch {
    temporary = true;
  }
if (state.edition !== 4) {
  state.run = null;
  state.edition = 4;
}
var lastSignature;
function save() {
  if (trial) return;
  try {
    localStorage.setItem(key, JSON.stringify(state));
    let signature = [
      state.visits.length,
      state.answers.length,
      state.sessions.length,
      state.answers.at(-1)?.t,
      state.answers.at(-1)?.self,
    ].join("-");
    if (signature !== lastSignature) {
      lastSignature = signature;
      scheduleShare();
    }
  } catch {
    temporary = true;
  }
}
function day(t = Date.now()) {
  let d = new Date(t);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
}
function ago(i) {
  let d = new Date();
  d.setDate(d.getDate() - i);
  return d;
}
function visit() {
  if (Date.now() - (state.last || 0) >= 1800000) state.visits.push(Date.now());
  state.last = Date.now();
  save();
}
visit();
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) visit();
});
document.addEventListener("click", visit, true);
const icons = [
  "M3 10 12 3l9 7v10H15v-7H9v7H3Z",
  "M4 10a8 8 0 1 1 1 7M4 4v6h6",
  "M4 20v-7h3v7zM11 20V4h3v16zM18 20V9h3v11z",
  "M5 12h14m-6-6 6 6-6 6",
  "M5 5l14 14M5 19 19 5",
  "M12 1Q13 11 23 12Q13 13 12 23Q11 13 1 12Q11 11 12 1Z",
];
function icon(i) {
  return (
    '<svg viewBox="0 0 24 24" fill="' +
    (i === 5 || i === 2 ? "currentColor" : "none") +
    '" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    icons[i] +
    '"/></svg>'
  );
}
const colors = [
    "#fa587a",
    "#6499ff",
    "#37c7a6",
    "#ffab2d",
    "#ff79ab",
    "#9661ef",
  ],
  light = ["#ffebdc", "#e3efff", "#dbfaf1", "#efe6ff", "#ffe4f2", "#fff3cc"];
const pic = (i) => '<img alt="" src="' + i + '.png">';
const bar = (n, c = "var(--p)") =>
  '<div class="track"><div style="width:' +
  100 * n +
  "%;background:" +
  c +
  '"></div></div>';
let cache, cacheAnswers, cacheSize;
function historyOf(id) {
  if (state.answers !== cacheAnswers || cacheSize !== state.answers.length) {
    cacheAnswers = state.answers;
    cacheSize = cacheAnswers.length;
    cache = new Map();
    for (let a of cacheAnswers) {
      if (!newEdition(a)) continue;
      if (!cache.has(a.id)) cache.set(a.id, []);
      cache.get(a.id).push(a);
    }
  }
  return cache.get(id) || [];
}
const solved = (id) => historyOf(id).some((a) => a.ok),
  count = (i) => data[i].filter((_, j) => solved(idFor(i, j))).length;
const errors = () => all.filter((id) => historyOf(id).at(-1)?.ok === false);
function shuffle(list) {
  let a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function streak() {
  let days = new Set(state.answers.map((a) => day(a.t))),
    i = days.has(day()) ? 0 : 1,
    n = 0;
  while (days.has(day(ago(i++)))) n++;
  return n;
}
let tab = 0;
function show(html, nav = true) {
  main.innerHTML =
    (temporary
      ? "<p>Память браузера недоступна. Данные сохранятся только до закрытия страницы.</p>"
      : "") +
    "<article>" +
    html +
    "</article>" +
    (nav
      ? "<nav>" +
        ["Главная", "Повторение", "Прогресс"]
          .map(
            (s, i) =>
              '<button class="' +
              (tab === i ? "active" : "") +
              '" onclick="page(' +
              i +
              ')"><span>' +
              icon(i) +
              "</span>" +
              s +
              "</button>",
          )
          .join("") +
        "</nav>"
      : "");
  animateActors();
  window.scrollTo(0, 0);
}
let period = 7;
function page(i = 0) {
  tab = i;
  let total = all.filter(solved).length,
    errs = errors().length,
    due = analyze(state.answers.filter(newEdition)).due;
  let todo = [...new Set([...errors(), ...due])].slice(0, 8);
  if (i === 0)
    show(`<header><div class="brand">${icon(5)}Ясно</div><button class="pill" onclick="page(2)">${pic(6)}${streak()}</button><button class="pill" onclick="page(2)">${pic(7)}${total}</button><button aria-label="Герои Ясно" onclick="gallery()" class="avatar">${hero(1, 0)}</button></header>
 <section class="hero">${hero(0, 0)}<h1>${state.run ? "Продолжим?" : "Тренировка<br>дня"}</h1><p>${state.run ? state.run.name + " · " + (state.run.pos + 1) + " из " + state.run.ids.length : "6 заданий · 5 минут"}</p><button class="go" onclick="begin(-1)">${state.run ? "Продолжить" : "Начать"} ${icon(3)}</button></section>
 <button class="card wide banner lilac" onclick="page(1)">${hero(2, todo.length ? 8 : 1)}<div><b>${errs ? "Повторить ошибки" : "Повторение"}</b><br><small>${todo.length ? "На сегодня · " + todo.length : "План занятий"}</small></div>${icon(3)}</button>
 <div class="row section"><h2>Мои навыки</h2><small>${total} из ${all.length}</small></div><div class="grid">${names.map((n, j) => `<button class="tile" onclick="begin(${j})">${pic(j)}<b>${n}</b><small>${count(j)} из ${data[j].length}</small>${bar(count(j) / data[j].length, colors[j])}</button>`).join("")}</div>
 <button class="card wide banner gold" onclick="begin(-4)">${hero(3, 4)}<div><b>Марафон</b>　10 заданий</div>${icon(3)}</button>`);
  else if (i === 1)
    show(`<h1>Повторение</h1><section class="hero compact">${hero(0, 2)}<h2>На сегодня · ${todo.length}</h2><p>${todo.length ? "Можешь начать с любой темы." : "Пока всё готово!"}</p></section>
 ${todo.map((id) => `<button class="card wide label" onclick="begin(-5,[${id}])">${pic(skill(id))}<div>${names[skill(id)]}<br><small>${topic(id)} · ${sceneTitle(id)}</small></div></button>`).join("")}
 ${todo.length ? '<button class="primary" onclick="begin(-5,[' + todo + '])">Начать повторение</button>' : ""}
 ${errs ? '<button class="link" onclick="begin(-2)">Разобрать ошибки · ' + errs + "</button>" : ""}
 ${review()}<details class="card"><summary>Подсказки по темам</summary>${tips.map((t, j) => "<p><b>" + names[j] + "</b><br>" + t + "</p>").join("")}</details>`);
  else {
    show(stats(total));
    if (!trial) {
      updateStatus();
      let el = document.getElementById("destination");
      if (el) el.textContent = serverURL;
      if (pair.writer && !pair.stop) pullMarks();
    }
  }
  if (!trial) showOffline();
}
function sceneTitle(id) {
  let s = task(id)[0].split("\n")[0];
  return esc(s.length > 55 ? s.slice(0, 53).replace(/\s+\S*$/, "") + "…" : s);
}
function marksList() {
  return state.answers
    .map((a, j) => [a, j])
    .reverse()
    .filter(([a]) => a.written && a.mark)
    .sort(([a], [b]) => b.mark.at - a.mark.at)
    .map(
      ([a, j]) =>
        `<button class="card gold wide banner" onclick="detail(${j})"><div>Саша оценил твой ответ<br><small>${names[skill(a.id)]} · ${new Date(a.t).toLocaleDateString("ru")}</small></div><b>${a.mark.score}/10</b>${icon(3)}</button>`,
    )
    .join("");
}
function detail(j) {
  let a = state.answers[j];
  show(
    `<button class="link" onclick="page(2)">‹ Мой прогресс</button><h2>${names[skill(a.id)]}</h2><div class="card lilac">${task(a.id)[0]}</div>${comparison(a)}${a.mark ? gradeView(a.mark) : ""}<button class="primary" onclick="page(2)">Вернуться к прогрессу</button>`,
    false,
  );
}
function stats(total) {
  const start = period ? ago(period - 1).setHours(0, 0, 0, 0) : 0,
    a = state.answers.filter((x) => x.t >= start);
  return `<header><h1>Мой прогресс</h1><select aria-label="Период" onchange="period=+this.value;page(2)">${[7, 30, 0].map((x) => '<option value="' + x + '" ' + (period === x ? "selected" : "") + ">" + (x ? x + " дней" : "Всё время") + "</option>").join("")}</select></header>
 <section class="hero compact">${hero(2, 8)}<h2>Дней подряд · ${streak()}</h2><p>Последние семь дней</p><div class="days">${Array.from(
   { length: 7 },
   (_, i) => {
     let d = ago(6 - i);
     return (
       "<div>" +
       (state.answers.some((x) => day(x.t) === day(d)) ? pic(7) : "<i></i>") +
       d.toLocaleDateString("ru", { weekday: "short" }) +
       "</div>"
     );
   },
 ).join("")}</div></section>
 <div class="metrics">${[state.visits.filter((t) => t >= start).length, a.length, a.filter((x) => x.ok).length + " из " + a.length].map((n, j) => '<div class="card"><b>' + n + "</b><small>" + ["Заходы", "Попытки", "Верно"][j] + "</small></div>").join("")}</div>
 <div class="row"><h2>По темам</h2><small>Верные ответы</small></div><div class="card">${names
   .map((n, i) => {
     let b = a.filter((x) => skill(x.id) === i),
       v = b.filter((x) => x.ok).length;
     return `<button class="topic" onclick="begin(${i})">${pic(i)}${n}${bar(v / (b.length || 1), colors[i])}<small>${v} из ${b.length}</small></button>`;
   })
   .join("")}</div>
 <div id="marks">${marksList()}</div><button class="primary" onclick="page(1)">Перейти к повторению</button>
 <details class="card"><summary>Мои письменные ответы</summary>${state.answers
   .map((x, j) =>
     x.written && x.t >= start
       ? '<button class="wide" onclick="detail(' +
         j +
         ')">' +
         names[skill(x.id)] +
         " · " +
         new Date(x.t).toLocaleString("ru") +
         "</button>"
       : "",
   )
   .reverse()
   .join("")}</details>
 <details><summary>Подробная статистика за всё время</summary>${oldStats(total)}</details><p id="offlineStatus" class="muted"></p>${storagePanel()}`;
}
function accuracy(a) {
  let first = a.filter((x) => x.first);
  return first.length
    ? Math.round((first.filter((x) => x.ok).length / first.length) * 100) + "%"
    : "—";
}
function oldStats(total) {
  let a = state.answers,
    week = Array.from({ length: 7 }, (_, i) => ago(6 - i)),
    values = week.map((d) => a.filter((x) => day(x.t) === day(d)).length);
  return `<h1>Мой прогресс</h1>${insight(a.filter(newEdition))}<p class="muted">За всё время</p><div class="stats">${[
    [total + " / " + all.length, "Звёзды за новые задания"],
    [streak(), "Дней подряд"],
    [state.visits.length, "Заходы"],
    [state.sessions.length, "Завершено тренировок"],
    [a.length, "Попытки"],
    [accuracy(a), "С первого раза"],
  ]
    .map(
      ([v, n]) =>
        '<div class="card"><strong>' +
        v +
        "</strong><small>" +
        n +
        "</small></div>",
    )
    .join("")}</div>
<div class="card"><h3>Попытки за 7 дней</h3><div class="chart">${week.map((d, i) => "<div>" + values[i] + '<i style="height:' + (78 * values[i]) / Math.max(...values, 1) + 'px"></i>' + d.toLocaleDateString("ru", { weekday: "short" }) + "</div>").join("")}</div></div>
<h2 class="section">По навыкам</h2>${names
    .map((n, i) => {
      let b = a.filter((x) => skill(x.id) === i);
      return `<button class="card wide" onclick="begin(${i})"><div class="row"><span class="label">${pic(i)}${n}</span>${count(i)} / ${data[i].length}</div>${bar(count(i) / data[i].length, colors[i])}<p class="muted">Попытки · ${b.length} &nbsp; С первого раза · ${accuracy(b)}</p></button>`;
    })
    .join("")}
<details class="card"><summary>Журнал занятий</summary>${[
    ...new Set(
      [...state.visits, ...a.map((x) => x.t)].sort((x, y) => y - x).map(day),
    ),
  ]
    .map((d) => {
      let b = a.filter((x) => day(x.t) === d);
      return (
        "<p>" +
        d.split("-").reverse().join(".") +
        "</p><small>Заходы · " +
        state.visits.filter((t) => day(t) === d).length +
        " &nbsp; Попытки · " +
        b.length +
        " &nbsp; Верно · " +
        b.filter((x) => x.ok).length +
        "</small>"
      );
    })
    .join("")}</details>
<details class="card"><summary>Как считаются результаты</summary><p>Новый заход — после 30 минут без действий. Каждая проверка ответа считается попыткой. «С первого раза» — доля верных первых ответов на разные задания. Звезда даётся один раз за каждое решённое задание. Для серии дней достаточно одной попытки в день.</p></details>
`;
}
function storagePanel() {
  return `${trial ? '<div class="card"><h3>Тестовая статистика</h3><p>Все результаты исчезнут при выходе из теста.</p></div>' : `${sharePanel()}<div class="card"><h3>Мои данные</h3><p class="muted">Хранятся в этом браузере. Перед сменой устройства сохрани копию.</p><div class="row"><button onclick="backup()">Скачать копию</button><button onclick="document.querySelector('input[type=file]').click()">Загрузить копию</button></div><input hidden type="file" accept=".json" onchange="restore(this)"></div>`}`;
}
function backup() {
  if (trial) return;
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify({ ...state, run: null })], {
      type: "application/json",
    }),
  );
  a.download = "yasno-" + day() + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
async function restore(input) {
  if (trial) return;
  if (!input.files[0]) return;
  try {
    let s = JSON.parse(await input.files[0].text()),
      time = (t) =>
        Number.isSafeInteger(t) && t > 0 && t <= Date.now() + 86400000;
    if (
      ![s.visits, s.sessions, s.answers].every(Array.isArray) ||
      !s.visits.every(time) ||
      !s.sessions.every(time) ||
      !s.answers.every(
        (x) =>
          all.includes(x.id) &&
          time(x.t) &&
          typeof x.ok === "boolean" &&
          typeof x.first === "boolean",
      )
    )
      throw Error();
    if (
      confirm(
        "Заменить текущий прогресс данными из копии?" +
          (pair.writer
            ? " Эта история также заменит результаты на сервере."
            : ""),
      )
    ) {
      lastSignature = "";
      state = { ...clean(s), edition: 4, run: null };
      visit();
      page(2);
    }
  } catch {
    alert("Не удалось прочитать копию Ясно.");
  }
  input.value = "";
}
function begin(mode, explicit) {
  if (state.run) {
    if (mode === -1 || (!explicit && mode === state.run.mode)) return lesson();
    if (
      !confirm(
        "Начать другую тренировку? Уже проверенные ответы сохранятся, текущая тренировка завершится досрочно.",
      )
    )
      return;
  }
  let ids = explicit || plan(mode, state.answers.filter(newEdition));
  if (!ids.length) return page(1);
  state.run = {
    v5: true,
    mode,
    ids,
    name:
      names[mode] ||
      (mode === -1 ? "Микс" : mode === -4 ? "Марафон" : "Повторение"),
    pos: 0,
    correct: 0,
  };
  prepare();
}
function prepare() {
  let r = state.run,
    opts = task(r.ids[r.pos])
      .slice(1, -1)
      .map((_, i) => i);
  do {
    r.order = shuffle(opts);
  } while (skill(r.ids[r.pos]) === 1 && r.order.every((x, j) => x === j));
  r.pick = [];
  r.note = "";
  r.revealed = false;
  r.legacy = false;
  r.done = false;
  save();
  lesson();
}
function pick(i) {
  let r = state.run;
  if (r.done || !r.revealed) return;
  if (skill(r.ids[r.pos]) === 1) {
    if (r.pick.includes(i)) r.pick.splice(r.pick.indexOf(i), 1);
    else r.pick.push(i);
  } else r.pick = [i];
  save();
  paint();
}
function paint() {
  let r = state.run,
    seq = skill(r.ids[r.pos]) === 1;
  document.querySelectorAll(".opt").forEach((el, j) => {
    let i = r.order[j],
      idx = r.pick.indexOf(i);
    el.classList.toggle("selected", idx !== -1);
    el.setAttribute("aria-pressed", idx !== -1);
    el.firstChild.textContent = seq ? (idx < 0 ? "" : idx + 1) : "АБВГ"[j];
  });
  document.querySelector(".primary").disabled =
    !r.done && r.pick.length !== (seq ? r.order.length : 1);
}
function lesson() {
  const r = state.run,
    id = r.ids[r.pos],
    i = skill(id),
    q = task(id),
    seq = i === 1,
    [story, question] = q[0].split("\n"),
    prev = historyOf(id).at(r.done ? -2 : -1);
  let top = `<div class="lesson"><header><button aria-label="Сохранить и выйти" onclick="page()">${icon(4)}</button>${bar((r.pos + Number(r.done)) / r.ids.length)}<small>${r.pos + 1} из ${r.ids.length}</small></header><div class="label">${pic(i)}${names[i]} ${prev ? "<small>Повторение</small>" : ""}</div>`;
  if (r.done) {
    let a = state.answers.at(-1);
    show(
      top +
        `<div class="card banner ${r.ok ? "mint" : "gold"}">${hero(3, r.ok ? [0, 2, 6, 7, 9][state.answers.length % 5] : [1, 3, 5, 8][state.answers.length % 4])}<div><h2>${r.ok ? "Верно!" : "Давай разберём"}</h2>${q.at(-1)}</div></div><details><summary>Посмотреть задание</summary><p>${story} ${question}</p></details>
 ${prev?.written ? '<h3 class="section">Сравни свои ответы</h3><div class="card"><small>В прошлый раз</small><p class="written">' + esc(prev.written) + "</p></div>" : ""}
 ${a?.written ? comparison({ ...a, self: 0 }) : ""}
 <h3 class="section">Как тебе твой ответ?</h3>
 ${levels
   .slice(1)
   .map(
     (v, n) =>
       '<button class="opt" onclick="assess(' +
       (n + 1) +
       ')"><span></span>' +
       v +
       "</button>",
   )
   .join("")}
 <button class="primary" onclick="next()">${r.pos === r.ids.length - 1 ? "К результатам" : "Дальше"}</button></div>`,
      false,
    );
    paintSelf();
    return;
  }
  top += '<div class="card lilac">' + story + "</div><h2>" + question + "</h2>";
  if (!r.revealed) {
    show(
      top +
        `<p class="muted">Ответь своими словами.</p><textarea maxlength="1200" aria-label="Свой ответ" placeholder="Напиши свой ответ здесь…" rows="5"></textarea><small id="counter"></small>
 <div class="hint">${hero(r.pos % 2 ? 2 : 0, (state.answers.length + r.pos * 2) % 10)}<b>${["Как бы ты рассказала об этом подруге?", "Расскажи, что произошло по порядку.", "Подумай, как связаны события.", "Перечитай сообщение ещё раз.", "Попробуй представить себя на месте этого человека.", "Подумай, что тебе уже известно."][i]}</b></div>
 ${!trial && pair.writer && !pair.texts ? '<button class="link" onclick="allowTexts()">Разрешить Саше читать и оценивать ответы</button>' : ""}
 <div class="foot"><button class="primary" onclick="reveal()">Показать варианты</button></div></div>`,
      false,
    );
    let f = main.querySelector("textarea");
    f.value = r.note || "";
    f.oninput = () => {
      r.note = f.value;
      main.querySelector("#counter").textContent = f.value.length + " / 1200";
      main.querySelector(".primary").disabled = !f.value.trim();
      save();
    };
    f.oninput();
    return;
  }
  show(
    top +
      `<p class="muted">${seq ? "Нажимай на предложения по порядку. Чтобы отменить выбор, нажми ещё раз." : "Выбери самый точный ответ."}</p>
 ${r.order.map((j) => '<button class="opt" onclick="pick(' + j + ')"><span></span>' + q[j + 1] + "</button>").join("")}
 <div class="foot"><button class="primary" onclick="check()">Проверить</button></div></div>`,
    false,
  );
  paint();
}
function reveal() {
  let r = state.run;
  if (!r.note.trim()) return;
  r.revealed = true;
  save();
  lesson();
}
function paintSelf() {
  let n = state.answers.at(-1)?.self;
  main.querySelectorAll(".opt").forEach((el, j) => {
    el.classList.toggle("selected", n === j + 1);
    el.setAttribute("aria-pressed", n === j + 1);
    el.firstChild.textContent = n === j + 1 ? "✓" : "";
  });
  main.querySelector(".primary").disabled = !n;
}
function assess(n) {
  state.answers.at(-1).self = n;
  save();
  paintSelf();
}
function check() {
  let r = state.run,
    id = r.ids[r.pos];
  if (
    !r.revealed ||
    !r.note.trim() ||
    r.done ||
    r.pick.length !== (skill(id) === 1 ? r.order.length : 1)
  )
    return;
  r.done = true;
  r.ok = r.pick.every((x, j) => x === j);
  r.correct += Number(r.ok);
  state.answers.push({
    id,
    t: Date.now(),
    ok: r.ok,
    first: !historyOf(id).length,
    written: r.note.trim(),
    privateNote: r.legacy || trial || !pair.texts,
    choice: r.pick.join(""),
    self: 0,
  });
  save();
  lesson();
}
function next() {
  let r = state.run;
  if (!r.done || !state.answers.at(-1)?.self) return;
  if (++r.pos < r.ids.length) return prepare();
  state.sessions.push(Date.now());
  state.run = null;
  save();
  show(
    `<div class="lesson center">${hero(1, (state.sessions.length + 5) % 10)}<h1>Готово!</h1><p>Верных ответов — ${r.correct} из ${r.ids.length}</p><div class="card"><h3>Попробуй сегодня</h3><p>${["Перескажи одну новость в одном предложении. Что важно знать собеседнику?", "Ответь на вопрос вслух. Начни с сути, объясни причину, назови следующий шаг.", "Выбери одно дело. Что ты сделаешь сначала? Как поймёшь, что всё получилось?", "Вспомни, где и когда вы договорились встретиться. Сверься с перепиской.", "Вспомни недавний разговор. Что человек сказал прямо? Что ты додумала сама?", "Вспомни одну просьбу. Сформулируй своими словами, чего ты пока не знаешь и как это можно уточнить."][skill(r.ids.find((id) => !historyOf(id).at(-1).ok) ?? r.ids[state.sessions.length % r.ids.length])]}</p></div>${errors().length ? '<button class="primary" onclick="begin(-2)">Повторить ошибки</button>' : ""}<button class="primary" onclick="begin(-4)">Ещё 10 заданий</button><button class="link" style="margin-right:20px" onclick="page()">На главную</button><button class="link" onclick="page(2)">Посмотреть прогресс</button></div>`,
    false,
  );
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    for (let i = 0; i < 36; i++) {
      let e = document.createElement("em");
      e.style.cssText =
        "left:" +
        Math.random() * 98 +
        "%;background:" +
        colors[i % 6] +
        ";animation-delay:" +
        Math.random() +
        "s";
      main.append(e);
      setTimeout(() => e.remove(), 3000);
    }
}
function review() {
  let a = analyze(state.answers.filter(newEdition)),
    next = [...a.cards.values()].sort((a, b) => a.due - b.due)[0];
  return `<div class="card"><h3>По расписанию · ${a.due.length}</h3><p>${a.due.length ? "Пришло время освежить в памяти знакомые ситуации." : next ? "Ближайшее повторение — " + new Date(next.due).toLocaleString("ru", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "После первого ответа здесь появится план."}</p>${a.due.length ? '<button onclick="begin(-3)">Начать повторение →</button>' : ""}<details><summary>Как устроен план</summary><p>После ошибки, оценки до 5 или ответа «Я поняла смысл иначе» задание вернётся через 10 минут. Если упущена деталь или оценка 6–7, вернёмся к заданию через день. После успеха — через 1, 3, 7, 14, 30 и 60 дней. После трёх успешных проверок с интервалами задание считается закреплённым. Марафон добавляет задания по двум навыкам с наименьшей недавней точностью.</p></details></div>`;
}
if (state.run && !state.run.v5) {
  let r = state.run;
  if (r.done) {
    if (++r.pos >= r.ids.length) {
      state.sessions.push(Date.now());
      state.run = null;
    } else {
      r.done = false;
      r.note = "";
      r.pick = [];
      r.order = shuffle(
        task(r.ids[r.pos])
          .slice(1, -1)
          .map((_, i) => i),
      );
    }
  }
  r.v5 = true;
  r.pick = [];
  r.revealed = false;
  r.legacy = !!r.note;
  save();
}
page();
if (!trial) initShare();
function gallery(i = 1, k = 0) {
  show(`<button class="link" onclick="page()">‹ На главную</button><h1>Герои Ясно</h1><div class="cast">${["Рыжик", "Она", "Уголёк", "Саша"].map((name, j) => '<button aria-pressed="' + (j === i) + '" onclick="gallery(' + j + ',0)">' + name + "</button>").join("")}</div>
 <div class="card center stage">${hero(i, k)}<h2>${actors[i].titles[k]}</h2></div>
 <div class="row"><button class="link" onclick="gallery(${i},${(k + 9) % 10})">‹ Назад</button><small>${k + 1} из 10</small><button class="link" onclick="gallery(${i},${(k + 1) % 10})">Дальше ›</button></div>`);
}
